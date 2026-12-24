import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const start = source.indexOf("  function safeStorageGet(");
const end = source.indexOf("\n  const TILE_W", start);
assert.notEqual(start, -1, "Safe storage helpers must exist.");
assert.notEqual(end, -1, "Safe storage helper block must be bounded.");
const helpers = source.slice(start, end);
const blockedStorage = {
  getItem() { throw new Error("SecurityError"); },
  setItem() { throw new Error("SecurityError"); }
};
const blocked = vm.runInNewContext("(" + helpers + "; ({safeStorageGet,safeStorageSet}) )", {
  window: { get localStorage() { throw new Error("SecurityError"); } }
});
assert.equal(blocked.safeStorageGet("little-garden-motion"), null,
  "Blocked localStorage reads must fall back to no explicit preference.");
assert.equal(blocked.safeStorageSet("little-garden-sound", "on"), false,
  "Blocked localStorage writes must report failure without throwing.");

const values = new Map();
const available = vm.runInNewContext("(" + helpers + "; ({safeStorageGet,safeStorageSet}) )", {
  window: { localStorage: {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); }
  } }
});
assert.equal(available.safeStorageGet("little-garden-motion"), null);
assert.equal(available.safeStorageSet("little-garden-motion", "reduce"), true);
assert.equal(available.safeStorageGet("little-garden-motion"), "reduce");

for (const key of ["little-garden-motion", "little-garden-sound"]) {
  assert.ok(source.includes('safeStorageGet("' + key + '")'),
    key + " must be read through the guarded helper.");
}
assert.ok(source.includes('if(safeStorageGet("little-garden-motion")===null)setReducedMotion'),
  "OS reduced-motion changes must still apply when no explicit preference is stored.");
assert.ok(source.includes('safeStorageSet("little-garden-weather-date",dayKey)') &&
  source.includes('safeStorageSet("little-garden-weather",state.weather)'),
  "Daily weather preference metadata must not crash the game when storage is unavailable.");
assert.ok(source.includes("if(!saved)notify("),
  "A failed preference write must be communicated instead of silently claiming persistence.");

console.log("Blocked browser preference storage and safe fallbacks passed.");
