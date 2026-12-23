from pathlib import Path
from zipfile import ZipFile
from PIL import Image
import io

ROOT=Path(__file__).resolve().parents[1]
for zip_path in sorted(ROOT.glob("cat_sprite_sheet-*.zip")):
    with ZipFile(zip_path) as archive:
        for name in archive.namelist():
            if not name.lower().endswith(".png"): continue
            image=Image.open(io.BytesIO(archive.read(name))).convert("RGBA")
            w,h=image.size
            print(f"SHEET {zip_path.name}/{name}: {w}x{h}, alpha={image.getchannel('A').getbbox()}")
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
print(f"HOUSE {house.size}, alpha={house.getchannel('A').getbbox()}")
