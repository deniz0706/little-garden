import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const start = source.indexOf("  function getAmbientMoment(");
const end = source.indexOf("\n  function getAmbientCatVisitorTarget(", start);
assert.notEqual(start, -1, "Hava ve saat olay seçicisi bulunamadı.");
assert.notEqual(end, -1, "Hava ve saat olay seçicisinin sonu bulunamadı.");
const getAmbientMoment = vm.runInNewContext("(" + source.slice(start, end).trim() + ")");

// Full weather x local-time acceptance matrix. A single 36-second window
// appears only in every third 30-minute cycle; rain suppresses all visitors.
const eventMatrix = {
  sunny:  { morning: "pond-birds", afternoon: "flower-pollinator", evening: "fireflies", night: "fireflies" },
  cloudy: { morning: "pond-birds", afternoon: null, evening: "fireflies", night: "fireflies" },
  rainy:  { morning: null, afternoon: null, evening: null, night: null },
  foggy:  { morning: "pond-birds", afternoon: null, evening: "fireflies", night: "fireflies" }
};
const timeSlots = [
  ["morning", 8],
  ["afternoon", 13],
  ["evening", 18],
  ["night", 23]
];
for (const [weather, slots] of Object.entries(eventMatrix)) {
  for (const [period, hour] of timeSlots) {
    assert.equal(getAmbientMoment(hour, weather, 1000, 1), slots[period],
      `${weather}/${period} event matrix entry must match the design.`);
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

console.log("Hava/saat ambient olay matrisi, seyrek gösterim ve reduced-motion testleri başarılı.");
