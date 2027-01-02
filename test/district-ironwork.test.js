import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene} from "../src/three.js";
import {indexDistricts} from "../src/districts.js";
import {districtFurniture} from "../src/district-furniture.js";
import {surfaceSites} from "../src/district-ironwork.js";
import {rain} from "../src/rain.js";

function junction(){
  return indexDistricts({
    roads:[
      ["Main","residential",7.2,[[-106,0],[-4,0],[0,0],[0,0],[3,0],[108,0]]],
      ["Side","residential",7.2,[[0,0],[0,90]]],
      ["Walk","footway",2.2,[[-50,0],[-50,80]]]
    ],
    trees:[[-30,6.12,7],[29,-6.12,8],[36,6.12,9],[-50,6.12,10],[-42,11,11]],
    blocks:[[[[34,6.7],[38,6.7],[38,23],[34,23]],6,32]],
    parks:[],places:[],walks:[],tiles:[],cars:[],props:[]
  });
}

test("pits follow the paved verge and skip paths, building edges and garden trees",()=>{
  const map=junction(),before=structuredClone(map.trees);
  const {pits}=surfaceSites(map);
  assert.deepEqual(pits.map(p=>p.seed),[7,8]);
  for(const p of pits){
    assert.ok(Math.abs(Math.cos(p.yaw))<1e-6);
    assert.equal(p.y,map.height(p.x,p.z));
    assert.equal(map.obstacle(p.x,p.z,0).kind,"tree");
    assert.equal(map.obstacle(p.x+.6,p.z,0),undefined);
  }
  assert.deepEqual(map.trees,before);
});

test("covers and curb inlets stay clear of a junction across short road sections",()=>{
  const map=junction(),{covers,grates}=surfaceSites(map);
  assert.ok(covers.length>=4&&grates.length>=4);
  for(const sites of [covers,grates])for(const {x,z,y} of sites){
    const along=Math.max(Math.abs(x),Math.abs(z)),across=Math.min(Math.abs(x),Math.abs(z));
    assert.ok(along>10);
    assert.ok(Math.abs(across-(sites===covers?.87:3.315))<1e-6);
    assert.equal(map.height(x,z),.103);
    assert.ok(y>.103&&y<.107);
    assert.equal(map.obstacle(x,z,.44),undefined);
  }
});

test("surface details batch by type and respond to rain while the camera is still",()=>{
  const previous=rain.value;
  try{
    for(const compact of [true,false]){
      const scene=new Scene(),map=junction(),eye={x:-30,z:0};
      const draw=districtFurniture(scene,map.props,compact,map);
      rain.value=false;
      draw(eye,false);
      assert.equal(scene.children.length,3);
      for(const mesh of scene.children){
        assert.ok(mesh.isInstancedMesh&&mesh.visible&&mesh.count>0);
        assert.ok(mesh.receiveShadow&&!mesh.castShadow);
        assert.ok(mesh.geometry.index.count/3<=44);
        assert.equal(mesh.instanceMatrix.updateRanges[0].count,mesh.count*16);
        for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
      }
      const iron=scene.getObjectByName("District cover").material,dry=iron.roughness;
      rain.value=true;
      draw(eye,false);
      assert.ok(iron.roughness<dry);
      draw({x:800,z:0},false);
      assert.ok(scene.children.every(m=>!m.visible&&!m.count));
      rain.value=false;
      draw(eye,true);
      assert.equal(iron.roughness,dry);
      assert.ok(scene.children.every(m=>m.visible&&m.count));
    }
  }finally{rain.value=previous;}
});
