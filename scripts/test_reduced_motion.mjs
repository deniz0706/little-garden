import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
assert.ok(source.includes("setInterval(()=>{if(restoring)return;clock();updateCounts();if(!document.hidden)draw();save()},15000)"),
  "Gizli sekmede düşük frekanslı yenileme durum ve kaydı korumalı, Canvas'ı yeniden çizmemelidir.");
assert.ok(source.includes("if(reducedMotion)state.cat.moving=false;")&&source.includes("if(reducedMotion){draw();return}"),
  "Azaltılmış hareket modunda kedi hareketi durmalı; görünür sayfada yalnızca statik kare çizilmeli.");
assert.ok(source.includes("if(document.hidden)return;"),
  "Gizli sekmede sürekli bahçe animasyon döngüsü başlatılmamalı.");
assert.ok(source.includes('document.addEventListener("visibilitychange",()=>{syncGardenLoop();if(!document.hidden){clock();if(!reducedMotion&&!restoring)animationClock.resume(performance.now());draw()}})'),
  "Sekme görünürlüğü değiştiğinde animasyon döngüsü durdurulup yeniden başlatılmalı.");
assert.ok(source.includes('window.addEventListener("pageshow",()=>{syncGardenLoop();clock();if(!reducedMotion&&!restoring)animationClock.resume(performance.now());draw()})'),
  "Sayfaya geri dönüldüğünde animasyon döngüsü güvenli şekilde senkronize edilmeli.");
assert.ok(source.includes("gardenLoop=setInterval(()=>{animationClock.frame(performance.now(),simulateCompanion);draw()},33)"),
  "Görünür ve normal hareket modunda mevcut animasyon döngüsü korunmalı.");

const start = source.indexOf("  function syncGardenLoop(){");
const end = source.indexOf("\n  function setReducedMotion(", start);
assert.notEqual(start, -1, "Bahçe döngüsü işlevi bulunmalı.");
assert.notEqual(end, -1, "Bahçe döngüsü işlevinin sonu bulunmalı.");
const vm = await import("node:vm");
let hidden = true;
let intervalCount = 0;
const cleared = [];
const state = { cat: { moving: true } };
let draws = 0;
const syncGardenLoop = vm.runInNewContext(
  "(" + source.slice(start, end).trim() + ")",
  {
    gardenLoop: null, performance,animationClock:{resume(){}},
    reducedMotion: false,
    document: { get hidden() { return hidden; } },
    state,
    draw() { draws++; },
    moveCat() {},
    setInterval() { intervalCount++; return intervalCount; },
    clearInterval(id) { cleared.push(id); }
  }
);
syncGardenLoop();
assert.equal(intervalCount, 0, "Hidden page must not start the 30 FPS garden loop.");
hidden = false;
syncGardenLoop();
assert.equal(intervalCount, 1, "Visible page must start the garden loop.");
hidden = true;
syncGardenLoop();
assert.deepEqual(cleared, [1], "Hiding the page must clear its active garden loop.");

let reducedIntervalCount = 0;
let reducedDraws = 0;
const reducedState = { cat: { moving: true } };
const reducedLoop = vm.runInNewContext(
  "(" + source.slice(start, end).trim() + ")",
  {
    gardenLoop: null, performance,animationClock:{resume(){}},
    reducedMotion: true,
    document: { hidden: false },
    state: reducedState,
    draw() { reducedDraws++; },
    moveCat() {},
    setInterval() { reducedIntervalCount++; return reducedIntervalCount; },
    clearInterval() {}
  }
);
reducedLoop();
assert.equal(reducedIntervalCount, 0, "Reduced-motion mode must not start the animation interval.");
assert.equal(reducedState.cat.moving, false, "Reduced-motion mode must keep autonomous cat movement stopped.");
assert.equal(reducedDraws, 1, "Reduced-motion mode must still render a static frame.");


let hiddenReducedDraws = 0;
let hiddenReducedIntervals = 0;
const hiddenReducedState = { cat: { moving: true } };
const hiddenReducedLoop = vm.runInNewContext(
  "(" + source.slice(start, end).trim() + ")",
  {
    gardenLoop: null, performance,animationClock:{resume(){}},
    reducedMotion: true,
    document: { hidden: true },
    state: hiddenReducedState,
    draw() { hiddenReducedDraws++; },
    moveCat() {},
    setInterval() { hiddenReducedIntervals++; return hiddenReducedIntervals; },
    clearInterval() {}
  }
);
hiddenReducedLoop();
assert.equal(hiddenReducedIntervals, 0, "Hidden + reduced-motion page must not start an animation interval.");
assert.equal(hiddenReducedDraws, 0, "Hidden + reduced-motion page must not redraw even a static Canvas frame.");
assert.equal(hiddenReducedState.cat.moving, false, "Reduced-motion state must still stop autonomous movement while hidden.");

console.log("Azaltılmış hareket ve gizli sekme animasyon döngüsü testleri başarılı.");
