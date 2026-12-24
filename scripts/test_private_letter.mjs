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

const defaultStart = source.indexOf("  const DEFAULT_LETTER_TEXT=");
const defaultEnd = source.indexOf(";\n  function readPrivateLetter(", defaultStart);
assert.notEqual(defaultStart, -1, "Varsayılan mektup metni bulunamadı.");
assert.notEqual(defaultEnd, -1, "Varsayılan mektup metninin sonu bulunamadı.");
const DEFAULT_LETTER_TEXT = vm.runInNewContext(
  "(" + source.slice(defaultStart + "  const DEFAULT_LETTER_TEXT=".length, defaultEnd) + ")"
);
const PRIVATE_LETTER_KEY = "little-garden-private-letter-v1";
const local = new Map();
const localStorage = {
  getItem(key) { return local.has(key) ? local.get(key) : null; },
  setItem(key, value) { local.set(key, String(value)); },
  removeItem(key) { local.delete(key); }
};
const state = { catName: "Pofuduk" };
const readPrivateLetter = vm.runInNewContext(
  "(" + extract("  function readPrivateLetter(", "\n  function getLetterText(") + ")",
  { localStorage, PRIVATE_LETTER_KEY }
);
const getLetterText = vm.runInNewContext(
  "(" + extract("  function getLetterText(", "\n  function savePrivateLetter(") + ")",
  { readPrivateLetter, state, DEFAULT_LETTER_TEXT }
);
const savePrivateLetter = vm.runInNewContext(
  "(" + extract("  function savePrivateLetter(", "\n  function openLetterEditor(") + ")",
  { localStorage, state, PRIVATE_LETTER_KEY, DEFAULT_LETTER_TEXT, getLetterText }
);

const defaultText = getLetterText();
assert.match(defaultText, /Sevgili bahçıvan/);
assert.match(defaultText, /Pofuduk/);
assert.match(defaultText, /Yeni yılın/);
assert.equal(defaultText.includes("{kedi}"), false, "Cat-name token should be replaced.");

const personalText = "Sevgilim,\n\nBu bahçedeki her çiçek sana küçük bir gülümseme getirsin. {kedi} de sana eşlik etsin.\n\nSeni seviyorum.";
const renderedPersonalText = savePrivateLetter(personalText);
assert.equal(local.get(PRIVATE_LETTER_KEY), personalText, "Personal text must be stored only under the local private key.");
assert.match(renderedPersonalText, /Pofuduk/, "The cat-name token must be personalized.");
assert.match(renderedPersonalText, /Seni seviyorum/);
assert.throws(() => savePrivateLetter("Kısa"), /en az 20 karakter/, "Very short content should be rejected.");

savePrivateLetter(DEFAULT_LETTER_TEXT);
assert.equal(local.has(PRIVATE_LETTER_KEY), false, "Choosing the default letter should remove the custom local entry.");
assert.equal(getLetterText(), defaultText);

const stateForSnapshot = {
  plots: {}, leaves: 0, cat: { x: 7, y: 7 }, catName: "Pofuduk",
  letterOpened: true, seedInventory: [2, 2, 1, 0, 0, 0], selectedSeed: 0,
  discoveredFlowers: [], claimedMilestones: [], decorInventory: [1, 0, 0, 0, 0, 0], decorations: []
};
const saveSnapshot = vm.runInNewContext(
  "(" + extract("  function saveSnapshot(", "\n  function sanitizeSavePlots(") + ")",
  { state: stateForSnapshot, Date: { now: () => 1000 } }
);
const snapshot = saveSnapshot();
assert.equal(Object.hasOwn(snapshot, "privateLetter"), false, "Private letter text must not enter the regular game save.");
assert.equal(Object.hasOwn(snapshot, "letterText"), false);

const FLOWERS = Array.from({ length: 6 }, () => ({}));
const DECORATIONS = Array.from({ length: 7 }, () => ({}));
const COLLECTION_MILESTONES = [{ id: "first-bloom", required: 1 }, { id: "colorful-garden", required: 3 }, { id: "spring-keeper", required: 6 }];
const reconcileClaimedMilestones = vm.runInNewContext(
  "(" + extract("  function reconcileClaimedMilestones(", "\n  function awardCollectionMilestones(") + ")",
  { COLLECTION_MILESTONES }
);
const validateBackup = vm.runInNewContext(
  "(" + extract("  function validateBackup(", "\n  async function exportBackup(") + ")",
  { FLOWERS, DECORATIONS, COLLECTION_MILESTONES, reconcileClaimedMilestones, MAP_W: 15, MAP_H: 15, sanitizeBackupCat: cat => cat }
);
const backup = validateBackup({
  schemaVersion: 1, plots: {}, leaves: 0, seedInventory: [2, 2, 1, 0, 0, 0],
  selectedSeed: 0, cat: { x: 7, y: 7 }, privateLetter: personalText
});
assert.equal(Object.hasOwn(backup, "privateLetter"), false, "JSON backup must exclude personal letter content.");

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
assert.ok(html.includes('id="letter-edit"'), "Letter modal should expose its local editor.");
assert.ok(html.includes('id="letter-editor-text"'), "Letter editor textarea should exist.");

