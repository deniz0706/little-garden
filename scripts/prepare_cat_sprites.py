#!/usr/bin/env python3
"""Build clean, ground-aligned sprites from the eight original high-resolution PNG sheets."""
from pathlib import Path
from zipfile import ZipFile
from PIL import Image
import io

ROOT = Path(__file__).resolve().parents[1]
CAT_OUT = ROOT / "assets" / "cat"
STRUCTURE_OUT = ROOT / "assets" / "structures"
CELL_W, CELL_H = 132, 111
GROUND_Y = 105
FRAME_MAX = (120, 96)
ALPHA_THRESHOLD = 8

SHEETS = {
    "walk": ("cat_sprite_sheet-1.zip", "eaed85c1.png"),
    "pose": ("cat_sprite_sheet-1.zip", "475383de.png"),
    "variants": ("cat_sprite_sheet-1.zip", "a754406d.png"),
    "leap": ("cat_sprite_sheet-2.zip", "1dc5695d.png"),
    "idle": ("cat_sprite_sheet-2.zip", "2448133d.png"),
    "meow": ("cat_sprite_sheet-3.zip", "8566cb89.png"),
    "stretch": ("cat_sprite_sheet-3.zip", "b9cba12d.png"),
    "sleep": ("cat_sprite_sheet-3.zip", "8170fc2b.png"),
}

def source_image(zip_name, suffix):
    archive_path = ROOT / zip_name
    if not archive_path.is_file():
        raise FileNotFoundError(f"Kaynak ZIP bulunamadı: {archive_path}")
    with ZipFile(archive_path) as archive:
        matches = [name for name in archive.namelist() if name.endswith(suffix)]
        if len(matches) != 1:
            raise ValueError(f"{zip_name} içinde {suffix} eşleşmesi {len(matches)} adet.")
        return Image.open(io.BytesIO(archive.read(matches[0]))).convert("RGBA")

def alpha_bounds(image):
    mask = image.getchannel("A").point(lambda value: 255 if value >= ALPHA_THRESHOLD else 0)
    return mask.getbbox()

def normalize_frame(frame):
    bounds = alpha_bounds(frame)
    if not bounds:
        raise ValueError("Sprite karesinde görünür kedi bulunamadı.")
    left, top, right, bottom = bounds
    padding = 12
    crop = frame.crop((max(0, left-padding), max(0, top-padding),
                       min(frame.width, right+padding), min(frame.height, bottom+padding)))
    alpha = crop.getchannel("A").point(lambda value: 0 if value < ALPHA_THRESHOLD else value)
    crop.putalpha(alpha)
    crop.thumbnail(FRAME_MAX, Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    x = (CELL_W - crop.width) // 2
    y = GROUND_Y - crop.height
    canvas.alpha_composite(crop, (x, y))
    return canvas

def normalize_grid(image, columns=3, rows=2):
    output = Image.new("RGBA", (CELL_W * columns, CELL_H * rows), (0, 0, 0, 0))
    for row in range(rows):
        for col in range(columns):
            x0 = round(col * image.width / columns)
            x1 = round((col + 1) * image.width / columns)
            y0 = round(row * image.height / rows)
            y1 = round((row + 1) * image.height / rows)
            frame = image.crop((x0, y0, x1, y1))
            output.alpha_composite(normalize_frame(frame), (col * CELL_W, row * CELL_H))
    return output

def save(image, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, format="PNG", optimize=True)
    print(f"✓ {path.relative_to(ROOT)}: {image.width}x{image.height}")

def main():
    loaded = {key: source_image(*value) for key, value in SHEETS.items()}

    # The original pose sheet has three tall poses arranged horizontally.
    pose_columns = []
    for col in range(3):
        x0 = round(col * loaded["pose"].width / 3)
        x1 = round((col + 1) * loaded["pose"].width / 3)
        pose_columns.append(normalize_frame(loaded["pose"].crop((x0, 0, x1, loaded["pose"].height))))
    save(pose_columns[1], CAT_OUT / "cat_idle.png")
    save(pose_columns[2], CAT_OUT / "cat_pose_sit.png")
    pose_sheet = Image.new("RGBA", (CELL_W * 3, CELL_H), (0, 0, 0, 0))
    for col, frame in enumerate(pose_columns):
        pose_sheet.alpha_composite(frame, (col * CELL_W, 0))
    save(pose_sheet, CAT_OUT / "cat_pose_sheet.png")

    save(normalize_grid(loaded["variants"]), CAT_OUT / "cat_pose_variants.png")
    save(normalize_grid(loaded["walk"]), CAT_OUT / "cat_walk.png")
    save(normalize_grid(loaded["idle"]), CAT_OUT / "cat_sit.png")
    save(normalize_grid(loaded["sleep"]), CAT_OUT / "cat_sleep.png")
    save(normalize_grid(loaded["meow"]), CAT_OUT / "cat_meow.png")
    save(normalize_grid(loaded["stretch"]), CAT_OUT / "cat_stretch.png")
    save(normalize_grid(loaded["leap"]), CAT_OUT / "cat_leap.png")

    cottage_path = ROOT / "assets" / "Create_isometric_cottage_game_asset_bcf8c9af.png"
    cottage = Image.open(cottage_path).convert("RGBA")
    bounds = alpha_bounds(cottage)
    if not bounds:
        raise ValueError("Ev görselinde görünür alan bulunamadı.")
    left, top, right, bottom = bounds
    margin = 20
    cottage_crop = cottage.crop((max(0, left-margin), max(0, top-margin),
                                 min(cottage.width, right+margin), min(cottage.height, bottom+margin)))
    cottage_crop.putalpha(cottage_crop.getchannel("A").point(
        lambda value: 0 if value < ALPHA_THRESHOLD else value))
    save(cottage_crop, STRUCTURE_OUT / "cottage.png")
    print(f"Cottage source crop: {cottage_crop.size}; alpha anchor near bottom-center.")

if __name__ == "__main__":
    main()
