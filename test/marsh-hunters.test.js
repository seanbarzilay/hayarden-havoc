import test from "node:test";
import assert from "node:assert/strict";
import { marshHunters } from "../src/marsh-hunters.js";

test("the six marsh contracts add eighteen spaced encounters",()=>{
  const sites=[];
  assert.equal(new Set(marshHunters.map(t=>t.name)).size,6);
  for(const {name,sites:posts} of marshHunters){
    assert.equal(posts.length,3,name);
    for(const [x,z] of posts){
      assert.ok(sites.every(([a,b])=>Math.hypot(x-a,z-b)>=22),name);
      sites.push([x,z]);
    }
  }
});

test("each marsh attack threatens its target and leaves the advertised escape clear",()=>{
  for(const t of marshHunters){
    const d=Math.min(t.reach,5.6);
    const escape={
      otter:[0,d,.76],flamingo:[0,d+1.5,0],fennec:[0,d+2,0],
      falcon:[3.4,d,0],parakeet:[0,d-1.8,0],salamander:[1.9,d+1.9,0]
    }[t.id];
    const marks=t.discs(d);
    assert.equal(marks.length,t.discs(t.reach).length);
    assert.ok(marks.every(([,,start,end])=>start>=(t.flight??0)&&end<=1&&(end-start)*t.duration>.05));
    let hit=false;
    for(let time=.05;time<=t.duration;time+=.05){
      const u=time/t.duration;
      const danger=([x,z,y])=>y<t.height&&marks.some(([a,b,start,end])=>
        u>=start&&u<=end&&Math.hypot(x-a,z-b)<=t.r);
      hit ||= danger([0,d,0]);
      assert.ok(!danger(escape),t.name);
    }
    assert.ok(hit,t.name);
  }
});

test("the falcon crosses the target twice without warping at the turn",()=>{
  const falcon=marshHunters.find(t=>t.id==="falcon");
  for(const d of [1,3,5.6]){
    for(const t of [.25,.75]){
      const [x,z]=falcon.travel(t,d);
      assert.ok(Math.hypot(x,z-d)<.001);
    }
    const [x,z]=falcon.travel(.49999,d);
    const [a,b]=falcon.travel(.50001,d);
    assert.ok(Math.hypot(x-a,z-b)<.001);
  }
});
