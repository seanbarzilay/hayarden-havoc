import {test} from "node:test";
import assert from "node:assert/strict";
import {rr as Scene,P as Vector} from "../src/three.js";
import {courtyardField,gardenTrees,plantedBeds} from "../src/courtyards.js";
import {cafePieces,coneShell} from "../src/street-props.js";
import {herdContact} from "../src/reserve-surfaces.js";

test("both cone reflectors wrap the shell without intersecting another surface",()=>{
  const shell=coneShell(),{position,color,normal,uv}=shell.attributes;
  assert.equal(position.count,color.count);
  assert.ok(normal.array.every(Number.isFinite));
  assert.ok(uv.array.every(t=>t>=0 && t<=1));
  const whiteRings=new Set();
  for(let i=0;i<position.count;i++){
    if(color.getY(i)<.75)continue;
    whiteRings.add(position.getY(i).toFixed(3));
    const x=position.getX(i),z=position.getZ(i);
    assert.ok(normal.getX(i)*x+normal.getZ(i)*z>0);
  }
  assert.deepEqual([...whiteRings],["0.246","0.320","0.440","0.523"]);
});

function grounds() {
  return {
    tiles:[[-160,-160,160,160]],
    roads:[{points:[[-160,.8],[160,.8]],width:8,kind:"primary"},
      {points:[[.8,160],[.8,0]],width:2,kind:"footway"}],
    blocks:[{points:[[-7.2,-47.2],[8.8,-47.2],[8.8,-31.2],[-7.2,-31.2]]}],
    courts:[{x:80,z:-80,r:20}],
    height(x,z){return z>120 ? .18 : 0;},
    built(x,z,margin){return Math.abs(x-.8)<8+margin && Math.abs(z+39.2)<8+margin;},
    obstacle(x,z,margin){return Math.hypot(x+80,z+80)<margin+6;}
  };
}

test("surface blends follow walls, carriageway verges and narrow paths independently",()=>{
  const city=grounds(),field=courtyardField(city);
  const {width,height,data}=field.texture.image;
  assert.deepEqual([width,height,data.length],[200,200,80000]);
  const close=(x,z,c,d)=>assert.ok(Math.abs(field.distance(x,z,c)-d)<.07,[x,z,c,d]);
  close(-7.2,-39.2,0,0); // closing segment of the footprint
  close(-10.4,-39.2,0,3.2);
  close(-7.2,-39.2,1,14);
  close(40.8,5.6,1,0); // kerb and apron
  close(40.8,8.8,1,1.7);
  close(4,40.8,1,2.2); // paths have no added pavement
  close(40.8,5.6,0,14);
  close(161,0,1,0);
});

test("courtyard trees clear playable areas and local shrubs repopulate deterministically",()=>{
  const city=grounds(),field=courtyardField(city),sites=gardenTrees(city,field);
  assert.ok(sites.length>25);
  assert.deepEqual(sites,gardenTrees(city,field));
  for(const [x,z] of sites) {
    assert.equal(city.height(x,z),0);
    assert.ok(!city.built(x,z,3) && !city.obstacle(x,z,3));
    assert.ok(field.distance(x,z,1)>=9 && field.distance(x,z,0)>=3.4);
    assert.ok(Math.hypot(x-80,z+80)>=28);
  }
  const scene=new Scene(),update=plantedBeds(scene,city,field,true);
  const snapshot=()=>scene.children.map(m=>m.instanceMatrix.array.slice());
  update({x:0,z:0});
  const first=snapshot();
  assert.ok(first.length>0 && first.length<=9);
  assert.ok(first.every(array=>array.every(Number.isFinite)));
  let disposed=0;
  for (const m of scene.children) m.addEventListener('dispose',()=>disposed++);
  update({x:1000,z:1000});
  assert.equal(disposed,first.length);
  assert.equal(scene.children.length,0);
  update({x:0,z:0});
  assert.deepEqual(snapshot(),first);
});

test("turned café pieces have closed rims, outward normals and finite bake data",()=>{
  const pieces=cafePieces();
  for(const key of ["table","back","platter","espresso","saucer","pastry"]){
    const g=pieces[key], {normal,position}=g.attributes;
    for(const a of Object.values(g.attributes)){
      assert.equal(a.count,position.count);
      assert.ok(a.array.every(Number.isFinite));
    }
    for(const i of g.index.array)assert.ok(i<position.count);
    if(key==="back"||key==="pastry")continue;
    const count=key==="table"?40:key==="platter"?32:24;
    for(let i=0;i<position.count;i+=count+1)
      for(const a of [position,normal])assert.ok(new Vector().fromBufferAttribute(a,i)
        .distanceTo(new Vector().fromBufferAttribute(a,i+count))<1e-6);
    assert.ok(normal.getY(0)<-.99 && normal.getY(normal.count-1)>.99);
  }
});

test("herd contact stamps reuse one buffer, clear after culling and track world coordinates",()=>{
  const world=new Scene(),controller=herdContact(world,1),mesh=world.children[0];
  controller.begin();
  for(let k=0;k<5;k++)controller.add(10+k,20+k,Math.PI/2,.25,.5,.34);
  controller.finish();
  assert.equal(mesh.count,5);
  assert.ok(mesh.visible && !mesh.material.depthWrite);
  const data=mesh.instanceMatrix.array;
  assert.equal(data.length,80);
  assert.ok(data.every(Number.isFinite));
  assert.equal(data[64+12],14);
  assert.equal(data[64+14],24);
  assert.ok(Math.abs(data[5]-.34)<.001);
  controller.begin();controller.finish();
  assert.equal(mesh.visible,false);
  assert.equal(mesh.instanceMatrix.array,data);
});
