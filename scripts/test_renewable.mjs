import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const app=readFileSync("app.js","utf8");
const catalog=name=>vm.runInNewContext(app.match(new RegExp("const "+name+"=(.*);"))[1]);
const E=vm.runInNewContext(readFileSync("garden-economy.js","utf8")+"\nGardenEconomy");
const flowers=catalog("FLOWERS"), decor=catalog("DECORATIONS");
assert.deepEqual(Array.from(flowers,E.income),[4,5,6,7,10,11]);
assert.equal(decor.reduce((n,d)=>n+d.cost,0),47);
for(const balance of [0,1]){
  const legacy={seedInventory:Array(6).fill(0),plots:{},leaves:balance};
  assert.ok(E.recover(legacy,2));
  assert.ok(!E.recover(structuredClone(legacy),2));
  assert.equal(legacy.leaves,balance);
  legacy.seedInventory.fill(0);
  legacy.plots.a={planted:true};
  assert.ok(!E.recover(legacy,2));
}
for(const order of [[0,1,2,3,4,5],[2,1,0,5,4,3],[1,0,2,4,3,5]]){
  const garden={seedInventory:[2,2,1,0,0,0],plots:{},leaves:0,decorInventory:[1,0,0,0,0,0,0]};
  const pending=order[0]===0?[1,2,3,4,5,6]:[4,5,6,1,2,3];
  let count=0,hours=0;
  function harvest(i){
    const f=flowers[i];
    if(!garden.seedInventory[i])assert.ok(E.buy(garden,garden.seedInventory,i,f.cost));
    garden.seedInventory[i]--;
    garden.leaves+=E.income(f);
    hours+=f.hours;
    assert.ok(++count<30);
  }
  function decorate(){
    while(pending.length&&E.buy(garden,garden.decorInventory,pending[0],decor[pending[0]].cost,2))pending.shift();
  }
  for(const [idx,type] of order.entries()){
    while(!garden.seedInventory[type]&&garden.leaves<flowers[type].cost)harvest(garden.seedInventory[1]?1:0);
    harvest(type);
    garden.leaves+=catalog("COLLECTION_MILESTONES").find(m=>m.required===idx+1)?.reward||0;
    if(order[0])decorate();
  }
  decorate();
  while(pending.length){harvest(garden.seedInventory[1]?1:0);decorate()}
  assert.ok(garden.decorInventory.every(n=>n===1));
  assert.ok(garden.leaves>=0&&!E.stranded(garden,2));
  console.log(order,count,hours,garden.leaves);
}
