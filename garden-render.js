// Unzoomed Canvas coordinates relative to the contact point.
const GardenRender = (() => {
  function pose(a,still){
    const w=a.weights,t=still?0:a.time;
    const walk=still?0:w.walk;
    const step=walk*Math.sin(a.phase);
    const sit=w.sit+w.pet+w.watch+w.drink;
    const reach=w.stretch*(.8+.2*Math.sin(t*3));
    const bounce=still?0:w.play*Math.abs(Math.sin(t*6));
    const dip=w.drink*(8+Math.sin(8*t)*2)+w.sniff*(9+Math.sin(t*6)*1.6)+reach*7;
    return {dx:Math.cos(a.angle),dy:Math.sin(a.angle),step,sit,reach,bounce,dip,walk,
      rise:Math.abs(step)*1.5+bounce*7+Math.sin(t*2)*.45,
      ear:(w.watch*2+w.pet+1)*Math.pow(Math.max(0,Math.cos(3*t)),10)*(still?0:1),
      blink:!still&&t%5.9>5.68,tail:Math.sin(t*2.6)*(3+4*w.play+2*w.pet)};
  }
  function companion(ctx,cat,a,still,now) {
    const {dx,dy,step,sit,reach,bounce,dip,walk,rise,ear,blink,tail}=pose(a,still);
    const w=a.weights,cream="#fff6df",shadow="#dac8aa",ink="#495746";
    function oval(x,y,rx,ry,color){
      ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
    }
    ctx.save();
    oval(1,4,15+reach*3-bounce*2,5,"#37463040");
    const y=-9+3*sit+4*w.sleep-rise;
    const rump=-dx*(7+3*reach);
    const side=Math.cos(a.angle+Math.PI*.35);
    ctx.strokeStyle=shadow;ctx.lineWidth=4;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(rump,y);
    ctx.quadraticCurveTo(rump-14*dx+side*9,y-4+tail,
      rump-10*dx+side*7+tail+w.sleep*14,y-12+15*w.sleep+tail);
    ctx.stroke();
    // Diagonal pairs alternate. The stance foot travels backwards half a stride.
    function paws(flank){
      for(const leg of [-1,1]){
        const phase=(a.phase/(2*Math.PI)+(leg*flank>0?0:.5))%1;
        const stride=(phase<.5?.5-phase:phase-1)*22*walk;
        const lift=phase<.5?0:-Math.sin(phase*Math.PI*2)*4*walk;
        const front=leg>0;
        const along=leg*(7+reach*4-sit*2)*(1-w.sleep);
        const x=dx*along-dy*flank*4+dx*stride;
        const py=dy*along*.44+dx*flank*2+dy*stride-lift-bounce*(front?10:4);
        const rootX=dx*(leg*6-1)-dy*flank*3;
        const rootY=y+dy*leg*2;
        const bend=(front?-1:1)*(2+lift*.55);
        const color=flank<0?shadow:cream;
        ctx.lineWidth=front?4.2:5;
        ctx.strokeStyle=color;
        ctx.beginPath();ctx.moveTo(rootX,rootY);
        ctx.quadraticCurveTo((rootX+x)/2+dx*bend,(rootY+py)/2+dy*bend*.5,x,py);
        ctx.stroke();
        oval(x,py,3.1,2,color);
      }
    }
    paws(-1);
    function body(){
      oval(-dx*3,y,11+Math.abs(dx)*2+reach*3+3*w.sleep,9+sit*2-w.sleep,cream);
      oval(-dx*3,y+4,8,3,"#efdec3");
    }
    const away=dy<-.4;
    if(!away)body();
    paws(1);
    const hx=dx*(8+walk*2+reach*5)+w.pet*Math.sin(a.time*5)*2-6*w.sleep;
    const hy=y-9+dy*5+dip+5*w.sleep-2*w.pet;
    for(const sign of [-1,1]){
      ctx.beginPath();ctx.moveTo(hx+sign*9,hy);
      ctx.lineTo(hx+sign*(7+ear),hy-12+ear+3*w.sleep);
      ctx.lineTo(hx+sign,hy-5);ctx.fillStyle=cream;ctx.fill();
      if(!away)oval(hx+sign*6,hy-6+ear,1.7,2.3,"#e8a69a");
    }
    oval(hx,hy,10,8.5,cream);
    if(away)body();
    else{
      const closed=blink?1:Math.min(1,w.sleep+w.pet*.85);
      for(const eye of [-1,1])oval(hx+dx*3+eye*3.7,hy,1.2+closed*.6,1.7-closed*1.2,ink);
      oval(hx+dx*4,hy+3,1.7,1.1,ink);
    }
    if(cat.heartUntil>now){
      ctx.fillStyle="#ac5267";ctx.font="bold 16px serif";ctx.fillText("♥",12,-34);
    }
    ctx.restore();
  }
  function light(hour) {
    if(hour<5||hour>=21)return ["night","rgba(35,47,83,.27)"];
    if(hour<11)return ["morning","rgba(255,228,161,.09)"];
    if(hour<17)return ["day",null];
    return ["evening","rgba(221,128,75,.15)"];
  }
  return {pose,companion,light};
})();
