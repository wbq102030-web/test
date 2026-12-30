"""Render the eight portraits using the local Z-Image Turbo workflow settings."""
import json
import pathlib
import time
import urllib.request
import uuid

ROOT = pathlib.Path(__file__).resolve().parents[1]
COMFY = pathlib.Path("D:/ai/comfy/ComfyUI")
WORKFLOW = next((COMFY / "user/default/workflows").rglob("1.1Z_image_Turbo-文生图.json"))
BASE = "http://127.0.0.1:8188"
PORTRAITS = [
    ("guardian", "an elegant young adult Chinese man with dark indigo hair, layered indigo and ivory robes with subtle straight rail-like embroidery, holding a well-worn journal, distant railway disappearing through flowering plum branches, calm steadfast gaze"),
    ("cartographer", "an elegant young adult Chinese woman with a short dark bob and jade hairpins, layered pale teal and cream robes, unfolding a delicate illustrated map, winding rivers and plum blossoms behind her, curious thoughtful gaze"),
    ("explorer", "an elegant young adult Chinese person with tousled auburn hair, saffron and cream layered robes, holding a small paper crane in an open palm, unfolding paper shapes and drifting petals, quietly adventurous gaze"),
    ("companion", "an elegant young adult Chinese woman with dark flowing hair and coral floral hair ornaments, layered rose and ivory robes, two small swallows circling together near her shoulder, warm attentive gaze"),
    ("weaver", "an elegant young adult Chinese man with dark hair tied loosely, layered teal and cream robes with fine gold interlocking patterns, gently holding a spool of colored silk thread, flowing ribbons and blossoms, imaginative gaze"),
    ("navigator", "an elegant young adult Chinese woman with silver-black hair and a small bronze hair ornament, layered gray-blue and ivory robes, holding an ornate compass, a delicate star chart and crescent moon behind her, observant gaze"),
    ("keeper", "an elegant young adult Chinese person with soft dark hair and a sage hair ribbon, layered sage green and cream robes, holding a small flowering branch, repeating gentle ripples and leaves, serene grounded gaze"),
    ("seeker", "an elegant young adult Chinese woman with plum-black hair and delicate violet hair flowers, layered plum and ivory robes, writing in a small personal journal, floating plum blossoms and subtle moonlight, reflective gaze"),
]

def request(path, data=None):
    body = None if data is None else json.dumps(data).encode("utf-8")
    req = urllib.request.Request(BASE + path, data=body, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as response:
        return json.load(response)

def main():
    workflow = json.loads(WORKFLOW.read_text(encoding="utf-8"))
    nodes = {n["id"]: n for n in workflow["nodes"]}
    unet = nodes[1]["widgets_values"][0]
    clip = nodes[6]["widgets_values"][0]
    vae = nodes[11]["widgets_values"][0]
    output = ROOT / "assets" / "wallpapers"
    output.mkdir(parents=True, exist_ok=True)
    for i, (name, scene) in enumerate(PORTRAITS):
        prompt = ("Vertical 9:16 premium illustrated smartphone wallpaper, delicate Japanese "
                  "traditional decorative illustration and ukiyo-e inspired fine linework, "
                  "refined anime portrait with graceful detailed face, thin elegant ink contours, "
                  "soft flat watercolor and subtle paper grain, intricate floral kimono-like "
                  "layered textile patterns, scattered delicate blossoms, muted dusty rose, "
                  "warm ivory, antique gold and deep indigo accents, sophisticated ornamental "
                  "composition, upper body portrait placed in upper middle, flowing hair, "
                  "beautiful detailed hands, softly patterned background continuing to bottom, "
                  "no lettering, no typography, no text, no watermark, no logo. Character: " + scene)
        graph = {
            "1": {"class_type": "UNETLoader", "inputs": {"unet_name": unet, "weight_dtype": "default"}},
            "2": {"class_type": "CLIPLoader", "inputs": {"clip_name": clip, "type": "lumina2", "device": "default"}},
            "3": {"class_type": "VAELoader", "inputs": {"vae_name": vae}},
            "4": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["1", 0], "shift": 3}},
            "5": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["2", 0], "text": prompt}},
            "6": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["2", 0], "text": ""}},
            "7": {"class_type": "EmptySD3LatentImage", "inputs": {"width": 720, "height": 1280, "batch_size": 1}},
            "8": {"class_type": "KSampler", "inputs": {"model": ["4", 0], "positive": ["5", 0], "negative": ["6", 0],
                "latent_image": ["7", 0], "seed": 2026122800 + i, "steps": 8, "cfg": 1.0,
                "sampler_name": "res_multistep", "scheduler": "simple", "denoise": 1.0}},
            "9": {"class_type": "VAEDecode", "inputs": {"samples": ["8", 0], "vae": ["3", 0]}},
            "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "anxiety_wallpapers/" + name}},
        }
        job = request("/prompt", {"prompt": graph, "client_id": str(uuid.uuid4())})["prompt_id"]
        print("Submitted", name, job, flush=True)
        while True:
            entry = request("/history/" + job).get(job)
            if entry:
                if entry.get("status", {}).get("status_str") == "error":
                    raise RuntimeError(str(entry.get("status")))
                image = entry.get("outputs", {}).get("10", {}).get("images", [])
                if image:
                    info = image[0]
                    source = COMFY / "output" / info["subfolder"] / info["filename"]
                    from PIL import Image
                    with Image.open(source) as im:
                        im.convert("RGB").save(output / (name + ".webp"), "WEBP", quality=90)
                    print("Saved", name, flush=True)
                    break
            time.sleep(3)

if __name__ == "__main__":
    main()
