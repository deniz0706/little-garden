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

const isoStart = source.indexOf("  const iso=");
const isoEnd = source.indexOf(";\n  function resize", isoStart);
assert.notEqual(isoStart, -1, "İzometrik koordinat fonksiyonu bulunamadı.");
assert.notEqual(isoEnd, -1, "İzometrik koordinat fonksiyonu sonu bulunamadı.");
const isoExpression = source.slice(isoStart + "  const iso=".length, isoEnd);
const iso = vm.runInNewContext(`(${isoExpression})`, { TILE_W: 76, TILE_H: 38 });

const context = {
  iso,
  canvas: { clientWidth: 1000, clientHeight: 800 },
  state: { camera: { x: 0, y: 0, zoom: 1 } }
};
const worldToScreenSource = extract("  function worldToScreen(", "  function drawWorldSprite(");
const worldToScreen = vm.runInNewContext(`(${worldToScreenSource})`, context);
function project(x, y, camera) {
  context.state.camera = camera;
  return worldToScreen(x, y);
}

const origin = project(0, 0, { x: 0, y: 0, zoom: 1 });
assert.deepEqual({ x: origin.x, y: origin.y }, { x: 500, y: 344 },
  "Dünya orijini mevcut viewport referansında kalmalı.");

const normal = project(1, 0, { x: 0, y: 0, zoom: 1 });
const zoomedIn = project(1, 0, { x: 0, y: 0, zoom: 1.5 });
const zoomedOut = project(1, 0, { x: 0, y: 0, zoom: 0.65 });
assert.ok(Math.abs((normal.x - origin.x) - 38) < 1e-10);
assert.ok(Math.abs((normal.y - origin.y) - 19) < 1e-10);
assert.ok(Math.abs((zoomedIn.x - origin.x) - 57) < 1e-10,
  "Yakınlaştırma yatay dünya mesafesini aynı oranda büyütmeli.");
assert.ok(Math.abs((zoomedIn.y - origin.y) - 28.5) < 1e-10,
  "Yakınlaştırma dikey dünya mesafesini aynı oranda büyütmeli.");
assert.ok(Math.abs((zoomedOut.x - origin.x) - 24.7) < 1e-10,
  "Uzaklaştırma yatay dünya mesafesini aynı oranda küçültmeli.");
assert.ok(Math.abs((zoomedOut.y - origin.y) - 12.35) < 1e-10,
  "Uzaklaştırma dikey dünya mesafesini aynı oranda küçültmeli.");

const panned = project(0, 0, { x: 12, y: -7, zoom: 2 });
assert.deepEqual({ x: panned.x, y: panned.y }, { x: 512, y: 337 },
  "Kamera kaydırması zoom'dan bağımsız ekran pikseli olarak kalmalı.");

console.log("İzometrik kamera zoom ve koordinat testleri başarılı.");
