// Small, non-interactive overlays. All coordinates are relative to a ground anchor.
const GardenFeedback = (() => {
  function draw(ctx,kind,progress,still){
    const t=still?.55:Math.min(1,Math.max(0,progress));
    const arc=Math.sin(Math.PI*t);
    function line(color,width,...points){
      ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;
      ctx.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
      ctx.stroke();
    }
    function dot(x,y,w,h,color,r=0){
      ctx.beginPath();ctx.fillStyle=color;ctx.ellipse(x,y,w,h,r,0,2*Math.PI);ctx.fill();
    }
    ctx.lineCap="round";ctx.lineJoin="round";
    ctx.globalAlpha=still?1:Math.min(1,(1-t)*4);
    const ink="#40503e",gold="#ffdf83",leaf="#739140";
    if(kind==="hoe"){
      const y=-21+20*arc;
      line("#8c562f",4,2,y,19,y-23);
      line("#536362",6,-5,y-3,6,y+1);
      for(let i=-2;i<=2;i++)dot(i*7*arc,4-i*i*arc*2,2,2,"#754931");
    }else if(kind==="seed"){
      dot(0,-28+30*Math.min(1,2*t),3,5,gold,.6);
      for(const side of [-1,1])dot(side*6*arc,-4,6*arc,3,leaf,side*-.45);
    }else if(kind==="water"){
      line("#526e77",4,20,-35,18,-23,7,-28);
      dot(20,-29,6,7,"#84bbcf");
      for(let i=-1;i<=1;i++)dot(-2+i*8,-24+24*((t+i*.15+1)%1),2,4,"#b7f5ff");
    }else if(kind==="harvest"){
      for(let i=-1;i<=1;i++){
        const y=-8-32*t+i*i*6;
        dot(i*12*arc,y,5,8,leaf,.55);
        line(gold,1,i*12*arc-3,y+4,i*12*arc+3,y-4);
      }
    }else if(kind==="discover"){
      const y=-42-8*arc;
      for(let i=0;i<5;i++)dot(Math.sin(i*1.257)*7,y+Math.cos(i*1.257)*7,4,4,"#fff6dc");
      dot(0,y,4,4,gold);
    }else if(kind==="gate"){
      for(const side of [-1,1]){
        line(gold,4,side*18,-30,side*(17*arc+1),-23-15*arc);
        dot(side*(6+22*t),-45-arc*9,3,6,leaf,side*arc);
      }
    }else if(kind==="undo"){
      const x=9-17*t;
      line(ink,4,12,-15,12,-27,x,-27,x+5,-32);
      line(ink,4,x,-27,x+5,-22);
    }else if(kind==="move"){
      for(const d of [-1,1]){
        const x=d*(16+6*arc);
        line(ink,3,x-d*6,-16,x,-10,x-d*6,-4);
      }
    }else if(kind==="pet"){
      for(const d of [-1,1])line("#fff5d2",3,d*12,-29,d*19,-32-arc*5);
    }else{
      const y=kind==="remove"?-23*t:-18+18*arc;
      for(const d of [-1,1])line(gold,3,d*10,y+4,d*19,y+4,d*19,y-4);
    }
  }
  return {draw};
})();
