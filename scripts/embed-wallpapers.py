"""Embed local wallpaper images so image export also works from file URLs."""
import base64
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
page = root / "index.html"
names = ["guardian", "cartographer", "explorer", "companion", "weaver", "navigator", "keeper", "seeker"]
images = {name: "data:image/webp;base64," + base64.b64encode(
    (root / "assets/wallpapers" / (name + ".webp")).read_bytes()
).decode("ascii") for name in names}
html = page.read_text(encoding="utf-8")
html, count = re.subn(r"const portraitData = [^\n]*;",
                      lambda _: "const portraitData = " + json.dumps(images) + ";", html, count=1)
if count != 1:
    raise RuntimeError("Portrait marker missing")
page.write_text(html, encoding="utf-8")
