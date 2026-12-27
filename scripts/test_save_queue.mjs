import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const saveStart = source.indexOf("  function save(){");
const saveEnd = source.indexOf("\n  async function load(){", saveStart);
assert.notEqual(saveStart, -1, "save() bulunamadı.");
assert.notEqual(saveEnd, -1, "save() sonu bulunamadı.");
const saveSource = source.slice(saveStart, saveEnd).trim();

function createHarness({ indexed = true, local = true, write = async () => {} } = {}) {
  const state = { value: 0 };
  const notices = [], warnings = [], writes = [];
  let localValue = null;
  const localStorage = {
    setItem(key, value) {
      if (!local) throw new Error("simulated localStorage quota failure");
      assert.equal(key, "little-garden-save-v1");
      localValue = value;
    }
  };
  const db = indexed ? {} : null;
  const sandbox = {
    saveQueue: Promise.resolve(),
    saveWarningShown: false,
    SAVE_KEY: "little-garden-save-v1",
    saveSnapshot: () => ({ value: state.value }),
    localStorage,
    openSaveDB: async () => db,
    writeSave: async (database, snapshot) => {
      writes.push(snapshot.value);
      await write(database, snapshot);
    },
    notify: message => notices.push(message),
    console: { warn: (...args) => warnings.push(args) }
  };
  const save = vm.runInNewContext("(" + saveSource + ")", sandbox);
  return {
    state, sandbox, save, notices, warnings, writes,
    get localValue() { return localValue === null ? null : JSON.parse(localValue); }
  };
}

// Rapid state changes must be written in invocation order, with the newest snapshot last.
let releaseFirst;
const firstWrite = new Promise(resolve => { releaseFirst = resolve; });
const queued = createHarness({
  write: async (_db, snapshot) => {
    if (snapshot.value === 1) await firstWrite;
  }
});
queued.state.value = 1;
const firstSave = queued.save();
await new Promise(resolve => setTimeout(resolve, 0));
queued.state.value = 2;
const secondSave = queued.save();
await new Promise(resolve => setTimeout(resolve, 0));
assert.deepEqual(queued.writes, [1], "İkinci IndexedDB yazımı ilk işlem bitmeden başlamamalı.");
assert.deepEqual(queued.localValue, { value: 2 }, "localStorage her zaman en yeni anlık görüntüyü tutmalı.");
releaseFirst();
await Promise.all([firstSave, secondSave]);
assert.deepEqual(queued.writes, [1, 2], "Serileştirilmiş yazılar çağrı sırasını korumalı.");

// IndexedDB absence is acceptable when the localStorage fallback is available.
const localOnly = createHarness({ indexed: false, local: true });
localOnly.state.value = 7;
assert.equal(await localOnly.save(), true, "localStorage fallback is a successful save.");
assert.deepEqual(localOnly.localValue, { value: 7 });
assert.equal(localOnly.writes.length, 0);
assert.equal(localOnly.notices.length, 0, "Çalışan yerel yedek varken gereksiz hata gösterilmemeli.");

// If IndexedDB fails, a successful localStorage write must remain available and warn only once.
const degraded = createHarness({ write: async () => { throw new Error("simulated IndexedDB failure"); } });
degraded.state.value = 8;
assert.equal(await degraded.save(), true, "A failed IndexedDB write remains successful when localStorage saved the snapshot.");
degraded.state.value = 9;
assert.equal(await degraded.save(), true, "The newer fallback snapshot remains a successful save.");
assert.deepEqual(degraded.localValue, { value: 9 }, "IndexedDB hatası yerel yedeği silmemeli.");
assert.equal(degraded.notices.length, 1, "Sürekli depolama hatası toast yağmuruna dönüşmemeli.");
assert.match(degraded.notices[0], /yerel yedek korunuyor/);
assert.equal(degraded.warnings.length, 2, "Teknik hata ayrıntıları geliştirici konsolunda kalmalı.");

// If both storage options fail, the player must be told that progress was not saved.
const noStorage = createHarness({ indexed: false, local: false });
noStorage.state.value = 10;
assert.equal(await noStorage.save(), false, "Both unavailable stores must report a failed save to callers.");
assert.equal(noStorage.localValue, null);
assert.equal(noStorage.notices.length, 1);
assert.match(noStorage.notices[0], /güvenle kaydedilemedi/);

// An IndexedDB success is sufficient when localStorage is unavailable.
const indexedOnly = createHarness({ indexed: true, local: false });
indexedOnly.state.value = 11;
assert.equal(await indexedOnly.save(), true, "IndexedDB alone is a successful save when localStorage is unavailable.");
assert.deepEqual(indexedOnly.writes, [11]);
assert.equal(indexedOnly.notices.length, 0);

