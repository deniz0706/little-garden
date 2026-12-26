// Local coordinates are unzoomed pixels relative to ground contact.
// Animation consumes simulation state and time without writing to either.
const GardenRender = (() => {
  function pose(cat, facing, stride, still) {
    const walking=cat.moving&&!still;
    const angle=(facing??2)*Math.PI/4;
    const sleep=cat.mood==="sleep", sit=["sit","drink","meow"].includes(cat.mood);
    const step=walking?Math.sin(stride):0;
    const bob=walking?Math.abs(step)*1.4:still?0:Math.sin(cat.phase)*.4;
    return {walking, sleep, sit, step, bob, dx:Math.cos(angle), dy:Math.sin(angle)};
  }
  function companion(ctx,cat,facing,stride,still,look,now) {
    const {walking,sleep,sit,step,bob,dx,dy}=pose(cat,facing,stride,still);
    const cream="#fff6df", shadow="#dac8aa", ink="#495746", pink="#d5948c";
    function oval(x,y,w,h,fill){
      ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();
    }
    function line(x,y,cx,cy,ex,ey,color,width){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
      ctx.moveTo(x,y);ctx.quadraticCurveTo(cx,cy,ex,ey);ctx.stroke();
    }
    ctx.save();ctx.lineCap="round";
    oval(2,4,15,5,"#37463040");
    if(sleep){
      oval(0,-5,17,10,cream);oval(-8,-10,9,8,cream);
      line(14,-5,14,6,-8,1,shadow,4);
      for(const x of [-12,-5])line(x-2,-10,x,-8,x+2,-10,ink,1.2);
    }else{
      const wag=still?0:Math.sin(cat.phase*2)*4;
      const side=dx>.15?-1:1;
      const bodyY=(sit?-6:-8)-bob;
      line(7*side,bodyY,22*side,-7+wag,(15+wag)*side,-21,cream,4);
      for(const leg of [-1,1])for(const flank of [-1,1]){
        const swing=step*leg*flank;
        const x=leg*dx*8-flank*dy*5+dx*swing*3;
        const y=leg*dy*3+flank*dx*2;
        oval(x,Math.min(1,y)-Math.max(0,swing)*3,3.4,3.4,flank<0?shadow:cream);
      }
      function body(){
        oval(-dx*3,bodyY,sit?12:11+Math.abs(dx)*2,sit?11:9+Math.abs(dy),cream);
        oval(-dx*3,bodyY+5,8,3,"#efdec3");
      }
      const away=dy<-.4;
      if(!away)body();
      const hx=dx*(walking?10:7),hy=bodyY-9+dy*5+(cat.mood==="drink"?6:0);
      for(const ear of [-1,1]){
        ctx.beginPath();ctx.moveTo(hx+ear*9,hy);
        ctx.lineTo(hx+ear*8,hy-12);ctx.lineTo(hx+ear,hy-5);ctx.fillStyle=cream;ctx.fill();
        if(!away)oval(hx+ear*6,hy-6,1.7,2.3,pink);
      }
      oval(hx,hy,10,8.5,cream);
      if(away)body();
      else{
        const blink=!still&&!walking&&now%5900<220;
        for(const eye of [-1,1]){
          const x=hx+dx*3+eye*3.7+look;
          oval(x,hy,blink?1.8:1.2,blink?.5:1.7,ink);
        }
        oval(hx+dx*4,hy+3,1.7,1.1,pink);
      }
    }
    if(cat.heartUntil>now){
      ctx.fillStyle="#ac5267";ctx.font="bold 16px serif";ctx.textAlign="center";
      ctx.fillText("♥",12,-34);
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
