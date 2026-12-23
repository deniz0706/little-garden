from pathlib import Path
from zipfile import ZipFile
from PIL import Image
from collections import Counter
import io

ROOT=Path(__file__).resolve().parents[1]
def report(label,image):
    alpha=image.getchannel("A")
    print(f"IMAGE {label}: {image.size}, alpha-extrema={alpha.getextrema()}, alpha-common={Counter(alpha.getdata()).most_common(8)}")
    print(f"  FULL THRESHOLD 8 BOUNDS: {alpha.point(lambda value:255 if value>=8 else 0).getbbox()}")
    for threshold in [1,8,16,32,64,96,128,192]:
        mask=alpha.point(lambda value:255 if value>=threshold else 0)
        boxes=[]
        for row in range(2):
            for col in range(3):
                x0=round(col*image.width/3);x1=round((col+1)*image.width/3)
                y0=round(row*image.height/2);y1=round((row+1)*image.height/2)
                boxes.append(mask.crop((x0,y0,x1,y1)).getbbox())
        print(f"  threshold {threshold}: {boxes}")
for zip_path in sorted(ROOT.glob("cat_sprite_sheet-*.zip")):
    with ZipFile(zip_path) as archive:
        for name in archive.namelist():
            if name.lower().endswith(".png"):
                image=Image.open(io.BytesIO(archive.read(name))).convert("RGBA")
                report(f"{zip_path.name}/{name}",image)
house=Image.open(ROOT/"assets"/"Create_isometric_cottage_game_asset_bcf8c9af.png").convert("RGBA")
report("cottage",house)
