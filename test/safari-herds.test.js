import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene,ne as Matrix,P as Vector} from "../src/three.js";
import {createSafariHerds} from "../src/safari-herds.js";

const kinds=["giraffe","zebra","rhino","gazelle","wildebeest"];
const eye={x:-288,z:1380};
const sites=kinds.map((kind,i)=>({kind,x:eye.x+i*7,z:eye.z-i*4}));
function herd(points=sites,compact=false){
  const scene=new Scene(),tick=createSafariHerds(scene,points,compact);
  const part=(kind,name)=>scene.getObjectByName("Safari "+kind+" "+name);
  const matrix=(kind,name,i=0)=>{
    const m=new Matrix();
    part(kind,name).getMatrixAt(i,m);
    return m;
  };
  return {scene,tick,part,matrix};
}

test("the herd shares articulated meshes per species and culls individual sites",()=>{
  for(const compact of [false,true]){
    const group=sites.flatMap(site=>[site,{...site,x:site.x+3},{...site,x:site.x+400}]);
    const {scene,tick,part,matrix}=herd(group,compact);
    tick(eye,0,false);
    assert.ok(scene.children.length<=kinds.length*8);
    for(const {kind,x,z} of sites){
      const body=part(kind,"body");
      assert.equal(body.count,2);
      assert.equal(part(kind,"foot").count,8);
      assert.equal(part(kind,"ear").count,4);
      assert.ok(body.material.map.isDataTexture);
      assert.equal(body.material,part(kind,"head").material);
      assert.equal(matrix(kind,"body").elements[12],x);
      assert.equal(matrix(kind,"body",1).elements[14],z);
    }
    for(const mesh of scene.children){
      assert.ok(mesh.isInstancedMesh&&mesh.visible);
      const g=mesh.geometry;
      assert.ok(g.index.count>0);
      assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
      for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
    }
    tick({x:0,z:0},1,false);
    assert.ok(scene.children.every(m=>!m.visible&&m.count===0));
    tick({x:eye.x+400,z:eye.z},0,false);
    for(const {kind,x} of sites){
      assert.equal(part(kind,"body").count,1);
      assert.equal(matrix(kind,"body").elements[12],x+400);
    }
  }
});

test("coordinate-based poses survive site reordering and reduced motion holds still",()=>{
  const a=herd([...sites,{...sites[0],x:eye.x+5}]),b=herd([{...sites[0],x:eye.x+5},...sites]);
  a.tick(eye,11,false);
  b.tick(eye,11,false);
  assert.deepEqual(a.matrix("giraffe","body"),b.matrix("giraffe","body",1));
  assert.notDeepEqual(a.matrix("giraffe","body"),a.matrix("giraffe","body",1));
  a.tick(eye,1,true);
  const frozen=a.scene.children.map(m=>m.instanceMatrix.array.slice());
  a.tick(eye,22,true);
  a.scene.children.forEach((m,i)=>assert.deepEqual(m.instanceMatrix.array,frozen[i]));
});

test("all species stroll within three metres, graze and raise their heads for the dog",()=>{
  const {tick,part,matrix}=herd();
  for(const site of sites){
    const {x,z,kind}=site;
    // The short-necked rhino lowers its muzzle mainly by rotating its skull.
    const vertices=part(kind,"head").geometry.attributes.position;
    const muzzle=new Vector();
    for(let i=0;i<vertices.count;i++)if(vertices.getZ(i)>muzzle.z)muzzle.fromBufferAttribute(vertices,i);
    const noseHeight=()=>muzzle.clone().applyMatrix4(matrix(kind,"head")).y;
    let farthest=0,lowest=Infinity,highest=0,feedingTime=0,previous;
    for(let i=0;i<=400;i++){
      const time=i/5;
      tick(eye,time,false);
      const body=matrix(kind,"body").elements,nose=noseHeight();
      const distance=Math.hypot(body[12]-x,body[14]-z);
      farthest=Math.max(farthest,distance);
      if(previous)assert.ok(Math.hypot(previous[12]-body[12],previous[14]-body[14])<.15);
      previous=body;
      if(nose<lowest){lowest=nose;feedingTime=time;}
      highest=Math.max(highest,nose);
    }
    assert.ok(farthest>2&&farthest<=3,kind);
    assert.ok(lowest>.08&&lowest<.31&&highest-lowest>.37,kind);
    tick(eye,feedingTime,false);
    const ear=matrix(kind,"ear"),body=matrix(kind,"body");
    tick(eye,feedingTime,false,site);
    assert.ok(noseHeight()>lowest+.37,kind);
    assert.notDeepEqual(matrix(kind,"ear"),ear);
    assert.deepEqual(matrix(kind,"body"),body);
  }
});

test("hooves clear the ground on the swing and land flat on the pasture",()=>{
  const {tick,part,matrix}=herd(sites,true);
  const sole=new Vector(),lifted=new Set();
  for(let i=0;i<100;i++){
    tick(eye,i/5,false);
    for(const kind of kinds){
      const feet=part(kind,"foot"),p=feet.geometry.attributes.position;
      let planted=0;
      for(let j=0;j<4;j++){
        const m=matrix(kind,"foot",j);
        let bottom=Infinity;
        for(let n=0;n<p.count;n++)bottom=Math.min(bottom,sole.fromBufferAttribute(p,n).applyMatrix4(m).y);
        assert.ok(bottom>=.0859,kind);
        if(bottom<.087)planted++;
        if(bottom>.12)lifted.add(kind);
      }
      assert.ok(planted>=2,kind);
    }
  }
  assert.deepEqual(lifted,new Set(kinds));
});
