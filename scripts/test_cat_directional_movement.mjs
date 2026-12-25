import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
function extract(name, nextName) {
  const start = source.indexOf(`  function ${name}(`);
  assert.notEqual(start, -1, `Missing ${name} helper.`);
  const end = source.indexOf(`\\n  function ${nextName}(`, start + 1);
  assert.notEqual(end, -1, `Could not find end of ${name} helper.`);
  return source.slice(start, end).trim();
}
const catScreenFacingAngle = vm.runInNewContext(`(${extract("catScreenFacingAngle", "catWalkStride")})`, { TILE_W: 76, TILE_H: 38 });
const catWalkStride = vm.runInNewContext(`(${extract("catWalkStride", "drawProceduralCat")})`);
const directions = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
const angles = directions.map(([dx,dy]) => catScreenFacingAngle(dx,dy));
assert.equal(new Set(angles.map(angle => angle.toFixed(8))).size, 8,
  "The cat must have a distinct facing direction for all eight isometric movement directions.");
for (const [dx,dy] of directions) {
  const angle=catScreenFacingAngle(dx,dy),screenX=(dx-dy)*38,screenY=(dx+dy)*19,length=Math.hypot(screenX,screenY);
  // The muzzle/nose is drawn on local +Y. Canvas rotation maps that axis to
  // (-sin(angle), cos(angle)); it must point along the projected travel vector.
  assert.ok(Math.abs(-Math.sin(angle)-screenX/length)<1e-9,"Cat muzzle X must follow projected movement.");
  assert.ok(Math.abs(Math.cos(angle)-screenY/length)<1e-9,"Cat muzzle Y must follow projected movement.");
}
assert.equal(catWalkStride(0),0);
assert.ok(Math.abs(catWalkStride(Math.PI/10)-3)<1e-9);
assert.ok(Math.abs(catWalkStride(3*Math.PI/10)+3)<1e-9);
const renderer=extract("drawProceduralCat","cat");
assert.match(renderer,/ctx\\.translate\\(0,-18\\*z\\);\\s*ctx\\.rotate\\(catFacingAngle\\)/, "Only the head should rotate toward the movement direction.");
assert.doesNotMatch(renderer,/ctx\\.translate\\(p\\.x,p\\.y\\);\\s*ctx\\.rotate\\(catFacingAngle\\)/, "The full cat body must never rotate.");
assert.match(renderer,/c\\.moving&&!sleep&&!sit/);
assert.match(renderer,/catWalkStride\\(c\\.phase\\)/);
assert.match(renderer,/finally\\{\\s*ctx\\.restore\\(\\)/);
console.log("Cat eight-direction facing and alternating walk-cycle tests passed.");
