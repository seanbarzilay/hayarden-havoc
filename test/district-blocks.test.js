import test from "node:test";
import assert from "node:assert/strict";
import { rr as Scene } from "../src/three.js";
import { districtBlocks } from "../src/district-blocks.js";

const points = [[0,0],[14,0],[14,6],[8,6],[8,13],[0,13]];
const apartment = {points,seed:153,floors:5};
const here = {x:3,y:1,z:4};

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
