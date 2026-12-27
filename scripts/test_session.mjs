import {chromium} from "playwright";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";

const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,
  hasTouch:true,isMobile:true,serviceWorkers:"block",reducedMotion:"reduce"});
const errors=[];
page.on("pageerror",e=>errors.push(e.name));
const session=await page.context().newCDPSession(page);
const source=readFileSync(new URL("../app.js",import.meta.url),"utf8");
await page.route("**/app.js",route=>route.fulfill({contentType:"application/javascript",
  body:source.replace("  await load();",`
  window.qa={
    prepare(){
      state.discoveredFlowers=[0,1,2,3,4,5];
      [...HOME_GARDEN_PLOT_TILES,...MEADOW_PLOT_TILES].forEach(([x,y],i)=>{
        state.plots[key(x,y)]={planted:true,plantedAt:Date.now()-86400000,type:i%6};
      });
      for(let x=0;x<MAP_W;x++)for(let y=0;y<MAP_H;y++){
        if((x+y)%2||!canPlaceDecorationAt(x,y))continue;
        const type=state.decorations.length%7;
        state.decorations.push({type,x,y});
      }
      return state.decorations.length;
    },
    run(){
      const samples=[];
      for(let i=0;i<100;i++){
        state.weather=["rainy","cloudy","sunny","foggy"][i%4];
        const t=performance.now();
        simulateCompanion();draw();
        if(i%10===0)validateBackup(saveSnapshot());
        samples.push(performance.now()-t);
      }
      return samples;
    },
    invariant(){
      return [state.decorations.length,Object.keys(state.plots).length,
        pondRipples.length,activePointers.size,gardenLoop===null];
    }
  };
  await load();`)}));
async function counters(){
  await session.send("HeapProfiler.collectGarbage");
  const dom=await session.send("Memory.getDOMCounters");
  const heap=await session.send("Runtime.getHeapUsage");
  return {listeners:dom.jsEventListeners,nodes:dom.nodes,heap:heap.usedSize};
}
try{
  await page.goto("http://127.0.0.1:4173/");
  await page.fill("#cat-name-input","QA");
  await page.click("#cat-name-save");
  const count=await page.evaluate(()=>qa.prepare());
  assert.ok(count>=40);
  await page.evaluate(()=>qa.run());
  const before=await counters(),samples=[];
  for(let i=0;i<12;i++){
    if(i%3===0)await page.setViewportSize(i%2?{width:390,height:844}:{width:1180,height:820});
    samples.push(...await page.evaluate(()=>qa.run()));
    assert.deepEqual(await page.evaluate(()=>qa.invariant()),[count,15,0,0,true]);
  }
  const after=await counters();
  const p95=samples.sort((a,b)=>a-b)[Math.floor(samples.length*.95)];
  console.log(JSON.stringify({count,frames:samples.length,before,after,p95}));
  assert.ok(after.listeners<=before.listeners+4);
  assert.ok(after.nodes<=before.nodes+80);
  assert.ok(after.heap-before.heap<4*1024*1024);
  assert.ok(p95<33,"95% of CPU submissions should fit in the 30Hz interval");
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
