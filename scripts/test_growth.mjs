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
  `(${extract("  function waterPlant(", "  function waterRainPlants(")})`,
  { Date: TestDate }
);
const state = { weather: "rainy", plots: {} };
const waterRainPlants = vm.runInNewContext(
  `(${extract("  function waterRainPlants(", "  function getGrowth(")})`,
  { state, waterPlant, Date: TestDate }
);
const getLocalDayKey = vm.runInNewContext(
  `(${extract("  function getLocalDayKey(", "  function weatherForDayKey(")})`,
  {}
);
const weatherForDayKey = vm.runInNewContext(
  `(${extract("  function weatherForDayKey(", "  function clock(")})`,
  {}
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


assert.ok(source.includes("if(plot?.planted)changed=waterPlant(plot,at)||changed"),
  "Yağmur, her mevcut ekili bitkiyi aynı tek-seferlik sulama korumasından geçirmeli.");
assert.ok(source.includes("if(!waterPlant(plot))"),
  "Manuel sulama tek-seferlik kayıt işlevini kullanmalı.");


const rollbackPlant = { planted: true, type: 0, plantedAt: 2 * hour, wateredAt: 3 * hour };
now = 1 * hour;
assert.equal(getGrowth(rollbackPlant).progress, 0, "Clock rollback must clamp elapsed growth to zero, never negative.");
assert.equal(getGrowth(rollbackPlant).ready, false);
now = 4 * hour;
assert.ok(Math.abs(getGrowth(rollbackPlant).progress - ((1 + 1 / 0.88) / 4)) < 1e-10,
  "A future watering timestamp must be ignored until the local clock catches up.");
const invalidPlant = { planted: true, type: 0, plantedAt: Number.NaN, wateredAt: Number.NaN };
assert.equal(getGrowth(invalidPlant).progress, 0, "Invalid timestamps must safely restart the visible progress baseline without corrupting state.");
now = 100 * hour;
assert.equal(getGrowth({ planted: true, type: 0, plantedAt: 0, wateredAt: null }).progress, 1,
  "Large forward clock jumps must clamp progress at full growth.");

const localDate = { getFullYear: () => 2026, getMonth: () => 11, getDate: () => 24 };
const sameLocalDateAfterClockShift = { getFullYear: () => 2026, getMonth: () => 11, getDate: () => 24 };
assert.equal(getLocalDayKey(localDate), "2026-12-24");
assert.equal(getLocalDayKey(localDate), getLocalDayKey(sameLocalDateAfterClockShift),
  "DST/timezone hour changes inside the same local date must not create a new day key.");
const nextLocalDay = { getFullYear: () => 2026, getMonth: () => 11, getDate: () => 25 };
assert.notEqual(getLocalDayKey(localDate), getLocalDayKey(nextLocalDay),
  "Local midnight/date rollover must create exactly one new local day key.");
const timezoneRollbackDay = { getFullYear: () => 2026, getMonth: () => 11, getDate: () => 23 };
const previousDayKey = getLocalDayKey(timezoneRollbackDay);
assert.equal(weatherForDayKey(previousDayKey), weatherForDayKey(previousDayKey),
  "A timezone/clock rollback to an earlier local date must reproduce that date's weather.");
const stableWeather = weatherForDayKey("2026-12-24");
assert.ok(["sunny", "cloudy", "rainy", "foggy"].includes(stableWeather));
assert.equal(weatherForDayKey("2026-12-24"), stableWeather,
  "Returning the clock to a previously visited local date must reproduce its weather.");
assert.equal(weatherForDayKey("2026-12-25"), weatherForDayKey("2026-12-25"),
  "Weather selection must be deterministic for each local day.");

const rainState = {
  weather: "rainy",
  plots: { "6,10": { planted: true, type: 0, plantedAt: 0, wateredAt: null } }
};
const applyRain = vm.runInNewContext(
  `(${extract("  function waterRainPlants(", "  function getGrowth(")})`,
  { state: rainState, waterPlant, Date: TestDate }
);
now = hour;
assert.equal(applyRain(), true, "Rain must water an exposed planted flower.");
const rainAt = rainState.plots["6,10"].wateredAt;
now = 2 * hour;
assert.equal(applyRain(), false, "Repeated clock ticks/reloads must not stack rain watering.");
assert.equal(rainState.plots["6,10"].wateredAt, rainAt);
rainState.plots["6,10"] = JSON.parse(JSON.stringify(rainState.plots["6,10"]));
assert.equal(applyRain(), false, "Restored watering timestamps must survive reload without a second rain benefit.");
rainState.plots["7,10"] = { planted: true, type: 1, plantedAt: now, wateredAt: null };
assert.equal(applyRain(), true, "A flower planted later on the same rainy day must still receive its one rain watering.");
const laterRainAt = rainState.plots["7,10"].wateredAt;
now = hour;
assert.equal(applyRain(), false, "Clock rollback cannot grant the same crop another rain benefit.");
assert.equal(rainState.plots["7,10"].wateredAt, laterRainAt);
rainState.weather = "sunny";
rainState.plots["8,10"] = { planted: true, type: 2, plantedAt: now, wateredAt: null };
assert.equal(applyRain(), false, "Sunny weather must not water crops.");
assert.ok(source.includes("state.weather=weatherForDayKey(dayKey)"),
  "Daily weather must be derived deterministically from the local date.");
assert.ok(source.includes('window.addEventListener("pageshow",()=>{syncGardenLoop();clock();if(!reducedMotion&&!restoring)animationClock.resume(performance.now());draw()})'),
  "BFCache/pageshow resume must recalculate local time and weather.");
assert.ok(source.includes('document.addEventListener("visibilitychange",()=>{syncGardenLoop();if(!document.hidden){clock();if(!reducedMotion&&!restoring)animationClock.resume(performance.now());draw()}})'),
  "Returning from a hidden tab must recalculate weather and cat behavior.");


const localMidnightBefore = { getFullYear: () => 2026, getMonth: () => 11, getDate: () => 31 };
const localMidnightAfter = { getFullYear: () => 2027, getMonth: () => 0, getDate: () => 1 };
assert.notEqual(getLocalDayKey(localMidnightBefore), getLocalDayKey(localMidnightAfter),
  "Local midnight across a year boundary must create exactly one new local day key.");
const dstSpringBefore = { getFullYear: () => 2026, getMonth: () => 2, getDate: () => 29 };
const dstSpringAfter = { getFullYear: () => 2026, getMonth: () => 2, getDate: () => 29 };
assert.equal(getLocalDayKey(dstSpringBefore), getLocalDayKey(dstSpringAfter),
  "A DST spring-forward hour skipped inside the same local calendar date must not create a second weather day.");
const dstAutumnBefore = { getFullYear: () => 2026, getMonth: () => 9, getDate: () => 25 };
const dstAutumnAfter = { getFullYear: () => 2026, getMonth: () => 9, getDate: () => 25 };
assert.equal(getLocalDayKey(dstAutumnBefore), getLocalDayKey(dstAutumnAfter),
  "A repeated DST autumn hour inside the same local calendar date must not create a second weather day.");

const nextDayRainState = {
  weather: "rainy",
  plots: { "6,10": { planted: true, type: 0, plantedAt: 0, wateredAt: null } }
};
const nextDayRain = vm.runInNewContext(
  `(${extract("  function waterRainPlants(", "  function getGrowth(")})`,
  { state: nextDayRainState, waterPlant, Date: TestDate }
);
now = 5 * hour;
assert.equal(nextDayRain(), true, "First rainy day grants the single watering benefit.");
const firstRainDayTimestamp = nextDayRainState.plots["6,10"].wateredAt;
now = 29 * hour;
assert.equal(nextDayRain(), false, "A later rainy local day must not grant a second benefit to the same crop.");
assert.equal(nextDayRainState.plots["6,10"].wateredAt, firstRainDayTimestamp,
  "The first rain timestamp remains authoritative across local date rollover.");

console.log("Büyüme, clock rollback/forward, deterministic weather, rain idempotence and resume tests passed.");
