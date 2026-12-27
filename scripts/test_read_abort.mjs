import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch();
try{
  const page=await browser.newPage({serviceWorkers:"block"});
  await page.addInitScript(()=>{
    const original=IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get=function(...args){
      const tx=this.transaction;
      const req=original.apply(this,args);
      if(sessionStorage.getItem("abort-read")){
        sessionStorage.removeItem("abort-read");
        queueMicrotask(()=>tx.abort());
      }
      return req;
    };
  });
  await page.goto("http://127.0.0.1:4173/");
  await page.fill("#cat-name-input","Original");
  await page.click("#cat-name-save");
  const dbName=()=>page.evaluate(()=>new Promise((resolve,reject)=>{
    const req=indexedDB.open("little-garden");
    req.onsuccess=()=>{
      const db=req.result, read=db.transaction("state").objectStore("state").get("current");
      read.onsuccess=()=>{resolve(read.result?.catName);db.close()};
      read.onerror=reject;
    };
  }));
  assert.equal(await dbName(),"Original");
  await page.evaluate(()=>{
    localStorage.removeItem("little-garden-save-v1");
    sessionStorage.setItem("abort-read","yes");
  });
  await page.reload({waitUntil:"networkidle"});
  assert.equal(await page.isVisible("#cat-name-modal"),false);
  await page.click("#mailbox-open"); // first read normally triggers save()
  await page.click("#letter-close");
  assert.equal(await dbName(),"Original");
  assert.equal(await page.evaluate(()=>localStorage.getItem("little-garden-save-v1")),null);
  await page.click("#retry-read");
  await page.waitForLoadState("networkidle");
  assert.equal(await page.isVisible("#retry-read"),false);
  assert.equal(await dbName(),"Original");
  await page.evaluate(()=>{
    const key="little-garden-save-v1",stale=JSON.parse(localStorage.getItem(key));
    stale.catName="Stale";stale.savedAt=1;
    localStorage.setItem(key,JSON.stringify(stale));
    sessionStorage.setItem("abort-read","yes");
  });
  await page.reload({waitUntil:"networkidle"});
  assert.equal(await page.isVisible("#retry-read"),true);
  assert.equal(await dbName(),"Original");
  await page.click("#retry-read");
  await page.waitForLoadState("networkidle");
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("little-garden-save-v1")).catName),"Original");
}finally{await browser.close()}
