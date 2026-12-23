import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../app.js",import.meta.url),"utf8");
function extract(startMarker,endMarker){
  const start=source.indexOf(startMarker),end=source.indexOf(endMarker,start);
  assert.notEqual(start,-1,`Kod bulunamadı: ${startMarker}`);
  assert.notEqual(end,-1,`Kod sonu bulunamadı: ${endMarker}`);
  return source.slice(start,end).trim();
}
const context={
  TILE_W:76,TILE_H:38,
  canvas:{clientWidth:900,clientHeight:700},
  state:{camera:{x:37,y:-22,zoom:1.18}},
  iso:(x,y)=>({x:(x-y)*38,y:(x+y)*19})
};
const screenToWorld=vm.runInNewContext(
  `(${extract("  function screenToWorld(","  function cameraForPinch(")})`,context
);
const cameraForPinch=vm.runInNewContext(
  `(${extract("  function cameraForPinch(","  // All render depths use the ground-contact cell)})`,context
);
function project(x,y,camera){
  const p=context.iso(x,y);
  return{x:p.x*camera.zoom+camera.x+context.canvas.clientWidth/2,
    y:p.y*camera.zoom+camera.y+context.canvas.clientHeight*.43};
}
const startMidpoint={x:312,y:284},anchor=screenToWorld(startMidpoint.x,startMidpoint.y);
assert.ok(Math.abs(project(anchor.x,anchor.y,context.state.camera).x-startMidpoint.x)<1e-9);
assert.ok(Math.abs(project(anchor.x,anchor.y,context.state.camera).y-startMidpoint.y)<1e-9,
  "Başlangıç odağı doğru dünya koordinatına çevrilmeli.");
for(const [zoom,midpoint] of [[.65,{x:260,y:310}],[.9,{x:340,y:270}],[1.5,{x:420,y:350}]]){
  const camera=cameraForPinch(anchor,midpoint,zoom),projected=project(anchor.x,anchor.y,camera);
  assert.ok(Math.abs(projected.x-midpoint.x)<1e-9,`Zoom ${zoom}: yatay odak korunmalı.`);
  assert.ok(Math.abs(projected.y-midpoint.y)<1e-9,`Zoom ${zoom}: dikey odak korunmalı.`);
}
assert.ok(source.includes('canvas.addEventListener("pointercancel"'),"İptal edilen dokunma yakalanmalı.");
assert.ok(source.includes("Math.max(.65,Math.min(1.5"),"Yakınlaştırma sınırlandırılmalı.");
assert.ok(source.includes("activePointers.size>=2"),"İki parmaklı hareket ele alınmalı.");
console.log("Pinch zoom, odak sabitleme ve pointer iptal testleri başarılı.");
