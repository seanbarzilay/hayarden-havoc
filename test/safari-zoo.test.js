import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene,ne as Matrix,P as Vector} from "../src/three.js";
import {safariMap,safariBlocked,safariWater} from "../src/safari-map.js";
import {createSafariZoo,zooSites} from "../src/safari-zoo.js";

const exhibits={kangaroo:"Little Australia",monkey:"Monkeys",goat:"Petting Zoo"};
const perGroup={kangaroo:4,monkey:5,goat:5};
const sites=kind=>zooSites.filter(s=>s.kind===kind);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

function zoo(compact=false){
  const scene=new Scene(),tick=createSafariZoo(scene,compact);
  const mesh=(kind,part)=>scene.getObjectByName("Zoo "+kind+" "+part);
  function matrix(kind,part,index=0){
    const m=new Matrix();
    mesh(kind,part).getMatrixAt(index,m);
    return m;
  }
  return {scene,tick,mesh,matrix};
}

function clearance({x,z},points){
  let closest=Infinity;
  for(let i=1;i<points.length;i++){
    const [u,v]=points[i-1],dx=points[i][0]-u,dz=points[i][1]-v;
    const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
    closest=Math.min(closest,Math.hypot(x-u-t*dx,z-v-t*dz));
  }
  return closest;
}

test("each five-metre footprint fits the correct paddock and faces a nearby path",()=>{
  const posts=[[-589,1781],[-474,1754],[-490,1874]];
  assert.deepEqual(Object.keys(exhibits).map(k=>sites(k).length),[3,4,2]);
  for(const site of zooSites){
    const {kind,x,z}=site;
    const {points}=safariMap.exhibits.find(e=>e.name===exhibits[kind]);
    let crossings=0;
    for(let i=1;i<points.length;i++){
      const [u,v]=points[i-1],[a,b]=points[i];
      if((v>z)!==(b>z)&&u+(a-u)*(z-v)/(b-v)>x)crossings++;
    }
    assert.equal(crossings%2,1);
    assert.ok(clearance(site,points)>5);
    assert.ok(!safariWater(x,z,5));
    for(let u=-5;u<=5;u++)for(let v=-5;v<=5;v++){
      if(u*u+v*v<=25)assert.ok(!safariBlocked(x+u,z+v,.25));
    }
    assert.ok(posts.every(([a,b])=>Math.hypot(x-a,z-b)>17));
    const road=Math.min(...safariMap.paths.map(p=>clearance(site,p.points)-p.width/2));
    assert.ok(road>5.5&&road<13);
  }
});

test("joint batches share geometry across colonies and cull groups by distance",()=>{
  let detail=Infinity;
  for(const compact of [false,true]){
    const {tick,mesh,scene}=zoo(compact);
    assert.ok(scene.children.length<=18);
    let vertices=0;
    for(const m of scene.children){
      assert.ok(m.isInstancedMesh);
      const g=m.geometry;
      vertices+=g.attributes.position.count;
      assert.ok(g.index.count>0&&g.index.array.every(i=>i<g.attributes.position.count));
      for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
    }
    assert.ok(vertices<detail);
    detail=vertices;
    for(const eye of zooSites){
      tick(eye,0,false);
      for(const kind of Object.keys(exhibits)){
        const groups=sites(kind).filter(s=>distance(eye,s)<=(compact?84:140)).length;
        assert.equal(mesh(kind,"habitat").count,groups);
        assert.equal(mesh(kind,"body").count,groups*perGroup[kind]);
        assert.equal(mesh(kind,"head").count,groups*perGroup[kind]);
      }
    }
    tick({x:0,z:0},2,false);
    assert.ok(scene.children.every(m=>m.count===0&&!m.visible));
  }
});

test("reduced motion holds the entire group still, and the dog attracts attention in motion",()=>{
  const {tick,scene,matrix}=zoo();
  for(const kind of Object.keys(exhibits)){
    const eye=sites(kind)[0];
    tick(eye,3,true);
    const still=scene.children.map(m=>m.instanceMatrix.array.slice());
    tick(eye,18,true,eye);
    scene.children.forEach((m,i)=>assert.deepEqual(m.instanceMatrix.array,still[i]));
    tick(eye,1,false);
    const head=matrix(kind,"head");
    tick(eye,1,false,eye);
    assert.notDeepEqual(matrix(kind,"head"),head);
  }
});

test("animal silhouettes and climbing structures stay inside the planting buffers",()=>{
  const {tick,scene}=zoo();
  const m=new Matrix(),vertex=new Vector(),seen=new Set();
  for(const eye of [sites("kangaroo")[0],sites("goat")[0]]){
    for(let j=0;j<64;j++){
      tick(eye,j*.2,false);
      for(const mesh of scene.children){
        const pos=mesh.geometry.attributes.position;
        for(let i=0;i<mesh.count;i++){
          mesh.getMatrixAt(i,m);
          const origin=vertex.setFromMatrixPosition(m);
          const site=zooSites.find(s=>distance(s,origin)<5);
          assert.ok(site,mesh.name);
          seen.add(site);
          for(let k=0;k<pos.count;k++){
            vertex.fromBufferAttribute(pos,k).applyMatrix4(m);
            const r2=(vertex.x-site.x)**2+(vertex.z-site.z)**2;
            if(!(r2<25))assert.fail(mesh.name+" outside "+site.x+","+site.z);
          }
        }
      }
    }
  }
  assert.equal(seen.size,zooSites.length);
});

test("the bounders land, the kid stops on the stone and both hands stay on the swing",()=>{
  const {tick,matrix}=zoo(true);
  const jumps=[["kangaroo","foot",0],["goat","body",4],["monkey","body",1]];
  for(const [kind,part,index] of jumps){
    const eye=sites(kind)[0];
    const heights=[];
    for(let j=0;j<300;j++){
      tick(eye,j/20,false);
      heights.push(matrix(kind,part,index).elements[13]-.082);
      if(kind==="monkey"){
        const swing=matrix(kind,"swing").invert();
        for(let i=0;i<2;i++){
          const hand=new Vector(0,-.4,0).applyMatrix4(matrix(kind,"arm",i)).applyMatrix4(swing);
          assert.ok(Math.abs(hand.x)<.34&&Math.hypot(hand.y+1.75,hand.z)<.001);
        }
      }
    }
    const low=Math.min(...heights);
    assert.ok(Math.max(...heights)-low>.25);
    assert.ok(Math.abs(low-({kangaroo:.065*1.04,goat:0,monkey:3.938})[kind])<.001);
    if(kind==="goat")assert.ok(heights.filter(y=>Math.abs(y-.4)<.001).length>5);
  }
});
