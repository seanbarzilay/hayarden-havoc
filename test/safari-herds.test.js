import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene,ne as Matrix,P as Vector} from "../src/three.js";
import {createSafariHerds} from "../src/safari-herds.js";

const kinds=["giraffe","zebra","rhino","gazelle","wildebeest","ostrich","oryx","buffalo","eland"];
const legs=kind=>kind==="ostrich"?2:4;
const paired=kind=>kind==="ostrich"?"wing":"ear";
const eye={x:-288,z:1380};
const sites=kinds.map((kind,i)=>({kind,x:eye.x+i*4,z:eye.z-i*3}));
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
      assert.equal(part(kind,"foot").count,legs(kind)*2);
      assert.equal(part(kind,paired(kind)).count,4);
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

test("495 animals keep their poses as they switch to lighter distant meshes",()=>{
  const group=kinds.flatMap(kind=>Array.from({length:55},(_,i)=>({
    kind,x:eye.x+(i%11-5)*4,z:eye.z+(Math.floor(i/11)-2)*4
  })));
  for(const compact of [false,true]){
    const {scene,tick,part,matrix}=herd(group,compact);
    const view=distance=>tick({x:eye.x+distance,z:eye.z},7,false);
    const triangles=()=>scene.children.reduce((sum,m)=>sum+m.count*m.geometry.index.count/3,0);
    view(0);
    const full=triangles();
    view(152); // Even the closest site is at the old desktop cutoff.
    assert.ok(triangles()<full*.12);
    assert.equal(scene.children.filter(m=>m.visible).length,kinds.length*4);
    for(const kind of kinds){
      assert.equal(part(kind,"far body").count,55);
      assert.equal(part(kind,"far leg").count,55*legs(kind));
      for(const name of ["body","neck","head"]){
        const far=part(kind,"far "+name);
        assert.equal(far.material,part(kind,name).material);
        assert.equal(far.castShadow,false);
        assert.deepEqual(far.instanceMatrix.array,part(kind,name).instanceMatrix.array);
      }
    }
    const pose=matrix("ostrich","far head");
    tick({x:eye.x+152,z:eye.z},8,false);
    assert.notDeepEqual(matrix("ostrich","far head"),pose);
    for(const m of scene.children.filter(m=>m.visible)){
      assert.ok(m.instanceMatrix.array.every(Number.isFinite));
      assert.ok(m.geometry.index.array.every(i=>i<m.geometry.attributes.position.count));
    }
    view(compact?55:82);
    for(const kind of kinds){
      const near=part(kind,"body").count,far=part(kind,"far body").count;
      assert.ok(near>0&&far>0);
      assert.equal(near+far,55);
    }
    view(compact?195:275);
    const visible=kinds.reduce((count,kind)=>count+part(kind,"far body").count,0);
    assert.ok(visible>0&&visible<group.length);
    view(330);
    assert.ok(scene.children.every(m=>!m.visible&&m.count===0));
  }
});

test("all species stroll within 2.84 metres, graze and raise their heads for the dog",()=>{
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
    assert.ok(farthest>2&&farthest<=2.8401,kind); // Float32 world coordinates
    assert.ok(lowest>.08&&lowest<.31&&highest-lowest>.37,kind+" nose "+lowest+" to "+highest);
    tick(eye,feedingTime,false);
    const ear=matrix(kind,paired(kind)),body=matrix(kind,"body");
    tick(eye,feedingTime,false,site);
    assert.ok(noseHeight()>lowest+.37,kind);
    assert.notDeepEqual(matrix(kind,paired(kind)),ear);
    assert.deepEqual(matrix(kind,"body"),body);
  }
});

test("hooves and ostrich toes clear the ground on the swing and land flat on the pasture",()=>{
  const {tick,part,matrix}=herd(sites,true);
  const sole=new Vector(),lifted=new Set();
  for(let i=0;i<100;i++){
    tick(eye,i/5,false);
    for(const kind of kinds){
      const feet=part(kind,"foot"),p=feet.geometry.attributes.position;
      let planted=0;
      for(let j=0;j<legs(kind);j++){
        const m=matrix(kind,"foot",j);
        let bottom=Infinity;
        for(let n=0;n<p.count;n++)bottom=Math.min(bottom,sole.fromBufferAttribute(p,n).applyMatrix4(m).y);
        assert.ok(bottom>=.0859,kind);
        if(bottom<.087)planted++;
        if(bottom>.12)lifted.add(kind);
      }
      assert.ok(planted>=legs(kind)/2,kind);
    }
  }
  assert.deepEqual(lifted,new Set(kinds));
});
