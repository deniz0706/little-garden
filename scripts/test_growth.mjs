import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const flowers = [{ hours: 4 }, { hours: 6 }, { hours: 8 }, { hours: 12 }, { hours: 18 }, { hours: 24 }];
let now = 0;
class TestDate extends Date {
  static now() { return now; }
}
function extract(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(start, -1, `Fonksiyon bulunamadı: ${startMarker}`);
  assert.notEqual(end, -1, `Fonksiyon sonu bulunamadı: ${endMarker}`);
  return source.slice(start, end).trim();
}
const waterPlant = vm.runInNewContext(
  `(${extract("  function waterPlant(", "  function getGrowth(")})`,
  { Date: TestDate }
);
const getGrowth = vm.runInNewContext(
  `(${extract("  function getGrowth(", "  let deferredInstallPrompt")})`,
  { Date: TestDate, FLOWERS: flowers }
);

const hour = 60 * 60 * 1000;
const plant = { planted: true, type: 0, plantedAt: 0, wateredAt: null };

now = 2 * hour;
assert.equal(getGrowth(plant).progress, 0.5, "Sulama öncesi normal büyüme korunmalı.");

now = 3 * hour;
assert.equal(waterPlant(plant), true, "İlk sulama kaydedilmeli.");
assert.equal(getGrowth(plant).progress, 0.75, "İlk sulama geçmiş büyümeyi hızlandırmamalı.");
const firstWatering = plant.wateredAt;

now = 3.5 * hour;
assert.equal(waterPlant(plant), false, "Tekrar sulama yeni bonus oluşturmamalı.");
assert.equal(plant.wateredAt, firstWatering, "İlk sulama zamanı korunmalı.");
assert.ok(Math.abs(getGrowth(plant).progress - ((3 + 0.5 / 0.88) / 4)) < 1e-10,
  "Hız bonusu yalnızca ilk sulamadan sonraki süreye uygulanmalı.");

const lateWatered = { planted: true, type: 0, plantedAt: 0, wateredAt: null };
now = 3.8 * hour;
assert.equal(waterPlant(lateWatered), true);
assert.equal(getGrowth(lateWatered).ready, false,
  "Geç sulama, neredeyse olgun çiçeği anında hasada hazır yapmamalı.");
now = 4 * hour;
assert.equal(getGrowth(lateWatered).ready, true,
  "Sulama sonrası hızlanan çiçek uygun zamanda olgunlaşmalı.");

assert.equal(waterPlant({ planted: false, plantedAt: 0 }), false,
  "Ekilmemiş toprak sulama bonusu almamalı.");

const rainFirst = { planted: true, type: 0, plantedAt: 0, wateredAt: null };
now = 1 * hour;
assert.equal(waterPlant(rainFirst), true, "Rain may grant the single watering benefit.");
const rainTimestamp = rainFirst.wateredAt;
now = 2 * hour;
assert.equal(waterPlant(rainFirst), false, "Manual watering after rain must not stack another benefit.");
assert.equal(rainFirst.wateredAt, rainTimestamp, "Rain's original watering timestamp must remain unchanged.");

const handFirst = { planted: true, type: 0, plantedAt: 0, wateredAt: null };
now = 1 * hour;
assert.equal(waterPlant(handFirst), true, "Manual watering may grant the single watering benefit.");
const handTimestamp = handFirst.wateredAt;
now = 2 * hour;
assert.equal(waterPlant(handFirst), false, "Rain after manual watering must not stack another benefit.");
assert.equal(handFirst.wateredAt, handTimestamp, "Manual watering's original timestamp must remain unchanged.");


assert.ok(source.includes("changed=waterPlant(plot)||changed"),
  "Yağmur, manuel sulamayla aynı tek-seferlik kayıt işlevini kullanmalı.");
assert.ok(source.includes("if(waterPlant(state.plots[k]))"),
  "Manuel sulama tek-seferlik kayıt işlevini kullanmalı.");

console.log("Büyüme ve tek seferlik sulama testleri başarılı.");
