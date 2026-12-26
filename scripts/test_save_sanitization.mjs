import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../app.js",import.meta.url),"utf8");
function extract(startMarker,endMarker){
  const start=source.indexOf(startMarker),end=source.indexOf(endMarker,start);
  assert.notEqual(start,-1,`Kod bulunamadı: ${startMarker}`);
  assert.notEqual(end,-1,`Kod sonu bulunamadı: ${endMarker}`);
  return source.slice(start,end).trim();
}
const FLOWERS=Array.from({length:7},()=>({}));
const DECORATIONS=Array.from({length:7},()=>({}));
const state={
  plots:{},leaves:0,cat:{x:7.3,y:7.2,phase:0,targetX:7.3,targetY:7.2,moving:false,pets:0},
  catName:"",letterOpened:false,seedInventory:[2,2,1,0,0,0],selectedSeed:0,
  discoveredFlowers:[],claimedMilestones:[],decorInventory:[1,0,0,0,0,0,0],decorations:[]
};
const sanitizeBackupCat=vm.runInNewContext(
  `(${extract("  function sanitizeBackupCat(","  function validateBackup(")})`,
  {MAP_W:15}
);
const sanitizeSavePlots=vm.runInNewContext(
  `(${extract("  function sanitizeSavePlots(","  function isValidSaveSnapshot(")})`,
  {MAP_W:15,MAP_H:15,FLOWERS}
);
const reconcileClaimedMilestones=vm.runInNewContext(
  `(${extract("  function reconcileClaimedMilestones(","  function awardCollectionMilestones(")})`,
  {COLLECTION_MILESTONES:[{id:"first-bloom",required:1},{id:"colorful-garden",required:3},{id:"spring-keeper",required:6}]}
);
const applySave=vm.runInNewContext(
  `(${extract("  function applySave(","  function writeSave(")})`,
  {state,FLOWERS,DECORATIONS,COLLECTION_MILESTONES:[{id:"first-bloom",required:1},{id:"colorful-garden",required:3},{id:"spring-keeper",required:6}],MAP_W:15,MAP_H:15,sanitizeBackupCat,sanitizeSavePlots,reconcileClaimedMilestones}
);

const valid={
  schemaVersion:1,
  plots:{
    "1,2":{planted:false,tilled:true},
    "2,3":{planted:true,type:0,plantedAt:100,wateredAt:200}
  },
  leaves:42.9,
  cat:{x:3,y:4,targetX:5,targetY:6,moving:true,pets:7},
  catName:"Minik",
  seedInventory:[1,2,3,4,5,6],
  selectedSeed:2,
  discoveredFlowers:[0,2],
  decorInventory:[1,2,3,4],
  decorations:[{x:8,y:8,type:1}]
};
assert.equal(applySave(valid),true,"Geçerli kayıt yüklenmeli.");
assert.deepEqual(JSON.parse(JSON.stringify(state.plots)),{
  "1,2":{planted:false,tilled:true},
  "2,3":{planted:true,type:0,plantedAt:100,wateredAt:200}
},"Geçerli tarla verileri ve büyüme zamanları aynen korunmalı.");
assert.equal(state.leaves,42,"Yaprak bakiyesi tam sayıya çevrilmeli.");
assert.equal(state.cat.pets,7,"Kedi etkileşim sayısı korunmalı.");
assert.deepEqual(Array.from(state.claimedMilestones),["first-bloom"],"Eski kayıt, daha önce açılmış kilometre taşını ödülü yeniden vermeden claimed saymalı.");
const editedClaims={...valid,claimedMilestones:[]};
assert.equal(applySave(editedClaims),true);
assert.deepEqual(Array.from(state.claimedMilestones),["first-bloom"],
  "An explicitly emptied claim list must not permit a previously earned reward to be paid again.");

