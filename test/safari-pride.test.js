import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene,ne as Matrix,P as Vector} from "../src/three.js";
import {createPride} from "../src/safari-pride.js";

const sites=[
  {kind:"elephant",x:-269,z:1770},
  {kind:"elephant",x:-259,z:1774,scale:.57},
  {kind:"lioness",x:31,z:2163,scale:.91},
  {kind:"lion",x:24,z:2156,scale:1.08},
  {kind:"lioness",x:41,z:2159,scale:.57}
];
function exhibit(points=sites,compact=false){
  const scene=new Scene(),tick=createPride(scene,points,compact);
  const mesh=name=>scene.getObjectByName("Safari "+name);
  function matrix(name,i=0){
    const m=new Matrix();
    mesh(name).getMatrixAt(i,m);
    return m;
  }
  return {scene,tick,mesh,matrix};
}

test("family members share shadowed batches, with tusks and manes on adults only",()=>{
  let full;
  for(const compact of [false,true]){
    const {scene,tick,mesh,matrix}=exhibit(sites,compact);
    assert.ok(scene.children.length<=20);
    let triangles=0;
    for(const m of scene.children){
      assert.ok(m.isInstancedMesh&&m.castShadow&&m.receiveShadow&&!m.visible);
      const g=m.geometry;
      triangles+=g.index.count/3;
      assert.ok(g.index.count>0&&g.index.array.every(i=>i<g.attributes.position.count));
      for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
    }
    if(compact)assert.ok(triangles<full);
    else full=triangles;
    tick(sites[0],0,false);
    assert.equal(mesh("elephant body").count,2);
    assert.equal(mesh("elephant tusks").count,1);
    assert.deepEqual(matrix("elephant tusks"),matrix("elephant head"));
    assert.equal(mesh("lion body").count,0);
    tick(sites[2],0,false);
    assert.equal(mesh("elephant body").count,0);
    assert.equal(mesh("lion body").count,3);
    assert.equal(mesh("lion mane").count,1);
    assert.deepEqual(matrix("lion mane"),matrix("lion head",1));
    assert.equal(mesh("lion ear").count,6);
    tick({x:0,z:0},1,false);
    assert.ok(scene.children.every(m=>!m.visible&&m.count===0));
  }
  const calves=exhibit([sites[1],{...sites[4],kind:"lion"}]);
  for(const site of sites)calves.tick(site,1,false);
  assert.equal(calves.mesh("elephant tusks"),undefined);
  assert.equal(calves.mesh("lion mane"),undefined);
});

test("reduced motion holds the home pose and a nearby dog attracts a glance",()=>{
  const {scene,tick,matrix}=exhibit();
  for(const [i,kind,index] of [[0,"elephant",0],[1,"elephant",1],[2,"lion",0],[3,"lion",1],[4,"lion",2]]){
    const site=sites[i];
    tick(site,1,true);
    const frozen=scene.children.map(m=>m.instanceMatrix.array.slice());
    tick(site,29,true);
    scene.children.forEach((m,j)=>assert.deepEqual(m.instanceMatrix.array,frozen[j]));
    const body=matrix(kind+" body",index),head=matrix(kind+" head",index);
    const e=body.elements;
    assert.equal(e[12],site.x);
    assert.equal(e[14],site.z);
    assert.ok(Math.abs(e[5]-(site.scale??1))<1e-6);
    tick(site,29,true,{x:site.x+2,z:site.z+1});
    assert.deepEqual(matrix(kind+" body",index),body);
    assert.notDeepEqual(matrix(kind+" head",index),head);
  }
});

test("families stroll within 2.6 m, plant their feet, curl trunks and settle down",()=>{
  const {tick,matrix,mesh}=exhibit(sites,true),v=new Vector();
  for(const [i,kind,index] of [[0,"elephant",0],[1,"elephant",1],[2,"lion",0],[3,"lion",1],[4,"lion",2]]){
    const site=sites[i],scale=site.scale??1,feet=mesh(kind+" foot").geometry.attributes.position;
    let maxRange=0,maxLift=0,low=Infinity,high=-Infinity,last;
    for(let j=0;j<=400;j++){
      tick(site,j*.2,false);
      const body=matrix(kind+" body",index).elements;
      const range=Math.hypot(body[12]-site.x,body[14]-site.z);
      assert.ok(range<=2.6);
      if(last)assert.ok(Math.hypot(body[12]-last[12],body[14]-last[14])<.14);
      last=body;
      maxRange=Math.max(maxRange,range);
      let planted=0;
      for(let k=0;k<4;k++){
        const foot=matrix(kind+" foot",4*index+k);
        let bottom=Infinity;
        for(let n=0;n<feet.count;n++)bottom=Math.min(bottom,v.fromBufferAttribute(feet,n).applyMatrix4(foot).y);
        assert.ok(bottom>=.0889);
        if(bottom<.096)planted++;
        maxLift=Math.max(maxLift,bottom-.089);
      }
      assert.ok(planted>=2);
      const height=kind==="elephant"?v.set(0,-.343,.053).applyMatrix4(matrix("elephant tip",index)).y:body[13];
      if(kind==="elephant")assert.ok(height>.089);
      low=Math.min(height,low);
      high=Math.max(height,high);
    }
    assert.ok(maxRange>2&&maxLift>.08*scale);
    assert.ok(high-low>(kind==="elephant"?.85:.4)*scale);
  }
});
