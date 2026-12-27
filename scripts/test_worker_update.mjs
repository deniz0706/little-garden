import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFileSync} from "node:fs";
import {chromium} from "playwright";

// Only this ephemeral loopback origin switches builds. No production data.
const worker=readFileSync(new URL("../sw.js",import.meta.url),"utf8");
let stage="old";
const server=createServer(async(req,res)=>{
  try{
    if(req.url==="/sw.js"){
      res.writeHead(200,{"Content-Type":"application/javascript","Cache-Control":"no-store"});
      const old=worker.replace(/little-garden-v\d+/,"little-garden-v1");
      res.end(stage==="old"?old:stage==="broken"?worker+"\n// incomplete release":worker);
      return;
    }
    if(stage==="broken"&&req.url==="/garden-render.js"){res.writeHead(503);res.end();return}
    const response=await fetch("http://127.0.0.1:4173"+req.url);
    res.writeHead(response.status,{"Content-Type":response.headers.get("content-type"),"Cache-Control":"no-store"});
    res.end(Buffer.from(await response.arrayBuffer()));
  }catch{res.writeHead(503);res.end()}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const browser=await chromium.launch();
try{
  const context=await browser.newContext({reducedMotion:"reduce"});
  const page=await context.newPage();
  page.setDefaultTimeout(12000);
  const origin="http://127.0.0.1:"+server.address().port+"/";
  await page.goto(origin);
  await page.fill("#cat-name-input","QA");
  await page.click("#cat-name-save");
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.evaluate(async()=>{
    await caches.open("little-garden-unrelated");
    const reg=await navigator.serviceWorker.ready;
    window.updated=(resume=false)=>new Promise((resolve,reject)=>{
      reg.addEventListener("updatefound",()=>{
        const pending=reg.installing;
        pending.addEventListener("statechange",()=>{
          if(["redundant","activated"].includes(pending.state))resolve(pending.state);
        });
      },{once:true});
      if(resume)window.dispatchEvent(new Event("online"));else reg.update().catch(reject);
    });
  });
  stage="broken";
  assert.equal(await page.evaluate(()=>window.updated()),"redundant");
  assert.ok(await page.evaluate(()=>caches.has("little-garden-v1")));
  stage="new";
  assert.equal(await page.evaluate(()=>window.updated(true)),"activated");
  await page.waitForSelector("#update-ready",{state:"visible"});
  const names=await page.evaluate(()=>caches.keys());
  assert.ok(names.includes("little-garden-unrelated"));
  assert.ok(!names.includes("little-garden-v1"));
  await context.setOffline(true);
  await Promise.all([page.waitForEvent("load"),page.click("#update-ready")]);
  await page.waitForFunction(()=>document.querySelector("#garden").width>300);
  assert.ok(await page.isHidden("#cat-name-modal"));
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("little-garden-save-v1")).catName),"QA");
  console.log("Interrupted upgrade, scoped cleanup, explicit refresh and offline recovery passed.");
}finally{await browser.close();server.close()}
