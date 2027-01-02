import test from "node:test";
import assert from "node:assert/strict";
import {safariMap,safariPlaces,safariRails,safariWater,safariHeight,inSafari,safariBlocked,populateSafari} from "../src/safari-map.js";
import {savannaHunters} from "../src/savanna-hunters.js";

const posts=savannaHunters.flatMap(s=>s.sites);
const courts=[{x:24,z:2102,r:16},{x:-349,z:1760,r:16}];
const sites=populateSafari(courts,posts);
const dry=(x,z)=>inSafari(x,z)&&!safariWater(x,z,.19)&&!safariBlocked(x,z,.19);

test("Safari scenery is repeatable and leaves both arenas clear",()=>{
  assert.deepEqual(populateSafari(courts,posts),sites);
  assert.equal(new Set(sites.herds.map(h=>h.kind)).size,5);
  for(const {x,z,r} of courts){
    for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){
      if(u*u+v*v<=r*r)assert.ok(dry(x+u,z+v));
    }
  }
  const rail=safariRails.find(q=>!safariBlocked(q.x,q.z,.19,true));
  assert.ok(safariBlocked(rail.x,rail.z,.19));
});

test("All three ponds switch to swimming height inside the shore",()=>{
  assert.equal(safariMap.lakes.length,3);
  for(const ring of safariMap.lakes){
    const [x,z]=[0,1].map(i=>ring.reduce((v,p)=>v+p[i],0)/ring.length);
    assert.ok(safariWater(x,z,-.3));
    assert.equal(safariHeight(x,z),.035);
    assert.ok(safariWater(...ring[0],.19));
    assert.ok(!safariWater(...ring[0],-.19));
  }
});

test("The National Park approach connects to the Safari stops, boss gates and patrols on dry land",()=>{
  const width=750,seen=new Uint8Array(width*720),queue=new Int32Array(seen.length);
  const cell=(x,z)=>Math.round((x+1140)/2)+width*Math.round((z-870)/2);
  assert.ok(dry(90,892));
  queue[0]=cell(90,892);
  seen[queue[0]]=1;
  let end=1;
  for(let j=0;j<end;j++){
    const c=queue[j];
    for(const n of [c-1,c+1,c-width,c+width]){
      if(seen[n]!==0)continue;
      seen[n]=2;
      if(!dry((n%width)*2-1140,Math.floor(n/width)*2+870))continue;
      seen[n]=1;
      queue[end++]=n;
    }
  }
  const stops=safariPlaces.map(([,x,z])=>[x,z]);
  const gates=courts.map(({x,z,r})=>[x,z-r-2]);
  for(const [x,z] of [...stops,...gates,...posts]){
    assert.ok(dry(x,z),`blocked at ${x},${z}`);
    assert.equal(seen[cell(x,z)],1,`disconnected at ${x},${z}`);
  }
});
