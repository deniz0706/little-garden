import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const rules=vm.runInNewContext(readFileSync(new URL("../garden-design.js", import.meta.url),"utf8")+"\nGardenDesign");
const state={plots:{"5,11":{planted:true,type:0,plantedAt:123,wateredAt:245},"6,10":{tilled:true,planted:false}},
  decorations:[],decorInventory:[1,0,0,0],leaves:5};
let undoable;
const editor=rules.createEditor(state,{
  isBed:(x,y)=>x>=5&&x<=8&&y>=10&&y<=12,
  feedback(){},refresh:undo=>undoable=undo,canRestore:()=>true
});
const move=(x,y)=>editor.edit(()=>editor.moveBed(x,y));
move(5,11);
assert.equal(editor.preview(3,7).valid,false);
move(3,7);
assert.equal(state.plots["5,11"].wateredAt,245);
assert.equal(undoable,false);
assert.equal(editor.preview(6,10).valid,true);
move(6,10);
assert.equal(state.plots["6,10"].plantedAt,123);
assert.ok(state.plots["5,11"].tilled);
assert.ok(undoable);
state.leaves=10;
editor.revert();
assert.equal(state.plots["5,11"].wateredAt,245);
assert.equal(state.leaves,10);
assert.equal(undoable,false);
move(5,11);move(7,11);
assert.equal(state.plots["5,11"],undefined);
state.plots["7,11"].wateredAt=300;
editor.revert();
assert.equal(state.plots["7,11"].wateredAt,300);
editor.edit(()=>{state.decorations.push({x:1,y:2,type:0});state.decorInventory[0]--});
editor.revert();editor.revert();
assert.equal(state.decorations.length,0);
assert.equal(state.decorInventory[0],1);
