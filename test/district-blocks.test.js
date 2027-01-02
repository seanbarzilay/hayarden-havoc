import test from "node:test";
import assert from "node:assert/strict";
import { rr as Scene } from "../src/three.js";
import { districtBlocks } from "../src/district-blocks.js";

const points = [[0,0],[14,0],[14,6],[8,6],[8,13],[0,13]];
const apartment = {points,seed:153,floors:5};
const here = {x:3,y:1,z:4};
const strip={name:"HaRoe",kind:"tertiary",width:6.4,points:[[-7,-10],[-7,25]]};

test("shops follow the shorter street-facing wall in either winding and stream with the detail batch",()=>{
  for(const compact of [false,true]){
    const scene=new Scene();
    const footprint=compact?points.slice().reverse():points;
    const update=districtBlocks(scene,[{...apartment,points:footprint}],compact,[strip]);
    update(here,false);
    assert.equal(scene.children.length,2);
    const detail=scene.children[1];
    const {position:p,facade:f,normal:n}=detail.geometry.attributes;
    const signs=new Set(), parts=new Set();
    for(let i=0;i<f.count;i++){
      const part=f.getZ(i);
      if(part>=-1) continue;
      parts.add(part);
      assert.ok(p.getX(i)<0 && p.getX(i)>-1.1);
      assert.ok(p.getZ(i)>0 && p.getZ(i)<13);
      assert.ok(p.getY(i)<3.1);
      if(part===-3){
        assert.equal(n.getX(i),-1);
        signs.add(f.getW(i));
      }
    }
    assert.deepEqual(parts,new Set([-2,-3,-4]));
    assert.equal(signs.size,2);
    const shader={uniforms:{},vertexShader:"",fragmentShader:"#include <color_fragment>"};
    detail.material.onBeforeCompile(shader);
    assert.match(shader.fragmentShader,/texture2D\(shopSheet/);
    update(here,true);
    assert.equal(shader.uniforms.districtNight.value,true);
    assert.equal(scene.children[1],detail);
    let disposed=false;
    detail.geometry.addEventListener("dispose",()=>disposed=true);
    update({x:145,z:4},false);
    assert.ok(disposed);
    assert.equal(scene.children.length,1);
    update(here,false);
    assert.equal(scene.children[1].material,detail.material);
    assert.deepEqual(scene.children[1].geometry.attributes.facade.array,f.array);
  }
});

test("shops skip alleys, distant roads, tight corners and blocked frontages",()=>{
  const blocker={...apartment,points:[[-2,4],[-1,4],[-1,7],[-2,7]]};
  for(const [roads,buildings] of [
    [[{...strip,kind:"service"}]],
    [[{...strip,points:[[-16,-10],[-16,25]]}]],
    [[{...strip,points:[[-4,-10],[-4,25]]}]],
    [[{...strip,points:[[-7,14],[-7,25]]}]],
    [[strip,{...strip,kind:"residential",name:"",points:[[-10,2],[22,2]]}]],
    [[strip],[apartment,blocker]],
    [[{...strip,points:[[-12,-10],[-12,25]]},
      {...strip,kind:"service",width:4,points:[[-5,-10],[-5,25]]}]]
  ]){
    const scene=new Scene();
    districtBlocks(scene,buildings||[apartment],false,roads)(here,false);
    for(const mesh of scene.children) assert.ok(!mesh.material.defines?.STOREFRONTS);
  }
});

test("both footprint windings have exterior walls and an upward, concave roof",()=>{
  for(const footprint of [points,points.slice().reverse()]){
    const scene = new Scene();
    districtBlocks(scene,[{...apartment,points:footprint}],false)(here,false);
    const {index,attributes:{position:p,normal:n}} = scene.children[0].geometry;
    let area=0;
    for(let i=0;i<index.count;i+=3){
      const a=index.getX(i), b=index.getX(i+1), c=index.getX(i+2);
      if(n.getY(a)===0){
        const dx=p.getX(b)-p.getX(a), dz=p.getZ(b)-p.getZ(a);
        assert.ok(-dz*n.getX(a)+dx*n.getZ(a)>0);
        continue;
      }
      assert.equal(n.getY(a),1);
      area+=((p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))
           -(p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a)))/2;
    }
    assert.equal(area,14*6+8*7);
  }
});

test("nearby apartments share batches, switch lighting in place and release streamed geometry",()=>{
  const scene = new Scene();
  const next = {...apartment,points:points.map(([x,z])=>[x+20,z]),seed:7};
  const update = districtBlocks(scene,[apartment,next],true);
  update(here,false);
  assert.equal(scene.children.length,2);
  const [shell,detail] = scene.children;
  const shader = {uniforms:{},vertexShader:"",fragmentShader:""};
  shell.material.onBeforeCompile(shader);
  update(here,true);
  assert.equal(shader.uniforms.districtNight.value,true);
  assert.equal(scene.children[0],shell);
  const disposed = [];
  for(const mesh of [shell,detail]) mesh.geometry.addEventListener("dispose",()=>disposed.push(mesh));
  update({x:140,z:4},false);
  assert.deepEqual(disposed,[detail]);
  update({x:310,z:4},false);
  assert.deepEqual(disposed,[detail,shell]);
  assert.equal(scene.children.length,0);
  update(here,false);
  assert.deepEqual(scene.children[1].geometry.attributes.position.array,detail.geometry.attributes.position.array);
});

test("surveyed facades face the observed street and unload their planted beds",()=>{
  const scene=new Scene();
  const update=districtBlocks(scene,[{
    points:[[0,0],[0,12],[20,12],[20,0]], seed:292683576,
    style:"frame", floors:6, front:90, shop:false, bay:3.5
  }],false);
  update(here,false);
  assert.equal(scene.children.length,3);
  const p=scene.children[2].geometry.attributes.position;
  // The solar heater sits further back on the roof.
  for(let j=0;j<p.count;j++)if(p.getY(j)<18.6)assert.ok(p.getX(j)>=20);
  const gone=[];
  for(const mesh of scene.children)mesh.geometry.addEventListener("dispose",()=>gone.push(mesh));
  update({x:500,z:500},false);
  assert.equal(gone.length,3);
  assert.equal(scene.children.length,0);
});
