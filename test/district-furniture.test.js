import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene,ne as Matrix,P as Vector} from "../src/three.js";
import {districtFurniture} from "../src/district-furniture.js";

const sizes={lamp:[.34,.34],bench:[1.85,.68],bin:[.62,.62],stop:[3.2,1.3],kiosk:[3.5,2.3]};

test("district models fit their sidewalk slots and face local positive Z",()=>{
  for(const [type,[width,depth]] of Object.entries(sizes)){
    const scene=new Scene(),site={type,x:-64,z:128,yaw:Math.PI/2,seed:.92};
    districtFurniture(scene,[site],false)(site,false);
    let floor=Infinity;
    for(const mesh of scene.children){
      assert.equal(mesh.count,1);
      const pose=new Matrix();
      mesh.getMatrixAt(0,pose);
      assert.ok(new Vector(0,0,1).applyMatrix4(pose).distanceTo(new Vector(-63,.08,128))<1e-6);
      mesh.geometry.computeBoundingBox();
      const {min,max}=mesh.geometry.boundingBox;
      floor=Math.min(floor,min.y);
      assert.ok(min.x>=-width/2&&max.x<=width/2&&min.z>=-depth/2&&max.z<=depth/2,type);
    }
    assert.ok(Math.abs(floor)<1e-6,type);
  }
});

test("district furniture batches distant streets and lights a stationary view",()=>{
  for(const compact of [true,false]){
    const scene=new Scene(),types=Object.keys(sizes);
    const sites=Array.from({length:3500},(_,i)=>({
      type:types[i%5],x:Math.floor(i/5)*512,z:i%5,yaw:0,seed:i
    }));
    const update=districtFurniture(scene,sites,compact);
    update(sites[0],false);
    assert.ok(scene.children.length<=15);
    assert.ok(scene.children.every(m=>m.isInstancedMesh&&m.count===1&&m.visible));
    const light=scene.getObjectByName("District lamp light");
    assert.equal(light.material.emissiveIntensity,0);
    update(sites[0],true);
    assert.ok(light.material.emissiveIntensity>1);
    update({x:0,z:-500},true);
    assert.ok(scene.children.every(m=>!m.visible));
    update(sites.at(-1),false);
    assert.ok(scene.children.every(m=>m.count===1&&m.visible&&m.instanceMatrix.array[12]===sites.at(-1).x));
  }
});
