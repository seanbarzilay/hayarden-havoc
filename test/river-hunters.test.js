import test from "node:test";
import assert from "node:assert/strict";
import { riverHunters } from "../src/river-hunters.js";
import { marshHunters } from "../src/marsh-hunters.js";
import { scrubHunters } from "../src/scrub-hunters.js";
import { fieldHunters } from "../src/field-hunters.js";

test("all 18 river encounters are clear of the previous elite packs",()=>{
  const nearby=[...fieldHunters,...scrubHunters,...marshHunters];
  const sites=nearby.flatMap(spec=>spec.sites);
  for(const spec of riverHunters){
    assert.equal(spec.sites.length,3,spec.name);
    assert.ok(!nearby.some(prev=>prev.id===spec.id || prev.name===spec.name));
    for(const [x,z] of spec.sites){
      assert.ok(sites.every(([a,b])=>Math.hypot(a-x,b-z)>=22),spec.name);
      sites.push([x,z]);
    }
    nearby.push(spec);
  }
  assert.equal(riverHunters.length,6);
});

test("landing chains, swoops and the spiral track their visible warnings",()=>{
  for(const t of riverHunters.filter(spec=>spec.travel)){
    const [x,z]=t.travel(0,t.reach);
    assert.equal(Math.hypot(x,z),0);
    for(const d of [1,t.reach]){
      for(const [a,b,start,end] of t.discs(d)){
        const [x,z]=t.travel((start+end)*.5,d);
        const reach=t.id==="pelican"?.92:0;
        assert.ok(Math.hypot(x-a,z+reach-b)<=t.r,t.name);
      }
    }
  }
});

test("all six attacks hit a standing target while allowing the suggested counter",()=>{
  for(const t of riverHunters){
    for(const d of [1,2.5,Math.min(5.6,t.reach),t.reach]){
      const [x,z,y]={
        coypu:[0,d,.74],pelican:[0,d+1.6,0],jerboa:[1.4,d,0],
        roller:[0,d-1.4,0],dragonfly:[0,d+2.8,0],monitor:[1.6,d-1.65,0]
      }[t.id];
      const spots=t.discs(d);
      assert.equal(spots.length,t.discs(t.reach).length);
      assert.ok(spots.every(([,,start,end])=>start>=(t.flight??0)&&end<=1&&start<end),t.name);
      for(const step of [.016,.05]){
        let hit=false;
        for(let time=step;time<=t.duration;time+=step){
          const u=time/t.duration;
          for(const [a,b,start,end] of spots){
            if(u<start||u>end)continue;
            hit ||= Math.hypot(a,b-d)<=t.r;
            assert.ok(y>=t.height||Math.hypot(x-a,z-b)>t.r,t.name);
          }
        }
        assert.ok(hit,t.name);
      }
    }
  }
});
