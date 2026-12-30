"""Create an overview of paired male and female character wallpapers."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
names = [
    ("guardian", "轨道内坚守者"), ("cartographer", "路径重绘者"),
    ("explorer", "机会试水者"), ("companion", "同伴共振者"),
    ("weaver", "资源编织者"), ("navigator", "坐标校准者"),
    ("keeper", "节奏守望者"), ("seeker", "意义寻回者"),
]
sheet = Image.new("RGB", (960, 1440), "#08192c")
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 19)
for i, (name, label) in enumerate(names):
    for j, gender in enumerate(("m", "f")):
        x, y = ((i % 2) * 480 + j * 240), ((i // 2) * 360)
        with Image.open(root / "assets/immersive" / (name + "-" + gender + ".webp")) as image:
            sheet.paste(image.resize((180, 320), Image.Resampling.LANCZOS), (x + 30, y + 4))
        draw.text((x + 120, y + 341), label + (" · 男" if j == 0 else " · 女"),
                  font=font, fill="#f2d59a", anchor="mm")
sheet.save(root / "assets/immersive-preview.png", optimize=True)
