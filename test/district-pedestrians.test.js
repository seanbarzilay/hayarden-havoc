import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {rr as Scene} from "../src/three.js";
import {districtLife} from "../src/district-life.js";
import {indexDistricts} from "../src/districts.js";

function crowd(walks,compact,map){
  const scene=new Scene();
  // Only create the walking batches. The map still supplies parked car
  // collisions along with trees, buildings and other street objects.
  const frame=districtLife(scene,[],walks,compact,map);
  const shadows=scene.getObjectByName("District foot shadows");
  return (eye,time,reduced=false,player=null,threat=false)=>{
    frame(eye,false,time,reduced,player,threat);
    assert.equal(scene.children.length,3);
    for(const mesh of scene.children){
      assert.ok(mesh.count<=mesh.instanceMatrix.count);
      assert.equal(mesh.visible,mesh.count>0);
    }
    return Array.from({length:shadows.count},(_,i)=>{
      const a=shadows.instanceMatrix.array,k=i*16+12;
      return {x:a[k],z:a[k+2]};
    });
  };
}

test("Companions keep pace, freeze for reduced motion and flee a nearby attack",()=>{
  const tick=crowd([[-6,0,6,0,9]],true),eye={x:0,z:0};
  const pair=tick(eye,0);
  assert.equal(pair.length,2);
  const next=tick(eye,.1);
  assert.ok(Math.abs(next[0].x-pair[0].x)>.08);
  assert.ok(Math.abs((next[0].x-pair[0].x)-(next[1].x-pair[1].x))<.001);
  assert.deepEqual(tick(eye,1,true),next);
  const dog={x:4.4,z:0};
  let after;
  for(let i=1;i<=20;i++)after=tick(eye,1+i*.1,false,dog,i===1);
  for(const [i,p] of after.entries())assert.ok(p.x<next[i].x-1);
  assert.equal(tick({x:160,z:0},4).length,0);
});

test("Crossing a pair head on or from the side leaves room for the dog on the pavement",()=>{
  const eye={x:0,z:0},tick=crowd([[-6,0,6,0,12]],false);
  for(let i=0;i<=60;i++){
    const dog={x:-1.3,z:1.5-i*.05};
    const pair=tick(eye,0,false,dog);
    for(const p of pair){
      assert.ok(Math.abs(p.z)<=.611&&Math.abs(p.x)<=5);
      assert.ok(Math.hypot(p.z-dog.z,p.x-dog.x)>.609);
    }
    assert.ok(pair[0].z-pair[1].z>.68);
  }
});

test("New walks need a clear road edge and leave the court approach empty",()=>{
  const map={roads:[{width:8,points:[[-40,0],[40,0]]}],courts:[{x:0,z:0,r:16}],
    height:(x,z)=>Math.abs(z)<4?.103:.225,built:(x,z)=>x<0&&z>0,
    obstacle:(x,z)=>x>0&&z<0};
  // All three candidates are too near the court.
  const eye={x:0,z:0};
  assert.equal(crowd([],false,map)(eye,0).length,0);
  map.courts=[];
  const people=crowd([],false,map)(eye,0);
  assert.ok(people.length>0);
  for(const p of people){
    assert.ok(Math.abs(p.z)>4);
    assert.ok(!map.built(p.x,p.z)&&!map.obstacle(p.x,p.z));
  }
});

test("Outer district streets stay busy within fixed batches and clear real sidewalks",()=>{
  const courts=[{x:-1440,z:-655,r:16},{x:253,z:-1254,r:16}];
  const city=indexDistricts(JSON.parse(gunzipSync(readFileSync(new URL("../map/districts.pack",import.meta.url)))),courts);
  for(const compact of [true,false]){
    const tick=crowd(city.walks,compact,city);
    let time=0,count=0;
    for(const [,x,z] of city.places){
      const people=tick({x,z},time+=.12,false,{x,z},true);
      count+=people.length;
      assert.ok(people.length<=(compact?20:40));
      for(const [i,p] of people.entries()){
        assert.equal(city.height(p.x,p.z),.225);
        assert.ok(!city.obstacle(p.x,p.z,.16)&&!city.built(p.x,p.z,.16));
        for(const c of courts)assert.ok(Math.hypot(p.x-c.x,p.z-c.z)>c.r+7);
        for(let j=0;j<i;j++)assert.ok(Math.hypot(p.x-people[j].x,p.z-people[j].z)>.58);
      }
    }
    assert.ok(count/city.places.length>=(compact?8:17));
  }
});
