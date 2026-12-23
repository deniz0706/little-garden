from pathlib import Path
from zipfile import ZipFile
from PIL import Image, ImageDraw
import io, math

root = Path(__file__).resolve().parents[1]
items = []
for zip_path in sorted(root.glob("cat_sprite_sheet-*.zip")):
    with ZipFile(zip_path) as archive:
        for name in archive.namelist():
            if name.lower().endswith(".png"):
                image = Image.open(io.BytesIO(archive.read(name))).convert("RGBA")
                items.append((f"{zip_path.name} / {name}", image.copy()))
house = root / "assets" / "Create_isometric_cottage_game_asset_bcf8c9af.png"
if house.exists():
    items.append((house.name, Image.open(house).convert("RGBA").copy()))

cell_w, cell_h, label_h, columns = 420, 360, 48, 3
rows = math.ceil(len(items) / columns)
sheet = Image.new("RGB", (columns * cell_w, rows * (cell_h + label_h)), "#e8eee2")
draw = ImageDraw.Draw(sheet)
for index, (label, image) in enumerate(items):
    x = (index % columns) * cell_w
    y = (index // columns) * (cell_h + label_h)
    image.thumbnail((cell_w - 24, cell_h - 24), Image.Resampling.LANCZOS)
    preview = Image.new("RGBA", (cell_w - 24, cell_h - 24), "#d5e2d0")
    preview.alpha_composite(image, ((preview.width - image.width)//2, (preview.height-image.height)//2))
    sheet.paste(preview.convert("RGB"), (x+12, y+12))
    draw.text((x+12, y+cell_h+4), f"{label} [{image.width}x{image.height}]", fill="#253425")
out = root / "asset-contact-sheet.jpg"
sheet.save(out, quality=88)
print(f"Contact sheet: {len(items)} source images -> {out}")
for label, image in items:
    print(f"{label}: {image.width}x{image.height}")
