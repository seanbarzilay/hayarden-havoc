import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {indexDistricts} from "../src/districts.js";
import {parkedSurface} from "../src/district-life.js";

const file=new URL("../map/districts.pack",import.meta.url);
const city=indexDistricts(JSON.parse(gunzipSync(readFileSync(file))));
const open=(x,z)=>city.height(x,z)>0 && !city.built(x,z,.19) && !city.obstacle(x,z,.19);

test("40 separate destinations have clear landings",()=>{
  assert.equal(new Set(city.places.map(([name])=>name)).size,40);
  for(const [name,x,z] of city.places)assert.ok(open(x,z),name);
});

test("connected new streets alone exceed the original playable area",()=>{
  // Flood two-metre samples north of the original HaYarden road end.
  const [left,top,right,bottom]=city.bounds, width=1+(right-left)/2;
  const seen=new Uint8Array(width*(1+(bottom-top)/2));
  const queue=new Int32Array(seen.length);
  const index=(x,z)=>Math.round((z-top)/2)*width+Math.round((x-left)/2);
  let n=0;
  function visit(k){
    if(seen[k]!==0)return;
    seen[k]=1;
    if(!open(left+(k%width)*2,top+Math.floor(k/width)*2))return;
    seen[k]=2;
    queue[n++]=k;
  }
  visit(index(36,-710));
  for(let i=0;i<n;i++){
    const k=queue[i];
    visit(k-1);visit(k+1);visit(k-width);visit(k+width);
  }
  assert.ok(n*4>738840,`Only ${n*4} square metres reachable`);
  for(const [name,x,z] of city.places)assert.equal(seen[index(x,z)],2,name);
});

test("parking collisions follow the roof and drop to the hood",()=>{
  const car=city.cars[0],top=city.obstacle(car.x,car.z,0,true);
  assert.equal(top.kind,"parked");
  assert.equal(top.y,parkedSurface(car.seed,0));
  assert.ok(parkedSurface(car.seed,1.7)<top.y);
  assert.ok(!city.obstacle(car.x,car.z,0,false,true));
});
