(async () => {
  "use strict";
  const canvas=document.getElementById("garden"),ctx=canvas.getContext("2d");
  const $=id=>document.getElementById(id);
  function safeStorageGet(name){try{return window.localStorage.getItem(name)}catch{return null}}
  function safeStorageSet(name,value){try{window.localStorage.setItem(name,value);return true}catch{return false}}
  const TILE_W=76,TILE_H=38,MAP_W=15,MAP_H=15;
  const DECORATIONS=[{name:"Saksı",icon:"🪴",cost:0},{name:"Ahşap bank",icon:"🪑",cost:8,catAction:"sit"},{name:"Bahçe feneri",icon:"🏮",cost:6},{name:"Basamak taşı",icon:"🪨",cost:3},{name:"Kedi yatağı",icon:"🧺",cost:12,catAction:"sleep"},{name:"Yün top",icon:"🧶",cost:10,catAction:"play"},{name:"Su kabı",icon:"🥣",cost:8,catAction:"drink"}];
  const FLOWERS=[{name:"Lale",color:"#e9a5aa",hours:4,cost:2},{name:"Papatya",color:"#fff1d4",hours:6,cost:3},{name:"Lavanta",color:"#aa92c4",hours:8,cost:4},{name:"Gül",color:"#d98591",hours:12,cost:5},{name:"Şakayık",color:"#edb3c1",hours:18,cost:7},{name:"Ortanca",color:"#91a9d4",hours:24,cost:8}];
  const COLLECTION_MILESTONES=[{id:"first-bloom",title:"İlk keşif",description:"Bir çiçek türünü keşfet.",required:1,reward:2},{id:"colorful-garden",title:"Renkli bahçe",description:"Üç farklı çiçek türü keşfet.",required:3,reward:8},{id:"spring-keeper",title:"Bahar koleksiyoncusu",description:"Altı türün tamamını keşfet.",required:6,reward:16}];
  const WORLD_DISCOVERIES=[{id:"first-purr",title:"İlk mırlama",description:"Kedinle ilk kez sevgi dolu bir an paylaştın.",icon:"♡"},{id:"flower-visit",title:"Çiçek meraklısı",description:"Kedin bahçedeki bir çiçeği ziyaret etti.",icon:"🌼"},{id:"butterfly-play",title:"Kelebek arkadaşı",description:"Kedin bahçeye gelen kelebeği fark etti.",icon:"🦋"},{id:"bed-nap",title:"Güvenli köşe",description:"Kedin yatağında dinlendi.",icon:"🧺"},{id:"yarn-play",title:"Yün topun peşinde",description:"Kedin yün topuyla oynadı.",icon:"🧶"},{id:"water-bowl",title:"Bir yudum",description:"Kedin su kabını ziyaret etti.",icon:"🥣"},{id:"rain-shelter",title:"Yağmur molası",description:"Kedin yağmurda sığınağa geçti.",icon:"☔"},{id:"lantern-rest",title:"Fenerin altında",description:"Kedin ışıkla çevrili bankta bir süre dinlendi.",icon:"✧"}];
  const HOME_GARDEN_PLOT_TILES=[[5,10],[6,10],[7,10],[8,10],[5,11],[6,11],[7,11],[8,11],[5,12],[6,12],[7,12],[8,12]];
  const MEADOW_PLOT_TILES=[[6,3],[7,3],[8,3]];
  const RESERVED_DECOR_AREAS=[[2,5,6,9],[6,10,4,6],[10,13,2,4],[5,7,7,8],[11,13,7,9],[2,3,10,12],[4,4,11,12],[9,11,10,12],[5,9,9,9],[10,10,8,9]];
  // Artwork is intentionally procedural in this gameplay-first phase.
  const state={camera:{x:0,y:0,zoom:1},tool:"select",plots:{},leaves:0,cat:{x:7.3,y:7.2,phase:0,targetX:7.3,targetY:7.2,moving:false,pets:0,heartUntil:0},weather:"sunny",catName:"",letterOpened:false,seedInventory:[2,2,1,0,0,0],selectedSeed:0,discoveredFlowers:[],claimedMilestones:[],decorInventory:[1,0,0,0,0,0,0],selectedDecor:0,decorations:[],worldDiscoveries:[],pendingDecorationMove:null,decorationPreview:null,toastTimer:0};
  const ONBOARDING_KEY="little-garden-onboarding-v1";
  let onboardingStep="inactive";
  function getOnboardingHint(step,tool){if(step==="soil")return tool==="hoe"?"1/2 · Hazır bir ekim yatağına dokunarak toprağı hazırla.":"Önce Toprak aracını seç, sonra bahçedeki ekim yataklarından birine dokun. Sürükleyerek gezebilir, iki parmağınla yakınlaştırabilirsin.";if(step==="seed")return tool==="seed"?"2/2 · Hazırladığın toprağa dokunarak ilk tohumunu ek.":"Şimdi Tohum aracını seç ve hazırladığın toprağa dokun.";if(step==="done")return "İlk çiçeğin ekildi! Büyürken sulayabilir, kedini sevebilir ve bahçenin solundaki posta kutusunda mektubunu keşfedebilirsin. ♡";return "";}
  function getNextOnboardingStep(step,action){if(step==="soil"&&action==="soil-prepared")return "seed";if(step==="seed"&&action==="seed-planted")return "done";return step;}
  function renderOnboardingHint(){if(onboardingStep==="inactive")return;$("hint-text").textContent=getOnboardingHint(onboardingStep,state.tool);$("hint-dismiss").hidden=false;$("hint").classList.remove("hide");$("hint").classList.add("onboarding");}
  function advanceOnboarding(action){const next=getNextOnboardingStep(onboardingStep,action);if(next===onboardingStep)return;onboardingStep=next;try{localStorage.setItem(ONBOARDING_KEY,onboardingStep)}catch(error){}renderOnboardingHint();}
  function beginOnboarding(isFirstRun){let saved=null;try{saved=localStorage.getItem(ONBOARDING_KEY)}catch(error){}if(isFirstRun&&!saved){saved="soil";try{localStorage.setItem(ONBOARDING_KEY,saved)}catch(error){}}onboardingStep=saved==="soil"||saved==="seed"?saved:"inactive";if(!isFirstRun)renderOnboardingHint();}
  function dismissOnboarding(){onboardingStep="inactive";try{localStorage.setItem(ONBOARDING_KEY,"done")}catch(error){}$("hint").classList.add("hide");$("hint").classList.remove("onboarding");$("hint-dismiss").hidden=true;}
  let catVisitorReaction=null,catVisitorTarget=null;
  const key=(x,y)=>x+","+y;
  const iso=(x,y)=>({x:(x-y)*TILE_W/2,y:(x+y)*TILE_H/2});
  let canvasPixelRatio=1;
  let viewSize=null,keyboardCell=null,actionMarker=null,markerTimer;
  function centerCamera(){
    return cameraForPinch({x:(MAP_W-1)/2,y:(MAP_H-1)/2},{x:canvas.clientWidth/2,y:canvas.clientHeight/2},1);
  }
  function resize(){
    const r=canvas.getBoundingClientRect();
    if(!r.width||!r.height)return;
    activePointers.clear();gesture=null;state.decorationPreview=null;
    if(viewSize)state.camera.y+=(canvas.clientHeight-viewSize.height)*.07;
    else state.camera=centerCamera();
    viewSize={height:canvas.clientHeight};
    canvasPixelRatio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(r.width*canvasPixelRatio);canvas.height=Math.round(r.height*canvasPixelRatio);
    ctx.setTransform(canvasPixelRatio,0,0,canvasPixelRatio,0,0);
    clampCamera(state.camera);draw()
  }
  canvas.projectGardenPoint=(x,y,offsetY=0)=>{
    const point=worldToScreen(x,y);
    return {x:point.x,y:point.y+offsetY*state.camera.zoom};
  };
  function roundRect(x,y,w,h,r,fill){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill()}
  function diamond(x,y,w,h,fill,stroke){ctx.beginPath();ctx.moveTo(x,y-h/2);ctx.lineTo(x+w/2,y);ctx.lineTo(x,y+h/2);ctx.lineTo(x-w/2,y);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
  function ellipse(x,y,rx,ry,fill){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
  function worldToScreen(x,y){const p=iso(x,y),w=canvas.clientWidth,h=canvas.clientHeight,z=state.camera.zoom;return{x:p.x*z+state.camera.x+w/2,y:p.y*z+state.camera.y+h*.43}}
  function screenToWorld(px,py){
    const w=canvas.clientWidth,h=canvas.clientHeight,z=state.camera.zoom;
    const sx=(px-state.camera.x-w/2)/z,sy=(py-state.camera.y-h*.43)/z;
    const a=sx/(TILE_W/2),b=sy/(TILE_H/2);
    return{x:(a+b)/2,y:(b-a)/2};
  }
  function cameraForPinch(anchor,midpoint,zoom){
    const p=iso(anchor.x,anchor.y),w=canvas.clientWidth,h=canvas.clientHeight;
    return{x:midpoint.x-w/2-p.x*zoom,y:midpoint.y-h*.43-p.y*zoom,zoom};
  }
  // All render depths use the ground-contact cell, never the top of a tall prop.
  function clampCamera(camera,viewportWidth=canvas.clientWidth,viewportHeight=canvas.clientHeight){
    const zoom=Math.max(.65,Math.min(1.5,Number.isFinite(camera.zoom)?camera.zoom:1));
    const minWorldX=-(MAP_H-1)*TILE_W/2-TILE_W/2;
    const maxWorldX=(MAP_W-1)*TILE_W/2+TILE_W/2;
    const minWorldY=-TILE_H/2;
    const maxWorldY=((MAP_W-1)+(MAP_H-1))*TILE_H/2+TILE_H/2;
    const mapWidth=(maxWorldX-minWorldX)*zoom;
    const mapHeight=(maxWorldY-minWorldY)*zoom;
    let minX,maxX,minY,maxY;
    if(mapWidth<=viewportWidth){
      minX=-viewportWidth/2-minWorldX*zoom;
      maxX=viewportWidth/2-maxWorldX*zoom;
    }else{
      minX=viewportWidth/2-maxWorldX*zoom;
      maxX=-viewportWidth/2-minWorldX*zoom;
    }
    const verticalOrigin=viewportHeight*.43;
    if(mapHeight<=viewportHeight){
      minY=-verticalOrigin-minWorldY*zoom;
      maxY=viewportHeight-verticalOrigin-maxWorldY*zoom;
    }else{
      minY=viewportHeight-verticalOrigin-maxWorldY*zoom;
      maxY=-verticalOrigin-minWorldY*zoom;
    }
    camera.zoom=zoom;
    camera.x=Math.max(minX,Math.min(maxX,Number.isFinite(camera.x)?camera.x:0));
    camera.y=Math.max(minY,Math.min(maxY,Number.isFinite(camera.y)?camera.y:0));
    return camera;
  }
  // Shared 2.5D contract: logical ground anchors drive depth; visual height never does.
  const RENDER_LAYER=Object.freeze({WORLD:10,FOREGROUND:20,UI:30});
  function worldDepth(x,y){return x+y}
  function createWorldRenderItem(x,y,order,render,sequence=0,options={}){
    if(!Number.isFinite(x)||!Number.isFinite(y))throw new TypeError("Render anchors must be finite world coordinates.");
    if(typeof render!=="function")throw new TypeError("A render item needs a draw callback.");
    const anchor={x,y};
    return{
      anchor,
      visualBounds:options.visualBounds||{left:-72,right:72,top:-125,bottom:45},
      hitBounds:options.hitBounds||null,
      occlusion:options.depthOffset<0?"rear":options.depthOffset>0?"front":"body",
      depth:worldDepth(anchor.x,anchor.y)+(Number.isFinite(options.depthOffset)?options.depthOffset:0),
      secondary:anchor.x-anchor.y+(Number.isFinite(options.secondaryOffset)?options.secondaryOffset:0),
      layer:Number.isFinite(options.layer)?options.layer:RENDER_LAYER.WORLD,
      order:Number.isFinite(order)?order:0,
      sequence,
      render,
      renderShadow:typeof options.renderShadow==="function"?options.renderShadow:null
    };
  }
  function sortWorldRenderQueue(queue){
    return queue.sort((a,b)=>
      a.depth-b.depth||
      a.secondary-b.secondary||
      (a.layer??RENDER_LAYER.WORLD)-(b.layer??RENDER_LAYER.WORLD)||
      a.order-b.order||
      (a.sequence??0)-(b.sequence??0)
    );
  }
  function catGroundDepthAnchor(cat){return{x:cat.x,y:cat.y+4/(TILE_H/2)}}
  function tile(x,y,color){const p=worldToScreen(x,y);diamond(p.x,p.y,TILE_W*state.camera.zoom,TILE_H*state.camera.zoom,color,"#819b7040")}
  function drawProceduralFlower(x,y,type=0,scale=1,stage=4){
    const p=worldToScreen(x,y),s=scale*state.camera.zoom,c=FLOWERS[type].color;
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(s,s);
    ellipse(2,4,9,3,"#4c664c44");
    if(stage===0){ellipse(0,0,4,2.5,"#efd19a");ctx.restore();return}
    const h=[0,5,11,17,21][stage]+(type===2?5:0);
    ctx.strokeStyle="#487249";ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(0,3);ctx.quadraticCurveTo(-2,-h/2,0,-h);ctx.stroke();
    ellipse(-4,-h*.4,5,2.2,"#64874c");ellipse(4,-h*.65,4,2.5,"#84aa5d");
    ctx.translate(0,-h);
    if(stage<4)ellipse(0,0,3,stage+2,stage===3?c:"#8eae79");
    else if(type===0){
      for(const dx of [-4,0,4])ellipse(dx,Math.abs(dx)*.4,3.8,7,c);
    }else if(type===2){
      for(let i=0;i<7;i++)ellipse((i%2?1:-1)*2,6-i*2.5,3,2.7,i%2?c:"#8069a7");
    }else{
      const n=[0,9,0,6,12,15][type];
      for(let i=0;i<n;i++){
        const angle=i*2*Math.PI/n,r=type===3?i:5+(i%2)*2;
        ellipse(Math.cos(angle)*r,Math.sin(angle)*r*.75,type===1?2.6:4,type===4?6:3,
          type===5&&i%2?"#b7d0f0":type===4&&i%2?"#da96ae":c);
      }
      ellipse(0,0,3.5,3,["","#dda83f","","#a94661","#f8ced5","#cce3f5"][type]);
    }
    ctx.restore();
  }
  function flower(x,y,type=0,scale=1,stage=4){drawProceduralFlower(x,y,type,scale,stage)}
  function drawProceduralTreeRear(x,y){
    const p=worldToScreen(x,y),z=state.camera.zoom;
    ellipse(p.x,p.y+5*z,17*z,7*z,"#657e5a55");
    ctx.fillStyle="#987b59";ctx.fillRect(p.x-3*z,p.y-35*z,6*z,39*z);
    ctx.save();ctx.beginPath();ctx.rect(p.x-25*z,p.y-70*z,50*z,27*z);ctx.clip();
    ellipse(p.x,p.y-43*z,21*z,23*z,"#7d9b70");
    ellipse(p.x-12*z,p.y-37*z,13*z,15*z,"#91aa7f");
    ellipse(p.x+11*z,p.y-48*z,13*z,15*z,"#6f9167");
    ctx.restore();
  }
  function drawProceduralTreeFront(x,y){
    const p=worldToScreen(x,y),z=state.camera.zoom;
    ctx.save();ctx.beginPath();ctx.rect(p.x-25*z,p.y-44*z,50*z,26*z);ctx.clip();
    ellipse(p.x,p.y-43*z,21*z,23*z,"#6f9167");
    ellipse(p.x-12*z,p.y-37*z,13*z,15*z,"#91aa7f");
    ellipse(p.x+11*z,p.y-48*z,13*z,15*z,"#7d9b70");
    ctx.restore();
  }
  function enqueueSplitProp(enqueue,x,y,order,drawRear,drawFront,depthOffset=0.45){
    enqueue(x,y,order,()=>drawRear(x,y),{depthOffset:-depthOffset});
    enqueue(x,y,order+0.01,()=>drawFront(x,y),{depthOffset});
  }
  function enqueueSplitTree(enqueue,x,y,order){enqueueSplitProp(enqueue,x,y,order,drawProceduralTreeRear,drawProceduralTreeFront)}
  function enqueueSplitMailbox(enqueue,x,y,order){enqueueSplitProp(enqueue,x,y,order,drawProceduralMailboxRear,drawProceduralMailboxFront)}
  function enqueueSplitBirdhouse(enqueue,x,y,order){enqueueSplitProp(enqueue,x,y,order,drawProceduralBirdhouseRear,drawProceduralBirdhouseFront)}
  function enqueueSplitGardenSign(enqueue,x,y,order){enqueueSplitProp(enqueue,x,y,order,drawProceduralGardenSignRear,drawProceduralGardenSignFront)}
  function enqueueSplitGardenArch(enqueue,x,y,order){enqueueSplitProp(enqueue,x,y,order,drawProceduralGardenArchRear,drawProceduralGardenArchFront)}
  function drawProceduralHouseRear(x,y){
    const p=worldToScreen(x,y),z=state.camera.zoom;
    ellipse(p.x+7*z,p.y+8*z,61*z,18*z,"#637c5950");
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);
    ctx.fillStyle="#c3ac8e";ctx.beginPath();ctx.moveTo(38,3);ctx.lineTo(62,-10);ctx.lineTo(62,-78);ctx.lineTo(38,-65);ctx.fill();
    ctx.fillStyle="#945949";ctx.beginPath();ctx.moveTo(0,-105);ctx.lineTo(21,-117);ctx.lineTo(69,-76);ctx.lineTo(47,-63);ctx.fill();
    ctx.fillRect(23,-116,10,21);
    for(let i=0;i<3;i++)roundRect(-45+i*6,3+i*5,90-12*i,6,2,i%2?"#967459":"#b99570");
    ctx.restore();
    ctx.fillStyle="#b77d68";ctx.beginPath();ctx.moveTo(p.x-48*z,p.y-64*z);ctx.lineTo(p.x,p.y-105*z);ctx.lineTo(p.x+48*z,p.y-64*z);ctx.closePath();ctx.fill();
    ctx.fillStyle="#e9dfc8";ctx.fillRect(p.x-39*z,p.y-65*z,78*z,68*z);
  }
  function drawProceduralHouseFront(x,y){
    const p=worldToScreen(x,y),z=state.camera.zoom;
    ctx.fillStyle="#8e6257";ctx.fillRect(p.x-8*z,p.y-34*z,17*z,37*z);
    ctx.fillStyle=new Date().getHours()>=17||new Date().getHours()<6?"#ffdc91":"#9db6a0";ctx.fillRect(p.x-29*z,p.y-48*z,14*z,16*z);ctx.fillRect(p.x+17*z,p.y-48*z,14*z,16*z);
    ctx.strokeStyle="#fff8e8";ctx.lineWidth=2*z;ctx.strokeRect(p.x-29*z,p.y-48*z,14*z,16*z);ctx.strokeRect(p.x+17*z,p.y-48*z,14*z,16*z);
  }
  function enqueueSplitHouse(enqueue,x,y,order){
    enqueue(x,y,order,()=>drawProceduralHouseRear(x,y),{depthOffset:-0.4});
    enqueue(x,y,order+0.01,()=>drawProceduralHouseFront(x,y),{depthOffset:0.4});
  }
  // The same projected diamonds define shoreline clipping, bridge and hit tests.
  const RIPPLE_MS=900,RIPPLE_MAX=4;
  let pondRipples=[],rippleTimer;
  function isPondWaterAt(px,py){
    const cell=nearestTile(px,py);
    return !!cell&&classifyWorldTile(cell.x,cell.y)==="water";
  }
  function tapPond(px,py){
    if(!isPondWaterAt(px,py))return false;
    const now=Date.now(),point=screenToWorld(px,py);
    pondRipples=pondRipples.filter(r=>now-r.at<RIPPLE_MS).slice(1-RIPPLE_MAX);
    pondRipples.push({...point,at:now});
    playSound("water");draw();
    clearTimeout(rippleTimer);
    rippleTimer=setTimeout(()=>{pondRipples=[];if(!document.hidden)draw()},RIPPLE_MS+10);
    return true;
  }
  function drawPondRipples(now,z){
    for(const r of pondRipples){
      const age=now-r.at;
      if(age<0||age>=RIPPLE_MS)continue;
      const t=reducedMotion?.45:age/RIPPLE_MS,p=worldToScreen(r.x,r.y);
      ctx.strokeStyle="rgba(240,252,246,"+(.9*(1-t))+")";ctx.lineWidth=1.7*z;
      ctx.beginPath();ctx.ellipse(p.x,p.y,(4+18*t)*z,(2+9*t)*z,0,0,Math.PI*2);ctx.stroke();
    }
  }
  function drawProceduralPond(){
    const z=state.camera.zoom,now=Date.now();
    ctx.save();ctx.beginPath();
    for(const [x,y] of waterCells){
      const p=worldToScreen(x,y);
      ctx.moveTo(p.x,p.y-19*z);ctx.lineTo(p.x+38*z,p.y);
      ctx.lineTo(p.x,p.y+19*z);ctx.lineTo(p.x-38*z,p.y);ctx.closePath();
    }
    ctx.fillStyle="#80b6b6";ctx.fill();ctx.clip();
    for(const [x,y] of waterCells){
      const p=worldToScreen(x,y);
      for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
        if(inPond(x+dx,y+dy))continue;
        ctx.strokeStyle="#bcd5b6";ctx.lineWidth=9*z;ctx.beginPath();
        ctx.moveTo(p.x+38*(dx-dy)*z,p.y);ctx.lineTo(p.x,p.y+19*(dx+dy)*z);ctx.stroke();
      }
    }
    for(let i=0;i<2;i++){
      const p=worldToScreen(i?5:3,i?8:7);
      const drift=reducedMotion?0:Math.sin(now/2800+i)*10*z;
      ellipse(p.x+drift,p.y,8*z,2.8*z,"#537f8080");
      ellipse(p.x+drift+6*z,p.y-1*z,2*z,1.6*z,"#f2c094");
    }
    if(state.weather==="rainy"&&!reducedMotion){
      for(let i=0;i<4;i++){
        const p=worldToScreen(2+i%2,6+Math.floor(i/2)),t=(now/1100+i*.27)%1;
        ctx.strokeStyle="rgba(245,255,251,"+(1-t)+")";ctx.lineWidth=z;
        ctx.beginPath();ctx.ellipse(p.x,p.y,12*t*z,5*t*z,0,0,Math.PI*2);ctx.stroke();
      }
    }
    drawPondRipples(now,z);ctx.restore();
  }
  function bridge(y,front=false){
    const p=worldToScreen(4,y),z=state.camera.zoom;
    ctx.save();ctx.translate(p.x,p.y);ctx.transform(38*z,-19*z,38*z,19*z,0,0);
    if(!front){
      ctx.fillStyle="#755940";ctx.fillRect(-.51,-.48,1.02,.96);
      ctx.fillStyle="#ccaa7a";
      for(let i=0;i<5;i++)ctx.fillRect(-.49+i*.2,-.46,.17,.92);
    }
    ctx.restore();
    const side=front?.42:-.42;
    const a=worldToScreen(4+side,y-.5),b=worldToScreen(4+side,y+.5);
    ctx.strokeStyle="#79593f";ctx.lineWidth=3*z;ctx.beginPath();
    ctx.moveTo(a.x,a.y);ctx.lineTo(a.x,a.y-11*z);ctx.lineTo(b.x,b.y-11*z);ctx.lineTo(b.x,b.y);ctx.stroke();
  }
  function fern(x,y){const p=worldToScreen(x,y),z=state.camera.zoom;ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);ellipse(0,3,15,5,"#657e5a44");for(let i=0;i<5;i++){const a=-Math.PI/2+i*.42;ctx.strokeStyle="#66865d";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(Math.cos(a)*12,Math.sin(a)*13,Math.cos(a)*22,Math.sin(a)*24);ctx.stroke();for(let j=1;j<=3;j++){const px=Math.cos(a)*j*5,py=Math.sin(a)*j*6;ellipse(px-4,py,5,2,"#86a978");ellipse(px+4,py-2,5,2,"#6f9565")}}ctx.restore()}
  function mushroomCluster(x,y){const p=worldToScreen(x,y),z=state.camera.zoom;ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);ellipse(0,4,18,5,"#657e5a44");for(const [dx,dy,r,c] of [[-8,-7,7,"#c98278"],[5,-10,9,"#d69a83"],[13,-5,5,"#b77e72"]]){ctx.fillStyle="#f0e4cf";ctx.fillRect(dx-2,dy,4,10);ellipse(dx,dy,r,r*.55,c);ellipse(dx,dy-1,r*.5,1.5,"#f4d9bd")}ctx.restore()}
  function drawProceduralGardenArchRear(x,y){const p=worldToScreen(x,y),z=state.camera.zoom;ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);ctx.strokeStyle="#9a795c";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-28,4);ctx.lineTo(-28,-36);ctx.quadraticCurveTo(0,-70,28,-36);ctx.stroke();for(let i=-1;i<=1;i++)ellipse(i*16,-48-Math.abs(i)*5,5,4,"#d99b9b");ctx.restore()}
  function drawProceduralGardenArchFront(x,y){const p=worldToScreen(x,y),z=state.camera.zoom;ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);ctx.strokeStyle="#9a795c";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(28,-36);ctx.lineTo(28,4);ctx.stroke();ctx.restore()}
  function gardenGate(x,y){const p=worldToScreen(x,y),z=state.camera.zoom,open=isMeadowUnlocked();ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);ctx.fillStyle="#9a795c";ctx.fillRect(-27,-31,5,34);ctx.fillRect(22,-31,5,34);ctx.fillRect(-27,-31,54,5);
    roundRect(-28,-51,56,20,5,"#526c49");
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff9df";ctx.font="bold 12px system-ui";
    ctx.fillText("Çayır",-1,-41);ctx.fillStyle="#916747";
    if(open){ctx.save();ctx.translate(-24,-25);ctx.rotate(-.52);ctx.fillRect(-1,0,3,28);for(let y=-18;y<=8;y+=9)ctx.fillRect(-1,y,3,2);ctx.restore();ctx.save();ctx.translate(24,-25);ctx.rotate(.52);ctx.fillRect(-2,0,3,28);for(let y=-18;y<=8;y+=9)ctx.fillRect(-2,y,3,2);ctx.restore();ctx.fillStyle="#e9d9a9";ctx.beginPath();ctx.arc(0,-37,3,0,Math.PI*2);ctx.fill()}else{for(let i=-16;i<=16;i+=11)ctx.fillRect(i,-26,3,28)}ctx.restore()}
  function hasButterflyVisitor(){return new Set(state.discoveredFlowers||[]).size>=3}
  function butterflyPosition(at=reducedMotion?0:Date.now()){return{x:10.55+Math.sin(at/1500)*.42,y:4.15+Math.cos(at/1800)*.26}}
  function drawButterfly(x,y){const p=worldToScreen(x,y),z=state.camera.zoom,flap=(reducedMotion?0:Math.abs(Math.sin(Date.now()/125))*3*z);ctx.save();ctx.translate(p.x,p.y);
    const t=reducedMotion?0:Date.now(),vx=.42*Math.cos(t/1500)/1500,vy=-.26*Math.sin(t/1800)/1800;
    ctx.rotate(Math.atan2((vx+vy)/2,vx-vy)+Math.PI/2);ctx.translate(-p.x,-p.y);
    ellipse(p.x-5*z,p.y-4*z,5*z,4*z+flap,"#e8a7a1");ellipse(p.x+5*z,p.y-4*z,5*z,4*z+flap,"#e8a7a1");ellipse(p.x-4*z,p.y+2*z,3*z,3*z+flap*.55,"#e8c7a0");ellipse(p.x+4*z,p.y+2*z,3*z,3*z+flap*.55,"#e8c7a0");ctx.strokeStyle="#665d4d";ctx.lineWidth=1.5*z;ctx.beginPath();ctx.moveTo(p.x,p.y-5*z);ctx.lineTo(p.x,p.y+5*z);ctx.stroke();ctx.beginPath();ctx.moveTo(p.x,p.y-4*z);ctx.quadraticCurveTo(p.x-3*z,p.y-9*z,p.x-5*z,p.y-8*z);ctx.moveTo(p.x,p.y-4*z);ctx.quadraticCurveTo(p.x+3*z,p.y-9*z,p.x+5*z,p.y-8*z);ctx.stroke();ctx.restore()}
  function drawProceduralGardenSignRear(x,y){const p=worldToScreen(x,y),z=state.camera.zoom;ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);ctx.fillStyle="#8a6d53";ctx.fillRect(-2,-24,4,27);ctx.restore()}
  function drawProceduralGardenSignFront(x,y){const p=worldToScreen(x,y),z=state.camera.zoom;ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);roundRect(-18,-36,36,16,3,"#b88a65");ctx.fillStyle="#f7efdc";ctx.font="9px Georgia";ctx.textAlign="center";ctx.fillText("♡",0,-25);ctx.restore()}
  function drawProceduralBirdhouseRear(x,y){const p=worldToScreen(x,y),z=state.camera.zoom;ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);ellipse(0,4,10,4,"#657e5a44");ctx.fillStyle="#9a795c";ctx.fillRect(-2,-28,4,30);ctx.restore()}
  function drawProceduralBirdhouseFront(x,y){const p=worldToScreen(x,y),z=state.camera.zoom;ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);ctx.fillStyle="#c58e70";ctx.fillRect(-10,-30,20,17);ctx.fillStyle="#8e6257";ctx.beginPath();ctx.moveTo(-13,-30);ctx.lineTo(0,-42);ctx.lineTo(13,-30);ctx.closePath();ctx.fill();ellipse(0,-23,3,3,"#654f43");ctx.restore()}
  function drawProceduralMailboxRear(x,y){const p=worldToScreen(x,y),z=state.camera.zoom;ellipse(p.x,p.y+4*z,13*z,5*z,"#667c5b55");ctx.fillStyle="#7f6652";ctx.fillRect(p.x-2*z,p.y-18*z,4*z,20*z)}
  function drawProceduralMailboxFront(x,y){const p=worldToScreen(x,y),z=state.camera.zoom;roundRect(p.x-10*z,p.y-30*z,20*z,14*z,3*z,"#b77e6d");ctx.fillStyle="#e7c9a9";ctx.fillRect(p.x-7*z,p.y-25*z,14*z,2*z);ctx.fillStyle="#f0dfc5";ctx.fillRect(p.x+4*z,p.y-34*z,2*z,9*z);ctx.fillStyle="#d8a56e";ctx.beginPath();ctx.moveTo(p.x+5*z,p.y-34*z);ctx.lineTo(p.x+12*z,p.y-30*z);ctx.lineTo(p.x+5*z,p.y-27*z);ctx.fill()}
  function drawProceduralCat(){
    const c=state.cat,p=worldToScreen(c.x,c.y),z=state.camera.zoom,now=Date.now();
    const look=catVisitorReaction&&catVisitorReaction.until>now?Math.sign(catVisitorReaction.x-c.x):0;
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);
    GardenRender.companion(ctx,c,moveCat.facing,moveCat.stride||0,reducedMotion,look,now);
    ctx.restore();
  }
  function cat(){drawProceduralCat()}

  const waterCells=[],pathCells=[];
  for(let x=0;x<MAP_W;x++)for(let y=0;y<MAP_H;y++){
    if(inPond(x,y))waterCells.push([x,y]);
    if(isGardenPath(x,y))pathCells.push([x,y]);
  }
  function drawDecoration(item){
    const p=worldToScreen(item.x,item.y),z=state.camera.zoom,definition=DECORATIONS[item.type];
    ctx.save();
    try{
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation="source-over";
      ellipse(p.x,p.y+5*z,15*z,5*z,"#637b5a44");
      ctx.font=(24*z)+"px serif";
      ctx.textAlign="center";
      ctx.textBaseline="middle";
      ctx.fillStyle="#52644e";
      if(item.type===2&&item.lit)ellipse(p.x,p.y-12*z,24*z,22*z,"#ffe38b99");
      ctx.fillText(definition.icon,p.x,p.y-9*z);
      if(item.type===0&&Number.isInteger(item.bloom))flower(item.x-.36,item.y-.36,item.bloom,.78,4);
    }finally{
      ctx.restore();
    }
  }
  function drawPlotGround(x,y,planted){
    const p=worldToScreen(x,y);diamond(p.x,p.y,TILE_W*.7*state.camera.zoom,TILE_H*.7*state.camera.zoom,planted?(state.plots[key(x,y)]?.wateredAt?"#795f50":"#a58061"):state.plots[key(x,y)]?"#987d60":"#ceb28b","#9d825e");
  }
  function draw(){if(!ctx||!canvas.width)return;const w=canvas.clientWidth,h=canvas.clientHeight;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.setTransform(canvasPixelRatio,0,0,canvasPixelRatio,0,0);const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,"#dce9d7");bg.addColorStop(1,"#cbdcc3");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    const center=worldToScreen(7,7),z=state.camera.zoom;
    diamond(center.x,center.y,TILE_W*MAP_W*z,TILE_H*MAP_H*z,"#aec999");
    drawProceduralPond();
    for(const [x,y] of pathCells)if(!inPond(x,y))tile(x,y,"#decca7");
    tile(8,7,"#decca7");tile(8,6,"#c6aa83");tile(6,4,"#e2d1ae");
    for(const [x,y] of HOME_GARDEN_PLOT_TILES)if(!state.plots[key(x,y)])drawPlotGround(x,y,false);
    // Soil beds are ground surfaces, so they belong to the background pass and never occlude the cat or other entities.
    for(const [k,v] of Object.entries(state.plots)){const [x,y]=k.split(",").map(Number);drawPlotGround(x,y,v.planted)}
    if(isMeadowUnlocked())for(const [x,y] of MEADOW_PLOT_TILES){if(!state.plots[key(x,y)])drawPlotGround(x,y,false)}
    // World props share one stable isometric depth queue. The anchor is the
    // ground-contact point, not the visual center of a tall sprite.
    const queue=[],enqueue=(x,y,order,render,options)=>queue.push(createWorldRenderItem(x,y,order,render,queue.length,options));
    const enqueueTree=(x,y,order)=>enqueueSplitTree(enqueue,x,y,order);
    const enqueueHouse=(x,y,order)=>enqueueSplitHouse(enqueue,x,y,order);
    enqueueHouse(9.5,6.5,0);
    enqueue(6,4,0,()=>gardenGate(6,4));

    if(hasButterflyVisitor()){const butterfly=butterflyPosition();enqueue(butterfly.x,butterfly.y,35,()=>drawButterfly(butterfly.x,butterfly.y))}
    enqueueSplitGardenSign(enqueue,8,1,1);
    enqueueSplitBirdhouse(enqueue,13.2,4.7,4);
    enqueueSplitMailbox(enqueue,6.1,7.7,1);
    for(let y=6;y<=8;y++)enqueueSplitProp(enqueue,4,y,2,(_,row)=>bridge(row),(_,row)=>bridge(row,true),.52);
    enqueue(3,9,1,()=>{
      const p=worldToScreen(3,9);
      for(let i=-2;i<=2;i++){ctx.fillStyle="#62815b";ctx.fillRect(p.x+i*4*z,p.y-15*z,2*z,(14+i)*z)}
    });
    enqueueTree(11.5,3.2,3);
    enqueue(12.4,8.1,4,()=>fern(12.4,8.1));
    enqueue(2.25,9.2,5,()=>mushroomCluster(2.25,9.2));
    enqueueSplitGardenArch(enqueue,7.2,9.7,6);
    enqueueTree(3.1,11.2,7);
    enqueueTree(9.9,11.5,8);
    for(const [k,v] of Object.entries(state.plots)){if(!v.planted)continue;const [x,y]=k.split(",").map(Number);enqueue(x,y,10,()=>{const growth=getGrowth(v);flower(x,y,v.type||0,1.05,growth.stage)})}
    enqueue(5.35,8.8,20,()=>flower(5.35,8.8,0,.9));
    enqueue(5.8,6.8,21,()=>flower(5.8,6.8,1,.85));
    enqueue(10.5,8.9,22,()=>flower(10.5,8.9,2,.9));
    for(const item of state.decorations){
      const p=worldToScreen(item.x,item.y);
      if(p.x< -35*z||p.y< -26*z||p.x>w+35*z||p.y>h+56*z)continue;
      enqueue(item.x,item.y,item.type===3?0:30,()=>drawDecoration(item),{
        visualBounds:{left:-35,right:35,top:-56,bottom:26},
        hitBounds:{x:item.x,y:item.y}
      });
    }
    const now=Date.now(),hour=new Date(now).getHours();
    const moment=getAmbientMoment(hour,state.weather,now%1800000,Math.floor(now/1800000));
    if(moment==="fireflies"){
      for(const [x,y] of fireflySpots)enqueue(x,y,35,()=>drawAmbientMoment(moment,now,x,y));
    }else if(moment){
      const [x,y]=moment==="pond-birds"?[3.55,7.05]:GardenLife.pollinator(state.plots);
      enqueue(x,y,35,()=>drawAmbientMoment(moment,now,x,y));
    }
    const catAnchor=catGroundDepthAnchor(state.cat);enqueue(catAnchor.x,catAnchor.y,40,cat);
    sortWorldRenderQueue(queue);
    for(const item of queue){
      const p=worldToScreen(item.anchor.x,item.anchor.y),box=item.visualBounds;
      if(p.x+box.right*z<0||p.y+box.bottom*z<0||p.x+box.left*z>w||p.y+box.top*z>h)continue;
      if(item.renderShadow)item.renderShadow();
      item.render();
    }
    if(state.decorationPreview){
      const preview=state.decorationPreview,p=worldToScreen(preview.x,preview.y),z=state.camera.zoom;
      diamond(p.x,p.y,TILE_W*.82*z,TILE_H*.82*z,preview.valid?"rgba(91,157,91,.32)":"rgba(190,82,72,.34)",preview.valid?"#4f965b":"#b85c52");
      ctx.globalAlpha=.72;ctx.font=(23*z)+"px serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText((preview.valid?"✓ ":"× ")+preview.icon,p.x,p.y-8*z);ctx.globalAlpha=1;
    }
    if(state.pendingDecorationMove||editor.source){
      const selected=editor.source||state.pendingDecorationMove,p=worldToScreen(selected.x,selected.y),z=state.camera.zoom;
      ctx.strokeStyle="#fff8cf";ctx.lineWidth=3;ctx.setLineDash([5*z,3*z]);
      ctx.beginPath();ctx.ellipse(p.x,p.y,25*z,13*z,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    }
    ambient();
    if(keyboardCell){
      const p=worldToScreen(keyboardCell.x,keyboardCell.y);
      ctx.lineWidth=2;
      diamond(p.x,p.y,TILE_W*z,TILE_H*z,"#fff9dd55","#253e32");
    }
    if(actionMarker){
      const p=worldToScreen(actionMarker.x,actionMarker.y);
      ctx.strokeStyle=actionMarker.color;ctx.lineWidth=2*z;ctx.beginPath();
      ctx.ellipse(p.x,p.y,23*z,11*z,0,0,2*Math.PI);ctx.stroke();
    }
  }
  function markAction(x,y){
    actionMarker={x,y,color:state.tool==="water"?"#b9f1ff":"#fff6bb"};
    clearTimeout(markerTimer);
    markerTimer=setTimeout(()=>{actionMarker=null;if(!document.hidden)draw()},650);
  }
  function getAmbientMoment(hour,weather,phaseMs=0,cycleIndex=1){
    if(!Number.isFinite(hour)||hour<0||hour>=24||!Number.isFinite(phaseMs)||phaseMs<0||phaseMs>=36000||!Number.isInteger(cycleIndex)||cycleIndex%3!==1||weather==="rainy")return null;
    if(hour>=5&&hour<11)return "pond-birds";
    if(hour>=11&&hour<17&&weather==="sunny")return "flower-pollinator";
    if(hour>=17||hour<5)return "fireflies";
    return null;
  }
  function getAmbientCatVisitorTarget(moment,plots,catX,catY){
    if(moment==="pond-birds")return{kind:moment,x:4,y:9,visitorX:3.55,visitorY:7.05};
    if(moment==="flower-pollinator"){
      const [x,y]=GardenLife.pollinator(plots);
      return{kind:moment,x:x+.35,y:y+.35,visitorX:x+.15,visitorY:y-.15};
    }
    if(moment==="fireflies"){
      const spots=[...fireflySpots];
      const [x,y]=spots.sort((a,b)=>Math.hypot(a[0]-catX,a[1]-catY)-Math.hypot(b[0]-catX,b[1]-catY))[0];
      return{kind:moment,x,y,visitorX:x,visitorY:y};
    }
    return null;
  }
  function drawAmbientMoment(moment,at,x,y){
    const motionAt=reducedMotion?0:at,p=worldToScreen(x,y),z=state.camera.zoom;
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);
    if(moment==="pond-birds"){
      for(let i=0;i<2;i++){
        const t=motionAt/1200+i*2,flap=Math.sin(t*7)*3;
        ctx.save();ctx.translate(Math.sin(t)*15,-15+i*8+Math.cos(t)*3);
        ctx.scale(Math.cos(t)<0?-1:1,1);
        ellipse(0,0,5,2.6,"#506354");ellipse(4,-2,2.5,2.5,"#506354");
        ellipse(6,-2,1.5,.7,"#f1d396");ellipse(-1,flap,3.5,2,"#90a59a");ctx.restore();
      }
    }else if(moment==="flower-pollinator"){
      const t=motionAt/830;
      ctx.translate(Math.sin(t)*12,-25+Math.cos(t)*4);
      ctx.scale(Math.cos(t)<0?-1:1,1);
      ellipse(0,0,4,2.7,"#d7a65d");ellipse(3,0,2,2,"#785b37");
      ellipse(-2,-3,3,2+Math.sin(t*16),"#fff8da");
    }else{
      ctx.globalAlpha=reducedMotion?.58:.52+.15*Math.sin(motionAt/420+x);
      ellipse(0,-12,4,4,"#e9df9b");ellipse(0,-12,1.5,1.5,"#fff4b2");
    }
    ctx.restore();
  }
  const fireflySpots=[[4,9],[10,7],[8,10],[6,5]];
  function ambient(){
    const [period,tint]=GardenRender.light(new Date().getHours());
    if(tint){ctx.fillStyle=tint;ctx.fillRect(0,0,canvas.clientWidth,canvas.clientHeight)}
    if(period==="night")ellipse(canvas.clientWidth*.82,canvas.clientHeight*.16,8,8,"#f3edce");
    if(state.weather==="cloudy"){ctx.fillStyle="rgba(82,100,112,.08)";ctx.fillRect(0,0,canvas.clientWidth,canvas.clientHeight)}if(state.weather==="foggy"){const fog=ctx.createLinearGradient(0,0,canvas.clientWidth,canvas.clientHeight);fog.addColorStop(0,"rgba(235,241,224,.16)");fog.addColorStop(.5,"rgba(239,242,231,.34)");fog.addColorStop(1,"rgba(224,234,223,.18)");ctx.fillStyle=fog;ctx.fillRect(0,0,canvas.clientWidth,canvas.clientHeight)}if(state.weather==="rainy"){const t=(reducedMotion?0:Date.now())/90;ctx.strokeStyle="rgba(231,244,239,.55)";ctx.lineWidth=1;for(let i=0;i<34;i++){const x=(i*71+t*1.7)%(canvas.clientWidth+30)-15,y=(i*47+t*3.4)%(canvas.clientHeight+25)-12;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+10);ctx.stroke()}}
  }
  function waterPlant(plant,at=Date.now()){
    if(!plant||!plant.planted||!Number.isFinite(plant.plantedAt)||!Number.isFinite(at)||at<plant.plantedAt)return false;
    if(Number.isFinite(plant.wateredAt)&&plant.wateredAt>=plant.plantedAt)return false;
    plant.wateredAt=at;
    return true;
  }
  function waterRainPlants(at=Date.now()){
    if(state.weather!=="rainy")return false;
    let changed=false;
    for(const plot of Object.values(state.plots)){
      if(plot?.planted)changed=waterPlant(plot,at)||changed;
    }
    return changed;
  }
  function getGrowth(plant){
    const now=Date.now(),plantedAt=Number.isFinite(plant.plantedAt)?plant.plantedAt:now;
    const elapsed=Math.max(0,now-plantedAt),base=(FLOWERS[plant.type||0]||FLOWERS[0]).hours*3600000;
    const wateredAt=Number.isFinite(plant.wateredAt)&&plant.wateredAt>=plantedAt&&plant.wateredAt<=now?plant.wateredAt:null;
    const elapsedBeforeWater=wateredAt===null?elapsed:Math.max(0,wateredAt-plantedAt);
    const elapsedAfterWater=wateredAt===null?0:Math.max(0,now-wateredAt);
    const effectiveElapsed=elapsedBeforeWater+elapsedAfterWater/(1-.12);
    const progress=Math.min(1,effectiveElapsed/base);
    return{progress,stage:progress<.12?0:progress<.32?1:progress<.58?2:progress<.82?3:4,ready:progress>=1};
  }
  let deferredInstallPrompt=null;
  const installButton=$("install-toggle");
  const installModal=$("install-modal");
  const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  const isAndroid=/android/i.test(navigator.userAgent);
  let appInstalled=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  // Dialog focus management uses guarded storage helpers from the integration base.
  function dialogFocusables(dialog){
    return [...dialog.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(element=>element.getClientRects().length>0);
  }
  function topmostOpenDialog(){
    return [...document.querySelectorAll('[role="dialog"]')]
      .filter(dialog=>!dialog.classList.contains("hidden"))
      .sort((a,b)=>(Number.parseInt(getComputedStyle(a).zIndex,10)||0)-(Number.parseInt(getComputedStyle(b).zIndex,10)||0))
      .at(-1)||null;
  }
  let lastDialogOpener=null;
  function rememberDialogOpener(event){
    const trigger=event.target.closest?.('button,a[href],[role="button"]');
    if(trigger)lastDialogOpener=trigger;
  }
  document.addEventListener("pointerdown",rememberDialogOpener,true);
  document.addEventListener("click",rememberDialogOpener,true);
  document.addEventListener("keydown",event=>{
    if(event.key==="Enter"||event.key===" "){
      const trigger=document.activeElement?.closest?.('button,a[href],[role="button"]');
      if(trigger)lastDialogOpener=trigger;
    }
  },true);
  const dialogReturnFocus=new WeakMap();
  const dialogFocusObserver=new MutationObserver(records=>{
    for(const record of records){
      const dialog=record.target;
      if(!dialog.matches?.('[role="dialog"]'))continue;
      const wasHidden=(record.oldValue||"").split(/\s+/).includes("hidden");
      const isHidden=dialog.classList.contains("hidden");
      if(wasHidden&&!isHidden){
        const active=document.activeElement;
        const opener=active&&active!==document.body&&active!==document.documentElement&&!dialog.contains(active)?active:
          lastDialogOpener?.isConnected&&!dialog.contains(lastDialogOpener)&&!lastDialogOpener.closest(".hidden")?lastDialogOpener:document.body;
        const explicitReturnTarget=dialog.dataset.returnFocusId?$(dialog.dataset.returnFocusId):null;
        if(explicitReturnTarget)dialogReturnFocus.set(dialog,explicitReturnTarget);
        else if(!dialogReturnFocus.has(dialog))dialogReturnFocus.set(dialog,opener);
        if(!dialog.contains(active))dialogFocusables(dialog)[0]?.focus();
      }else if(!wasHidden&&isHidden){
        const returnTarget=dialog.dataset.returnFocusId?$(dialog.dataset.returnFocusId):dialogReturnFocus.get(dialog);
        const remainingTopDialog=topmostOpenDialog();
        const returnTargetDialog=returnTarget?.closest?.('[role="dialog"]')||null;
        if(returnTarget?.isConnected&&!returnTarget.closest(".hidden")&&(!remainingTopDialog||remainingTopDialog===returnTargetDialog))returnTarget.focus();
        dialogReturnFocus.delete(dialog);
      }
    }
  });
  dialogFocusObserver.observe(document.body,{subtree:true,attributes:true,attributeFilter:["class"],attributeOldValue:true});
  document.addEventListener("keydown",event=>{
    const dialog=topmostOpenDialog();if(!dialog)return;
    if(event.key==="Escape"){
      event.preventDefault();
      const returnTarget=dialog.dataset.returnFocusId?$(dialog.dataset.returnFocusId):dialogReturnFocus.get(dialog);
      dialog.classList.add("hidden");
      if(returnTarget?.isConnected&&!returnTarget.closest(".hidden"))returnTarget.focus();
      return;
    }
    if(event.key!=="Tab")return;
    const focusables=dialogFocusables(dialog);if(!focusables.length){event.preventDefault();return}
    const first=focusables[0],last=focusables[focusables.length-1];
    if(event.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&(document.activeElement===last||!dialog.contains(document.activeElement))){event.preventDefault();first.focus()}
  });
  function updateInstallButton(){if(installButton)installButton.hidden=appInstalled}
  function showInstallGuide(){
    const steps=$("install-steps");steps.replaceChildren();
    const items=isIOS
      ?["Safari'de bu sayfayı aç.","Alt araç çubuğundaki Paylaş simgesine dokun.","Menüden Ana Ekrana Ekle seçeneğini seç.","Ekle'ye dokun. Little Garden artık ana ekranında."]
      :["Tarayıcının sağ üst köşesindeki menüyü aç.","Uygulamayı yükle veya Ana ekrana ekle seçeneğini seç.","Onayla. Little Garden ayrı bir uygulama penceresinde açılacak."];
    items.forEach(label=>{const li=document.createElement("li");li.textContent=label;steps.append(li)});
    $("install-instructions").textContent=isIOS
      ?"iPhone ve iPad'de yükleme Safari'nin Paylaş menüsünden yapılır. Bu ekranda sahte bir yükleme penceresi göstermiyoruz."
      :isAndroid
        ?"Tarayıcı yükleme penceresi sunmadığında menüden Uygulamayı yükle veya Ana ekrana ekle seçeneğini kullan."
        :"Tarayıcı menüsündeki Uygulamayı yükle seçeneğiyle Little Garden'ı ayrı bir pencereye ekleyebilirsin.";
    installModal.classList.remove("hidden");
  }
  window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();deferredInstallPrompt=event;updateInstallButton()});
  window.addEventListener("appinstalled",()=>{appInstalled=true;deferredInstallPrompt=null;updateInstallButton();notify("Little Garden ana ekranına eklendi. ♡")});
  installButton.addEventListener("click",async()=>{
    if(appInstalled)return;
    if(deferredInstallPrompt){
      const promptEvent=deferredInstallPrompt;deferredInstallPrompt=null;
      await promptEvent.prompt();
      const choice=await promptEvent.userChoice;
      if(choice?.outcome==="accepted"){appInstalled=true;updateInstallButton()}
      else showInstallGuide();
      return;
    }
    showInstallGuide();
  });
  $("install-close").addEventListener("click",()=>installModal.classList.add("hidden"));
  installModal.addEventListener("click",event=>{if(event.target===installModal)installModal.classList.add("hidden")});
  const motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
  const storedMotion=safeStorageGet("little-garden-motion");
  let reducedMotion=storedMotion==="reduce"||(storedMotion!=="full"&&motionQuery.matches);
  function updateMotionButton(){
    const button=$("motion-toggle");if(!button)return;
    button.textContent=reducedMotion?"Hareket az":"Hareket normal";
    button.setAttribute("aria-pressed",String(reducedMotion));
    button.setAttribute("aria-label",reducedMotion?"Hareket azaltma açık. Normal hareketi aç":"Hareket azaltmayı aç");
  }
  let gardenLoop=null;
  function syncGardenLoop(){
    if(gardenLoop){clearInterval(gardenLoop);gardenLoop=null}
    if(reducedMotion)state.cat.moving=false;
    if(document.hidden)return;
    if(document.body?.inert)return;
    if(reducedMotion){draw();return}
    gardenLoop=setInterval(()=>{moveCat();draw()},33);
  }
  function setReducedMotion(value,persist=true){
    reducedMotion=!!value;
    if(persist&&!safeStorageSet("little-garden-motion",reducedMotion?"reduce":"full"))notify("Hareket tercihi bu oturum için değiştirildi ancak tarayıcıya kaydedilemedi.");
    document.documentElement.classList.toggle("reduce-motion",reducedMotion);
    updateMotionButton();syncGardenLoop();
  }
  document.documentElement.classList.toggle("reduce-motion",reducedMotion);
  let soundEnabled=safeStorageGet("little-garden-sound")==="on";
  let audioContext=null;
  function updateSoundButton(){
    const button=$("sound-toggle");if(!button)return;
    button.textContent=soundEnabled?"Ses açık":"Ses kapalı";
    button.setAttribute("aria-pressed",String(soundEnabled));
    button.setAttribute("aria-label",soundEnabled?"Ses efektlerini kapat":"Ses efektlerini aç");
  }
  function playSound(kind="tap"){
    if(!soundEnabled)return;
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;
    if(!AudioContextClass)return;
    try{
      if(!audioContext)audioContext=new AudioContextClass();
      if(audioContext.state==="suspended")audioContext.resume().catch(()=>{});
      const now=audioContext.currentTime;
      const presets={
        bird:[1150,1640,.16,"sine"],
        soil:[170,80,.12,"triangle"],
        plant:[520,660,.12,"sine"],
        water:[740,520,.2,"sine"],
        harvest:[660,880,.24,"sine"],
        cat:[420,560,.18,"triangle"],
        place:[390,520,.13,"sine"],
        tap:[480,0,.07,"sine"]
      };
      const [start,end,duration,wave]=presets[kind]||presets.tap;
      const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();
      oscillator.type=wave;oscillator.frequency.setValueAtTime(start,now);
      if(end)oscillator.frequency.exponentialRampToValueAtTime(end,now+duration);
      gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.045,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
      oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(now);oscillator.stop(now+duration+.02);
    }catch(error){console.warn("Ses efekti oynatılamadı.",error)}
  }
  function notify(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>el.classList.remove("show"),1900)}
  function nearestTile(px,py){
    const origin=worldToScreen(0,0),z=state.camera.zoom;
    const a=(px-origin.x)/(TILE_W*z),b=(py-origin.y)/(TILE_H*z);
    // Half-cell ties select the earlier cell in scan order.
    const x=Math.ceil(b+a-.5-1e-9),y=Math.ceil(b-a-.5-1e-9);
    return x>=0&&y>=0&&x<MAP_W&&y<MAP_H?{x,y}:null;
  }
  function isMeadowUnlocked(){return new Set(state.discoveredFlowers||[]).size>=6}
  function isHomeGardenPlotTile(x,y){return HOME_GARDEN_PLOT_TILES.some(([px,py])=>px===x&&py===y)}
  function isMeadowPlotTile(x,y){return MEADOW_PLOT_TILES.some(([px,py])=>px===x&&py===y)}
  function isPlantablePlotTile(x,y){return isHomeGardenPlotTile(x,y)||(isMeadowPlotTile(x,y)&&isMeadowUnlocked())}
  function isReservedDecorTile(x,y){if(isMeadowPlotTile(x,y))return !isMeadowUnlocked();return RESERVED_DECOR_AREAS.some(([minX,maxX,minY,maxY])=>x>=minX&&x<=maxX&&y>=minY&&y<=maxY)}
  let selectedPlotTile=null;
  // One world-space contract is shared by decoration placement and companion movement.
  // The visible stone path and bridge stay walkable, but are never decoration slots.
  function classifyWorldTile(x,y){
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=MAP_W||y<0||y>=MAP_H)return "out-of-bounds";
    if(isPlantablePlotTile(x,y))return "plantable-bed";
    if(isMeadowPlotTile(x,y)&&!isMeadowUnlocked())return "reserved";
    if(isGardenPath(x,y))return "path";
    if(inPond(x,y))return "water";
    if(x===6&&y===4)return isMeadowUnlocked()?"path":"reserved";
    if(x>=6&&x<=10&&y>=4&&y<=6)return "structure";
    if((x>=6&&x<=7&&y>=7&&y<=8)||(x===8&&y===7)||(x===8&&y===1))return "interaction-hotspot";
    if(isReservedDecorTile(x,y))return "structure";
    if(state.plots[key(x,y)])return "plot";
    if(state.decorations.some(item=>item.x===x&&item.y===y))return "decoration";
    return "open";
  }
  function inPond(x,y){return x>=2&&x<=5&&y>=6&&y<=8}
  function isGardenPath(x,y){
    return (x===9&&y===7)||(y===9&&x>=4&&x<=10)||(x===4&&y>=5&&y<=8)||
      (y===5&&x>=4&&x<=6)||(x===8&&y===8)||(x===7&&y===8)||
      (x===10&&y===8)||(x===8&&y===2);
  }
  function canPlaceDecorationAt(x,y,ignoreItem=null,type=ignoreItem?.type??state.selectedDecor){
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=MAP_W||y<0||y>=MAP_H)return false;
    if(ignoreItem&&ignoreItem.x===x&&ignoreItem.y===y)return false;
    if(state.decorations.some(item=>item!==ignoreItem&&item.x===x&&item.y===y))return false;
    const kind=classifyWorldTile(x,y);
    if(kind!=="open")return false;
    const c=state.cat;
    if(!c||!Number.isFinite(c.x))return true;
    const cx=Math.round(c.x),cy=Math.round(c.y);
    if(x===cx&&y===cy)return false;
    // Prove that the proposed arrangement leaves a route to the path.
    // A free adjacent square alone could still be inside a closed pocket.
    if(type===3)return true;
    const route=findCatRoute(cx,cy,7,9,{x,y,ignoreItem});
    return !!route&&route.destination.x===7&&route.destination.y===9;
  }
  function getDecorationPreview(x,y){
    if(state.tool==="decor"){
      const type=state.selectedDecor||0,item=DECORATIONS[type];
      return item?{x,y,type,icon:item.icon,valid:(state.decorInventory[type]||0)>0&&canPlaceDecorationAt(x,y)}:null;
    }
    if(state.tool==="move"&&state.pendingDecorationMove){
      const selected=state.decorations.find(item=>item.x===state.pendingDecorationMove.x&&item.y===state.pendingDecorationMove.y);
      if(!selected)return null;
      return{x,y,type:selected.type,icon:DECORATIONS[selected.type]?.icon||"?",valid:canPlaceDecorationAt(x,y,selected)};
    }
    return null;
  }
  function updateDecorationPreviewAt(px,py){
    if(state.tool!=="decor"&&!(state.tool==="move"&&(state.pendingDecorationMove||editor.source))){state.decorationPreview=null;return}
    const tile=nearestTile(px,py);
    state.decorationPreview=tile?(editor.preview(tile.x,tile.y)||getDecorationPreview(tile.x,tile.y)):null;
    draw();
  }
  function isCatWalkableAt(x,y,targetX=x,targetY=y){
    if(!Number.isFinite(x)||!Number.isFinite(y))return false;
    const tileX=Math.round(x),tileY=Math.round(y),kind=classifyWorldTile(tileX,tileY);
    if(kind==="out-of-bounds"||kind==="water"||kind==="reserved")return false;
    if(kind==="structure")return tileX===8&&tileY===6&&Math.round(targetX)===8&&Math.round(targetY)===6;
    if(kind==="interaction-hotspot")return (tileX===7&&tileY===7)||(tileX===8&&tileY===7)||(tileX===8&&tileY===1&&isMeadowUnlocked());
    if(kind==="decoration"){
      if(state.decorations.some(d=>d.type===3&&d.x===tileX&&d.y===tileY))return true;
      const targetItem=state.decorations.find(item=>item.x===tileX&&item.y===tileY&&DECORATIONS[item.type]?.catAction);
      return Boolean(targetItem&&Math.round(targetX)===tileX&&Math.round(targetY)===tileY);
    }
    return kind==="path"||kind==="open"||kind==="plantable-bed"||kind==="plot";
  }
  function findCatRoute(startX,startY,targetX,targetY,proposed=null){
    const start={x:Math.round(startX),y:Math.round(startY)},goal={x:Math.round(targetX),y:Math.round(targetY)};
    const queue=[start],previous=new Map([[key(start.x,start.y),null]]);
    let best=start,bestDistance=Math.hypot(start.x-targetX,start.y-targetY),reachedGoal=false;
    const directions=[[1,0],[-1,0],[0,1],[0,-1]];
    for(let index=0;index<queue.length;index++){
      const current=queue[index],distance=Math.hypot(current.x-targetX,current.y-targetY);
      if(distance<bestDistance&&isCatWalkableAt(current.x,current.y,targetX,targetY)){best=current;bestDistance=distance}
      if(current.x===goal.x&&current.y===goal.y&&isCatWalkableAt(current.x,current.y,targetX,targetY)){best=current;reachedGoal=true;break}
      for(const [dx,dy] of directions){
        const x=current.x+dx,y=current.y+dy,k=key(x,y);
        if(x<0||x>=MAP_W||y<0||y>=MAP_H||previous.has(k))continue;
        if(proposed?.x===x&&proposed.y===y)continue;
        const vacated=proposed?.ignoreItem;
        if(!(vacated?.x===x&&vacated.y===y)&&!isCatWalkableAt(x,y,targetX,targetY))continue;
        previous.set(k,key(current.x,current.y));queue.push({x,y});
      }
    }
    if(!reachedGoal&&best.x===start.x&&best.y===start.y)return null;
    const path=[];let cursor=key(best.x,best.y);
    while(cursor&&cursor!==key(start.x,start.y)){
      const [x,y]=cursor.split(",").map(Number);path.push({x,y});cursor=previous.get(cursor);
    }
    path.reverse();
    const destination=reachedGoal?{x:targetX,y:targetY}:{x:best.x,y:best.y};
    if(path.length)path[path.length-1]=destination;
    return{path,destination};
  }
  function updatePlotStatus(x,y){
    selectedPlotTile={x,y};
    const el=$("plot-status");if(!el)return;
    const plot=state.plots[key(x,y)];
    if(plot?.planted){
      const growth=getGrowth(plot),waterUsed=Number.isFinite(plot.wateredAt)&&plot.wateredAt>=plot.plantedAt;
      const name=FLOWERS[plot.type||0].name;
      el.textContent=name+" · "+(growth.ready?"Hasada hazır":"Büyüme %"+Math.round(growth.progress*100))+" · "+(waterUsed?"Sulama desteği kullanıldı; yağmur ikinci kez bonus vermez":"Sulama desteği bekliyor; el sulaması veya yağmur bir kez hızlandırır");
      el.textContent+=" · "+GardenLife.arrangement(state.plots,x,y,FLOWERS);
    }else if(plot?.tilled){
      el.textContent="Hazır toprak · Tohum ekebilir veya Seç ile temizleyebilirsin.";
    }else if(isMeadowPlotTile(x,y)&&!isMeadowUnlocked()){
      el.textContent="Çayır yatağı · 6 farklı çiçek keşfiyle açılır.";
    }else if(isPlantablePlotTile(x,y)){
      el.textContent="Ekim yatağı · Toprak aracıyla hazırla.";
    }else{
      el.textContent="Bu kare ekim yatağı değil.";
    }
    el.hidden=false;
  }
  function recordWorldDiscovery(id,announce=true,persist=true){
    const discovery=WORLD_DISCOVERIES.find(item=>item.id===id);if(!discovery||!Array.isArray(state.worldDiscoveries)||state.worldDiscoveries.includes(id))return false;
    state.worldDiscoveries.push(id);if(announce)notify("Bahçe günlüğüne yeni bir anı eklendi: "+discovery.title+" "+discovery.icon);
    renderCollection();if(persist)save();return true;
  }
  function interact(x,y){
    const k=key(x,y);
    if(isMeadowPlotTile(x,y)&&!isMeadowUnlocked()&&!state.plots[k]&&!state.decorations.some(d=>d.x===x&&d.y===y)){notify("Çayır kapısı altı farklı çiçek türünü keşfedince açılacak. ♡");return}
    if(state.tool==="move"){
      const pending=state.pendingDecorationMove;
      if(!pending){
        const item=state.decorations.find(d=>d.x===x&&d.y===y);
        if(!item){notify("Taşımak için önce bir dekorasyona dokun.");return}
        state.pendingDecorationMove={x,y};notify("Dekorasyon seçildi. Taşımak istediğin boş kareye dokun.");draw();return;
      }
      if(pending.x===x&&pending.y===y){state.pendingDecorationMove=null;notify("Taşıma iptal edildi.");draw();return}
      const item=state.decorations.find(d=>d.x===pending.x&&d.y===pending.y);
      if(!item){state.pendingDecorationMove=null;notify("Seçili dekorasyon artık bulunamıyor.");draw();return}
      if(!canPlaceDecorationAt(x,y,item)){
        notify("Bu kare uygun değil. Boş bir bahçe karesi seç.");return;
      }
      item.x=x;item.y=y;state.pendingDecorationMove=null;notify(DECORATIONS[item.type].name+" taşındı. ♡");playSound("place");save();draw();return;
    }
    if(state.tool==="decor"){
      const type=state.selectedDecor;
      if(!state.decorInventory[type]){notify("Bu dekorasyondan yok. Dükkândan alabilirsin.");openDecorShop();return}
      if(!canPlaceDecorationAt(x,y)){notify("Bu kare uygun değil. Açık ve boş bir bahçe karesi seç.");return}
      state.decorInventory[type]--;
      state.decorations.push({x,y,type});
      notify(DECORATIONS[type].name+" yerleştirildi. ♡");
      playSound("place");renderDecorShop();save();draw();return;
    }
    const plot=state.plots[k];
    if(state.tool==="select"){
      const at=state.decorations.findIndex(d=>d.x===x&&d.y===y);
      if(at>=0){
        const item=state.decorations[at];
        if(state.decorInventory[item.type]>=9999){notify("Stok dolu. Önce bu türden bir eşya yerleştir.");return}
        state.decorations.splice(at,1);
        state.decorInventory[item.type]++;
        notify("Dekorasyon kaldırıldı. Stoğuna döndü.");
        playSound("place");renderDecorShop();save();draw();return;
      }
      if(plot?.planted){
        if(!getGrowth(plot).ready){notify("Bu çiçek henüz hasada hazır değil. Biraz daha büyümesine izin ver. ♡");return}
        const type=plot.type||0,name=FLOWERS[type].name,first=!state.discoveredFlowers.includes(type);
        if(isPlantablePlotTile(x,y))state.plots[k]={planted:false,tilled:true};
        else delete state.plots[k];
        const income=GardenEconomy.income(FLOWERS[type]);
        state.leaves=Math.min(1000000,state.leaves+income);
        if(first)state.discoveredFlowers.push(type);
        const milestoneAwards=first?awardCollectionMilestones():[];
        const bonus=milestoneAwards.reduce((sum,item)=>sum+item.reward,0);
        const reward=bonus?" Koleksiyon ödülü: +"+bonus+" yaprak!":"";
        const meadow=first&&isMeadowUnlocked()?" Çayır kapısı açıldı! Üç yeni ekim alanı seni bekliyor.":"";
        updateCounts();
        notify(first?name+" keşfedildi! +"+income+" yaprak 🍃"+reward+meadow:name+" toplandı! +"+income+" yaprak 🍃");
        playSound("harvest");renderCollection();draw();save();return;
      }
      if(plot?.tilled){
        delete state.plots[k];
        notify("Boş toprak yatağı temizlendi. ♡");
        playSound("place");draw();save();return;
      }
      notify(isPlantablePlotTile(x,y)?"Buraya bir çiçek ekebilirsin.":"Bahçede boş bir köşe.");
      return;
    }
    if(state.tool==="hoe"){
      if(plot?.planted){notify("Burada büyüyen bir çiçek var.");return}
      if(plot?.tilled){notify("Bu yatak zaten hazır. Tohum ekebilir veya Seç ile temizleyebilirsin.");return}
      if(!isPlantablePlotTile(x,y)){notify("Burada ekim yatağı yok. Bahçedeki belirlenmiş toprak alanlarını kullan. ♡");return}
      state.plots[k]={planted:false,tilled:true};
      advanceOnboarding("soil-prepared");
      notify("Toprak hazırlandı. Tohumunu seçebilirsin. 🌱");playSound("soil");
    }else if(state.tool==="seed"){
      if(plot?.planted){notify("Burada zaten bir çiçek var.");return}
      if(!plot?.tilled){notify("Önce toprak aracılığıyla burayı hazırla.");return}
      const type=state.selectedSeed||0;
      if(!state.seedInventory[type]){notify(FLOWERS[type].name+" tohumun kalmamış. Tohum dükkânına uğra.");openSeedShop();return}
      const now=Date.now();
      state.seedInventory[type]--;
      state.plots[k]={planted:true,type,plantedAt:now,wateredAt:state.weather==="rainy"?now:null};
      advanceOnboarding("seed-planted");
      notify(FLOWERS[type].name+" ektin! Kalan tohum: "+state.seedInventory[type]);
      playSound("plant");updateCounts();renderSeedShop();
    }else if(state.tool==="water"){
      if(!plot?.planted){notify("Önce buraya bir tohum ek.");return}
      if(!waterPlant(plot)){notify("Bu çiçeğin sulama desteği zaten aktif. ♡");return}
      notify("Çiçeğin sulandı. Bundan sonraki büyümesi biraz hızlanacak! 💧");playSound("water");
    }else if(state.tool==="cat"){
      catVisitorTarget=null;catVisitorReaction=null;
      Object.assign(state.cat,{targetX:x,targetY:y,moving:true,mood:"idle",moodUntil:0});
      notify((state.catName||"Minik dostun")+" sana doğru geliyor. 🐾");playSound("tap");
    }else return;
    save();
  }
  function petCat(){const c=state.cat;c.pets=(c.pets||0)+1;const firstPurr=recordWorldDiscovery("first-purr",false,false);c.heartUntil=Date.now()+1250;c.mood="meow";c.moodUntil=Date.now()+2200;const name=state.catName||"Minik dostun";const message=firstPurr?name+" ile ilk mırlama anınız bahçe günlüğüne eklendi. ♡":c.pets%10===0?name+" sana bayılıyor! "+c.pets+" sevgi biriktirdiniz. 💗":c.pets%5===0?name+" başını eline sürtüyor. ♡ ("+c.pets+")":name+" mırlıyor. ♡ ("+c.pets+")";notify(message);playSound("cat");updateCounts();save();draw()}
  function updateCounts(){const plants=Object.values(state.plots).filter(p=>p.planted);$("plant-count").textContent=plants.length+" çiçek";$("leaf-count").textContent=state.leaves+" yaprak";$("cat-pets").textContent=(state.cat.pets||0)+" sevgi";const ready=plants.filter(p=>getGrowth(p).ready).length;if(ready) $("plant-count").title=ready+" çiçek hasada hazır"}
  const SAVE_KEY="little-garden-save-v1",DB_NAME="little-garden",DB_VERSION=2;
  let dbPromise=null,saveQueue=Promise.resolve(),saveWarningShown=false;
  function openSaveDB(){
    if(!("indexedDB" in window))return Promise.resolve(null);
    if(dbPromise)return dbPromise;
    dbPromise=new Promise((resolve,reject)=>{
      const request=indexedDB.open(DB_NAME,DB_VERSION);
      request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains("state"))db.createObjectStore("state")};
      request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();dbPromise=null};resolve(db)};
      request.onerror=()=>reject(request.error||new Error("IndexedDB açılamadı"));
      request.onblocked=()=>reject(new Error("IndexedDB başka bir sekme tarafından kilitlendi"));
    }).catch(error=>{dbPromise=null;throw error});
    return dbPromise;
  }
  function saveSnapshot(){
    // Both stores must receive exactly the state at enqueue time, even if
    // an earlier transaction is still pending. Keep the allowlist explicit.
    const savedAt=Math.max(Date.now(),(saveSnapshot.lastStamp||0)+1);
    saveSnapshot.lastStamp=savedAt;
    const {plots,leaves,cat,catName,letterOpened,seedInventory,selectedSeed,
      discoveredFlowers,claimedMilestones,decorInventory,decorations,worldDiscoveries}=state;
    return JSON.parse(JSON.stringify({schemaVersion:2,savedAt,plots,leaves,cat,catName,
      letterOpened,seedInventory,selectedSeed,discoveredFlowers,claimedMilestones,
      decorInventory,decorations,worldDiscoveries}));
  }
  function sanitizeSavePlots(raw){
    const clean={};
    if(!raw||typeof raw!=="object"||Array.isArray(raw))return clean;
    for(const [position,plot] of Object.entries(raw)){
      const match=/^(\d+),(\d+)$/.exec(position);
      if(!match||position!==Number(match[1])+","+Number(match[2]))continue;
      const x=Number(match[1]),y=Number(match[2]);
      if(x<0||x>=MAP_W||y<0||y>=MAP_H||!plot||typeof plot!=="object"||Array.isArray(plot)||typeof plot.planted!=="boolean")continue;
      if(plot.planted){
        if(!Number.isInteger(plot.type)||plot.type<0||plot.type>=FLOWERS.length||!Number.isFinite(plot.plantedAt)||plot.plantedAt<=0)continue;
        clean[position]={planted:true,type:plot.type,plantedAt:plot.plantedAt,wateredAt:Number.isFinite(plot.wateredAt)&&plot.wateredAt>=plot.plantedAt?plot.wateredAt:null};
      }else if(plot.tilled===true){
        clean[position]={planted:false,tilled:true};
      }
    }
    return clean;
  }
  function isValidSaveSnapshot(s){
    if(!s||typeof s!=="object"||Array.isArray(s))return false;
    if(s.schemaVersion!==undefined&&(!Number.isInteger(s.schemaVersion)||s.schemaVersion<0||s.schemaVersion>2))return false;
    // Keep legacy plot-only snapshots compatible, but reject optional-only fragments
    // (for example, a newer catName-only object) that could replace garden progress.
    if(!s.plots||typeof s.plots!=="object"||Array.isArray(s.plots))return false;
    if(s.savedAt!==undefined&&(!Number.isFinite(s.savedAt)||s.savedAt<=0))return false;
    if(s.leaves!==undefined&&!Number.isFinite(s.leaves))return false;
    if(s.cat!==undefined&&(!s.cat||typeof s.cat!=="object"||Array.isArray(s.cat)))return false;
    if(s.catName!==undefined&&typeof s.catName!=="string")return false;
    if(s.letterOpened!==undefined&&typeof s.letterOpened!=="boolean")return false;
    for(const key of ["seedInventory","discoveredFlowers","claimedMilestones","decorInventory","decorations","worldDiscoveries"]){
      if(s[key]!==undefined&&!Array.isArray(s[key]))return false;
    }
    if(s.selectedSeed!==undefined&&!Number.isInteger(s.selectedSeed))return false;
    return true;
  }
  function chooseNewestSave(indexedSave,fallbackSave){
    const indexedValid=isValidSaveSnapshot(indexedSave),fallbackValid=isValidSaveSnapshot(fallbackSave);
    if(!indexedValid)return fallbackValid?fallbackSave:null;
    if(!fallbackValid)return indexedSave;
    const indexedTime=Number.isFinite(indexedSave.savedAt)?indexedSave.savedAt:0;
    const fallbackTime=Number.isFinite(fallbackSave.savedAt)?fallbackSave.savedAt:0;
    return fallbackTime>indexedTime?fallbackSave:indexedSave;
  }
  function applySave(s){
    if(!s||typeof s!=="object"||Array.isArray(s)||(s.schemaVersion!==undefined&&(!Number.isInteger(s.schemaVersion)||s.schemaVersion<0||s.schemaVersion>2)))return false;
    const hasKnownField=["plots","leaves","cat","catName","letterOpened","worldDiscoveries"].some(k=>Object.prototype.hasOwnProperty.call(s,k));
    if(!hasKnownField)return false;
    state.plots=sanitizeSavePlots(s.plots);
    state.leaves=Number.isFinite(s.leaves)?Math.max(0,Math.min(1000000,Math.floor(s.leaves))):0;
    state.cat=sanitizeBackupCat(s.cat&&typeof s.cat==="object"&&!Array.isArray(s.cat)?s.cat:{});
    state.catName=typeof s.catName==="string"?s.catName.slice(0,18):"";
    state.letterOpened=!!s.letterOpened;
    state.seedInventory=Array.isArray(s.seedInventory)?FLOWERS.map((_,i)=>Math.max(0,Math.min(9999,Math.floor(Number(s.seedInventory[i])||0)))):[2,2,1,0,0,0];
    state.selectedSeed=Number.isInteger(s.selectedSeed)&&s.selectedSeed>=0&&s.selectedSeed<FLOWERS.length?s.selectedSeed:0;
    state.discoveredFlowers=Array.isArray(s.discoveredFlowers)?[...new Set(s.discoveredFlowers.filter(n=>Number.isInteger(n)&&n>=0&&n<FLOWERS.length))]:[];
    state.claimedMilestones=reconcileClaimedMilestones(state.discoveredFlowers,s.claimedMilestones);
    state.worldDiscoveries=Array.isArray(s.worldDiscoveries)?[...new Set(s.worldDiscoveries.filter(id=>WORLD_DISCOVERIES.some(item=>item.id===id)))]:[];
    state.decorInventory=Array.isArray(s.decorInventory)?DECORATIONS.map((_,i)=>Math.max(0,Math.min(9999,Math.floor(Number(s.decorInventory[i])||0)))):DECORATIONS.map((_,i)=>i===0?1:0);
    state.decorations=Array.isArray(s.decorations)?s.decorations.filter(d=>d&&Number.isInteger(d.x)&&Number.isInteger(d.y)&&d.x>=0&&d.x<MAP_W&&d.y>=0&&d.y<MAP_H&&Number.isInteger(d.type)&&d.type>=0&&d.type<DECORATIONS.length).map(d=>({
        x:d.x,y:d.y,type:d.type,
        ...(d.type===2&&d.lit===true?{lit:true}:{}),
        ...(d.type===0&&Number.isInteger(d.bloom)&&d.bloom>=0&&d.bloom<FLOWERS.length?{bloom:d.bloom}:{})
      })):[];
    // One item per cell. Older overlapping entries remain owned in stock.
    const occupied=new Set(Object.keys(state.plots));
    state.decorations=state.decorations.filter(item=>{
      const position=item.x+","+item.y;
      if(!occupied.has(position)){occupied.add(position);return true}
      state.decorInventory[item.type]=Math.min(9999,(state.decorInventory[item.type]||0)+1);
      return false;
    });
    state.pendingDecorationMove=null;state.decorationPreview=null;
    return true;
  }
  function writeSave(db,snapshot){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction("state","readwrite");
      tx.objectStore("state").put(snapshot,"current");
      tx.oncomplete=resolve;
      tx.onerror=()=>reject(tx.error||new Error("Kayıt işlemi başarısız"));
      tx.onabort=()=>reject(tx.error||new Error("Kayıt işlemi iptal edildi"));
    });
  }
  function save(){
    if(saveSnapshot.protected){
      notify("Eski kaydı korumak için otomatik kayıt durdu. Yedek menüsünden geri yükleyebilirsin.");
      return Promise.resolve(false);
    }
    const snapshot=saveSnapshot();
    let fallbackSaved=false;
    try{localStorage.setItem(SAVE_KEY,JSON.stringify(snapshot));fallbackSaved=true}catch(e){}
    saveQueue=saveQueue.catch(()=>{}).then(async()=>{
      const db=await openSaveDB();
      if(db)await writeSave(db,snapshot);
      else if(!fallbackSaved)throw new Error("Hiçbir yerel kayıt deposu kullanılamıyor.");
      saveWarningShown=false;
      return true;
    }).catch(error=>{
      if(!saveWarningShown){
        notify(fallbackSaved?"IndexedDB kullanılamıyor; yerel yedek korunuyor.":"Kayıt alanı kullanılamıyor. İlerlemen güvenle kaydedilemedi.");
        saveWarningShown=true;
      }
      console.warn("Kayıt deposu hatası.",error);
      return fallbackSaved;
    });
    return saveQueue;
  }
  async function load(){
    let indexedSave=null,fallbackSave=null,rawFallback=null;
    try{
      const db=await openSaveDB();
      if(db)indexedSave=await new Promise((resolve,reject)=>{
        const tx=db.transaction("state","readonly"),request=tx.objectStore("state").get("current");
        let result=null;
        request.onsuccess=()=>{result=request.result||null};
        request.onerror=()=>reject(request.error||new Error("Kayıt okunamadı"));
        tx.oncomplete=()=>resolve(result);
        tx.onerror=()=>reject(tx.error||new Error("Kayıt işlemi başarısız"));
        tx.onabort=()=>reject(tx.error||new Error("Kayıt okuma işlemi iptal edildi"));
      });
    }catch(error){console.warn("IndexedDB okunamadı; yerel yedek deneniyor.",error)}
    try{rawFallback=localStorage.getItem(SAVE_KEY);fallbackSave=JSON.parse(rawFallback||"null")}
    catch{console.warn("Yerel yedek okunamadı.")}
    const selectedSave=chooseNewestSave(indexedSave,fallbackSave);
    const future=[indexedSave,fallbackSave].some(value=>value?.schemaVersion>2);
    if(future||(!selectedSave&&(indexedSave||rawFallback))){
      saveSnapshot.protected=true;
      if(selectedSave)applySave(selectedSave);
      return;
    }
    if(!selectedSave||!applySave(selectedSave))return;
    saveSnapshot.lastStamp=selectedSave.savedAt||0;
    const recoveredSnapshot=saveSnapshot();
    try{localStorage.setItem(SAVE_KEY,JSON.stringify(recoveredSnapshot))}
    catch(error){console.warn("Yerel yedek güncellenemedi; mevcut kopya korunuyor.",error)}
    try{
      const db=await openSaveDB();
      if(db)await writeSave(db,recoveredSnapshot);
    }catch(error){console.warn("Kayıt eşitlenemedi; seçilen yerel kopya korunuyor.",error)}
  }
  const activePointers=new Map();
  let gesture=null;
  function canvasPoint(event){const rect=canvas.getBoundingClientRect();return{x:event.clientX-rect.left,y:event.clientY-rect.top}}
  function pointDistance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
  function pointMidpoint(a,b){return{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
  function beginPinch(){
    const points=[...activePointers.values()].slice(0,2);
    if(points.length!==2)return;
    const midpoint=pointMidpoint(points[0],points[1]);
    gesture={type:"pinch",initialDistance:Math.max(1,pointDistance(points[0],points[1])),initialZoom:state.camera.zoom,anchor:screenToWorld(midpoint.x,midpoint.y)};
  }
  const editor=GardenDesign.createEditor(state,{
    isBed:isPlantablePlotTile,
    canRestore:item=>canPlaceDecorationAt(item.x,item.y,null,item.type),
    refresh(undo,source){
      $("undo").hidden=!undo;
      $("cancel-edit").hidden=!source&&!state.pendingDecorationMove&&!["use","decor","move"].includes(state.tool);
    },
    feedback(message,changed){
      if(changed){
        moveCat.navigation=null;renderDecorShop();updateCounts();renderCollection();save();playSound("place");
      }
      notify(message);draw();
    }
  });
  function chooseTool(tool){
    activePointers.clear();gesture=null;
    state.tool=tool;editor.reset();editor.sync();
    selectedPlotTile=null;$("plot-status").hidden=true;
    for(const button of document.querySelectorAll(".tool")){
      const selected=button.dataset.tool===tool;
      button.classList.toggle("active",selected);button.setAttribute("aria-pressed",String(selected));
    }
    $("use-object").setAttribute("aria-pressed",String(tool==="use"));
    renderOnboardingHint();draw();
  }
  $("undo").addEventListener("click",()=>{editor.revert();selectedPlotTile=null;$("plot-status").hidden=true});
  $("cancel-edit").addEventListener("click",()=>chooseTool("select"));
  $("use-object").addEventListener("click",()=>{
    chooseTool(state.tool==="use"?"select":"use");
    if(state.tool==="use")notify("Saksı, fener, bank veya kedi eşyasına dokun.");
  });
  function performAction(x,y){
    if(state.tool==="cat"){inviteCat(x,y);return}
    const plot=state.plots[key(x,y)];
    const item=state.decorations.find(d=>d.x===x&&d.y===y);
    if(state.tool==="use"){
      if(!item){notify("Kullanmak için yerleştirdiğin bir eşyaya dokun.");return}
      if(item.type===0||item.type===2){
        editor.edit(()=>{
          if(item.type===0){
            const options=state.discoveredFlowers;
            if(!options.length){notify("İlk çiçek keşfinden sonra saksıda sergileyebilirsin.");return}
            const next=options[options.indexOf(item.bloom)+1];
            if(next===undefined)delete item.bloom;else item.bloom=next;
            notify(next===undefined?"Saksı boş.":FLOWERS[next].name+" saksıda sergileniyor.");
          }else{
            item.lit=!item.lit;notify(item.lit?"Fener yandı.":"Fener söndü.");
          }
          playSound("place");save();draw();
        });
      }else if(item.type===3)notify("Basamak taşı · Kedin bu yoldan geçebilir.");
      else inviteCat(x,y);
      return;
    }
    const previousPlot=plot,wateredAt=plot?.wateredAt,previousCount=state.decorations.length;
    const beforeProjects=GardenLife.projects(state);
    const unlocked=isMeadowUnlocked();
    if(state.tool==="move"||state.tool==="decor"||state.tool==="hoe"||
       (state.tool==="select"&&(item||plot?.tilled&&!plot.planted))){
      editor.edit(()=>{
        if(state.tool==="move"&&!state.pendingDecorationMove&&editor.moveBed(x,y))return;
        interact(x,y);
      });
    }else{interact(x,y);editor.sync()}
    if(previousPlot!==state.plots[key(x,y)]||wateredAt!==plot?.wateredAt||
       previousCount!==state.decorations.length||(!item&&state.decorations.some(d=>d.x===x&&d.y===y)))markAction(x,y);
    const project=GardenLife.projects(state).find(note=>!beforeProjects.includes(note));
    if(project)showMoment(project);
    if(!unlocked&&isMeadowUnlocked()){
      showMoment("Çayır kapısı açıldı · Köprüyü geçip üç yeni yatağa ulaşabilirsin.");
      if(readMeadowNote())$("mailbox-open").textContent="Posta ♡";
    }
  }
  function showMoment(text){
    const moment=$("moment");
    moment.textContent=text;moment.hidden=false;
    clearTimeout(showMoment.timer);
    showMoment.timer=setTimeout(()=>{moment.hidden=true},5500);
  }
  function inviteCat(x,y){
    const tool=state.tool;
    state.tool="cat";
    try{
      const route=findCatRoute(state.cat.x,state.cat.y,x,y);
      if(!route){notify("Kedin buraya ulaşamıyor.");return}
      moveCat.navigation=null;
      interact(route.destination.x,route.destination.y);
      if(reducedMotion){
        const c=state.cat;
        clearTimeout(inviteCat.timer);
        inviteCat.timer=setTimeout(()=>{
          if(c!==state.cat||!reducedMotion||!c.moving||restoring||document.hidden)return;
          const current=findCatRoute(c.x,c.y,c.targetX,c.targetY);
          if(current){
            c.x=c.targetX=current.destination.x;c.y=c.targetY=current.destination.y;
            moveCat();c.moving=false;c.targetX=c.x;c.targetY=c.y;
          }
          save();draw();
        },850);
      }
    }finally{state.tool=tool}
  }
  function handleCanvasTap(px,py){
    const mp=worldToScreen(6.1,7.7),cp=worldToScreen(state.cat.x,state.cat.y);
    const cell=nearestTile(px,py),z=state.camera.zoom;
    const occupied=cell&&(state.plots[key(cell.x,cell.y)]||state.decorations.some(d=>d.x===cell.x&&d.y===cell.y));
    if(state.tool==="select"&&(!occupied||Math.abs(py-mp.y+22*z)<8*z)&&Math.abs(px-mp.x)<24*state.camera.zoom&&Math.abs(py-(mp.y-22*state.camera.zoom))<27*state.camera.zoom){openLetter();refreshNote()}
    else if((state.tool==="cat"||state.tool==="select"&&!occupied)&&Math.hypot(px-cp.x,(py-(cp.y-9*state.camera.zoom))*1.15)<29*state.camera.zoom){petCat()}
    else if(state.tool==="select"&&!occupied&&tapPond(px,py)){
      selectedPlotTile=null;$("plot-status").hidden=false;
      $("plot-status").textContent="Gölet · Kedi aracıyla kıyıya çağırabilirsin.";
    }
    else{
      if(!cell)return;
      const {x,y}=cell,kind=classifyWorldTile(x,y);
      if(state.tool==="cat"&&kind==="water"){inviteCat(4,9);notify("Kedin gölet kıyısına geliyor.");return}
      if(state.tool==="select"&&!occupied){
        const gate=worldToScreen(6,4);
        if((Math.abs(px-gate.x)<28*z&&py>=gate.y-51*z&&py<=gate.y+4*z)||(x===6&&y===4)||(x===8&&y===1)){
          notify(isMeadowUnlocked()?"Çayır açık · Üç yatağı keşfet.":"Çayır kapısı · Altı farklı çiçek keşfet.");return;
        }
        const home=worldToScreen(9.5,6.5),nest=worldToScreen(13.2,4.7);
        if(Math.abs(px-home.x)<42*z&&py>=home.y-70*z&&py<=home.y+10*z){
          inviteCat(8,6);notify("Veranda · Kedinle bir mola.");return;
        }
        if(Math.abs(px-nest.x)<18*z&&Math.abs(py-nest.y+21*z)<22*z){
          notify("Kuş evi · Sabahları gölet kıyısını dinle.");playSound("bird");return;
        }
        if(kind==="path"){notify(inPond(x,y)?"Gölet köprüsü":"Bahçe yolu");return}
      }
      performAction(x,y);
      if(["select","hoe","seed","water"].includes(state.tool)&&(kind==="plantable-bed"||kind==="plot"||state.plots[key(x,y)]))updatePlotStatus(x,y);
      else{selectedPlotTile=null;$("plot-status").hidden=true}
      draw();
    }
  }
  function releasePointer(event,cancelled=false){
    const point=canvasPoint(event);
    if(!activePointers.has(event.pointerId))return;
    activePointers.set(event.pointerId,point);
    if(!cancelled&&gesture?.type==="placement"&&activePointers.size===1){
      const inside=point.x>=0&&point.x<canvas.clientWidth&&point.y>=0&&point.y<canvas.clientHeight;
      if(inside)handleCanvasTap(point.x,point.y);
    }
    if(!cancelled&&gesture?.type==="tap"&&gesture.pointerId===event.pointerId&&!gesture.moved&&activePointers.size===1&&pointDistance(point,gesture.start)<=5)handleCanvasTap(point.x,point.y);
    activePointers.delete(event.pointerId);
    if(cancelled||gesture?.type!=="tap"){state.decorationPreview=null;draw()}
    else if(state.tool==="decor"||state.tool==="move")updateDecorationPreviewAt(point.x,point.y);
    if(activePointers.size===1){
      const [pointerId,remaining]=[...activePointers.entries()][0];
      gesture={type:"pan",pointerId,start:remaining,last:remaining,moved:true};
    }else if(activePointers.size===0)gesture=null;
    else if(activePointers.size>=2)beginPinch();
  }
  canvas.addEventListener("keydown",event=>{
    if(topmostOpenDialog())return;
    const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(event.key==="Escape"){keyboardCell=null;chooseTool("select");return}
    if(!directions[event.key]&&!["Enter"," "].includes(event.key))return;
    event.preventDefault();
    keyboardCell??={x:7,y:9};
    const [dx,dy]=directions[event.key]||[0,0];
    keyboardCell.x=Math.max(0,Math.min(MAP_W-1,keyboardCell.x+dx));
    keyboardCell.y=Math.max(0,Math.min(MAP_H-1,keyboardCell.y+dy));
    const {x,y}=keyboardCell;
    const p=worldToScreen(x,y);
    if(p.x<35||p.y<55||p.x>canvas.clientWidth-35||p.y>canvas.clientHeight-55){
      state.camera=clampCamera(cameraForPinch(keyboardCell,{x:canvas.clientWidth/2,y:canvas.clientHeight/2},state.camera.zoom));
    }
    const target=worldToScreen(x,y);
    if(!directions[event.key]){
      if(!event.repeat)handleCanvasTap(target.x,target.y);
    }else{
      const names={"plantable-bed":"Ekim yatağı",path:"Yol",water:"Gölet",structure:"Yapı",reserved:"Kilitli","interaction-hotspot":"Giriş",open:"Çimen",plot:"Toprak",decoration:"Dekorasyon"};
      const plot=state.plots[key(x,y)],item=state.decorations.find(d=>d.x===x&&d.y===y);
      const label=item?DECORATIONS[item.type].name:plot?.planted?FLOWERS[plot.type].name:plot?.tilled?"Hazır toprak":names[classifyWorldTile(x,y)];
      notify(label+" · "+(x+1)+", "+(y+1));updateDecorationPreviewAt(target.x,target.y);
    }
    draw();
  });
  canvas.addEventListener("pointerdown",event=>{
    keyboardCell=null;
    try{canvas.setPointerCapture(event.pointerId)}catch(error){console.warn("Pointer capture alınamadı.",error)}
    const point=canvasPoint(event);activePointers.set(event.pointerId,point);updateDecorationPreviewAt(point.x,point.y);if(onboardingStep==="inactive")$("hint").classList.add("hide");
    if(activePointers.size>1)state.decorationPreview=null;
    if(activePointers.size===1){
      gesture={type:"tap",pointerId:event.pointerId,start:point,last:point,moved:false};
      if(state.decorationPreview){
        const press=gesture;
        setTimeout(()=>{
          if(gesture!==press||press.type!=="tap"||activePointers.size!==1||!state.decorationPreview)return;
          press.type="placement";
          notify("Bıraktığın kareye yerleşecek.");
        },320);
      }
    }
    else if(activePointers.size===2)beginPinch();
    else if(activePointers.size>2)gesture={type:"pinch",moved:true};
  });
  canvas.addEventListener("pointermove",event=>{
    const point=canvasPoint(event);
    if(!activePointers.has(event.pointerId)){if(!activePointers.size)updateDecorationPreviewAt(point.x,point.y);return}
    if(gesture?.type==="placement"&&activePointers.size===1){
      activePointers.set(event.pointerId,point);
      updateDecorationPreviewAt(point.x,point.y);return;
    }
    activePointers.set(event.pointerId,point);
    if(activePointers.size>=2){
      if(gesture?.type!=="pinch"||!gesture.initialDistance)beginPinch();
      if(!gesture?.initialDistance)return;
      const points=[...activePointers.values()].slice(0,2),midpoint=pointMidpoint(points[0],points[1]);
      const distance=pointDistance(points[0],points[1]);
      const zoom=Math.max(.65,Math.min(1.5,gesture.initialZoom*distance/gesture.initialDistance));
      state.camera=clampCamera(cameraForPinch(gesture.anchor,midpoint,zoom));draw();
    }else if(gesture&&gesture.pointerId===event.pointerId){
      const dx=point.x-gesture.last.x,dy=point.y-gesture.last.y;
      if(pointDistance(point,gesture.start)>5)gesture.moved=true;
      if(gesture.moved){state.decorationPreview=null;gesture.type="pan";state.camera.x+=dx;state.camera.y+=dy;clampCamera(state.camera);draw()}
      gesture.last=point;
    }
  });
  canvas.addEventListener("pointerleave",()=>{
    if(!activePointers.size&&state.decorationPreview){state.decorationPreview=null;draw()}
  });
  canvas.addEventListener("pointerup",event=>releasePointer(event,false));
  canvas.addEventListener("pointercancel",event=>releasePointer(event,true));
  canvas.addEventListener("lostpointercapture",event=>{if(activePointers.has(event.pointerId))releasePointer(event,true)});
  canvas.addEventListener("wheel",event=>{
    event.preventDefault();
    if(!event.deltaY||activePointers.size)return;
    const point=canvasPoint(event),anchor=screenToWorld(point.x,point.y);
    const zoom=Math.max(.65,Math.min(1.5,state.camera.zoom*(event.deltaY>0?.92:1.08)));
    state.camera=clampCamera(cameraForPinch(anchor,point,zoom));
    state.decorationPreview=null;draw();
  },{passive:false});
  document.querySelectorAll(".tool").forEach(b=>b.addEventListener("click",()=>{
    chooseTool(b.dataset.tool);
    notify(({select:"Bahçeyi keşfet",hoe:"Toprağı hazırlamak için dokun",seed:"Tohum ekmek için toprağa dokun",water:"Sulamak için çiçeğe dokun",cat:"Kediyi göndermek için bir yere dokun",decor:"Dekorasyonu yerleştirmek için boş bir kareye dokun",move:"Bir çiçek, hazır yatak veya eşya seç, sonra hedefe dokun"})[state.tool])}));
  $("hint-dismiss").addEventListener("click",dismissOnboarding);
  $("camera-home").addEventListener("click",()=>{activePointers.clear();gesture=null;state.decorationPreview=null;state.camera=clampCamera(centerCamera());draw()});
  updateMotionButton();$("motion-toggle").addEventListener("click",()=>setReducedMotion(!reducedMotion));
  motionQuery.addEventListener?.("change",event=>{if(safeStorageGet("little-garden-motion")===null)setReducedMotion(event.matches,false)});

  document.querySelectorAll(".tool").forEach(button=>button.setAttribute("aria-pressed",String(button.classList.contains("active"))));
  updateSoundButton();$("sound-toggle").addEventListener("click",()=>{soundEnabled=!soundEnabled;const saved=safeStorageSet("little-garden-sound",soundEnabled?"on":"off");updateSoundButton();if(soundEnabled)playSound("tap");if(!saved)notify("Ses tercihi bu oturum için değiştirildi ancak tarayıcıya kaydedilemedi.")});
  function getLocalDayKey(date){
    return [date.getFullYear(),date.getMonth()+1,date.getDate()].join("-");
  }
  function weatherForDayKey(dayKey){
    let hash=7;
    for(let i=0;i<dayKey.length;i++)hash=(hash*31+dayKey.charCodeAt(i))>>>0;
    return ["sunny","cloudy","rainy","foggy"][hash%4];
  }
  function clock(){
    if(restoring)return;
    const d=new Date(),hr=d.getHours(),dayKey=getLocalDayKey(d);
    const previous=state.weather;
    state.weather=weatherForDayKey(dayKey);
    if(previous==="rainy"&&state.weather!=="rainy"&&!document.hidden)showMoment("Yağmur dindi · Çiçeklerin üzerinde damlalar kaldı.");
    safeStorageSet("little-garden-weather-date",dayKey);
    safeStorageSet("little-garden-weather",state.weather);
    if(waterRainPlants(Date.now())){editor.sync();save()}
    if(selectedPlotTile)updatePlotStatus(selectedPlotTile.x,selectedPlotTile.y);
    $("date-label").textContent=d.toLocaleDateString("tr-TR",{day:"numeric",month:"long"});
    $("time-label").textContent=({night:"İyi geceler",morning:"Günaydın",day:"İyi günler",evening:"İyi akşamlar"})[GardenRender.light(hr)[0]];
    $("weather-label").textContent=state.weather==="sunny"?"Güneşli":state.weather==="cloudy"?"Bulutlu":state.weather==="rainy"?"Yağmurlu":"Sisli";
    $("weather-icon").textContent=state.weather==="sunny"?"☀":state.weather==="cloudy"?"☁":state.weather==="rainy"?"☂":"☁";
  }
  function moveCat(){
    const c=state.cat,now=Date.now(),hour=new Date(now).getHours();
    if(!c.moving&&c.mood==="idle"&&c.nextMoodAt>now&&Math.hypot(c.targetX-c.x,c.targetY-c.y)<.12){
      c.phase+=.008;return;
    }
    if(catVisitorReaction&&now>=catVisitorReaction.until)catVisitorReaction=null;if(!c.nextMoodAt)c.nextMoodAt=now+18000+Math.random()*22000;if(c.mood==="sleep"&&c.moodUntil&&now>=c.moodUntil){c.mood="stretch";c.moodUntil=now+1600;c.moving=false;return}if(c.moodUntil&&now>=c.moodUntil){c.mood="idle";c.moodUntil=0}if(c.mood==="sit"||c.mood==="sleep"||c.mood==="drink"||c.mood==="stretch"||c.mood==="meow"){c.moving=false;c.phase+=.008;if(now>=c.nextMoodAt){c.mood="idle";c.nextMoodAt=now+16000+Math.random()*26000}return}if(c.mood==="leap"&&c.heartUntil>now){c.moving=false;c.phase+=.03;return}if(!c.moving&&now>=c.nextMoodAt){const sleepy=hour>=21||hour<6;c.mood=Math.random()<(sleepy?.68:.28)?"sleep":"sit";c.moodUntil=now+(c.mood==="sleep"?14000+Math.random()*16000:6500+Math.random()*9000);c.nextMoodAt=now+26000+Math.random()*30000;c.moving=false;return}if(!Number.isFinite(c.targetX)||!Number.isFinite(c.targetY)||Math.hypot(c.targetX-c.x,c.targetY-c.y)<.12){
      if(c.moving){
        if(catVisitorTarget&&Math.hypot(c.x-catVisitorTarget.x,c.y-catVisitorTarget.y)<.2){
          catVisitorReaction={x:catVisitorTarget.visitorX,y:catVisitorTarget.visitorY,until:now+2800};catVisitorTarget=null;
          c.moving=false;c.mood="sit";c.moodUntil=now+2600;c.nextMoodAt=now+3200;c.phase+=.008;return;
        }
        if(Math.hypot(c.x-8.1,c.y-6.25)<.65){
          c.moving=false;c.mood="sit";c.moodUntil=now+9000;c.nextMoodAt=now+11000;c.phase+=.008;if(state.weather==="rainy")recordWorldDiscovery("rain-shelter");return;
        }
        const nearbyCatItem=(state.decorations||[]).find(item=>DECORATIONS[item.type]?.catAction&&Math.hypot(c.x-item.x,c.y-item.y)<.65);
        if(nearbyCatItem){
          c.moving=false;
          if(DECORATIONS[nearbyCatItem.type].catAction==="sit"){
            c.mood="sit";c.moodUntil=now+9500;c.nextMoodAt=now+11500;
            if(state.decorations.some(item=>item.type===2&&item.lit&&Math.hypot(item.x-c.x,item.y-c.y)<2.5))
              recordWorldDiscovery("lantern-rest");
          }else if(DECORATIONS[nearbyCatItem.type].catAction==="sleep"){
            c.mood="sleep";c.moodUntil=now+14000;c.nextMoodAt=now+16000;recordWorldDiscovery("bed-nap");
          }else if(DECORATIONS[nearbyCatItem.type].catAction==="drink"){
            c.mood="drink";c.moodUntil=now+3200;c.nextMoodAt=now+4500;recordWorldDiscovery("water-bowl");
          }else{
            c.mood="leap";c.moodUntil=now+1100;c.heartUntil=now+1700;c.nextMoodAt=now+1800;recordWorldDiscovery("yarn-play");
          }
          c.phase+=.008;return;
        }
        if(Math.hypot(c.x-4,c.y-9)<.3){
          c.moving=false;c.mood="sit";c.moodUntil=now+6500;c.nextMoodAt=now+8500;return;
        }
        const butterfly=hasButterflyVisitor()?butterflyPosition(now):null;
        if(butterfly&&Math.hypot(c.x-butterfly.x,c.y-butterfly.y)<.75){
          c.moving=false;c.mood="leap";c.moodUntil=now+1100;c.heartUntil=now+1700;c.nextMoodAt=now+1800;c.phase+=.008;recordWorldDiscovery("butterfly-play");return;
        }
        const nearbyFlower=Object.entries(state.plots).find(([plotKey,plot])=>{
          if(!plot?.planted)return false;
          const [x,y]=plotKey.split(",").map(Number);
          return Number.isFinite(x)&&Number.isFinite(y)&&Math.hypot(x-c.x,y-c.y)<.65;
        });
        if(nearbyFlower){
          c.moving=false;c.mood="sit";c.moodUntil=now+5000;c.heartUntil=now+1800;c.nextMoodAt=now+6500;c.phase+=.008;recordWorldDiscovery("flower-visit");return;
        }
        if(state.weather==="sunny"&&hour>=8&&hour<18&&Math.hypot(c.x-10.4,c.y-6.7)<.65){
          c.moving=false;c.mood="sit";c.moodUntil=now+9000;c.nextMoodAt=now+11000;c.phase+=.008;return;
        }
      }
      const planted=Object.entries(state.plots).filter(([,plot])=>plot?.planted);
      const catItems=(state.decorations||[]).filter(item=>DECORATIONS[item.type]?.catAction);
      const butterfly=hasButterflyVisitor()?butterflyPosition(now):null;
      catVisitorTarget=null;
      const moment=getAmbientMoment(hour,state.weather,now%1800000,Math.floor(now/1800000));
      const seat=state.decorations?.some(d=>d.type===1)?GardenLife.cozySeat(state.decorations):null;
      const visitorTarget=moment&&Math.random()<.18?getAmbientCatVisitorTarget(moment,state.plots,c.x,c.y):null;
      if(visitorTarget){catVisitorTarget=visitorTarget;c.targetX=visitorTarget.x;c.targetY=visitorTarget.y;
      }else if(state.weather==="rainy"){
        c.targetX=8.1;c.targetY=6.25;
      }else if(seat&&Math.random()<.35){
        c.targetX=seat.x;c.targetY=seat.y;
      }else if(state.weather==="sunny"&&hour>=8&&hour<18&&Math.random()<.3){
        c.targetX=10.4;c.targetY=6.7;
      }else if(catItems.length&&Math.random()<.28){
        const item=catItems[Math.floor(Math.random()*catItems.length)];
        c.targetX=Math.max(0,Math.min(MAP_W-1,item.x+.25));
        c.targetY=Math.max(0,Math.min(MAP_H-1,item.y+.25));
      }else if(butterfly&&Math.random()<.22){
        // Approach the butterfly from the open ground beside the reserved tree cell.
        c.targetX=butterfly.x+.45;c.targetY=butterfly.y+.35;
      }else if(planted.length&&Math.random()<.35){
        const [plotKey]=planted[Math.floor(Math.random()*planted.length)];
        const [x,y]=plotKey.split(",").map(Number);
        c.targetX=Math.max(0,Math.min(MAP_W-1,x+.45));
        c.targetY=Math.max(0,Math.min(MAP_H-1,y+.25));
      }else if(Math.random()<.12){c.targetX=4;c.targetY=9}
      else{c.targetX=4+Math.random()*9;c.targetY=2+Math.random()*10}
      c.moving=true;if(Math.random()<.18){c.mood="leap";c.moodUntil=now+750}else{c.mood="idle";c.moodUntil=0}
    }const navigation=moveCat.navigation||(moveCat.navigation={route:[],targetX:null,targetY:null});
    if(navigation.targetX!==c.targetX||navigation.targetY!==c.targetY){navigation.route=[];navigation.targetX=c.targetX;navigation.targetY=c.targetY}
    if(navigation.route.length&&Math.hypot(navigation.route[0].x-c.x,navigation.route[0].y-c.y)<.12)navigation.route.shift();
    const waypoint=navigation.route[0]||{x:c.targetX,y:c.targetY};
    const dx=waypoint.x-c.x,dy=waypoint.y-c.y,dist=Math.hypot(dx,dy);
    if(dist>.08){
      const step=Math.min(dist,.018),nx=c.x+dx/dist*step,ny=c.y+dy/dist*step;
      const remainsInCurrentTile=Math.round(nx)===Math.round(c.x)&&Math.round(ny)===Math.round(c.y);
      if(isCatWalkableAt(nx,ny,c.targetX,c.targetY)||remainsInCurrentTile){
        moveCat.facing=Math.round(Math.atan2((dy+dx)/2,dx-dy)/(Math.PI/4));
        moveCat.stride=((moveCat.stride||0)+step*9)%(2*Math.PI);
        c.x=nx;c.y=ny;c.moving=true;
      }
      else{
        const route=findCatRoute(c.x,c.y,c.targetX,c.targetY);
        if(route){
          c.targetX=route.destination.x;c.targetY=route.destination.y;
          navigation.targetX=c.targetX;navigation.targetY=c.targetY;
          navigation.route=route.path;
          if(!navigation.route.length){c.moving=false;c.nextMoodAt=now+3500}
          else c.moving=true;
        }else{c.moving=false;c.targetX=c.x;c.targetY=c.y;navigation.route=[];navigation.targetX=c.targetX;navigation.targetY=c.targetY;c.nextMoodAt=now+3500}
      }
    }else{c.moving=false;c.mood="idle";c.nextMoodAt=now+5000+Math.random()*9000}c.phase+=c.moving?.03:.008}
  function sanitizeBackupCat(cat){
    const clamp=(value,fallback)=>Number.isFinite(value)?Math.max(0,Math.min(MAP_W-1,value)):fallback;
    const x=clamp(cat.x,7.3),y=clamp(cat.y,7.2);
    return{
      x,y,
      targetX:clamp(cat.targetX,x),
      targetY:clamp(cat.targetY,y),
      phase:Number.isFinite(cat.phase)?cat.phase:0,
      moving:typeof cat.moving==="boolean"?cat.moving:false,
      pets:Number.isFinite(cat.pets)?Math.max(0,Math.min(1000000,Math.floor(cat.pets))):0,
      heartUntil:Number.isFinite(cat.heartUntil)?Math.max(0,cat.heartUntil):0,
      mood:["idle","sit","sleep","meow","stretch","leap","drink"].includes(cat.mood)?cat.mood:"idle",
      moodUntil:Number.isFinite(cat.moodUntil)?Math.max(0,cat.moodUntil):0,
      nextMoodAt:Number.isFinite(cat.nextMoodAt)?Math.max(0,cat.nextMoodAt):0
    };
  }
  function validateBackup(raw){
    if(!raw||typeof raw!=="object"||Array.isArray(raw)||![1,2].includes(raw.schemaVersion))throw new Error("Yedek dosyasının sürümü desteklenmiyor.");
    if(!raw.plots||typeof raw.plots!=="object"||Array.isArray(raw.plots))throw new Error("Bahçe verisi geçersiz.");
    const plots={};
    for(const [k,v] of Object.entries(raw.plots)){
      const match=/^(\d+),(\d+)$/.exec(k);if(!match||k!==Number(match[1])+","+Number(match[2]))throw new Error("Yedekte geçersiz bahçe konumu var.");
      const x=Number(match[1]),y=Number(match[2]);if(x<0||x>=MAP_W||y<0||y>=MAP_H||!v||typeof v!=="object"||Array.isArray(v))throw new Error("Yedekte geçersiz tarla kaydı var.");
      if(typeof v.planted!=="boolean")throw new Error("Yedekte tarla durumu eksik.");
      if(v.planted&&(!Number.isInteger(v.type)||v.type<0||v.type>=FLOWERS.length||!Number.isFinite(v.plantedAt)||v.plantedAt<=0))throw new Error("Yedekte çiçek bilgisi geçersiz.");
      plots[k]={planted:v.planted,tilled:!!v.tilled};
      if(v.planted){plots[k].type=v.type;plots[k].plantedAt=v.plantedAt;plots[k].wateredAt=Number.isFinite(v.wateredAt)?v.wateredAt:null}
    }
    if(raw.claimedMilestones!==undefined&&!Array.isArray(raw.claimedMilestones))throw new Error("Koleksiyon ödül kaydı geçersiz.");
    if(raw.worldDiscoveries!==undefined&&!Array.isArray(raw.worldDiscoveries))throw new Error("Dünya keşif kaydı geçersiz.");
    if(!Number.isFinite(raw.leaves)||raw.leaves<0||raw.leaves>1000000)throw new Error("Yaprak miktarı geçersiz.");
    if(!Array.isArray(raw.seedInventory)||raw.seedInventory.length!==FLOWERS.length||raw.seedInventory.some(n=>!Number.isInteger(n)||n<0||n>9999))throw new Error("Tohum stoğu geçersiz.");
    if(!Number.isInteger(raw.selectedSeed)||raw.selectedSeed<0||raw.selectedSeed>=FLOWERS.length)throw new Error("Seçili tohum geçersiz.");
    const cat=raw.cat&&typeof raw.cat==="object"?raw.cat:null;
    if(!cat||!Number.isFinite(cat.x)||!Number.isFinite(cat.y))throw new Error("Kedi konumu geçersiz.");
    const discoveredFlowers=Array.isArray(raw.discoveredFlowers)?[...new Set(raw.discoveredFlowers.filter(n=>Number.isInteger(n)&&n>=0&&n<FLOWERS.length))]:[];
    const claimedMilestones=reconcileClaimedMilestones(discoveredFlowers,raw.claimedMilestones);
    return {schemaVersion:2,plots,leaves:Math.floor(raw.leaves),discoveredFlowers,claimedMilestones,worldDiscoveries:Array.isArray(raw.worldDiscoveries)?[...new Set(raw.worldDiscoveries.filter(id=>WORLD_DISCOVERIES.some(item=>item.id===id)))]:[],decorInventory:Array.isArray(raw.decorInventory)?DECORATIONS.map((_,i)=>Math.max(0,Math.min(9999,Math.floor(Number(raw.decorInventory[i])||0)))):DECORATIONS.map((_,i)=>i===0?1:0),decorations:Array.isArray(raw.decorations)?raw.decorations.filter(d=>d&&Number.isInteger(d.x)&&Number.isInteger(d.y)&&d.x>=0&&d.x<MAP_W&&d.y>=0&&d.y<MAP_H&&Number.isInteger(d.type)&&d.type>=0&&d.type<DECORATIONS.length).map(d=>({
        x:d.x,y:d.y,type:d.type,
        ...(d.type===2&&d.lit===true?{lit:true}:{}),
        ...(d.type===0&&Number.isInteger(d.bloom)&&d.bloom>=0&&d.bloom<FLOWERS.length?{bloom:d.bloom}:{})
      })):[],cat:sanitizeBackupCat(cat),catName:typeof raw.catName==="string"?raw.catName.slice(0,18):"",letterOpened:!!raw.letterOpened,seedInventory:raw.seedInventory.slice(),selectedSeed:raw.selectedSeed};
  }
  async function exportBackup(){
    await saveQueue;
    const blob=new Blob([JSON.stringify(saveSnapshot(),null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob),link=document.createElement("a");
    link.href=url;link.download="little-garden-yedek-"+new Date().toISOString().slice(0,10)+".json";
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    notify("Bahçenin yedeği hazır. ♡");
  }
  $("backup-open").addEventListener("click",()=>$("backup-modal").classList.remove("hidden"));
  $("backup-close").addEventListener("click",()=>$("backup-modal").classList.add("hidden"));
  $("backup-modal").addEventListener("click",e=>{if(e.target.id==="backup-modal")$("backup-modal").classList.add("hidden")});
  $("backup-export").addEventListener("click",exportBackup);
  let restoring=false;
  $("backup-import").addEventListener("change",async e=>{
    if(restoring)return;
    const file=e.target.files?.[0];if(!file)return;
    try{
      if(file.size>2*1024*1024)throw new Error("Yedek dosyası 2 MB sınırını aşıyor.");
      let parsed;
      try{parsed=JSON.parse(await file.text())}catch{throw new Error("Yedek dosyası okunamadı. JSON biçimini kontrol et.")}
      const backup=validateBackup(parsed);
      if(!confirm("Bu yedek mevcut bahçenin yerini alacak. Devam edilsin mi?"))return;
      document.body.inert=true;
      restoring=true;
      syncGardenLoop();
      await saveQueue;
      const previousSnapshot=saveSnapshot();
      if(!applySave(backup))throw new Error("Yedek uygulanamadı.");
      const protectedSave=saveSnapshot.protected;
      saveSnapshot.protected=false;
      const persisted=await save();
      if(!persisted){
        saveSnapshot.protected=protectedSave;
        applySave(previousSnapshot);
        updateCounts();renderSeedShop();renderDecorShop();renderCollection();draw();
        throw new Error("Yedek kaydedilemedi; mevcut bahçe bu oturum için geri yüklendi.");
      }
      updateCounts();renderSeedShop();renderDecorShop();renderCollection();draw();
      editor.clear();chooseTool("select");moveCat.navigation=null;catVisitorReaction=null;catVisitorTarget=null;
      notify("Bahçen yedekten geri yüklendi. 🌱");
    }catch(error){notify(error.message||"Yedek dosyası okunamadı.");}
    finally{
      if(restoring){restoring=false;document.body.inert=false;syncGardenLoop()}
      e.target.value="";
    }
  });
  function openDecorShop(){renderDecorShop();$("decor-modal").classList.remove("hidden")}
  function canBuyDecoration(cost){
    return GardenEconomy.affordable(state,cost,FLOWERS[0].cost);
  }
  function renderDecorShop(){
    const list=$("decor-list");if(!list)return;list.replaceChildren();
    DECORATIONS.forEach((item,i)=>{
      const row=document.createElement("div");row.className="seed-row";
      const info=document.createElement("div");info.className="seed-info";
      const name=document.createElement("strong");name.textContent=item.icon+" "+item.name;
      const count=document.createElement("small");count.textContent=(state.decorInventory[i]||0)+" adet";
      info.append(name,count);
      const actions=document.createElement("div");actions.className="seed-actions";
      const place=document.createElement("button");
      place.textContent=state.selectedDecor===i&&state.tool==="decor"?"Seçili":"Yerleştir";
      place.setAttribute("aria-label",item.name+" yerleştir");
      place.disabled=(state.decorInventory[i]||0)<1;
      place.className=state.selectedDecor===i&&state.tool==="decor"?"seed-selected":"";
      place.addEventListener("click",()=>{
        state.selectedDecor=i;chooseTool("decor");$("decor-modal").classList.add("hidden");
        notify(item.name+" için boş bir kare seç. Basılı tutarak sürükleyebilirsin.");
      });
      const buy=document.createElement("button");
      buy.textContent=item.cost?item.cost+" 🍃":"Hediye";
      buy.setAttribute("aria-label",item.cost?item.name+" al · "+item.cost+" yaprak":"Başlangıç saksısı");
      buy.disabled=state.decorInventory[i]>=9999||!item.cost||!canBuyDecoration(item.cost);
      buy.addEventListener("click",()=>{
        if(!item.cost||state.decorInventory[i]>=9999)return;
        if(!canBuyDecoration(item.cost)){
          notify("Bahçeyi büyütmeye devam edebilmek için en az bir tohum alabilecek kadar yaprak bırak. 🌱");return;
        }
        if(!GardenEconomy.buy(state,state.decorInventory,i,item.cost,FLOWERS[0].cost))return;
        editor.sync();updateCounts();renderDecorShop();save();notify(item.name+" satın alındı.");
      });
      actions.append(place,buy);row.append(info,actions);list.append(row);
    });
    $("decor-balance").textContent=state.leaves+" yaprak";
  }
  $("decor-open").addEventListener("click",openDecorShop);
  $("decor-close").addEventListener("click",()=>$("decor-modal").classList.add("hidden"));
  $("decor-modal").addEventListener("click",e=>{if(e.target.id==="decor-modal")$("decor-modal").classList.add("hidden")});
  function openCollection(){renderCollection();$("collection-modal").classList.remove("hidden")}
  function getCollectionMilestoneProgress(){
    const count=new Set(state.discoveredFlowers).size,claimed=state.claimedMilestones||[];
    return COLLECTION_MILESTONES.map(item=>({id:item.id,title:item.title,description:item.description,required:item.required,reward:item.reward,progress:Math.min(count,item.required),unlocked:count>=item.required,claimed:claimed.includes(item.id)}));
  }
  function reconcileClaimedMilestones(discovered){
    const count=new Set(discovered).size;
    // Claims are derived from discovery progress so edited saves cannot replay or pre-claim rewards.
    return COLLECTION_MILESTONES.filter(item=>count>=item.required).map(item=>item.id);
  }
  function awardCollectionMilestones(){
    const count=new Set(state.discoveredFlowers).size,awarded=[];
    for(const item of COLLECTION_MILESTONES){
      if(count>=item.required&&!state.claimedMilestones.includes(item.id)){
        state.claimedMilestones.push(item.id);state.leaves=Math.min(1000000,state.leaves+item.reward);awarded.push(item);
      }
    }
    return awarded;
  }
  function renderCollection(){
    const list=$("collection-list");if(!list)return;list.replaceChildren();
    FLOWERS.forEach((flower,i)=>{
      const found=state.discoveredFlowers.includes(i),row=document.createElement("div");row.className="collection-row"+(found?" found":"");
      const swatch=document.createElement("span");swatch.className="collection-swatch";swatch.style.background=found?flower.color:"#d8ddcf";
      const info=document.createElement("div");info.className="collection-info";
      const name=document.createElement("strong");name.textContent=found?flower.name:"Henüz keşfedilmedi";
      const detail=document.createElement("small");const profile=GardenLife.profiles[i];
      detail.textContent=found?profile.shape+" · "+flower.hours+" saat · Hasat "+GardenEconomy.income(flower)+" 🍃 · "+GardenLife.habitats[profile.habitat]+" · "+FLOWERS[profile.partner].name+" ile uyumlu":"İlk hasadını bekliyor";
      info.append(name,detail);row.append(swatch,info);list.append(row);
    });
    $("projects").replaceChildren(...GardenLife.projects(state).map(note=>{
      const paragraph=document.createElement("p");paragraph.textContent=note;return paragraph;
    }));
    const discoveryList=$("world-discovery-list");
    if(discoveryList){
      discoveryList.replaceChildren();
      WORLD_DISCOVERIES.forEach(item=>{
        const found=state.worldDiscoveries.includes(item.id),row=document.createElement("div");row.className="milestone-row"+(found?" unlocked":"");
        const marker=document.createElement("span");marker.className="milestone-marker";marker.textContent=found?item.icon:"·";
        const info=document.createElement("div");info.className="milestone-info";
        const title=document.createElement("strong");title.textContent=found?item.title:"Henüz keşfedilmedi";
        const detail=document.createElement("small");detail.textContent=found?item.description:"Kedinin küçük anılarını bekliyor.";
        info.append(title,detail);row.append(marker,info);discoveryList.append(row);
      });
    }
    const milestoneList=$("milestone-list");
    if(milestoneList){
      milestoneList.replaceChildren();
      getCollectionMilestoneProgress().forEach(item=>{
        const row=document.createElement("div");row.className="milestone-row"+(item.unlocked?" unlocked":"");
        const marker=document.createElement("span");marker.className="milestone-marker";marker.textContent=item.unlocked?"✓":"✦";
        const info=document.createElement("div");info.className="milestone-info";
        const title=document.createElement("strong");title.textContent=item.title;
        const detail=document.createElement("small");detail.textContent=item.claimed?"Tamamlandı":item.progress+" / "+item.required+" tür · ödül +"+item.reward+" yaprak";
        info.append(title,detail);row.append(marker,info);milestoneList.append(row);
      });
    }
    $("collection-progress").textContent=state.discoveredFlowers.length+" / "+FLOWERS.length+" keşif";
  }
  $("collection-open").addEventListener("click",openCollection);
  $("collection-close").addEventListener("click",()=>$("collection-modal").classList.add("hidden"));
  $("collection-modal").addEventListener("click",e=>{if(e.target.id==="collection-modal")$("collection-modal").classList.add("hidden")});
  function openSeedShop(){renderSeedShop();$("seed-modal").classList.remove("hidden")}
  $("recover-seed").addEventListener("click",()=>{
    if(!GardenEconomy.recover(state,FLOWERS[0].cost))return;
    updateCounts();renderSeedShop();save();
    notify("Kesenin dibinde bir lale tohumu buldun.");
    $("seed-list").querySelector("button").focus();
  });
  function renderSeedShop(){
    $("recover-seed").hidden=!GardenEconomy.stranded(state,FLOWERS[0].cost);
    const list=$("seed-list");if(!list)return;list.replaceChildren();
    FLOWERS.forEach((flower,i)=>{
      const row=document.createElement("div");row.className="seed-row";
      const info=document.createElement("div");info.className="seed-info";
      const name=document.createElement("strong");name.textContent=flower.name;
      const meta=document.createElement("small");meta.textContent=(state.seedInventory[i]||0)+" tohum · "+flower.hours+" saat · Hasat "+GardenEconomy.income(flower)+" 🍃 · "+GardenLife.habitats[GardenLife.profiles[i].habitat];
      info.append(name,meta);
      const actions=document.createElement("div");actions.className="seed-actions";
      const choose=document.createElement("button");choose.type="button";choose.textContent=state.selectedSeed===i?"Seçili":"Seç";choose.className=state.selectedSeed===i?"seed-selected":"";
      choose.addEventListener("click",()=>{state.selectedSeed=i;chooseTool("seed");$("seed-modal").classList.add("hidden");renderOnboardingHint();notify(flower.name+" tohumu seçildi.");save()});
      const buy=document.createElement("button");buy.type="button";buy.textContent=flower.cost+" 🍃";
      buy.setAttribute("aria-label",flower.name+" tohumu al · "+flower.cost+" yaprak");
      choose.setAttribute("aria-label",flower.name+" seç");buy.disabled=state.seedInventory[i]>=9999||state.leaves<flower.cost;
      buy.addEventListener("click",()=>{if(!GardenEconomy.buy(state,state.seedInventory,i,flower.cost))return;updateCounts();renderSeedShop();save();notify(flower.name+" tohumu alındı. 🌱")});
      actions.append(choose,buy);row.append(info,actions);list.append(row);
    });
    $("shop-balance").textContent=state.leaves+" yaprak";
  }
  $("shop-open").addEventListener("click",openSeedShop);
  $("seed-close").addEventListener("click",()=>$("seed-modal").classList.add("hidden"));
  $("seed-modal").addEventListener("click",e=>{if(e.target.id==="seed-modal")$("seed-modal").classList.add("hidden")});
  // No garden snapshot, file backup, debug output or URL receives either text.
  const NOTE_KEY="little-garden-private-meadow-note-v1";
  function readMeadowNote(){return safeStorageGet(NOTE_KEY)||""}
  function refreshNote(){
    const note=$("meadow-note");
    note.textContent=isMeadowUnlocked()?readMeadowNote():"";
    note.hidden=!note.textContent;
    $("mailbox-open").textContent="Posta";
  }
  $("note-save").addEventListener("click",()=>{
    const value=$("note-editor").value.trim();
    try{
      if(value)localStorage.setItem(NOTE_KEY,value);
      else localStorage.removeItem(NOTE_KEY);
      refreshNote();notify(value?"Çayır notu bu cihazda kaydedildi.":"Çayır notu silindi.");
    }catch{notify("Çayır notu kaydedilemedi.")}
  });
  $("mailbox-open").addEventListener("click",()=>{openLetter();refreshNote()});
  const PRIVATE_LETTER_KEY="little-garden-private-letter-v1";
  const DEFAULT_LETTER_TEXT=`Sevgili bahçıvan,

Bu küçük bahçeyi güzelleştiren şey yalnızca çiçekler değil. Her gün ayırdığın küçücük zaman, toprağa verdiğin emek ve yanında dolaşan {kedi} da burayı özel kılıyor.

Yeni yılın; huzur, güzel sürprizler ve filizlenen umutlarla dolsun. Ne zaman yorulursan bu bahçeye uğra. Burada acele etmek zorunda değilsin.

Sevgiyle,
Little Garden ♡`;
  function readPrivateLetter(){try{return localStorage.getItem(PRIVATE_LETTER_KEY)}catch{return null}}
  function getLetterText(){
    const custom=readPrivateLetter(),template=typeof custom==="string"&&custom.trim()?custom:DEFAULT_LETTER_TEXT;
    return template.replaceAll("{kedi}",state.catName||"minik dostun");
  }
  function savePrivateLetter(text){
    const value=String(text??"").trim();
    if(value.length<20)throw new Error("Mektup en az 20 karakter olmalı.");
    if(value.length>1800)throw new Error("Mektup 1800 karakteri aşamaz.");
    if(value===DEFAULT_LETTER_TEXT)localStorage.removeItem(PRIVATE_LETTER_KEY);
    else localStorage.setItem(PRIVATE_LETTER_KEY,value);
    return getLetterText();
  }
  function openLetterEditor(){
    $("letter-editor-modal").dataset.returnFocusId="letter-edit";dialogReturnFocus.set($("letter-editor-modal"),$("letter-edit"));$("letter-editor-text").value=readPrivateLetter()||DEFAULT_LETTER_TEXT;
    $("letter-editor-modal").classList.remove("hidden");
    $("letter-editor-text").focus();
  }
  $("letter-edit").addEventListener("click",()=>{
    $("note-editor").value=readMeadowNote();
    openLetterEditor();
  });
  $("letter-editor-cancel").addEventListener("click",()=>$("letter-editor-modal").classList.add("hidden"));
  $("letter-editor-modal").addEventListener("click",e=>{if(e.target.id==="letter-editor-modal")$("letter-editor-modal").classList.add("hidden")});
  $("letter-editor-save").addEventListener("click",()=>{
    try{$("letter-state").textContent=savePrivateLetter($("letter-editor-text").value);$("letter-editor-modal").classList.add("hidden");notify("Mektup bu cihazda kaydedildi. ♡")}
    catch(error){notify(error.message||"Mektup kaydedilemedi.")}
  });
  $("letter-editor-reset").addEventListener("click",()=>{
    try{localStorage.removeItem(PRIVATE_LETTER_KEY);$("letter-editor-text").value=DEFAULT_LETTER_TEXT;$("letter-state").textContent=getLetterText();notify("Varsayılan mektup geri yüklendi.")}catch(error){notify("Tarayıcı mektup ayarını değiştirmeye izin vermedi.")}
  });
  function openLetter(){const modal=$("letter-modal");modal.classList.remove("hidden");$("letter-state").textContent=getLetterText();state.letterOpened=true;save()}
  $("letter-close").addEventListener("click",()=>$("letter-modal").classList.add("hidden"));$("letter-modal").addEventListener("click",e=>{if(e.target.id==="letter-modal")$("letter-modal").classList.add("hidden")});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){
      activePointers.clear();gesture=null;state.decorationPreview=null;
      if(audioContext?.state==="running")audioContext.suspend().catch(()=>{});
    }
  });
  await load();
  if(saveSnapshot.protected)notify("Kayıt okunamadı veya daha yeni. Eski kopya korunuyor.");
  beginOnboarding(!state.catName);updateInstallButton();resize();updateCounts();renderSeedShop();renderDecorShop();renderCollection();clock();if(!state.catName){$("cat-name-modal").classList.remove("hidden");$("cat-name-input").focus()}$("cat-name-save").addEventListener("click",()=>{const name=$("cat-name-input").value.trim().slice(0,18);if(!name){$("cat-name-input").focus();return}state.catName=name;save();$("cat-name-modal").classList.add("hidden");renderOnboardingHint();notify("Tanıştığınıza sevindim, "+name+"! ♡")});$("cat-name-input").addEventListener("keydown",e=>{if(e.key==="Enter")$("cat-name-save").click()});syncGardenLoop();setInterval(()=>{if(restoring)return;clock();updateCounts();if(!document.hidden)draw();save()},15000);window.addEventListener("resize",resize);document.addEventListener("visibilitychange",()=>{syncGardenLoop();if(!document.hidden){clock();if(!reducedMotion&&!restoring)moveCat();draw()}});window.addEventListener("pageshow",()=>{syncGardenLoop();clock();if(!reducedMotion&&!restoring)moveCat();draw()});
  if("serviceWorker"in navigator&&location.protocol!=="file:"){
    let controlled=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange",()=>{
      if(controlled)$("update-ready").hidden=false;
      controlled=true;
    });
    $("update-ready").addEventListener("click",async()=>{
      if(!restoring&&await save())location.reload();
    });
    let registration, checking=false;
    const checkUpdate=async()=>{if(!registration||checking||!navigator.onLine)return;checking=true;try{await registration.update()}catch{}finally{checking=false}};
    window.addEventListener("online",checkUpdate);
    window.addEventListener("pageshow",checkUpdate);
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkUpdate()});
    const registerServiceWorker=()=>navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(reg=>{registration=reg;return checkUpdate()}).catch(()=>notify("Çevrimdışı kurulum tamamlanamadı."));if(document.readyState==="complete")registerServiceWorker();else window.addEventListener("load",registerServiceWorker,{once:true})}
})();