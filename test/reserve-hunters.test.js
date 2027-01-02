import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {on as Group} from "../src/three.js";
import {indexDistricts} from "../src/districts.js";
import {populateSafari,safariHeight,safariBlocked,safariWater} from "../src/safari-map.js";
import {createScrubHunter} from "../src/scrub-hunters.js";
import {outerHunters} from "../src/outer-hunters.js";
import {savannaHunters} from "../src/savanna-hunters.js";
import {reserveHunters} from "../src/reserve-hunters.js";

test("18 reserve and 6 district encounters keep their escape lanes and board approaches",()=>{
  const file=new URL("../map/districts.pack",import.meta.url);
  const city=indexDistricts(JSON.parse(gunzipSync(readFileSync(file))));
  const courts=[[24,2102],[-349,1760],[-760,1585],[195,1280],[-1440,-655],[253,-1254]];
  const current=[...outerHunters,...savannaHunters,...reserveHunters];
  assert.equal(new Set(current.map(t=>t.id)).size,current.length);
  assert.equal(new Set(current.map(t=>t.name)).size,current.length);
  const occupied=[...outerHunters,...savannaHunters].flatMap(t=>t.sites);
  const posts=reserveHunters.flatMap(t=>t.sites);
  populateSafari(courts.map(([x,z])=>({x,z,r:16})),[...occupied,...posts]);
  assert.equal(posts.length,24);
  assert.equal(posts.filter(([,z])=>z>900).length,18);
  for(const [x,z] of posts){
    assert.ok(courts.every(([a,b])=>Math.hypot(x-a,z-b)>50));
    assert.ok(occupied.every(([a,b])=>Math.hypot(x-a,z-b)>22));
    occupied.push([x,z]);
    const open=z>900?(a,b)=>safariHeight(a,b)===.082&&!safariBlocked(a,b,.19)&&!safariWater(a,b):
      (a,b)=>city.height(a,b)>0&&!city.obstacle(a,b,.19)&&!city.built(a,b,.19);
    for(let i=0;i<=86;i++)assert.ok(open(x,z-i/10),`approach at ${x},${z}`);
    for(let i=-5;i<=5;i+=.5)for(let j=-5;j<=5;j+=.5)
      assert.ok(open(x+i,z+j),`escape at ${x+i},${z+j}`);
  }
});

test("all eight attacks threaten the dog and leave their advertised counter open",()=>{
  const escapes={camel:[0,-1.32,0],warthog:[1.65,0,0],serval:[-1.31,0,0],kangaroo:[0,1.69,0],
    cassowary:[0,1.16,0],anteater:[0,0,.56],slider:[0,0,.51],jay:[1.15,1.15,0]};
  for(const t of reserveHunters){
    const [x,z,y]=escapes[t.id];
    for(const d of [.1,1,t.reach/2,t.reach]){
      const discs=t.discs(d);
      assert.equal(discs.length,t.discs(t.reach).length);
      if(t.travel)assert.equal(Math.hypot(...t.travel(0,d)),0);
      for(const [a,b,start,end] of discs){
        assert.ok(start>=(t.flight??0)&&end<=1&&(end-start)*t.duration>.05);
        if(t.travel){
          const [u,v]=t.travel((start+end)/2,d);
          if(t.id==="anteater")assert.ok(Math.abs(Math.hypot(a-u,b-v-.39)-1.07)<.001);
          else if(t.id==="kangaroo")assert.ok(Math.abs(a-u)<.01&&b-v<=1.27);
          else assert.ok(Math.hypot(a-u,b-v)<t.r,t.name);
        }
      }
      for(const fps of [20,60]){
        let hit=false;
        for(let i=1;i<=fps*t.duration;i++){
          const u=i/(fps*t.duration);
          for(const [a,b,start,end] of discs){
            if(u<start||u>end)continue;
            hit ||= Math.hypot(a,b-d)<=t.r;
            assert.ok(y>=t.height||Math.hypot(a-x,b-d-z)>t.r,t.name);
          }
        }
        assert.ok(hit,t.name);
      }
    }
  }
});

test("the eight rigs keep finite joint transforms through casts and reduced motion",()=>{
  for(const t of reserveHunters){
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
        for(let i=0;i<=20;i++){
          model.pose(2+i/20,state,i/20,reduced);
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
