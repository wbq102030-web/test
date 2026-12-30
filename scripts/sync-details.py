"""Sync editable result analysis into the standalone HTML page."""
from pathlib import Path

root = Path(__file__).resolve().parents[1]
page = root / "index.html"
html = page.read_text(encoding="utf-8")
start = html.index("// Inserted into the standalone page")
end = html.index("$('cover-art').src=portraitSource", start)
details = (root / "src/experience-details.js").read_text(encoding="utf-8")
html = html[:start] + details + "\n" + html[end:]
html = html.replace('<p id="summary"></p>', '<p id="summary"></p><p id="reflection"></p>', 1) if 'id="reflection"' not in html else html
page.write_text(html, encoding="utf-8")
