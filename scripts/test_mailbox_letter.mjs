import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const app=readFileSync("app.js","utf8");
const body=app.slice(app.indexOf("  function openLetter(){"),app.indexOf('  $("letter-close")'));
const gate=app.slice(app.indexOf("  function isMeadowUnlocked("),app.indexOf("  function isHomeGardenPlotTile("));
const letters=vm.runInNewContext(readFileSync("garden-letters.js","utf8")+"\nGardenLetters");
assert.ok(letters.welcome && letters.meadow && letters.welcome!==letters.meadow);
for(const GardenLetters of [letters,{welcome:"<b>",meadow:"<i>"}]){
  const state={discoveredFlowers:[],letterOpened:false};
  let saves=0,visible=false;
  const elements={"letter-state":{},"meadow-note":{},"mailbox-open":{},
    "letter-modal":{classList:{remove(){visible=true}}}};
  const open=vm.runInNewContext(gate+body+"\nopenLetter",{
    state,GardenLetters,$:id=>elements[id],save(){saves++},
    get localStorage(){throw Error("Storage unavailable")}
  });
  for(const n of [0,5,6,6,3]){
    state.discoveredFlowers=Array.from({length:n},(_,i)=>i);
    open();
    assert.ok(visible&&state.letterOpened);
    assert.equal(saves,1);
    assert.ok(elements["letter-state"].textContent===GardenLetters.welcome);
    assert.ok(elements["meadow-note"].textContent===(n===6?GardenLetters.meadow:""));
    assert.equal(elements["meadow-note"].hidden,n!==6);
  }
}
