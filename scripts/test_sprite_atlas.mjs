import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const validator = readFileSync(new URL("./validate_sprite_assets.mjs", import.meta.url), "utf8");

function extract(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(start, -1, `Kod bulunamadı: ${startMarker}`);
  assert.notEqual(end, -1, `Kod sonu bulunamadı: ${endMarker}`);
  return source.slice(start, end).trim();
}

const validAssetRecord = vm.runInNewContext(
  `(${extract(app, "  function validAssetRecord(", "  async function loadSpriteAssets(")})`
);
const atlasAsset = {
  id: "tree_blossom",
  src: "assets/environment/nature-sheet.png",
  frame: { x: 100, y: 50, width: 200, height: 300, count: 1 },
  size: [100, 150],
  anchor: [50, 145]
};
assert.equal(validAssetRecord(atlasAsset), true, "Geçerli atlas kırpması kabul edilmeli.");
assert.equal(validAssetRecord({ ...atlasAsset, frame: { ...atlasAsset.frame, x: -1 } }), false,
  "Negatif atlas koordinatı reddedilmeli.");
assert.equal(validAssetRecord({ ...atlasAsset, frame: { ...atlasAsset.frame, y: undefined } }), false,
  "Atlas x/y koordinatları birlikte bulunmalı.");
assert.equal(validAssetRecord({ ...atlasAsset, frame: { ...atlasAsset.frame, count: 2 } }), false,
  "Tekil atlas kırpması bir kareden fazla olamaz.");

const drawCalls = [];
const spriteAssets = new Map([["tree_blossom", {
  ...atlasAsset,
  image: { name: "shared-atlas" },
  columns: 1,
  rect: { x: 100, y: 50, width: 200, height: 300 }
}]]);
const drawWorldSprite = vm.runInNewContext(
  `(${extract(app, "  function drawWorldSprite(", "  function tile(")})`,
  {
    spriteAssets,
    state: { camera: { zoom: 1.5 } },
    worldToScreen: () => ({ x: 300, y: 400 }),
    ctx: { drawImage: (...args) => drawCalls.push(args) },
    Date
  }
);
assert.equal(drawWorldSprite("tree_blossom", 0, 0), true);
assert.deepEqual(drawCalls[0].slice(1), [100, 50, 200, 300, 225, 182.5, 150, 225],
  "Atlas kırpması doğru kaynak ve hedef dikdörtgeniyle çizilmeli.");

let imageCount = 0;
class FakeImage {
  constructor() { imageCount++; }
  set src(value) { this.url = value; queueMicrotask(() => this.onload()); }
}
const imagePromiseMap = new Map();
const loadSpriteImage = vm.runInNewContext(
  `(${extract(app, "  function loadSpriteImage(", "  function validAssetRecord(")})`,
  { spriteImagePromises: imagePromiseMap, Image: FakeImage }
);
const [first, second] = await Promise.all([
  loadSpriteImage("https://example.invalid/nature-sheet.png"),
  loadSpriteImage("https://example.invalid/nature-sheet.png")
]);
assert.equal(first, second, "Aynı atlas kaynağı tek Image nesnesini paylaşmalı.");
assert.equal(imageCount, 1, "Aynı atlas yalnızca bir kez yüklenmeli.");

assert.ok(validator.includes("frame.x + frame.width > info.width")
  && validator.includes("frame.y + frame.height > info.height"),
  "CI atlas kırpmasının kaynak görsel sınırlarını aşmasını engellemeli.");
assert.ok(sw.includes("[...new Set(manifest.assets.map(asset=>{"),
  "Service worker aynı atlas dosyasını önbelleğe yalnızca bir kez eklemeli.");
assert.ok(sw.includes('const CACHE_NAME="little-garden-v24"'),
  "Atlas önbellek davranışı için service worker sürümü artırılmalı.");

console.log("İzometrik sprite atlas testleri başarılı.");
