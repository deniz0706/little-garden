import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
function extract(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(start, -1, `Kod bulunamadı: ${startMarker}`);
  assert.notEqual(end, -1, `Kod sonu bulunamadı: ${endMarker}`);
  return source.slice(start, end).trim();
}
const context = {
  TILE_W: 76,
  TILE_H: 38,
  canvas: { clientWidth: 900, clientHeight: 700 },
  state: { camera: { x: 37, y: -22, zoom: 1.18 } },
  iso: (x,y)=>({x:(x-y)*38,y:(x+y)*19})
};
const screenToWorld = vm.runInNewContext(
  `(${extract("  function screenToWorld(", "  function cameraForPinch(").replace(/^function /,"function ")})`,
  context
);
const cameraForPinch = vm.runInNewContext(
  `(${extract("  function cameraForPinch(", "  function drawWorldSprite(")})`,
  context
);
function project(x,y,camera){
  const p=context.iso(x,y);
  return {x:p.x*camera.zoom+camera.x+context.canvas.clientWidth/2,
    y:p.y*camera.zoom+camera.y+context.canvas.clientHeight*.43};
}
const startMidpoint={x:312,y:284};
const anchor=screenToWorld(startMidpoint.x,startMidpoint.y);
assert.ok(Math.abs(project(anchor.x,anchor.y,context.state.camera).x-startMidpoint.x)<1e-9);
assert.ok(Math.abs(project(anchor.x,anchor.y,context.state.camera).y-startMidpoint.y)<1e-9,
  "Parmakların altındaki dünya noktası başlangıçta doğru çözülmeli.");

for(const [zoom,midpoint] of [
  [0.65,{x:260,y:310}],
  [0.9,{x:340,y:270}],
  [1.5,{x:420,y:350}]
]){
  const camera=cameraForPinch(anchor,midpoint,zoom);
  const projected=project(anchor.x,anchor.y,camera);
  assert.ok(Math.abs(projected.x-midpoint.x)<1e-9,
    `Zoom ${zoom}: dünya noktası parmak orta noktasının yatayında sabit kalmalı.`);
  assert.ok(Math.abs(projected.y-midpoint.y)<1e-9,
    `Zoom ${zoom}: dünya noktası parmak orta noktasının dikeyinde sabit kalmalı.`);
}
assert.ok(source.includes("canvas.addEventListener(\"pointercancel\""),
  "İptal edilen dokunma hareketi yakalanmalı.");
assert.ok(source.includes("Math.max(.65,Math.min(1.5"),
  "Pinch zoom sınırlandırılmalı.");
assert.ok(source.includes("activePointers.size>=2"),
  "İki parmaklı hareket ayrı ele alınmalı.");

console.log("Pinch zoom, odak sabitleme ve pointer iptal testleri başarılı.");
