from pathlib import Path
from zipfile import ZipFile
from PIL import Image
from collections import Counter
import io

ROOT=Path(__file__).resolve().parents[1]
for zip_path in sorted(ROOT.glob("cat_sprite_sheet-*.zip")):
    with ZipFile(zip_path) as archive:
        for name in archive.namelist():
            if not name.lower().endswith(".png"): continue
            image=Image.open(io.BytesIO(archive.read(name))).convert("RGBA")
            w,h=image.size
            corners=[image.getpixel(p) for p in [(0,0),(w-1,0),(0,h-1),(w-1,h-1),(w//2,0),(0,h//2)]]
            common=Counter(image.convert("RGB").getdata()).most_common(4)
            print(f"SHEET {zip_path.name}/{name}: {w}x{h}, corners={corners}, common={common}")
            for rows,cols in [(2,3),(1,3),(2,2),(3,4)]:
                boxes=[]
                alpha=image.getchannel("A")
                for row in range(rows):
                    for col in range(cols):
                        x0=round(col*w/cols);x1=round((col+1)*w/cols)
                        y0=round(row*h/rows);y1=round((row+1)*h/rows)
                        boxes.append(alpha.crop((x0,y0,x1,y1)).getbbox())
                print(f"  GRID {cols}x{rows}: {boxes}")
house=Image.open(ROOT/"assets"/"Create_isometric_cottage_game_asset_bcf8c9af.png").convert("RGBA")
corners=[house.getpixel(p) for p in [(0,0),(house.width-1,0),(0,house.height-1),(house.width-1,house.height-1)]]
common=Counter(house.convert("RGB").getdata()).most_common(4)
print(f"HOUSE {house.size}, corners={corners}, common={common}")
