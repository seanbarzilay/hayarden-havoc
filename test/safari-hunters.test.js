import test from "node:test";
import assert from "node:assert/strict";
import { fieldHunters } from "../src/field-hunters.js";
import { scrubHunters } from "../src/scrub-hunters.js";
import { marshHunters } from "../src/marsh-hunters.js";
import { riverHunters } from "../src/river-hunters.js";
import { safariHunters } from "../src/safari-hunters.js";

test("18 Safari posts have unique contract names, rig IDs and clear approaches",()=>{
  const packs=[...fieldHunters,...scrubHunters,...marshHunters,...riverHunters];
  assert.equal(safariHunters.length,6);
  for(const animal of safariHunters){
    assert.equal(animal.sites.length,3);
    assert.ok(!packs.some(t=>animal.id===t.id||animal.name===t.name));
    packs.push(animal);
    for(const point of animal.sites){
      for(const other of packs.flatMap(t=>t.sites)){
        if(point!==other)assert.ok(Math.hypot(point[0]-other[0],point[1]-other[1])>=22,animal.name);
      }
    }
  }
});

test("safari attack windows overlap the visible contact point throughout approach range",()=>{
  for(const t of safariHunters){
    for(const d of [0,1,2.3,t.reach]){
      const circles=t.discs(d);
      assert.equal(circles.length,t.discs(t.reach).length);
      if(t.travel) assert.equal(Math.hypot(...t.travel(0,d)),0,t.id);
      for(const [x,z,start,end] of circles){
        assert.ok(start>=(t.flight??0)&&end<=1&&start<end,t.id);
        if(!t.travel)continue;
        const [side,along]=t.travel((start+end)/2,d);
        // The zebra lands on its front feet and kicks towards the player.
        const hoof=t.id==="zebra"?Math.min(d,1.28):0;
        assert.ok(Math.hypot(x-side,z-along-hoof)<t.r,t.id);
      }
    }
  }
});

test("standing still takes a hit and the six advertised counters avoid it at 20 and 60 fps",()=>{
  for(const t of safariHunters){
    for(const d of [1,2.5,Math.min(5.6,t.reach),t.reach]){
      const [x,z,y]={
        panda:[0,d+1.6,0],lemur:[-1.45,d,0],zebra:[1.6,d,0],
        crownedCrane:[0,d,.72],armadillo:[1.78,d,0],tapir:[0,d-1.35,0]
      }[t.id];
      const circles=t.discs(d);
      for(const fps of [20,60]){
        let hit=false;
        for(let frame=1;frame<=fps*t.duration;frame++){
          const u=frame/(fps*t.duration);
          for(const [a,b,start,end] of circles){
            if(u<start||u>end)continue;
            hit ||= Math.hypot(a,b-d)<=t.r;
            assert.ok(y>=t.height||Math.hypot(x-a,z-b)>t.r,t.id);
          }
        }
        assert.ok(hit,t.id);
      }
    }
  }
});
