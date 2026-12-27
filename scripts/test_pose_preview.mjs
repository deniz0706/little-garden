import assert from "node:assert/strict";
import {chromium} from "playwright";
const browser=await chromium.launch();
try{
  const page=await browser.newPage({reducedMotion:"reduce",isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.name));
  await page.goto("http://127.0.0.1:4173/docs/cat-motion.html");
  const clips=await page.evaluate(()=>{
    if(running)throw Error("Autoplay");
    const images=new Set();
    for(const name of CatMotion.clips){
      el("clip").value=name;
      for(let i=0;i<60;i++)step();
      draw();
      images.add(canvas.toDataURL());
    }
    return images.size;
  });
  assert.equal(clips,10);
  // Exclude the translucent ground shadow. A detached paw produces a second
  // opaque component even though the numeric gait and pose samples look valid.
  const breaks=await page.evaluate(()=>{
    const surface=document.createElement("canvas");
    const size=160;
    surface.width=surface.height=size;
    const c=surface.getContext("2d",{willReadFrequently:true});
    c.setTransform(2,0,0,2,80,110);
    const walker=CatMotion.still("walk");
    let failures=0;
    for(let direction=0;direction<16;direction++)for(let step=0;step<12;step++){
      walker.angle=direction*Math.PI/8;
      walker.phase=step*Math.PI/6;
      c.clearRect(-40,-55,80,80);
      GardenRender.companion(c,{},walker,false,0);
      const rgba=c.getImageData(0,0,size,size).data;
      let parts=0;
      for(let i=3;i<rgba.length;i+=4){
        if(rgba[i]<192)continue;
        const stack=[i];rgba[i]=0;
        let count=0;
        while(stack.length){
          const n=stack.pop();count++;
          for(const d of [-4,4,-4*size,4*size]){
            if(rgba[n+d]>=192){rgba[n+d]=0;stack.push(n+d)}
          }
        }
        if(count>=12)parts++;
      }
      if(parts!==1)failures++;
    }
    return failures;
  });
  assert.equal(breaks,0,"The opaque cat must stay connected throughout the stride");
  await page.click("#tick");
  await page.click("#toggle");
  await page.waitForFunction(()=>running&&a.age>2.2);
  await page.goto("http://127.0.0.1:4173/");
  await page.fill("#cat-name-input","QA");await page.click("#cat-name-save");
  for(const [width,height] of [[390,844],[844,390],[920,1400],[1400,920]]){
    await page.setViewportSize({width,height});
    await page.waitForFunction(()=>document.querySelector("#garden").clientHeight>90);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&
      [...document.querySelectorAll(".status-row button,.tool")].every(b=>{
        const r=b.getBoundingClientRect();
        return !r.width||r.height>=44&&r.top>=0&&r.bottom<=innerHeight+1;
      })),width+"x"+height);
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