// Storage restrictions must never prevent the default mailbox letter from opening.
const blockedStorage = {
  getItem() { throw new Error("SecurityError"); },
  setItem() { throw new Error("QuotaExceededError"); },
  removeItem() { throw new Error("SecurityError"); }
};
const blockedRead = vm.runInNewContext(
  "(" + extract("  function readPrivateLetter(", "\n  function getLetterText(") + ")",
  { localStorage: blockedStorage, PRIVATE_LETTER_KEY }
);
const blockedLetterText = vm.runInNewContext(
  "(" + extract("  function getLetterText(", "\n  function savePrivateLetter(") + ")",
  { readPrivateLetter: blockedRead, state, DEFAULT_LETTER_TEXT }
);
assert.match(blockedLetterText(), /Sevgili bahçıvan/,
  "The default letter must remain readable when localStorage access is blocked.");
assert.match(blockedLetterText(), /Pofuduk/,
  "The default letter must still personalize the cat name without storage.");
const blockedSavePrivateLetter = vm.runInNewContext(
  "(" + extract("  function savePrivateLetter(", "\n  function openLetterEditor(") + ")",
  { localStorage: blockedStorage, state, PRIVATE_LETTER_KEY, DEFAULT_LETTER_TEXT, getLetterText: blockedLetterText }
);
assert.throws(() => blockedSavePrivateLetter("Bu metin depolanamayacak kadar uzun ve anlamlı bir kişisel mektup."),
  /QuotaExceededError/,
  "A failed local write must be surfaced to the UI error handler rather than silently reported as saved.");


// The editor must still open with the default template when the private key is unreadable.
const editorElements = {
  "letter-editor-text": { value: "", focus() {} },
  "letter-editor-modal": { dataset: {}, classList: { remove() {} } },
  "letter-edit": { id: "letter-edit" }
};
const editorFocusReturn = new Map();
const blockedEditor = vm.runInNewContext(
  "(" + extract("  function openLetterEditor(){", "\n  $(") + ")",
  { $: id => editorElements[id], dialogReturnFocus: editorFocusReturn, readPrivateLetter: blockedRead, DEFAULT_LETTER_TEXT }
);
blockedEditor();
assert.equal(editorElements["letter-editor-text"].value, DEFAULT_LETTER_TEXT,
  "The editor must use the default template when stored text cannot be read.");
assert.equal(editorElements["letter-editor-modal"].dataset.returnFocusId, "letter-edit",
  "The nested editor must retain its explicit focus-return target.");
assert.equal(editorFocusReturn.get(editorElements["letter-editor-modal"]), editorElements["letter-edit"],
  "The nested editor must register its opener for focus restoration.");

// Exercise the actual reset handler's catch path, not just the mocked storage method.
const resetStart = source.indexOf('  $("letter-editor-reset").addEventListener("click",()=>{');
const resetEnd = source.indexOf("\n  });", resetStart);
assert.notEqual(resetStart, -1, "The private-letter reset handler must exist.");
assert.notEqual(resetEnd, -1, "The private-letter reset handler must be bounded.");
const resetPrefix = '  $("letter-editor-reset").addEventListener("click",()=>{';
const resetBody = source.slice(resetStart + resetPrefix.length, resetEnd);
const resetMessages = [];
const resetElements = {
  "letter-editor-text": { value: "" },
  "letter-state": { textContent: "" }
};
const resetHandler = vm.runInNewContext(
  "() => {" + resetBody + "}",
  {
    localStorage: blockedStorage,
    PRIVATE_LETTER_KEY,
    DEFAULT_LETTER_TEXT,
    getLetterText: blockedLetterText,
    $: id => resetElements[id],
    notify: message => resetMessages.push(message)
  }
);
resetHandler();
assert.deepEqual(resetMessages, ["Tarayıcı mektup ayarını değiştirmeye izin vermedi."],
  "A failed reset must show the storage error instead of claiming success.");
assert.equal(resetElements["letter-editor-text"].value, "",
  "A failed reset must not pretend the editor was reset.");

console.log("Yerel özel mektup, kedi adı yer tutucusu, yedek gizliliği ve depolama hatası geri dönüş testleri başarılı.");
