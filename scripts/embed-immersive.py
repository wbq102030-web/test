"""Embed the final portraits and background for local-file and standalone use."""
import base64
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
names = ["guardian", "cartographer", "explorer", "companion", "weaver", "navigator", "keeper", "seeker"]
keys = [name + "-" + gender for name in names for gender in ("m", "f")] + ["background"]
data = {key: "data:image/webp;base64," + base64.b64encode(
    (root / "assets/immersive" / (key + ".webp")).read_bytes()
).decode("ascii") for key in keys}
page = root / "index.html"
html = page.read_text(encoding="utf-8")
html, count = re.subn(r"const portraitData = [^\n]*;",
                      lambda _: "const portraitData = " + json.dumps(data) + ";", html, count=1)
if count != 1:
    raise RuntimeError("Portrait marker missing")
page.write_text(html, encoding="utf-8")