const corrupted={
  schemaVersion:1,
  plots:{
    "4,4":{planted:true,type:1,plantedAt:300,wateredAt:350},
    "15,4":{planted:false,tilled:true},
    "bad-key":{planted:false,tilled:true},
    "5,5":{planted:true,type:99,plantedAt:400},
    "6,6":{planted:true,type:2,plantedAt:0},
    "7,7":{planted:false,tilled:false},
    "8,8":null
  },
  leaves:999999999,
  cat:{x:999,y:-5,targetX:"bad",targetY:NaN,pets:-10,mood:"flying"},
  seedInventory:[-3,100000,2,3,4,5],
  decorInventory:[-1,100000,2,3],
  decorations:[{x:8,y:8,type:1}]
};
assert.equal(applySave(corrupted),true,"Şeması tanınan bozuk kayıt güvenli biçimde yüklenebilmeli.");
assert.deepEqual(JSON.parse(JSON.stringify(state.plots)),{
  "4,4":{planted:true,type:1,plantedAt:300,wateredAt:350}
},"Geçersiz veya sınır dışı tarlalar atlanmalı, geçerli tarla korunmalı.");
assert.equal(state.leaves,1000000,"Yaprak miktarı güvenli üst sınırda tutulmalı.");
assert.equal(state.cat.x,14,"Kedi koordinatları harita içinde sınırlandırılmalı.");
assert.equal(state.cat.y,0,"Negatif kedi koordinatları sıfıra çekilmeli.");
assert.equal(state.cat.pets,0,"Geçersiz kedi sayacı temizlenmeli.");
assert.equal(state.cat.mood,"idle","Bilinmeyen kedi davranışı idle durumuna dönmeli.");
assert.equal(state.seedInventory[0],0,"Negatif tohum stoğu sıfırlanmalı.");
assert.equal(state.seedInventory[1],9999,"Tohum stoğu üst sınırı uygulanmalı.");
assert.equal(state.decorInventory[0],0,"Negatif dekor stoğu sıfırlanmalı.");
assert.equal(state.decorInventory[1],9999,"Dekor stoğu üst sınırı uygulanmalı.");
assert.equal(applySave({schemaVersion:2,plots:{},leaves:0}),true,
  "Güncel schema v2 kayıtları kabul edilmeli.");
assert.equal(applySave({schemaVersion:3,plots:{},leaves:0}),false,
  "Desteklenmeyen daha yeni kayıt şeması reddedilmeli.");

console.log("Kayıt temizleme, sınır doğrulama ve eski kayıt uyumluluğu testleri başarılı.");

const isValidSaveSnapshot=vm.runInNewContext(
  `(${extract("  function isValidSaveSnapshot(", "  function chooseNewestSave(")})`,
  {}
);
const chooseNewestSave=vm.runInNewContext(
  `(${extract("  function chooseNewestSave(", "  function applySave(")})`,
  {isValidSaveSnapshot}
);
const oldIndexed={schemaVersion:1,savedAt:100,plots:{},leaves:10};
const newerFallback={schemaVersion:1,savedAt:200,plots:{},leaves:25};
assert.equal(chooseNewestSave(oldIndexed,newerFallback),newerFallback,"Yeni localStorage kaydı eski IndexedDB kaydını geçmeli.");
assert.equal(chooseNewestSave(newerFallback,oldIndexed),newerFallback,"Yeni IndexedDB kaydı korunmalı.");
const corruptNewer={schemaVersion:3,savedAt:999,plots:{},leaves:999};
assert.equal(chooseNewestSave(oldIndexed,corruptNewer),oldIndexed,"Desteklenmeyen şema reddedilmeli.");
assert.equal(chooseNewestSave({schemaVersion:1,savedAt:NaN,plots:{}},newerFallback),newerFallback,"Geçersiz zaman damgası reddedilmeli.");
assert.equal(chooseNewestSave(oldIndexed,{schemaVersion:1,plots:{},leaves:30}),oldIndexed,"Zaman damgasız eski kayıt yeni kayıt yerine seçilmemeli.");
assert.equal(chooseNewestSave(null,newerFallback),newerFallback,"Tek geçerli yerel yedek kullanılmalı.");
assert.equal(chooseNewestSave(null,corruptNewer),null,"Geçersiz kayıt seçilmemeli.");
assert.equal(chooseNewestSave(oldIndexed,{schemaVersion:1,savedAt:300,plots:"corrupt",leaves:40}),oldIndexed,
  "Yapı olarak bozuk daha yeni kayıt, sağlam eski kaydı ezmemeli.");
