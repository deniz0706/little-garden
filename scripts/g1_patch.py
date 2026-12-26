from pathlib import Path

p = Path('app.js')
s = p.read_text(encoding='utf-8')

def insert(anchor, text, before=True):
    global s
    assert s.count(anchor) == 1, anchor
    s = s.replace(anchor, text + anchor if before else anchor + text)

RIPPLE = '''  // G1: runtime-only pond ripples. Never saved, no reward.
  const POND={x:3.5,y:7.3},RIPPLE_MS=900,RIPPLE_MAX=4;
  let pondRipples=[];
  function isPondWaterAt(px,py){
    const p=worldToScreen(POND.x,POND.y),z=state.camera.zoom;
    const dx=(px-p.x)/(44*z),dy=(py-(p.y-2*z))/(19*z);
    if(dx*dx+dy*dy>1)return false;
    const b=worldToScreen(4.45,7.35);
    return !(Math.abs(px-b.x)<=37*z&&py>=b.y-30*z&&py<=b.y+10*z);
  }
  function tapPond(px,py){
    if(!isPondWaterAt(px,py))return false;
    const p=worldToScreen(POND.x,POND.y),z=state.camera.zoom;
    pondRipples.push({dx:(px-p.x)/z,dy:(py-p.y)/z,at:Date.now()});
    if(pondRipples.length>RIPPLE_MAX)pondRipples.shift();
    playSound("water");draw();
    if(reducedMotion)setTimeout(draw,RIPPLE_MS+20);
    return true;
  }
  function drawPondRipples(){
    const now=Date.now();
    pondRipples=pondRipples.filter(r=>now-r.at<RIPPLE_MS);
    if(!pondRipples.length)return;
    const p=worldToScreen(POND.x,POND.y),z=state.camera.zoom;
    ctx.save();
    ctx.beginPath();ctx.ellipse(p.x,p.y-2*z,44*z,19*z,0,0,Math.PI*2);ctx.clip();
    for(const r of pondRipples){
      const t=reducedMotion?0.45:(now-r.at)/RIPPLE_MS;
      ctx.strokeStyle="rgba(240,252,246,"+(0.85*(1-t))+")";ctx.lineWidth=1.5*z;
      ctx.beginPath();ctx.ellipse(p.x+r.dx*z,p.y+r.dy*z,(4+16*t)*z,(2+7*t)*z,0,0,Math.PI*2);ctx.stroke();
    }
    ctx.restore();
  }
'''

insert('  function bridge(x,y){', RIPPLE)
insert('pond(3.5,7.3);', 'drawPondRipples();', before=False)
insert('else{const tile=nearestTile(px,py);if(tile){interact(', 'else if(tapPond(px,py)){}\n    ')
p.write_text(s, encoding='utf-8')
