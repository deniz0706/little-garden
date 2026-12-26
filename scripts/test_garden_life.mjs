import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const life=vm.runInNewContext(readFileSync(new URL("../garden-life.js",import.meta.url),"utf8")+"\nGardenLife");
assert.equal(life.profiles.length,6);
assert.equal(new Set(life.profiles.map(p=>p.shape)).size,6);
for(const [type,{partner}] of life.profiles.entries()){
  const plots={"5,10":{planted:true,type},"6,10":{planted:true,type:partner}};
  assert.ok(life.paired(plots,5,10,type));
  assert.ok(life.paired(plots,6,10,partner));
  assert.deepEqual([...life.pollinator({"8,12":{planted:true,type:0},...plots})],[5,10]);
  plots["6,10"].planted=false;
  assert.equal(life.paired(plots,5,10,type),false);
}
assert.equal(life.habitat(5,10),"bank");
assert.equal(life.habitat(7,10),"sun");
assert.equal(life.habitat(8,12),"shade");
