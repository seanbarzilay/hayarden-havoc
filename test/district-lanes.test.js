import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {indexDistricts} from "../src/districts.js";
import {districtLanes} from "../src/district-lanes.js";

const road=(width,points,kind="residential",name="Main")=>({width,points,kind,name});
const fixture=(...roads)=>({roads,height:()=>.103,obstacle:()=>null,built:()=>false});

test("right-hand traffic passes through a junction across consecutive ways",()=>{
  const map=fixture(
    road(7.2,[[0,0],[60,0]]),road(7.2,[[60,0],[120,0]]),
    road(6.4,[[60,0],[60,-100]],"residential","Side"),
    road(4.4,[[0,10],[120,10]],"service"),road(8,[[0,20],[120,20]],"footway")
  );
  const lanes=districtLanes(map);
  assert.equal(lanes.length,3);
  const through=lanes.filter(l=>l.name==="Main");
  assert.equal(through.length,2);
  for(const {points} of through){
    const dx=points.at(-1)[0]-points[0][0];
    assert.ok(Math.abs(dx)>100);
    assert.ok(points.every(([,z])=>dx*z>0));
  }
  const side=lanes.find(l=>l.name==="Side");
  assert.ok(side.points.every(([x])=>x>60));
  assert.ok(side.points[0][1]>side.points.at(-1)[1]);
});

test("parked cars leave a single stream closer to the centre",()=>{
  const map=fixture(road(7.2,[[0,0],[120,0]]));
  map.obstacle=(x,z,w)=>Math.abs(x-60)<2+w&&Math.abs(z-2.44)<.9+w?{kind:"parked"}:null;
  const lanes=districtLanes(map);
  assert.equal(lanes.length,1);
  assert.ok(lanes[0].points.every(([,z])=>z>0&&z<.5));
});

test("a court cuts the route into two usable spans and a bend turns gradually",()=>{
  const map=fixture(road(6.4,[[0,0],[240,0],[240,100]]));
  map.height=x=>x>100&&x<130?.10:.103;
  const lanes=districtLanes(map);
  assert.equal(lanes.length,2);
  assert.ok(lanes[0].points.at(-1)[0]<95);
  assert.ok(lanes[1].points[0][0]>135);
  const path=lanes[1].points;
  assert.ok(path.at(-1)[1]>90);
  for(let i=2;i<path.length;i++){
    const [x,z]=path[i-2],[a,b]=path[i-1],[u,v]=path[i];
    assert.ok(Math.abs(Math.atan2(v-b,u-a)-Math.atan2(b-z,a-x))<.35);
  }
});

test("district routes span main roads and side streets with room for vehicle bodies",()=>{
  const file=new URL("../map/districts.pack",import.meta.url);
  const courts=[{x:-1440,z:-655,r:16},{x:253,z:-1254,r:16}];
  const map=indexDistricts(JSON.parse(gunzipSync(readFileSync(file))),courts);
  const lanes=districtLanes(map);
  assert.ok(lanes.filter(l=>l.kind==="residential").length>200);
  assert.ok(lanes.filter(l=>l.kind==="living_street").length>=20);
  assert.ok(lanes.filter(l=>l.bus).length>=16);
  assert.equal(lanes.filter(l=>l.bus&&l.name==="HaYarden").length,2);
  assert.ok(lanes.some(l=>l.closed));
  let total=0;
  for(const {name,points,bus,closed,speed,spacing} of lanes){
    assert.ok(speed>0&&speed<14&&spacing>30);
    if(closed)assert.deepEqual(points[0],points.at(-1));
    const w=bus?1.22:.92;
    const probes=bus?[-4.69,-3,-1.5,0,1.5,3,4.69]:[-2.13,0,2.13];
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],len=Math.hypot(u-x,v-z);
      assert.ok(len>0);
      total+=len;
      const dx=(u-x)/len,dz=(v-z)/len;
      for(const d of [0,len/2,len])for(const offset of probes){
        const a=x+dx*(d+offset),b=z+dz*(d+offset);
        if(map.obstacle(a,b,w)||map.built(a,b,w)||map.height(a,b)!==.103||
          map.height(a-dz*w,b+dx*w)!==.103||map.height(a+dz*w,b-dx*w)!==.103){
          assert.fail(`${name} leaves the clear roadway near ${a},${b}`);
        }
      }
    }
  }
  assert.ok(total>77000);
});
