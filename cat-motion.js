// Ground travel is simulated in fixed 33 ms ticks. Drawing never advances the clock.
const CatMotion = (() => {
  const tau=2*Math.PI;
  const clips=["idle","walk","sit","sleep","stretch","drink","play","sniff","pet","watch"];
  function state(cat,visitor,now,sniffUntil){
    if(cat.moving)return "walk";
    if(visitor?.until>now)return "watch";
    if(cat.mood==="meow")return "pet";
    if(cat.mood==="leap")return "play";
    if(cat.mood==="sit"&&sniffUntil>now)return "sniff";
    return clips.includes(cat.mood)?cat.mood:"idle";
  }
  function create(){
    return {angle:Math.PI/2,phase:0,time:0,age:0,clip:"idle",previous:"idle",
      weights:Object.fromEntries(clips.map(name=>[name,Number(name==="idle")]))};
  }
  function advance(a,dx,dy,clip,dt,look){
    const distance=Math.hypot(dx,dy);
    const target=distance>0?Math.atan2(dy,dx):look;
    if(Number.isFinite(target)){
      const turn=target-a.angle;
      a.angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*11));
    }
    a.phase=(a.phase+distance*tau/22)%tau;
    a.time+=dt;
    if(a.clip!==clip){a.previous=a.clip;a.clip=clip;a.age=0}
    a.age+=dt;
    for(const name of clips){
      const rate=name==="sleep"?4:name==="walk"?15:9;
      a.weights[name]+=(Number(name===clip)-a.weights[name])*(1-Math.exp(-dt*rate));
    }
  }
  function timeline(){
    let prior, remainder=0;
    return {
      resume(now){prior=now;remainder=0},
      frame(now,step){
        remainder+=Math.max(0,Math.min(198,now-prior));
        prior=now;
        while(remainder>=33){step();remainder-=33}
      }
    };
  }
  function still(clip){
    const a=create();a.clip=clip;a.weights.idle=0;a.weights[clip]=1;
    return a;
  }
  function travel(c,navigation,isCatWalkableAt,reroute,now){
    if(navigation.targetX!==c.targetX||navigation.targetY!==c.targetY){navigation.route=[];navigation.targetX=c.targetX;navigation.targetY=c.targetY}
    if(navigation.route.length&&Math.hypot(navigation.route[0].x-c.x,navigation.route[0].y-c.y)<.12)navigation.route.shift();
    const waypoint=navigation.route[0]||{x:c.targetX,y:c.targetY};
    const dx=waypoint.x-c.x,dy=waypoint.y-c.y,dist=Math.hypot(dx,dy);
    if(dist>.08){
      const step=Math.min(dist,.018),nx=c.x+dx/dist*step,ny=c.y+dy/dist*step;
      const remainsInCurrentTile=Math.round(nx)===Math.round(c.x)&&Math.round(ny)===Math.round(c.y);
      if(isCatWalkableAt(nx,ny,c.targetX,c.targetY)||remainsInCurrentTile){
        c.x=nx;c.y=ny;c.moving=true;
      }
      else{
        const route=reroute();
        if(route){
          c.targetX=route.destination.x;c.targetY=route.destination.y;
          navigation.targetX=c.targetX;navigation.targetY=c.targetY;
          navigation.route=route.path;
          if(!navigation.route.length){c.moving=false;c.nextMoodAt=now+3500}
          else c.moving=true;
        }else{c.moving=false;c.targetX=c.x;c.targetY=c.y;navigation.route=[];navigation.targetX=c.targetX;navigation.targetY=c.targetY;c.nextMoodAt=now+3500}
      }
    }else{c.moving=false;c.mood="idle";c.nextMoodAt=now+5000+Math.random()*9000}
  }
  return {travel,create,advance,state,timeline,still,clips};
})();
