import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const start = source.indexOf("  const RESERVED_DECOR_AREAS=");
const end = source.indexOf(";\n  // Artwork", start);
assert.notEqual(start, -1, "Dekorasyon için ayrılmış alanlar bulunamadı.");
assert.notEqual(end, -1, "Ayrılmış alan listesinin sonu bulunamadı.");
const MEADOW_PLOT_TILES=vm.runInNewContext("("+source.slice(source.indexOf("  const MEADOW_PLOT_TILES=")+ "  const MEADOW_PLOT_TILES=".length,source.indexOf(";\n  const RESERVED_DECOR_AREAS="))+")");
const state={discoveredFlowers:[]};
const isMeadowUnlocked=vm.runInNewContext("("+source.slice(source.indexOf("  function isMeadowUnlocked("),source.indexOf("\n  function isHomeGardenPlotTile(")).trim()+")",{state});
const isMeadowPlotTile=vm.runInNewContext("("+source.slice(source.indexOf("  function isMeadowPlotTile("),source.indexOf("\n  function isPlantablePlotTile(")).trim()+")",{MEADOW_PLOT_TILES});
const areas = vm.runInNewContext(
  `(${source.slice(start + "  const RESERVED_DECOR_AREAS=".length, end)})`
);
const functionStart = source.indexOf("  function isReservedDecorTile(");
const functionEnd = source.indexOf("  let selectedPlotTile=", functionStart);
assert.notEqual(functionStart, -1, "Yerleşim kontrol fonksiyonu bulunamadı.");
assert.notEqual(functionEnd, -1, "Yerleşim kontrol fonksiyonu sonu bulunamadı.");
const isReservedDecorTile = vm.runInNewContext(
  `(${source.slice(functionStart, functionEnd).trim()})`,
  { RESERVED_DECOR_AREAS: areas, MEADOW_PLOT_TILES, isMeadowUnlocked, isMeadowPlotTile }
);

for (const [x, y, label] of [
  [3, 7, "gölet"],
  [8, 5, "ev"],
  [6, 8, "posta kutusu"],
  [11, 3, "çiçekli ağaç"],
  [12, 8, "söğüt"],
  [3, 11, "sol ağaç"],
  [10, 11, "sağ ağaç"],
  [7, 9, "ana yol"],
  [10, 9, "çiçek kümesi"]
]) {
  assert.equal(isReservedDecorTile(x, y), true, `${label} alanı dekorasyona kapalı olmalı.`);
}
assert.equal(isReservedDecorTile(8, 12), false, "Bahçedeki açık alan dekorasyona uygun kalmalı.");
assert.equal(isReservedDecorTile(13, 12), false, "Haritanın güneydoğu açık alanı kullanılabilir kalmalı.");

console.log("Bahçe landmark ve yol yerleşim testleri başarılı.");