// The actual IndexedDB writer must settle on complete, error and abort.
const writeSave = vm.runInNewContext(
  "(" + source.slice(source.indexOf("  function writeSave("), source.indexOf("\n  function save(){")).trim() + ")"
);
async function exerciseTransaction(outcome) {
  let putValue = null;
  const tx = {
    objectStore: () => ({ put: (value, key) => { putValue = { value, key }; } })
  };
  const db = { transaction: (store, mode) => {
    assert.equal(store, "state");
    assert.equal(mode, "readwrite");
    return tx;
  }};
  const promise = writeSave(db, { value: 12 });
  assert.deepEqual(putValue, { value: { value: 12 }, key: "current" });
  queueMicrotask(() => {
    if (outcome === "complete") tx.oncomplete();
    else {
      tx.error = new Error("simulated " + outcome);
      tx[outcome === "error" ? "onerror" : "onabort"]();
    }
  });
  if (outcome === "complete") await promise;
  else await assert.rejects(promise, new RegExp("simulated " + outcome));
}
await exerciseTransaction("complete");
await exerciseTransaction("error");
await exerciseTransaction("abort");

// A readonly request success is not a completed transaction: abort must fall back to localStorage.
const loadStart = source.indexOf("  async function load(){");
const loadEnd = source.indexOf("\n  const activePointers", loadStart);
assert.notEqual(loadStart, -1, "load() bulunamadı.");
assert.notEqual(loadEnd, -1, "load() sonu bulunamadı.");
const loadSource = source.slice(loadStart, loadEnd).trim();
const fallbackSnapshot = { schemaVersion: 2, savedAt: 20, catName: "local-fallback" };
let appliedSnapshot = null, syncedSnapshot = null;
let readTransaction;
const readRequest = { result: { schemaVersion: 2, savedAt: 30, catName: "aborted-indexeddb" } };
readTransaction = {
  objectStore: () => ({ get: key => {
    assert.equal(key, "current");
    queueMicrotask(() => {
      readRequest.onsuccess?.();
      queueMicrotask(() => {
        readTransaction.error = new Error("simulated readonly abort after request success");
        readTransaction.onabort?.();
      });
    });
    return readRequest;
  } })
};
const loadDB = { transaction: (store, mode) => {
  assert.equal(store, "state");
  assert.equal(mode, "readonly");
  return readTransaction;
} };
let fallbackValue = JSON.stringify(fallbackSnapshot);
const loadHarness = {
  SAVE_KEY: "little-garden-save-v1",
  openSaveDB: async () => loadDB,
  localStorage: {
    getItem: key => { assert.equal(key, "little-garden-save-v1"); return fallbackValue; },
    setItem: (key, value) => { assert.equal(key, "little-garden-save-v1"); fallbackValue = value; }
  },
  chooseNewestSave: (indexed, fallback) => indexed || fallback,
  applySave: snapshot => { appliedSnapshot = snapshot; return true; },
  saveSnapshot: () => ({ schemaVersion: 2, savedAt: 40, catName: "recovered-local" }),
  writeSave: async (_db, snapshot) => { syncedSnapshot = snapshot; },
  console: { warn: () => {} }
};
const load = vm.runInNewContext("(" + loadSource + ")", loadHarness);
await load();
assert.equal(appliedSnapshot.catName, "local-fallback",
  "An IndexedDB transaction aborted after request success must not be treated as a valid read.");
assert.equal(syncedSnapshot,null,"Do not replace a potentially newer unread garden.");
assert.equal(fallbackValue,JSON.stringify(fallbackSnapshot));
assert.equal(loadHarness.saveSnapshot.protected,true);
// Reopening with a readable empty DB allows normal mirror repair.
delete loadHarness.saveSnapshot.protected;
loadHarness.openSaveDB=async()=>({transaction(){
  const tx={objectStore:()=>({get:()=>{
    const req={result:null};
    queueMicrotask(()=>{req.onsuccess();tx.oncomplete()});
    return req;
  }})};
  return tx;
}});
await load();
assert.equal(syncedSnapshot.catName, "recovered-local",
  "The valid fallback must be synchronized after recovery.");

console.log("Serileştirilmiş kayıt kuyruğu, yedek depolar, hata bildirimi ve IndexedDB transaction sonuçları başarılı.");

// Exercise the real snapshot, including nested mutations before IDB runs.
const live = {
  plots: {"6,10": {planted:true, type:0}}, decorations:[{type:2,x:1,y:1}],
  cat:{x:3}, seedInventory:[2], discoveredFlowers:[], worldDiscoveries:[]
};
const snapshot = vm.runInNewContext("(" + source.slice(source.indexOf("  function saveSnapshot("),
  source.indexOf("  function sanitizeSavePlots(")).trim() + ")", {state:live, Date:{now:()=>1234}});
const before = snapshot();
live.plots["6,10"].type=1;
live.decorations[0].x=2;
live.seedInventory[0]--;
live.cat.x++;
live.worldDiscoveries.push("first-purr");
assert.equal(before.plots["6,10"].type,0);
assert.equal(before.decorations[0].x,1);
assert.equal(before.cat.x,3);
assert.equal(before.seedInventory[0],2);
assert.equal(before.worldDiscoveries.length,0);
assert.ok(snapshot().savedAt>before.savedAt,"Same-millisecond writes need an unambiguous ordering.");
