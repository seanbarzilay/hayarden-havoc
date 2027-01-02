import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {survey} from "../src/district-survey.js";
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

test("district duel floors and gate approaches stay clear",()=>{
  const courts=[{x:-1440,z:-655,r:16},{x:253,z:-1254,r:16}];
  const arena=indexDistricts(JSON.parse(gunzipSync(readFileSync(file))),courts);
  for(const {x,z,r} of courts){
    for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
      if(dx*dx+dz*dz>r*r)continue;
      assert.equal(arena.height(x+dx,z+dz),.10);
      assert.ok(!arena.built(x+dx,z+dz,.19));
      assert.ok(!arena.obstacle(x+dx,z+dz,.19));
    }
    assert.ok(arena.height(x,z-r-2)>0);
    assert.ok(!arena.obstacle(x,z-r-2,.19));
    for(const [a,b,u,v] of arena.walks){
      const dx=u-a,dz=v-b;
      const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
      assert.ok(Math.hypot(a+t*dx-x,b+t*dz-z)>r+7);
    }
  }
});

test("surveyed buildings resolve to mapped footprints with a usable front wall",()=>{
  const byId=new Map(city.blocks.map(b=>[b.seed,b]));
  for(const [id,profile] of Object.entries(survey)){
    const block=byId.get(Number(id));
    assert.ok(block,id);
    assert.equal(block.style,profile.style);
    assert.ok(block.floors>0);
    if(profile.floors)assert.equal(block.floors,profile.floors);
    const heading=profile.front*Math.PI/180;
    assert.ok(block.points.some(([x,z],i)=>{
      const [u,v]=block.points[(i+1)%block.points.length];
      const length=Math.hypot(u-x,v-z);
      return length>3 && ((x-u)*Math.cos(heading)+(z-v)*Math.sin(heading))>.86*length;
    }),id);
  }
});
