#!/usr/bin/env python3
"""Create visual QA previews for every original cat animation sheet."""
from pathlib import Path
from zipfile import ZipFile
from PIL import Image, ImageDraw
import importlib.util
import io, json

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "cat-source-qa"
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
OUT.mkdir(exist_ok=True)
report = []
for name, (zip_name, suffix) in SHEETS.items():
    archive_path = ROOT / zip_name
    if not archive_path.exists():
        raise FileNotFoundError(archive_path)
    with ZipFile(archive_path) as archive:
        matches = [n for n in archive.namelist() if n.endswith(suffix)]
        if len(matches) != 1:
            raise ValueError(f"{zip_name}: {suffix} matched {len(matches)} files")
        raw = archive.read(matches[0])
    image = Image.open(io.BytesIO(raw)).convert("RGBA")
    alpha = image.getchannel("A")
    alpha_hist = alpha.histogram()
    transparent = sum(alpha_hist[:8])
    opaque = sum(alpha_hist[250:])
    # Preview the complete sheet, preserving its aspect ratio, on a checkerboard.
    preview = image.copy()
    preview.thumbnail((1100, 700), Image.Resampling.LANCZOS)
    bg = Image.new("RGBA", preview.size, (238, 238, 238, 255))
    tile = 18
    d = ImageDraw.Draw(bg)
    for y in range(0, bg.height, tile):
        for x in range(0, bg.width, tile):
            if (x // tile + y // tile) % 2:
                d.rectangle((x, y, x + tile - 1, y + tile - 1), fill=(210, 210, 210, 255))
    bg.alpha_composite(preview)
    draw = ImageDraw.Draw(bg)
    # Overlay the old assumed 3x2 split only as a diagnostic, not as a claim.
    for col in range(4):
        x = round(col * bg.width / 3)
        draw.line((x, 0, x, bg.height), fill=(230, 45, 45, 255), width=3)
    for row in range(3):
        y = round(row * bg.height / 2)
        draw.line((0, y, bg.width, y), fill=(230, 45, 45, 255), width=3)
    canvas = Image.new("RGB", (bg.width, bg.height + 46), "white")
    canvas.paste(bg.convert("RGB"), (0, 46))
    label = f"{name} | {image.width}x{image.height} | alpha<8: {transparent/(image.width*image.height):.1%} | alpha>=250: {opaque/(image.width*image.height):.1%}"
    ImageDraw.Draw(canvas).text((8, 12), label, fill="black")
    canvas.save(OUT / f"{name}.jpg", quality=92)
    report.append({
        "name": name, "archive": zip_name, "member": matches[0],
        "width": image.width, "height": image.height, "mode": "RGBA",
        "alpha_transparent_ratio": round(transparent/(image.width*image.height), 5),
        "alpha_opaque_ratio": round(opaque/(image.width*image.height), 5),
        "suggested_old_grid": "3x2 overlay shown in preview; verify visually"
    })
(OUT / "report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
print(json.dumps(report, indent=2))

# Build the exact production atlases and export animated previews. This lets us
# inspect frame order, transparency, and baseline stability before any art changes.
spec = importlib.util.spec_from_file_location("prepare_cat_sprites", ROOT / "scripts" / "prepare_cat_sprites.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
loaded = {key: module.source_image(*value) for key, value in module.SHEETS.items()}
preview_dir = OUT / "animations"
preview_dir.mkdir(exist_ok=True)
for name in ("walk", "idle", "sleep", "meow", "stretch", "leap"):
    atlas = module.normalize_grid(loaded[name])
    frames = [
        atlas.crop((col * module.CELL_W, row * module.CELL_H,
                    (col + 1) * module.CELL_W, (row + 1) * module.CELL_H))
        for row in range(2) for col in range(3)
    ]
    # A slower preview is intentionally used for human QA, not as game timing.
    frames[0].save(preview_dir / f"{name}.gif", save_all=True,
                   append_images=frames[1:], duration=220, loop=0, disposal=2,
                   transparency=0)
    atlas.save(preview_dir / f"{name}-atlas.png", optimize=True)
print("Animated QA previews created for all six production animation atlases.")

# Copy the exact production outputs into the QA artifact. These are generated
# by prepare_cat_sprites.py immediately before this script runs in CI.
production_dir = OUT / "production"
production_dir.mkdir(exist_ok=True)
cat_dir = ROOT / "assets" / "cat"
for path in sorted(cat_dir.glob("cat_*.png")):
    image = Image.open(path).convert("RGBA")
    image.save(production_dir / path.name, optimize=True)

# Build a readable 3x2 contact sheet for the six independent variant poses.
variant_paths = [cat_dir / f"cat_variant_{index:02d}.png" for index in range(1, 7)]
missing = [path.name for path in variant_paths if not path.is_file()]
if missing:
    raise FileNotFoundError(f"Üretilmeyen kedi varyantları: {missing}")
cell_w, cell_h = 264, 222
sheet = Image.new("RGBA", (cell_w * 3, cell_h * 2), (238, 235, 228, 255))
for index, path in enumerate(variant_paths):
    sprite = Image.open(path).convert("RGBA").resize((cell_w, cell_h), Image.Resampling.NEAREST)
    sheet.alpha_composite(sprite, ((index % 3) * cell_w, (index // 3) * cell_h))
sheet.convert("RGB").save(production_dir / "cat-variants-contact-sheet.jpg", quality=94)

print("Production cat atlases and six variant previews copied to QA artifact.")
