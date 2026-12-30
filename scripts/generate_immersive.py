"""Generate gender-selectable portraits and an atmospheric page background."""
import json
import time
import uuid
from pathlib import Path
from PIL import Image
from generate_portraits import ROOT, COMFY, WORKFLOW, request

SCENES = [
    ("guardian", "standing on a quiet blue waterside platform holding a closed book, distant lantern-lit railway"),
    ("cartographer", "unfolding a luminous map with one hand, tracing a river route with the other"),
    ("explorer", "releasing a small glowing paper crane into the air, ripples below"),
    ("companion", "offering a floating lantern toward another distant figure, warm light between them"),
    ("weaver", "working with flowing luminous silk threads that connect several small lanterns"),
    ("navigator", "looking through an ornate brass compass toward a luminous star chart"),
    ("keeper", "kneeling beside still water, gently tending a flowering branch"),
    ("seeker", "writing in a journal beside a glowing pool, looking up at drifting blossoms"),
]

def render(name, prompt, width, height, seed):
    workflow = json.loads(WORKFLOW.read_text(encoding="utf-8"))
    nodes = {n["id"]: n for n in workflow["nodes"]}
    graph = {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": nodes[1]["widgets_values"][0], "weight_dtype": "default"}},
        "2": {"class_type": "CLIPLoader", "inputs": {"clip_name": nodes[6]["widgets_values"][0], "type": "lumina2", "device": "default"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": nodes[11]["widgets_values"][0]}},
        "4": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["1", 0], "shift": 3}},
        "5": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["2", 0], "text": prompt}},
        "6": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["2", 0], "text": ""}},
        "7": {"class_type": "EmptySD3LatentImage", "inputs": {"width": width, "height": height, "batch_size": 1}},
        "8": {"class_type": "KSampler", "inputs": {"model": ["4", 0], "positive": ["5", 0], "negative": ["6", 0],
            "latent_image": ["7", 0], "seed": seed, "steps": 8, "cfg": 1.0,
            "sampler_name": "res_multistep", "scheduler": "simple", "denoise": 1.0}},
        "9": {"class_type": "VAEDecode", "inputs": {"samples": ["8", 0], "vae": ["3", 0]}},
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "anxiety_immersive/" + name}},
    }
    job = request("/prompt", {"prompt": graph, "client_id": str(uuid.uuid4())})["prompt_id"]
    print("Submitted", name, flush=True)
    while True:
        entry = request("/history/" + job).get(job)
        if entry:
            if entry.get("status", {}).get("status_str") == "error":
                raise RuntimeError(str(entry.get("status")))
            images = entry.get("outputs", {}).get("10", {}).get("images", [])
            if images:
                info = images[0]
                source = COMFY / "output" / info["subfolder"] / info["filename"]
                target = ROOT / "assets" / "immersive" / (name + ".webp")
                target.parent.mkdir(parents=True, exist_ok=True)
                with Image.open(source) as image:
                    image.convert("RGB").save(target, "WEBP", quality=90)
                print("Saved", name, flush=True)
                return
        time.sleep(3)

def main():
    style = ("Premium vertical 9:16 fantasy anime illustration, luminous painterly digital watercolor, "
        "deep midnight navy and cobalt blue with luminous cyan, ivory and tiny amber accents, "
        "dreamlike underwater garden, floating goldfish, delicate glowing flowers, hanging lanterns, "
        "soft mist, shimmering water reflections, expressive finely drawn face, flowing fabric, "
        "rich atmospheric depth, elegant composition, intricate but harmonious, no text, no logos. ")
    for i, (name, scene) in enumerate(SCENES):
        for j, (suffix, character) in enumerate([
            ("m", "an elegant young adult Chinese man with long dark hair and layered blue robes"),
            ("f", "an elegant young adult Chinese woman with long dark hair and flowing pale blue robes")]):
            target = ROOT / "assets/immersive" / (name + "-" + suffix + ".webp")
            if not target.exists():
                render(name + "-" + suffix, style + character + ", " + scene, 720, 1280, 580000 + i * 2 + j)
    target = ROOT / "assets/immersive/background.webp"
    if not target.exists():
        render("background", "Wide 16:9 atmospheric fantasy digital watercolor landscape, midnight navy blue "
            "and muted cobalt underwater sky, distant floating warm lanterns, sparse tiny goldfish and "
            "blue flowers confined to far left and right edges, soft mist and subtle water reflections, "
            "large calm dark low-detail empty center, restrained contrast, no people, no text, no logos.",
            1280, 768, 580100)

if __name__ == "__main__":
    main()
