import {chromium,webkit} from "playwright";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gardenPosition} from "./garden_position.mjs";

const engine=process.env.GARDEN_BROWSER==="webkit"?webkit:chromium;
const browser=await engine.launch({headless:true,...(engine===webkit?{executablePath:webkit.executablePath()}:{})});
const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,
  reducedMotion:"reduce",serviceWorkers:"block"});
const page=await context.newPage(), errors=[];
page.on("pageerror",error=>errors.push(error.name));
page.setDefaultTimeout(8000);
const canvas=page.locator("#garden");
const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("little-garden-save-v1")));
const press=selector=>page.locator(selector).tap();
const tool=name=>press('.tool[data-tool="'+name+'"]');
async function tap(x,y){await canvas.tap({position:await gardenPosition(canvas,x,y)})}
const camera=()=>page.evaluate(()=>window.qa.camera());
const source=readFileSync(new URL("../app.js",import.meta.url),"utf8");
// An instrumented, non-cached test response keeps these probes out of the app.
await page.route("**/app.js",route=>route.fulfill({contentType:"application/javascript",
  body:source.replace("  await load();",`
  window.qa={
    camera:()=>({...state.camera}),
    rings:()=>pondRipples.length,
    water:(x,y)=>{const p=worldToScreen(x,y);return isPondWaterAt(p.x,p.y)},
    frame:draw,step:moveCat,world:state,
    serialize:saveSnapshot,restore:validateBackup,
    projects:()=>GardenLife.projects(state),
    face:()=>moveCat.facing
  };
  await load();`)}));
