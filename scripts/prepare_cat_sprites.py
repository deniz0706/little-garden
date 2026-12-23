#!/usr/bin/env python3
"""Extract and normalize the eight supplied cat sprite sheets for the PWA build."""
from pathlib import Path
from zipfile import ZipFile
from PIL import Image
import io

ROOT = Path(__file__).resolve().parents[1]
CAT_OUT = ROOT / "assets" / "cat"
STRUCTURE_OUT = ROOT / "assets" / "structures"
CELL_W, CELL_H = 132, 111
GROUND_Y = 105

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

def normalize_frame(frame, allow_empty=False):
    alpha = frame.getchannel("A")
    bounds = alpha.getbbox()
    if not bounds:
        if allow_empty:
            return Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        raise ValueError("Boş sprite karesi bulundu.")
    sprite = frame.crop(bounds)
    if sprite.width > CELL_W or sprite.height > CELL_H:
        raise ValueError(f"Sprite hücreye sığmıyor: {sprite.size}")
    canvas = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
    x = (CELL_W - sprite.width) // 2
    y = GROUND_Y - sprite.height
    canvas.alpha_composite(sprite, (x, y))
    return canvas

def normalize_sheet(image, allow_empty=False):
    if image.size != (396, 223):
        raise ValueError(f"Beklenen 396x223 sprite sheet, gelen: {image.size}")
    output = Image.new("RGBA", (CELL_W * 3, CELL_H * 2), (0, 0, 0, 0))
    for row in range(2):
        for col in range(3):
            frame = image.crop((col * CELL_W, row * CELL_H, (col + 1) * CELL_W, (row + 1) * CELL_H))
            output.alpha_composite(normalize_frame(frame, allow_empty=allow_empty), (col * CELL_W, row * CELL_H))
    return output

def save(image, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, format="PNG", optimize=True)
    print(f"✓ {path.relative_to(ROOT)}: {image.width}x{image.height}")

def main():
    loaded = {key: source_image(*value) for key, value in SHEETS.items()}
    save(normalize_frame(loaded["idle"].crop((0, 0, CELL_W, CELL_H))), CAT_OUT / "cat_idle.png")
    save(loaded["pose"].crop((0, 0, 396, 222)), CAT_OUT / "cat_pose_sheet.png")
    save(loaded["variants"].crop((0, 0, 396, 222)), CAT_OUT / "cat_pose_variants.png")
    save(normalize_sheet(loaded["walk"]), CAT_OUT / "cat_walk.png")
    save(normalize_sheet(loaded["idle"]), CAT_OUT / "cat_sit.png")
    save(normalize_sheet(loaded["sleep"]), CAT_OUT / "cat_sleep.png")
    save(normalize_sheet(loaded["meow"]), CAT_OUT / "cat_meow.png")
    save(normalize_sheet(loaded["stretch"]), CAT_OUT / "cat_stretch.png")
    save(normalize_sheet(loaded["leap"]), CAT_OUT / "cat_leap.png")
    pose_sit = loaded["meow"].crop((0, 0, CELL_W, CELL_H))
    save(normalize_frame(pose_sit), CAT_OUT / "cat_pose_sit.png")

    cottage_path = ROOT / "assets" / "Create_isometric_cottage_game_asset_bcf8c9af.png"
    cottage = Image.open(cottage_path).convert("RGBA")
    bounds = cottage.getchannel("A").getbbox()
    if not bounds:
        raise ValueError("Ev görselinde saydam olmayan alan bulunamadı.")
    left, top, right, bottom = bounds
    margin = 6
    crop = cottage.crop((max(0, left-margin), max(0, top-margin),
                         min(cottage.width, right+margin), min(cottage.height, bottom+margin)))
    save(crop, STRUCTURE_OUT / "cottage.png")

if __name__ == "__main__":
    main()
