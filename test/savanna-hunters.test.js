import test from "node:test";
import assert from "node:assert/strict";
import {populateSafari,safariHeight,safariBlocked,safariWater} from "../src/safari-map.js";
import {on as Group} from "../src/three.js";
import {createScrubHunter} from "../src/scrub-hunters.js";
import {savannaHunters} from "../src/savanna-hunters.js";

test("24 Safari posts have unique contract IDs and stay clear of the boss arenas",()=>{
  assert.equal(new Set(savannaHunters.map(t=>t.id)).size,8);
  assert.equal(new Set(savannaHunters.map(t=>t.name)).size,8);
  const placed=[[-349,1760],[24,2102]];
  for(const t of savannaHunters){
    assert.equal(t.sites.length,3);
    for(const [x,z] of t.sites){
      assert.ok(placed.every(([a,b])=>Math.hypot(x-a,z-b)>50),t.name);
      placed.push([x,z]);
    }
  }
});

test("all posts allow an 8.6 m approach for the chase camera inside the Safari",()=>{
  populateSafari([{x:24,z:2102,r:16},{x:-349,z:1760,r:16}],savannaHunters.flatMap(t=>t.sites));
  for(const t of savannaHunters)for(const [x,z] of t.sites){
    // Check the approach and escape lanes after trees and shelter posts are placed.
    for(let i=0;i<24;i++)for(let j=0;j<=22;j++){
      const theta=i*Math.PI/12,r=Math.min(j*.4,8.6);
      const a=x+r*Math.cos(theta),b=z+r*Math.sin(theta);
      assert.equal(safariHeight(a,b),.082,t.name);
      assert.equal(safariBlocked(a,b,.19),false,t.name);
      assert.equal(safariWater(a,b),false,t.name);
    }
  }
});

test("warnings follow the body, outstretched feet or rotating tail",()=>{
  for(const t of savannaHunters){
    for(const d of [0,.6,2.75,t.reach]){
      const circles=t.discs(d);
      assert.equal(circles.length,t.discs(t.reach).length);
      if(t.travel)assert.equal(Math.hypot(...t.travel(0,d)),0);
      for(const [x,z,start,end] of circles){
        assert.ok(start>=(t.flight??0)&&end<=1&&(end-start)*t.duration>.05,t.name);
        if(!t.travel)continue;
        const [a,b]=t.travel((start+end)/2,d);
        if(t.id==="crocodile")assert.ok(Math.abs(Math.hypot(a-x,b-z)-1.04)<.001);
        else assert.ok(Math.hypot(a-x,b-z+(t.id==="ostrich"?.82:0))<t.r,t.name);
      }
    }
  }
});

test("each Safari attack hits a standing target but leaves the advertised escape open",()=>{
  for(const t of savannaHunters){
    for(const d of [.5,t.reach/2,Math.min(5.6,t.reach),t.reach]){
      const [x,z,y]={
        cheetah:[1.45,d,0],paintedDog:[0,d+1.4,0],buffalo:[-1.64,d,0],kudu:[1.5,d,0],
        baboon:[0,d-1.56,0],ostrich:[0,d+1.51,0],hippo:[1.42,d+1.42,0],crocodile:[0,d,.66]
      }[t.id];
      const circles=t.discs(d);
      for(const fps of [20,60]){
        let hit=false;
        for(let i=1;i<=fps*t.duration;i++){
          const u=i/(fps*t.duration);
          for(const [a,b,start,end] of circles){
            if(u<start||u>end)continue;
            hit ||= Math.hypot(a,b-d)<=t.r;
            assert.ok(y>=t.height||Math.hypot(a-x,b-z)>t.r,t.name);
          }
        }
        assert.ok(hit,t.name);
      }
    }
  }
});

test("Safari rigs stay finite during attacks and animate with reduced motion on or off",()=>{
  for(const t of savannaHunters){
    const root=new Group(),body=new Group();
    root.add(body);
    const finite=values=>assert.ok(values.every(Number.isFinite),t.name);
    function piece(parent,x,y,z,draw){
      const joint=new Group();
      parent.add(joint);
      joint.position.set(x,y,z);
      draw((shape,...args)=>finite(args),(color,a,b,r)=>finite([color,...a,...b,r]));
      return joint;
    }
    const paint={emissive:{setHex(){}}};
    const model=createScrubHunter({root,body,piece,paint,dispose(){}},t);
    for(const reduced of [false,true]){
      const poses=new Set();
      for(const state of ["idle","chase","wind","attack","recover","hit","flee"]){
        for(const u of [0,.22,.45,.7,1]){
          model.pose(2+u,state,u,reduced);
          root.updateMatrixWorld(true);
          const transforms=[];
          root.traverse(joint=>transforms.push(...joint.matrixWorld.elements));
          finite(transforms);
          if(state==="attack")poses.add(transforms.join(","));
        }
      }
      assert.ok(poses.size>=3,t.name);
    }
  }
});
