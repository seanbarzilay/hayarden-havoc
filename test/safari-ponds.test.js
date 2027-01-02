import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene,ne as Matrix,P as Vector} from "../src/three.js";
import {safariMap,safariPlaces,safariWater,safariHeight} from "../src/safari-map.js";
import {createSafariPonds} from "../src/safari-ponds.js";

function ponds(compact=false){
  const scene=new Scene(),tick=createSafariPonds(scene,compact);
  const part=name=>scene.getObjectByName("Safari "+name);
  function matrix(name,i=0){
    const m=new Matrix();
    part(name).getMatrixAt(i,m);
    return m;
  }
  return {scene,tick,part,matrix};
}

test("all three lakes have families, flocks and wakes contained by the shoreline",()=>{
  const {scene,tick,part,matrix}=ponds();
  const expected=[[5,36],[3,18],[3,18]];
  for(const [i,ring] of safariMap.lakes.entries()){
    const [x,z]=[0,1].map(j=>ring.reduce((sum,p)=>sum+p[j],0)/ring.length);
    const [hippos,birds]=expected[i];
    for(let t=0;t<32;t+=.5){
      tick({x,z},t,false);
      assert.equal(part("hippo body").count,hippos);
      assert.equal(part("hippo ear").count,2*hippos);
      assert.equal(part("flamingo body").count,birds);
      assert.equal(part("flamingo legs").count+part("flamingo tucked").count,birds);
      for(const mesh of scene.children){
        assert.ok(mesh.visible&&mesh.isInstancedMesh&&mesh.count<=mesh.instanceMatrix.count);
        const m=mesh.instanceMatrix.array;
        for(let j=0;j<16*mesh.count;j+=16){
          const margin=mesh.material.transparent?Math.hypot(m[j+8],m[j+10]):.35;
          assert.ok(safariWater(m[j+12],m[j+14],-margin),mesh.name);
        }
      }
      const wake=matrix("pond ripples").elements;
      assert.ok(Math.abs(wake[13]-safariHeight(wake[12],wake[14])-.008)<1e-5);
    }
  }
  assert.ok(scene.children.length<=10);
  tick({x:0,z:0},0,false);
  assert.ok(scene.children.every(m=>!m.visible&&m.count===0));
});

test("both arrival headings frame hippos and a flock, including on compact devices",()=>{
  for(const compact of [true,false]){
    const {scene,tick,part,matrix}=ponds(compact);
    for(const stop of ["Watering hole","Kofer pond"]){
      const [,x,z,yaw]=safariPlaces.find(([name])=>name===stop);
      tick({x,z},0,true,{x,z});
      function inView(name){
        let count=0;
        for(let i=0;i<part(name).count;i++){
          const m=matrix(name,i).elements,dx=m[12]-x,dz=m[14]-z;
          const forward=dx*Math.sin(yaw)+dz*Math.cos(yaw);
          if(forward>0&&forward<26&&Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<.46*forward)count++;
        }
        return count;
      }
      assert.ok(inView("hippo head")>=1,stop);
      assert.ok(inView("flamingo head")>=4,stop);
      const poses=()=>scene.children.map(m=>[m.count,m.instanceMatrix.array.slice(),
        m.instanceColor?.array.slice(),m.morphTexture?.image.data.slice()]);
      const frozen=poses();
      tick({x,z},43,true,{x,z});
      assert.deepEqual(poses(),frozen);
    }
  }
});

test("hippos sink and yawn while flamingos dip their bills and look up near the dog",()=>{
  const {tick,part,matrix}=ponds();
  const eye={x:-140,z:1435},v=new Vector();
  let highest=-Infinity,lowest=Infinity,gape=0,feed;
  for(let t=0;t<30;t+=.2){
    tick(eye,t,false);
    const m=matrix("hippo body"),back=v.set(0,.75,.16).applyMatrix4(m).y;
    assert.ok(v.set(0,-.75,.16).applyMatrix4(m).y<.035);
    highest=Math.max(highest,back);lowest=Math.min(lowest,back);
    const upper=v.set(0,0,.9).applyMatrix4(matrix("hippo head")).y;
    const lower=v.set(0,0,.9).applyMatrix4(matrix("hippo jaw")).y;
    gape=Math.max(gape,upper-lower);
    const head=matrix("flamingo head");
    if(v.set(0,-.1,.18).applyMatrix4(head).y<.035)feed=t;
  }
  assert.ok(highest>.35&&lowest<.17&&gape>.8);
  assert.ok(feed!==undefined);
  tick(eye,feed,false);
  const legs=matrix("flamingo legs"),weights=part("flamingo neck").morphTexture.image.data;
  assert.ok(weights[3]>.8);
  tick(eye,feed,false,{x:legs.elements[12],z:legs.elements[14]});
  assert.equal(weights[0],1);
  assert.ok(matrix("flamingo head").elements[13]>1.1);
  assert.deepEqual(matrix("flamingo legs"),legs);
});
