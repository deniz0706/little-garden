import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app=readFileSync(new URL("../app.js",import.meta.url),"utf8");
const sw=readFileSync(new URL("../sw.js",import.meta.url),"utf8");
for(const token of ["function drawProceduralFlower(","function drawProceduralPond(","function drawProceduralCat(","function bridge(","function fern(","function mushroomCluster(","function gardenGate("]){
  assert.ok(app.includes(token),`Procedural çizim eksik: ${token}`);
}
for(const prop of ["Tree","House","Mailbox","GardenArch","GardenSign","Birdhouse"]){
  for(const pass of ["Rear","Front"])assert.ok(app.includes("function drawProcedural"+prop+pass+"("),prop+pass);
  assert.ok(app.includes("function enqueueSplit"+prop+"("),prop+" needs a split depth pass");
}
for(const token of ["loadSpriteAssets","asset-manifest.json","drawWorldSprite","new Image(","ctx.drawImage("]){
  assert.ok(!app.includes(token),`Oyun çalışırken görsel dosyası yüklenmemeli: ${token}`);
}
assert.ok(!sw.includes("asset-manifest.json"),"Service worker kaldırılan sanat manifestini önbelleğe almamalı.");
assert.ok(sw.includes('cache.addAll(APP_SHELL.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})))'),"Service worker yalnızca PWA uygulama kabuğunu önbelleğe almalı.");
console.log("Prosedürel çizim ve görsel dosyasız oyun testi başarılı.");
