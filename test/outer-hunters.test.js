import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {on as Group} from "../src/three.js";
import {indexDistricts} from "../src/districts.js";
import {createScrubHunter} from "../src/scrub-hunters.js";
import {outerHunters} from "../src/outer-hunters.js";

test("24 outer posts have open contract landings and room to dodge",()=>{
  const file=new URL("../map/districts.pack",import.meta.url);
  const city=indexDistricts(JSON.parse(gunzipSync(readFileSync(file))));
  const open=(x,z)=>city.height(x,z)>0&&!city.obstacle(x,z,.19)&&!city.built(x,z,.19);
  const sites=[];
  assert.equal(new Set(outerHunters.map(t=>t.id)).size,8);
  assert.equal(new Set(outerHunters.map(t=>t.name)).size,8);
  for(const t of outerHunters){
    assert.equal(t.sites.length,3);
    for(const [x,z] of t.sites){
      assert.ok(city.tiles.some(([l,n,r,s])=>x>=l&&x<=r&&z>=n&&z<=s),t.name);
      for(const [place,a,b] of city.places){
        const boss=place==="David Park"||place==="Givatayim Park";
        assert.ok(Math.hypot(x-a,z-b)>(boss?65:16),place);
      }
      assert.ok(sites.every(([a,b])=>Math.hypot(x-a,z-b)>22),t.name);
      sites.push([x,z]);
      // Include the camera behind the 5.6 m landing.
      for(let i=0;i<=86;i++)assert.ok(open(x,z-i/10),t.name);
      for(let i=-4;i<=4;i+=.5)for(let j=-4;j<=4;j+=.5)assert.ok(open(x+i,z+j),t.name);
    }
  }
  assert.ok(city.tiles.every(([l,n,r,s])=>sites.some(([x,z])=>x>=l&&x<=r&&z>=n&&z<=s)));
});

test("the warnings catch a stationary dog and leave the advertised escape at 20 and 60 fps",()=>{
  for(const t of outerHunters){
    for(const d of [.5,t.reach/2,Math.min(5.6,t.reach),t.reach]){
      const circles=t.discs(d);
      assert.equal(circles.length,t.discs(t.reach).length);
      if(t.travel)assert.equal(Math.hypot(...t.travel(0,d)),0);
      const [x,z,y]={
        genet:[0,d,.74],coati:[0,d+1.34,0],aoudad:[-1.6,d,0],giraffe:[0,d+1.5,0],
        secretary:[2.23,d,0],toucan:[1.45,d+1.45,0],locust:[1.67,d,0],millipede:[0,d,.67]
      }[t.id];
      for(const [a,b,start,end] of circles){
        assert.ok(start>=(t.flight??0)&&end<=1&&(end-start)*t.duration>.05,t.name);
        if(t.travel){
          const [u,v]=t.travel((start+end)/2,d);
          // The giraffe swings its head 1.23 m around its shoulder joint.
          if(t.id==="giraffe")assert.ok(Math.abs(Math.hypot(u-a,v+.4-b)-1.23)<.001);
          else assert.ok(Math.hypot(u-a,v-b)<t.r,t.name);
        }
      }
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

test("outer rigs have finite shapes and animated joints in both motion modes",()=>{
  for(const t of outerHunters){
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
