"""Create a labeled overview of the final vertical wallpapers."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
names = [
    ("guardian", "轨道内坚守者"), ("cartographer", "路径重绘者"),
    ("explorer", "机会试水者"), ("companion", "同伴共振者"),
    ("weaver", "资源编织者"), ("navigator", "坐标校准者"),
    ("keeper", "节奏守望者"), ("seeker", "意义寻回者"),
]
sheet = Image.new("RGB", (960, 960), "#122321")
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 22)
for i, (file, name) in enumerate(names):
    x, y = (i % 4) * 240, (i // 4) * 480
    with Image.open(root / "assets/wallpapers" / (file + ".webp")) as image:
        sheet.paste(image.resize((224, 398), Image.Resampling.LANCZOS), (x + 8, y + 8))
    draw.text((x + 120, y + 437), name, font=font, fill="#e9c78c", anchor="mm")
sheet.save(root / "assets/wallpaper-preview.png", optimize=True)
