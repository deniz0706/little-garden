import {readFileSync} from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const fx=vm.runInNewContext(readFileSync("garden-feedback.js","utf8")+"\nGardenFeedback");
function trace(kind,t,still){
  const output=[];
  const ctx=new Proxy({},{
    get:(_,name)=>(...args)=>output.push([name,...args]),
    set:(_,name,value)=>{output.push([name,value]);return true}
  });
  fx.draw(ctx,kind,t,still);
  return JSON.stringify(output);
}
const types=["hoe","seed","water","harvest","discover","gate","move","place","remove","undo","pet"];
for(const type of types){
  assert.equal(trace(type,0,true),trace(type,1,true));
  assert.notEqual(trace(type,.13,false),trace(type,.62,false));
}
assert.equal(new Set(types.map(type=>trace(type,.3,false))).size,types.length);
