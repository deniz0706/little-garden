import {CatMotion,CatBehavior} from "./motion_fixture.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const start = source.indexOf("  function classifyWorldTile(");
const end = source.indexOf("\n  function updatePlotStatus(", start);
assert.notEqual(start, -1, "Shared world occupancy helpers must exist.");
assert.notEqual(end, -1, "Shared world occupancy helper block must be complete.");

const state = {
  tool:"decor",selectedDecor:0,decorInventory:[1],pendingDecorationMove:null,
  plots: {"5,10": {planted:false,tilled:true}, "7,10": {planted:true,type:0}},
  decorations: [{x:13,y:12,type:4}, {x:12,y:12,type:1}]
};
const HOME_GARDEN_PLOT_TILES = [[5,10],[6,10],[7,10],[8,10],[5,11],[6,11],[7,11],[8,11],[5,12],[6,12],[7,12],[8,12]];
const MEADOW_PLOT_TILES = [[6,3],[7,3],[8,3]];
const RESERVED_DECOR_AREAS = [[2,5,6,9],[6,10,4,6],[10,13,2,4],[5,7,7,8],[11,13,7,9],[2,3,10,12],[4,4,11,12],[9,11,10,12],[5,9,9,9],[10,10,8,9]];
const DECORATIONS = [{icon:"🪴",catAction:null},{icon:"🪑",catAction:null},{icon:"🏮",catAction:null},{icon:"🪨",catAction:null},{icon:"🛏️",catAction:"sleep"}];
const key = (x,y) => x+","+y;
const isMeadowUnlocked = () => true;
const isMeadowPlotTile = (x,y) => MEADOW_PLOT_TILES.some(([px,py]) => px===x && py===y);
const isPlantablePlotTile = (x,y) => HOME_GARDEN_PLOT_TILES.some(([px,py]) => px===x && py===y) || isMeadowPlotTile(x,y);
const helpers = vm.runInNewContext(
  "(()=>{" + source.slice(source.indexOf("  function isReservedDecorTile("),source.indexOf("  let selectedPlotTile=")) + source.slice(start,end) + ";return {classifyWorldTile,canPlaceDecorationAt,getDecorationPreview,isCatWalkableAt,findCatRoute}})()",
  {state, MAP_W:15, MAP_H:15, key, isPlantablePlotTile, isMeadowPlotTile, isMeadowUnlocked, RESERVED_DECOR_AREAS, DECORATIONS}
);
const {classifyWorldTile,canPlaceDecorationAt,getDecorationPreview,isCatWalkableAt,findCatRoute} = helpers;

assert.equal(classifyWorldTile(-1,4), "out-of-bounds");
assert.equal(classifyWorldTile(3,7), "water");
assert.equal(classifyWorldTile(8,5), "structure");
assert.equal(classifyWorldTile(7,9), "path");
assert.equal(classifyWorldTile(5,10), "plantable-bed");
assert.equal(classifyWorldTile(13,12), "decoration");
assert.equal(classifyWorldTile(10,11), "structure");
assert.equal(classifyWorldTile(6,8), "interaction-hotspot","Mailbox access must have its own protected category.");
assert.equal(classifyWorldTile(8,7), "interaction-hotspot","Cottage doorway must remain a protected interaction hotspot.");
assert.equal(classifyWorldTile(8,1), "interaction-hotspot","The meadow gate must remain a protected interaction hotspot.");
assert.equal(classifyWorldTile(14,14), "open");
assert.equal(canPlaceDecorationAt(14,14), true);
const validPlacementPreview=getDecorationPreview(14,14);
assert.equal(validPlacementPreview.valid,true,"A legal decoration destination must show a valid preview.");
assert.equal(validPlacementPreview.icon,"🪴");
assert.equal(getDecorationPreview(5,10).valid,false,"A planting bed must show an invalid preview.");
assert.equal(getDecorationPreview(13,12).valid,false,"An occupied tile must show an invalid preview.");
state.decorInventory[0]=0;
assert.equal(getDecorationPreview(14,14).valid,false,"An unavailable decoration cannot show a valid preview.");
state.decorInventory[0]=1;
state.tool="move";
state.pendingDecorationMove={x:13,y:12};
const movePreview=getDecorationPreview(14,14);
assert.equal(movePreview.valid,true,"Moving preview must ignore the selected item's current tile.");
assert.equal(movePreview.type,4);
assert.equal(getDecorationPreview(5,10).valid,false,"Moving preview must use the same bed restrictions.");
state.pendingDecorationMove=null;
state.tool="decor";
assert.equal(canPlaceDecorationAt(7,9), false);
assert.equal(canPlaceDecorationAt(3,7), false);
assert.equal(canPlaceDecorationAt(8,5), false);
assert.equal(canPlaceDecorationAt(5,10), false);
assert.equal(canPlaceDecorationAt(13,12), false);
assert.equal(canPlaceDecorationAt(6,8), false,"Mailbox access must reject decorations.");
assert.equal(canPlaceDecorationAt(8,7), false,"Cottage access must reject decorations.");
assert.equal(canPlaceDecorationAt(8,1), false,"The meadow gate must reject decorations.");
assert.equal(isCatWalkableAt(7,9), true);
assert.equal(isCatWalkableAt(3,7), false);
assert.equal(isCatWalkableAt(8,5), false);
assert.equal(isCatWalkableAt(-1,4), false);
assert.equal(isCatWalkableAt(5,10), true);
assert.equal(isCatWalkableAt(13,12,13.25,12.25), true);
assert.equal(isCatWalkableAt(12,12,12.25,12.25), false);
assert.equal(isCatWalkableAt(6,8), false,"The cat must not occupy the mailbox interaction area.");
assert.equal(isCatWalkableAt(8,7), true,"The cat may pass the cottage doorway.");
assert.equal(isCatWalkableAt(8,1), true,"The cat may pass the unlocked meadow gate.");
const houseRoute=findCatRoute(7.3,7.2,11,5);
assert.ok(houseRoute,"The cat must find a route around the cottage.");
assert.equal(houseRoute.destination.x,11);
assert.equal(houseRoute.destination.y,5);
assert.ok(houseRoute.path.length>0);
for(const cell of houseRoute.path){
  assert.equal(isCatWalkableAt(cell.x,cell.y,11,5),true,"Every route waypoint must be walkable.");
  assert.notEqual(classifyWorldTile(cell.x,cell.y),"structure","Cat route must not cross a structure.");
}
const pondApproach=findCatRoute(7.3,7.2,3,7);
assert.ok(pondApproach,"A blocked tap target should resolve to a reachable shore cell.");
assert.equal(isCatWalkableAt(pondApproach.destination.x,pondApproach.destination.y,3,7),true);
assert.notEqual(classifyWorldTile(pondApproach.destination.x,pondApproach.destination.y),"water");
state.plots={};
state.decorations=[];
state.weather="cloudy";
state.cat={x:7.3,y:7.2,targetX:11,targetY:5,moving:true,phase:0,mood:"idle",nextMoodAt:100000};
const moveStart=source.indexOf("  function moveCat(){");
const moveEnd=source.indexOf("\n  function sanitizeBackupCat",moveStart);
const TestDate=class extends Date{static now(){return 1000}};
const TestMath=Object.create(Math);
TestMath.random=()=>0.99;
const moveCat=vm.runInNewContext("("+source.slice(moveStart,moveEnd).trim()+")",{
  state,MAP_W:15,MAP_H:15,Math:TestMath,Date:TestDate,DECORATIONS,
  catVisitorReaction:null,catVisitorTarget:null,
  getAmbientMoment:()=>null,getAmbientCatVisitorTarget:()=>null,
  hasButterflyVisitor:()=>false,butterflyPosition:()=>({x:0,y:0}),CatMotion,CatBehavior,isCatWalkableAt,findCatRoute
});
for(let frame=0;frame<1800&&Math.hypot(state.cat.targetX-state.cat.x,state.cat.targetY-state.cat.y)>.15;frame++){
  moveCat();
  const tileX=Math.round(state.cat.x),tileY=Math.round(state.cat.y);
  if(tileX!==7||tileY!==7)assert.equal(isCatWalkableAt(state.cat.x,state.cat.y,state.cat.targetX,state.cat.targetY),true,"The moving cat must remain on walkable cells.");
}
assert.equal(state.cat.targetX,11,"Pathfinding must preserve the requested reachable destination.");
assert.equal(state.cat.targetY,5);
assert.ok(Math.hypot(state.cat.targetX-state.cat.x,state.cat.targetY-state.cat.y)<.2,"The cat must reach a destination on the far side of the cottage.");
assert.match(CatMotion.travel.toString(), /const route=reroute\(\)/);
assert.match(source, /=>findCatRoute\(c\.x,c\.y,c\.targetX,c\.targetY\)/);
assert.match(CatMotion.travel.toString(), /if\(isCatWalkableAt\(nx,ny,c\.targetX,c\.targetY\)\|\|remainsInCurrentTile\)/);
console.log("Ortak dünya doluluk, dekorasyon yerleşimi ve kedi hareket testleri başarılı.");

const crossing=findCatRoute(4,9,4,5);
assert.deepEqual(Array.from(crossing.path,p=>[p.x,p.y]),[[4,8],[4,7],[4,6],[4,5]]);
for(const {x,y} of crossing.path){
  assert.equal(classifyWorldTile(x,y),"path");
  assert.equal(canPlaceDecorationAt(x,y),false);
}
for(const [x,y] of [[4,5],[6,3],[8,1],[8,7],[7,8],[5,12],[10,8]]){
  const route=findCatRoute(7,9,x,y);
  assert.deepEqual([route.destination.x,route.destination.y],[x,y]);
}
state.cat={x:0,y:0};
state.decorations=[{x:0,y:1,type:1}];
assert.equal(canPlaceDecorationAt(1,0),false,"Do not close the cat's only exit.");
assert.equal(canPlaceDecorationAt(0,0),false);
state.decorations=[{x:0,y:1,type:3}];
assert.ok(isCatWalkableAt(0,1,1,1),"Stepping stones remain walkable.");
state.cat={x:0,y:0};
state.decorations=[{x:1,y:0,type:0},{x:1,y:1,type:0}];
assert.equal(canPlaceDecorationAt(0,2,null,1),false,"A free neighbor inside a closed pocket is not an exit.");
assert.ok(canPlaceDecorationAt(0,2,null,3),"A stepping stone does not seal a pocket.");
