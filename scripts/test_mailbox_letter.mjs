import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../app.js",import.meta.url),"utf8");
const start=source.indexOf("  function openLetter(){");
const end=source.indexOf('\n  $("letter-close")',start);
assert.notEqual(start,-1,"Posta kutusu işlevi bulunamadı.");
assert.notEqual(end,-1,"Posta kutusu işlevinin sonu bulunamadı.");

const classes=new Set(["hidden"]);
const defaultStart=source.indexOf("  const DEFAULT_LETTER_TEXT=");
const defaultEnd=source.indexOf(";\n  function readPrivateLetter(",defaultStart);
assert.notEqual(defaultStart,-1,"Varsayılan mektup metni bulunamadı.");
assert.notEqual(defaultEnd,-1,"Varsayılan mektup metni sonu bulunamadı.");
const DEFAULT_LETTER_TEXT=vm.runInNewContext("("+source.slice(defaultStart+"  const DEFAULT_LETTER_TEXT=".length,defaultEnd)+")");
const getLetterText=()=>DEFAULT_LETTER_TEXT.replaceAll("{kedi}",state.catName||"minik dostun");

const modal={classList:{remove(name){classes.delete(name)}}};
const letterState={textContent:""};
const elements={"letter-modal":modal,"letter-state":letterState};
const state={catName:"Pofuduk",letterOpened:false};
let saves=0;
const sandbox={state,$:id=>elements[id],save:()=>{saves++},getLetterText};
const openLetter=vm.runInNewContext("("+source.slice(start,end).trim()+")",sandbox);

openLetter();
assert.equal(classes.has("hidden"),false,"Mektup penceresi açılmalı.");
assert.equal(state.letterOpened,true,"İlk okumada mektup açıldı olarak kaydedilmeli.");
assert.match(letterState.textContent,/Sevgili bahçıvan/,"Mektup selamlamayla başlamalı.");
assert.match(letterState.textContent,/Pofuduk/,"Kedinin adı mektuba eklenmeli.");
assert.match(letterState.textContent,/Yeni yılın/,"Mektup yeni yıl dileği içermeli.");
const firstText=letterState.textContent;
openLetter();
assert.equal(letterState.textContent,firstText,"Mektup tekrar açıldığında içeriği değişmemeli.");
assert.equal(saves,2,"Her açılışta okundu durumu kaydedilmeli.");

state.catName="<img src=x onerror=alert(1)>";
openLetter();
assert.equal(letterState.textContent.includes("<img"),true,"Kedi adı yalnızca metin olarak eklenmeli.");
console.log("Posta kutusu ve kişiselleştirilmiş mektup testleri başarılı.");