assert.equal(chooseNewestSave(oldIndexed,{schemaVersion:1,savedAt:300,plots:{},leaves:"corrupt"}),oldIndexed,
  "Sayısal olmayan bakiye içeren kayıt reddedilmeli.");
assert.equal(chooseNewestSave(oldIndexed,{schemaVersion:1,savedAt:300,plots:{},catName:42}),oldIndexed,
  "Geçersiz kedi adı içeren kayıt reddedilmeli.");
assert.equal(isValidSaveSnapshot({schemaVersion:2,savedAt:300,seedInventory:[1,2,3]}),false,
  "Tek başına yüklenemeyen bir alan içeren kısmi kayıt geçerli sayılmamalı.");
assert.equal(chooseNewestSave(oldIndexed,{schemaVersion:2,savedAt:300,seedInventory:[1,2,3]}),oldIndexed,
  "Daha yeni görünen kısmi kayıt sağlam eski yedeğin önüne geçmemeli.");
assert.equal(chooseNewestSave(oldIndexed,{schemaVersion:2,savedAt:300,seedInventory:[1,2,3]}),oldIndexed,
  "Tek başına yüklenemeyen bir envanter alanı, sağlam kaydın yerini almamalı.");
const partialName={schemaVersion:2,savedAt:400,catName:"Yeni ama eksik"};
assert.equal(isValidSaveSnapshot(partialName),false,
  "Yalnızca isteğe bağlı kedi adı içeren eksik kayıt geçerli sayılmamalı.");
assert.equal(chooseNewestSave(oldIndexed,partialName),oldIndexed,
  "Daha yeni catName-only kayıt sağlam bahçe ilerlemesinin önüne geçmemeli.");
const partialWorld={schemaVersion:2,savedAt:500,worldDiscoveries:["first-purr"]};
assert.equal(isValidSaveSnapshot(partialWorld),false,
  "Yalnızca dünya keşifleri içeren eksik kayıt geçerli sayılmamalı.");
assert.equal(chooseNewestSave(oldIndexed,partialWorld),oldIndexed,
  "Daha yeni worldDiscoveries-only kayıt sağlam bahçe ilerlemesinin önüne geçmemeli.");

console.log("İki depo arasında en yeni geçerli kayıt seçimi testleri başarılı.");


