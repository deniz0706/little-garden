import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const start = source.indexOf("  function getAmbientMoment(");
const end = source.indexOf("\n  function getAmbientCatReaction(", start);
assert.notEqual(start, -1, "Hava ve saat olay seçicisi bulunamadı.");
assert.notEqual(end, -1, "Hava ve saat olay seçicisinin sonu bulunamadı.");
const getAmbientMoment = vm.runInNewContext("(" + source.slice(start, end).trim() + ")");

const eventMatrix = {
  sunny: ["pond-birds", "flower-pollinator", "fireflies", "fireflies"],
  cloudy: ["pond-birds", null, "fireflies", "fireflies"],
  rainy: [null, null, null, null],
  foggy: ["pond-birds", null, "fireflies", "fireflies"]
};
const matrixHours = [8, 13, 18, 23];
for (const [weather, expected] of Object.entries(eventMatrix)) {
  for (let period = 0; period < matrixHours.length; period++) {
    assert.equal(getAmbientMoment(matrixHours[period], weather, 1000, 1), expected[period],
      weather + " hava durumunda saat dilimi " + matrixHours[period] + " için ambient olayı doğru seçilmeli.");
  }
}
for (const weather of ["sunny", "cloudy", "foggy"]) {
  assert.equal(getAmbientMoment(8, weather, 1000, 1), "pond-birds",
    weather + " sabahında gölet kuşları görülebilmeli.");
}
assert.equal(getAmbientMoment(8, "rainy", 1000, 1), null,
  "Yağmurda ziyaretçi olayı başlatılmamalı.");
assert.equal(getAmbientMoment(13, "sunny", 1000, 1), "flower-pollinator",
  "Güneşli öğleden sonra çiçek tozlaştırıcısı görülebilmeli.");
for (const weather of ["cloudy", "foggy"]) {
  assert.equal(getAmbientMoment(13, weather, 1000, 1), null,
    "Bulutlu/sisli öğleden sonra fazladan ziyaretçi olayı oluşturmamalı.");
}
for (const weather of ["sunny", "cloudy", "foggy"]) {
  assert.equal(getAmbientMoment(18, weather, 1000, 1), "fireflies",
    weather + " akşamında ateş böcekleri görülebilmeli.");
  assert.equal(getAmbientMoment(23, weather, 1000, 1), "fireflies",
    weather + " gecesinde ateş böcekleri görülebilmeli.");
}
assert.equal(getAmbientMoment(8, "sunny", 36000, 1), null,
  "Olay penceresi geçince ziyaretçi kaybolmalı.");
assert.equal(getAmbientMoment(8, "sunny", 1000, 0), null,
  "Olaylar her döngüde değil, seyrek aralıklarla görünmeli.");
assert.equal(getAmbientMoment(8, "sunny", 1000, 2), null);
assert.equal(getAmbientMoment(24, "sunny", 1000, 1), null,
  "Geçersiz saat reddedilmeli.");
assert.ok(source.includes("const motionAt=reducedMotion?0:at"),
  "Azaltılmış harekette ziyaretçi animasyonları sabitlenmeli.");
assert.ok(source.includes("flap=(reducedMotion?0:Math.abs(Math.sin(Date.now()/125))*3*z)"),
  "Azaltılmış harekette kelebek kanatları sabitlenmeli.");
assert.ok(source.includes("const t=(reducedMotion?0:Date.now())/90"),
  "Azaltılmış harekette yağmur çizgileri sabitlenmeli.");
assert.ok(source.includes("function getAmbientMoment") && source.includes("function drawAmbientMoment"),
  "Ambient olay seçimi ve çizimi ayrı tutulmalı.");
assert.ok(source.includes("const now=Date.now(),moment=getAmbientMoment(h,state.weather,now%1800000,Math.floor(now/1800000))"),
  "Ambient olay seçimi her çizimde güncel yerel saat ve zaman penceresinden hesaplanmalı.");
assert.ok(source.includes('document.addEventListener("visibilitychange",()=>{if(!document.hidden){clock();moveCat();draw()}})'),
  "Uygulama görünür olduğunda yerel saat, kedi davranışı ve dünya yeniden hesaplanmalı.");
assert.ok(source.includes('window.addEventListener("pageshow",()=>{clock();moveCat();draw()})'),
  "BFCache/pageshow dönüşünde yerel saat ve ambient dünya yeniden hesaplanmalı.");

console.log("Hava/saat ambient olay matrisi, seyrek gösterim ve reduced-motion testleri başarılı.");
