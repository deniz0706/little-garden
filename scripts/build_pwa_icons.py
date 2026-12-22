#!/usr/bin/env python3
"""Generate install-ready raster PWA icons from the maintained SVG masters."""
from pathlib import Path
import cairosvg

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
SIZES = (192, 512)
SOURCES = {
    "icon": ASSETS / "icon.svg",
    "icon-maskable": ASSETS / "icon-maskable.svg",
}

for name, source in SOURCES.items():
    if not source.is_file():
        raise SystemExit(f"Missing SVG source: {source}")
    for size in SIZES:
        target = ASSETS / f"{name}-{size}.png"
        cairosvg.svg2png(
            url=str(source),
            write_to=str(target),
            output_width=size,
            output_height=size,
        )
        print(f"Generated {target.relative_to(ROOT)} ({size}x{size})")
