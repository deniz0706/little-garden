import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../app.js",import.meta.url),"utf8");
function extract(name,next){
  const start=source.indexOf("  function "+name+"(");
  const end=source.indexOf("\n  function "+next+"(",start);
  assert.notEqual(start,-1,name+" bulunamadı");
  assert.notEqual(end,-1,name+" sonu bulunamadı");
  return vm.runInNewContext("("+source.slice(start,end).trim()+")");
}
const getHint=extract("getOnboardingHint","getNextOnboardingStep");
const getNext=extract("getNextOnboardingStep","renderOnboardingHint");

assert.match(getHint("soil","select"),/Toprak aracını seç/);
assert.match(getHint("soil","hoe"),/1\/2/);
assert.match(getHint("seed","hoe"),/Tohum aracını seç/);
assert.match(getHint("seed","seed"),/2\/2/);
assert.match(getHint("done","select"),/posta kutusunda mektubunu keşfedebilirsin/);
assert.equal(getNext("soil","soil-prepared"),"seed");
assert.equal(getNext("seed","seed-planted"),"done");
assert.equal(getNext("soil","seed-planted"),"soil");
assert.equal(getNext("seed","soil-prepared"),"seed");
assert.equal(getNext("done","soil-prepared"),"done");

const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
assert.match(html,/id="hint-dismiss"/);
assert.match(html,/id="hint-text"/);
const css=readFileSync(new URL("../styles.css",import.meta.url),"utf8");
assert.match(css,/\.scene-hint\.onboarding/);
console.log("First-visit onboarding transitions and hint content passed.");
