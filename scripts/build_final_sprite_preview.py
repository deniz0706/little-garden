from pathlib import Path
from PIL import Image, ImageDraw
import math

root=Path(__file__).resolve().parents[1]
files=[
"assets/cat/cat_idle.png","assets/cat/cat_walk.png","assets/cat/cat_sit.png",
"assets/cat/cat_sleep.png","assets/cat/cat_meow.png","assets/cat/cat_stretch.png",
"assets/cat/cat_leap.png","assets/cat/cat_pose_sit.png","assets/cat/cat_pose_sheet.png",
"assets/cat/cat_pose_variants.png","assets/structures/cottage.png"
]
cw,ch,lh,cols=420,280,36,3
rows=math.ceil(len(files)/cols)
sheet=Image.new("RGB",(cols*cw,rows*(ch+lh)),"#e6ece2")
draw=ImageDraw.Draw(sheet)
for i,name in enumerate(files):
    image=Image.open(root/name).convert("RGBA")
    x=(i%cols)*cw;y=(i//cols)*(ch+lh)
    image.thumbnail((cw-20,ch-20),Image.Resampling.LANCZOS)
    tile=Image.new("RGBA",(cw-20,ch-20),"#cddcc8")
    tile.alpha_composite(image,((tile.width-image.width)//2,(tile.height-image.height)//2))
    sheet.paste(tile.convert("RGB"),(x+10,y+10))
    draw.text((x+10,y+ch+4),f"{name} [{Image.open(root/name).size}]",fill="#233323")
out=root/"final-sprite-preview.jpg"
sheet.save(out,quality=90)
print(f"Generated preview for {len(files)} normalized sprite outputs: {out}")
