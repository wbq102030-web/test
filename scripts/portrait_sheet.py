"""Create a labeled preview of the generated portraits."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
names = [
    ("guardian", "轨道内坚守者"), ("cartographer", "路径重绘者"),
    ("explorer", "机会试水者"), ("companion", "同伴共振者"),
    ("weaver", "资源编织者"), ("navigator", "坐标校准者"),
    ("keeper", "节奏守望者"), ("seeker", "意义寻回者"),
]
sheet = Image.new("RGB", (1280, 740), "#122321")
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 25)
for i, (file, name) in enumerate(names):
    x, y = (i % 4) * 320, (i // 4) * 370
    with Image.open(root / "assets/portraits" / (file + ".webp")) as image:
        sheet.paste(image.resize((304, 304), Image.Resampling.LANCZOS), (x + 8, y + 8))
    draw.text((x + 160, y + 338), name, font=font, fill="#e9c78c", anchor="mm")
sheet.save(root / "assets/personality-portraits.png", optimize=True)
