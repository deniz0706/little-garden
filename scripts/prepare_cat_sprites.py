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

def prepare_crop(frame):
    bounds = alpha_bounds(frame)
    if not bounds:
        raise ValueError("Sprite karesinde görünür kedi bulunamadı.")
    left, top, right, bottom = bounds
    padding = 12
    crop = frame.crop((max(0, left-padding), max(0, top-padding),
                       min(frame.width, right+padding), min(frame.height, bottom+padding)))
    crop.putalpha(crop.getchannel("A").point(
        lambda value: 0 if value < ALPHA_THRESHOLD else value))
    return crop

def normalize_frames(frames):
    # One shared scale prevents the cat from growing/shrinking between states.
    crops = [prepare_crop(frame) for frame in frames]
    max_width = max(crop.width for crop in crops)
    max_height = max(crop.height for crop in crops)
    scale = min(1.0, FRAME_MAX[0] / max_width, FRAME_MAX[1] / max_height)
    normalized = []
    for crop in crops:
        width = max(1, round(crop.width * scale))
        height = max(1, round(crop.height * scale))
        if (width, height) != crop.size:
            crop = crop.resize((width, height), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        x = (CELL_W - crop.width) // 2
        y = GROUND_Y - crop.height
        canvas.alpha_composite(crop, (x, y))
        normalized.append(canvas)
    return normalized

def normalize_frame(frame):
    return normalize_frames([frame])[0]

def split_grid(image, columns, rows):
    frames = []
    for row in range(rows):
        for col in range(columns):
            x0 = round(col * image.width / columns)
            x1 = round((col + 1) * image.width / columns)
            y0 = round(row * image.height / rows)
            y1 = round((row + 1) * image.height / rows)
            frames.append(image.crop((x0, y0, x1, y1)))
    return frames

def normalize_grid(image, columns=3, rows=2):
    frames = split_grid(image, columns, rows)
    output = Image.new("RGBA", (CELL_W * columns, CELL_H * rows), (0, 0, 0, 0))
    for index, frame in enumerate(frames):
        col, row = index % columns, index // columns
        output.alpha_composite(normalize_frame(frame), (col * CELL_W, row * CELL_H))
    return output

def save(image, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, format="PNG", optimize=True)
    print(f"✓ {path.relative_to(ROOT)}: {image.width}x{image.height}")

def main():
    loaded = {key: source_image(*value) for key, value in SHEETS.items()}

    # Pose sheet: 3 full-height columns. Variants and animation sheets: 3x2.
    pose_columns = split_grid(loaded["pose"], columns=3, rows=1)
    variant_frames = split_grid(loaded["variants"], columns=3, rows=2)
    animation_names = ("walk", "idle", "sleep", "meow", "stretch", "leap")
    animation_frames = {
        name: split_grid(loaded[name], columns=3, rows=2)
        for name in animation_names
    }

    # Use a single scale across all 45 frames so switching states does not
    # change the apparent cat size.
    ordered_frames = pose_columns + variant_frames + [
        frame for name in animation_names for frame in animation_frames[name]
    ]
    normalized = iter(normalize_frames(ordered_frames))
    normalized_pose = [next(normalized) for _ in pose_columns]
    normalized_variants = [next(normalized) for _ in variant_frames]
    normalized_animations = {
        name: [next(normalized) for _ in animation_frames[name]]
        for name in animation_names
    }

    save(normalized_pose[0], CAT_OUT / "cat_pose_leap.png")
    save(normalized_pose[1], CAT_OUT / "cat_idle.png")
    save(normalized_pose[2], CAT_OUT / "cat_pose_sit.png")
    for index, frame in enumerate(normalized_variants, start=1):
        save(frame, CAT_OUT / f"cat_variant_{index:02d}.png")

    for name, frames in normalized_animations.items():
        atlas = Image.new("RGBA", (CELL_W * 3, CELL_H * 2), (0, 0, 0, 0))
        for index, frame in enumerate(frames):
            atlas.alpha_composite(frame, ((index % 3) * CELL_W, (index // 3) * CELL_H))
        output_name = "cat_sit" if name == "idle" else f"cat_{name}"
        save(atlas, CAT_OUT / f"{output_name}.png")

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
