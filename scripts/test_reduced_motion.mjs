import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
assert.ok(source.includes("setInterval(()=>{clock();updateCounts();draw();save()},15000)"),
  "Düşük frekanslı durum yenilemesi Canvas'ı da yeniden çizmelidir.");
assert.ok(source.includes("if(reducedMotion){state.cat.moving=false;draw();return}"),
  "Azaltılmış hareket modunda sürekli kedi hareketi durmalı.");
assert.ok(source.includes("gardenLoop=setInterval(()=>{moveCat();draw()},33)"),
  "Normal hareket modunun mevcut animasyon döngüsü korunmalı.");

console.log("Azaltılmış hareket görsel yenileme testleri başarılı.");
