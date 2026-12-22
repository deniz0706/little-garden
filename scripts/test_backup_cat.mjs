import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const start = source.indexOf("  function sanitizeBackupCat(");
const end = source.indexOf("  function validateBackup(", start);
assert.notEqual(start, -1, "Yedek kedi temizleme fonksiyonu bulunamadı.");
assert.notEqual(end, -1, "Yedek kedi temizleme fonksiyonu sonu bulunamadı.");
const sanitizeBackupCat = vm.runInNewContext(
  `(${source.slice(start, end).trim()})`,
  { MAP_W: 15 }
);

const imported = sanitizeBackupCat({
  x: 2.5, y: 3.5, targetX: 12.5, targetY: 7.5,
  phase: 1.25, moving: true, pets: 42, heartUntil: 123,
  mood: "sleep", moodUntil: 456, nextMoodAt: 789
});
assert.deepEqual(JSON.parse(JSON.stringify(imported)), {
  x: 2.5, y: 3.5, targetX: 12.5, targetY: 7.5,
  phase: 1.25, moving: true, pets: 42, heartUntil: 123,
  mood: "sleep", moodUntil: 456, nextMoodAt: 789
}, "Yedekteki kedi durumu eksiksiz geri yüklenmeli.");

const malformed = sanitizeBackupCat({
  x: 999, y: -5, targetX: "bozuk", targetY: NaN,
  phase: "bozuk", moving: "evet", pets: -10, heartUntil: -1,
  mood: "uçuyor", moodUntil: "bozuk", nextMoodAt: null
});
assert.deepEqual(JSON.parse(JSON.stringify(malformed)), {
  x: 14, y: 0, targetX: 14, targetY: 0,
  phase: 0, moving: false, pets: 0, heartUntil: 0,
  mood: "idle", moodUntil: 0, nextMoodAt: 0
}, "Geçersiz isteğe bağlı alanlar güvenli varsayılanlara dönmeli.");

const legacy = sanitizeBackupCat({ x: 4, y: 6 });
assert.equal(legacy.x, 4);
assert.equal(legacy.y, 6);
assert.equal(legacy.pets, 0, "Eski yedeklerde eksik sayaçlar sıfırdan başlamalı.");
assert.equal(legacy.mood, "idle", "Eski yedeklerde kedi güvenli idle durumuna dönmeli.");

assert.ok(source.includes("cat:sanitizeBackupCat(cat)"),
  "Yedek içe aktarma temizlenmiş kedi verisini kullanmalı.");
assert.ok(!source.includes("cat:{...state.cat,x:"),
  "İçe aktarma mevcut cihazın kedi durumunu yedek verisinin üzerine yazmamalı.");

console.log("Yedek kedi durumu ve eski sürüm uyumluluk testleri başarılı.");