async function runLoadRecoveryScenario({indexedSave,fallbackSave,writeFails=false}){
  const scenarioState={
    plots:{},leaves:0,cat:{x:7.3,y:7.2,phase:0,targetX:7.3,targetY:7.2,moving:false,pets:0},
    catName:"",letterOpened:false,seedInventory:[2,2,1,0,0,0],selectedSeed:0,
    discoveredFlowers:[],decorInventory:[1,0,0,0],decorations:[],worldDiscoveries:[]
  };
  const scenarioApplySave=vm.runInNewContext(
    `(${extract("  function applySave(","  function writeSave(")})`,
    {state:scenarioState,FLOWERS,DECORATIONS,WORLD_DISCOVERIES:[{id:"first-purr"},{id:"flower-visit"},{id:"butterfly-play"},{id:"bed-nap"},{id:"yarn-play"},{id:"water-bowl"},{id:"rain-shelter"}],COLLECTION_MILESTONES:[{id:"first-bloom",required:1},{id:"colorful-garden",required:3},{id:"spring-keeper",required:6}],MAP_W:15,MAP_H:15,sanitizeBackupCat,sanitizeSavePlots,reconcileClaimedMilestones}
  );
  const local={value:fallbackSave===null?null:JSON.stringify(fallbackSave)};
  const localStorage={
    getItem(){return local.value},
    setItem(_key,value){local.value=value}
  };
  let indexedValue=indexedSave,writes=0;
  const db={
    transaction(_name,mode){
      const tx={
        error:null,
        objectStore(){
          return {
            get(){
              const request={};
              queueMicrotask(()=>{request.result=indexedValue;request.onsuccess?.();queueMicrotask(()=>tx.oncomplete?.())});
              return request;
            },
            put(value){
              writes++;
              if(writeFails){
                queueMicrotask(()=>{tx.error=new Error("simulated IndexedDB write failure");tx.onerror?.()});
              }else{
                indexedValue=value;
                queueMicrotask(()=>tx.oncomplete?.());
              }
            }
          };
        }
      };
      return tx;
    }
  };
  const load=vm.runInNewContext(
    `(${extract("  async function load(){",source.includes("  const activePointers=new Map();",source.indexOf("  async function load(){"))?"  const activePointers=new Map();":"  let pointer=null;")})`,
    {
      openSaveDB:async()=>db,localStorage,SAVE_KEY:"little-garden-save",
      chooseNewestSave,isValidSaveSnapshot,applySave:scenarioApplySave,
      writeSave:vm.runInNewContext(`(${extract("  function writeSave(","  function save()")})`,{}),
      saveSnapshot:()=>({
        schemaVersion:1,savedAt:Date.now(),plots:scenarioState.plots,
        leaves:scenarioState.leaves,cat:scenarioState.cat,catName:scenarioState.catName,
        letterOpened:scenarioState.letterOpened,seedInventory:scenarioState.seedInventory,
        selectedSeed:scenarioState.selectedSeed,discoveredFlowers:scenarioState.discoveredFlowers,claimedMilestones:scenarioState.claimedMilestones,
        decorInventory:scenarioState.decorInventory,decorations:scenarioState.decorations
      }),
      console:{warn(){}}
    }
  );
  await load();
  return {state:scenarioState,indexedValue,localValue:local.value,writes};
}

const recovered=await runLoadRecoveryScenario({indexedSave:oldIndexed,fallbackSave:newerFallback});
assert.equal(recovered.state.leaves,25,"Yükleme eski IndexedDB yerine yeni localStorage kaydını uygulamalı.");
assert.equal(recovered.indexedValue.leaves,25,"Kurtarılan kayıt IndexedDB ile eşitlenmeli.");
assert.equal(JSON.parse(recovered.localValue).leaves,25,"Kurtarılan kayıt localStorage ile eşitlenmeli.");
assert.equal(recovered.writes,1,"Kurtarma tek bir IndexedDB yazımı yapmalı.");

const writeFailure=await runLoadRecoveryScenario({indexedSave:oldIndexed,fallbackSave:newerFallback,writeFails:true});
assert.equal(writeFailure.state.leaves,25,"IndexedDB yazma hatası seçilen yeni kaydı değiştirmemeli.");
assert.equal(JSON.parse(writeFailure.localValue).leaves,25,"IndexedDB yazma hatasında yeni localStorage kopyası korunmalı.");
assert.equal(writeFailure.indexedValue.leaves,10,"Simüle edilen yazma hatasında eski IndexedDB kaydı değişmemeli.");

console.log("Gerçek load() akışında kayıt kurtarma ve IndexedDB yazma hatası testleri başarılı.");

const future=await runLoadRecoveryScenario({indexedSave:{schemaVersion:3,plots:{},leaves:50,savedAt:500},fallbackSave:oldIndexed});
assert.equal(future.writes,0,"Loading an older fallback must not overwrite an unknown newer format.");
assert.equal(future.indexedValue.leaves,50);
assert.equal(future.state.leaves,10);
assert.ok(applySave({...valid,decorInventory:[0,0,0],decorations:[
  {x:2,y:2,type:2,lit:true},{x:2,y:2,type:1},{x:2,y:3,type:0}
]}));
assert.equal(state.decorations.length,1);
assert.equal(state.decorations[0].lit,true);
assert.deepEqual(Array.from(state.decorInventory).slice(0,3),[1,1,0],"Overlap must return existing items exactly once.");