try{
  await page.goto("http://127.0.0.1:4173/");
  await page.fill("#cat-name-input","QA");
  await press("#cat-name-save");
  await press("#hint-dismiss");
  const home=await camera();
  const before=await read();
  assert.equal(await page.evaluate(()=>qa.water(3,7)),true);
  assert.equal(await page.evaluate(()=>qa.water(4,7)),false);
  await tap(3,7);
  assert.equal(await page.evaluate(()=>qa.rings()),1);
  await tap(4,7);
  assert.equal(await page.evaluate(()=>qa.rings()),1);
  assert.deepEqual(await read(),before,"Pond and bridge taps must not write any save.");
  await page.waitForFunction(()=>qa.rings()===0);

  // Real canvas pointer handlers, including multi-pointer cancellation.
  const pinch=await canvas.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    const trigger=(name,id,x,y)=>el.dispatchEvent(new PointerEvent("pointer"+name,
      {pointerId:id,pointerType:"touch",clientX:rect.left+x,clientY:rect.top+y,bubbles:true}));
    const p=el.projectGardenPoint(3,7);
    for(let i=0;i<6;i++){trigger("down",10,p.x,p.y);trigger("up",10,p.x,p.y)}
    const max=qa.rings();
    trigger("down",1,p.x,p.y);trigger("cancel",1,p.x,p.y);
    const center=el.projectGardenPoint(7,7);
    trigger("down",1,center.x-40,center.y);trigger("down",2,center.x+40,center.y);
    trigger("move",1,center.x-56,center.y);trigger("move",2,center.x+56,center.y);
    trigger("cancel",2,center.x+56,center.y);trigger("up",1,center.x-56,center.y);
    return {max,count:qa.rings(),zoom:qa.camera().zoom,center,after:el.projectGardenPoint(7,7)};
  });
  assert.equal(pinch.max,4);assert.equal(pinch.count,4);
  assert.ok(Math.abs(pinch.zoom-1.4)<.02);
  assert.ok(Math.hypot(pinch.after.x-pinch.center.x,pinch.after.y-pinch.center.y)<2);
  assert.deepEqual(await read(),before);
  await canvas.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    const point=el.projectGardenPoint(7,7);
    el.dispatchEvent(new WheelEvent("wheel",{deltaY:100,clientX:rect.left+point.x,clientY:rect.top+point.y}));
  });
  assert.ok((await camera()).zoom<pinch.zoom);
  await press("#camera-home");assert.deepEqual(await camera(),home);
  await page.setViewportSize({width:820,height:620});
  await page.waitForFunction(()=>document.querySelector("#garden").clientWidth>500);
  await press("#camera-home");
  await tap(3,7);
  assert.match(await page.locator("#plot-status").textContent(),/Gölet/);
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>document.querySelector("#garden").clientWidth<400);
  await press("#camera-home");
  // Holding an inventory item switches from camera pan to an explicit drag.
  await tool("decor");
  const drag=async cancel=>canvas.evaluate(async(el,cancel)=>{
    const rect=el.getBoundingClientRect();
    const trigger=(name,x,y)=>{
      const point=el.projectGardenPoint(x,y);
      el.dispatchEvent(new PointerEvent("pointer"+name,{pointerId:11,pointerType:"touch",
        clientX:rect.left+point.x,clientY:rect.top+point.y,bubbles:true}));
    };
    trigger("down",3,3);
    await new Promise(resolve=>setTimeout(resolve,390));
    trigger("move",4,3);
    const preview=qa.world.decorationPreview;
    trigger(cancel?"cancel":"up",4,3);
    return preview;
  },cancel);
  assert.equal((await drag(true)).valid,true);
  assert.equal((await read()).decorations.length,0);
  assert.equal((await drag(false)).x,4);
  assert.deepEqual((await read()).decorations,[{x:4,y:3,type:0}]);
  await press("#undo");
  assert.equal((await read()).decorInventory[0],1);
  await tool("hoe");await tap(6,10);
  await tool("seed");await tap(6,10);
  await tool("water");await tap(6,10);
  const planted=await read();
  assert.ok(planted.plots["6,10"].wateredAt);
  await tool("move");await tap(6,10);await tap(3,7);
  assert.deepEqual((await read()).plots,planted.plots);
  await press("#cancel-edit");
  await tool("move");await tap(6,10);await tap(7,10);
  assert.deepEqual((await read()).plots["7,10"],planted.plots["6,10"]);
  await press("#undo");
  assert.deepEqual((await read()).plots,planted.plots);
  await tool("move");await tap(6,10);await tap(7,10);
  await page.reload();
  await page.waitForFunction(()=>window.qa?.world.catName==="QA");
  assert.deepEqual((await read()).plots["7,10"],planted.plots["6,10"]);
  await tool("hoe");await canvas.focus();await page.keyboard.press("ArrowRight");await page.keyboard.press("ArrowDown");await page.keyboard.press("Enter");
  assert.equal((await read()).plots["8,10"].tilled,true);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator('[data-tool="select"]').getAttribute("aria-pressed"),"true");

  // Local-only second note. Neither the fixture nor the test log contains a letter.
  await press("#mailbox-open");await press("#letter-edit");
  await press("#letter-editor-modal summary");
  await page.evaluate(()=>{
    const input=document.querySelector("#note-editor");
    input.value=crypto.randomUUID();
    document.querySelector("#note-save").click();
    if(localStorage.getItem("little-garden-private-meadow-note-v1")!==input.value)throw Error("Note save failed");
  });
  await press("#letter-editor-cancel");
  assert.equal(await page.isVisible("#meadow-note"),false);
  await press("#letter-close");
  await page.evaluate(()=>{
    const s=qa.world;
    s.discoveredFlowers=[0,1,2,3,4,5];
    s.decorations=[{x:3,y:3,type:0},{x:4,y:3,type:1},{x:4,y:4,type:2}];
    s.decorInventory[0]=0;
    qa.frame();
  });
  await press("#use-object");await tap(3,3);await tap(4,4);
  await press("#cancel-edit");
  assert.ok(await page.evaluate(()=>{
    const saved=qa.serialize(), copy=qa.restore(saved);
    return copy.decorations[0].bloom===0&&copy.decorations[2].lit===true&&
      !JSON.stringify(saved).includes(localStorage.getItem("little-garden-private-meadow-note-v1"));
  }));
  await page.reload();await page.waitForFunction(()=>window.qa?.world.catName==="QA");
  assert.equal((await read()).decorations[2].lit,true);
  assert.equal((await read()).decorations[0].bloom,0);
  await press("#mailbox-open");
  assert.ok(await page.evaluate(()=>!document.querySelector("#meadow-note").hidden&&
    document.querySelector("#meadow-note").textContent===localStorage.getItem("little-garden-private-meadow-note-v1")));
  await press("#letter-close");
  assert.ok(await page.evaluate(()=>qa.projects().some(p=>p.startsWith("Sessiz"))));
  await tool("cat");await tap(4,3);
  await page.waitForFunction(()=>qa.world.worldDiscoveries.includes("lantern-rest"));
  assert.deepEqual(errors,[]);
  console.log(engine.name(),"pond, camera gestures, edit, local gift, companion and reload passed");
}finally{await browser.close()}
