// Optional local art adapter. An empty registry performs no I/O.
// Install complete clips atomically, keeping the procedural pass on any miss.
const GardenAtlas = (() => {
  let registry=new Map(),revision=0;
  function install(image,clips){
    const next=new Map();
    for(const [name,clip] of Object.entries(clips)){
      const {frames,ms,scale=1,shadow}=clip;
      if(!Number.isFinite(ms)||ms<=0||!Number.isFinite(scale)||scale<=0||
         !Array.isArray(frames)||!frames.length)throw Error("Invalid clip: "+name);
      if(shadow&&(!Array.isArray(shadow)||shadow.length!==2||!shadow.every(n=>Number.isFinite(n)&&n>0)))throw Error("Invalid shadow");
      const rects=frames.map(rect=>{
        if(!Array.isArray(rect)||rect.length!==6||!rect.every(Number.isFinite))throw Error("Invalid rectangle");
        const [x,y,w,h,ax,ay]=rect;
        if(x<0||y<0||w<=0||h<=0||x+w>image.width||y+h>image.height||
          ax<0||ay<0||ax>w||ay>h)throw Error("Outside sheet: "+name);
        return rect.slice();
      });
      next.set(name,{image,frames:rects,ms,scale,shadow:shadow?.slice()});
    }
    for(const name of next.keys()){
      if(/\.(front|rear)$/.test(name)&&!next.has(name.replace(/\.(front|rear)$/,name.endsWith(".front")?".rear":".front")))
        throw Error("Incomplete split: "+name);
    }
    registry=next;
  }
  async function load(path,clips){
    const ticket=++revision;
    try{
      if(!/^\.\/assets\/[\w/-]+\.(png|webp)$/.test(path))return false;
      const image=new Image();
      image.src=path;
      await image.decode();
      if(ticket!==revision)return false;
      install(image,clips);
      return true;
    }catch{return false}
  }
  function paint(ctx,key,p,z,elapsed,phase){
    const clip=registry.get(key);
    if(!clip)return false;
    const {image,frames,ms,scale,shadow}=clip;
    const index=phase==null?Math.floor(elapsed/ms):Math.floor(phase*frames.length);
    const [x,y,w,h,ax,ay]=frames[index%frames.length];
    const size=z/scale;
    ctx.save();
    try{
      if(shadow){
        ctx.fillStyle="#37463040";ctx.beginPath();
        ctx.ellipse(p.x,p.y+4*z,shadow[0]*z,shadow[1]*z,0,0,2*Math.PI);ctx.fill();
      }
      ctx.drawImage(image,x,y,w,h,p.x-ax*size,p.y-ay*size,w*size,h*size);
      return true;
    }catch{return false}
    finally{ctx.restore()}
  }
  function direction(angle){return (Math.round(angle*4/Math.PI)%8+8)%8}
  // Pilot art: one painted view and its mirrored counterpart. Missing directions,
  // behaviors and decode failures deliberately use the existing procedural rig.
  function loadPilot(){
    const clips={};
    for(const [directions,row] of [[[0,1],0],[[3,4],1]]){
      const frame=i=>[i*96,row*96,96,96,48,76];
      for(const d of directions){
        clips["cat.idle."+d]={frames:[frame(0)],ms:180,scale:2,shadow:[15,5]};
        clips["cat.walk."+d]={frames:[1,2,3,4,5,6].map(frame),ms:80,scale:2,shadow:[15,5]};
      }
    }
    return load("./assets/cat-pilot.webp",clips);
  }
  return {install,load,loadPilot,paint,direction,has:key=>registry.has(key)};
})();
