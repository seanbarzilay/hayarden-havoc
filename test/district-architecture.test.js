import test from "node:test";
import assert from "node:assert/strict";
import { rr as Scene, tn as Texture } from "../src/three.js";
import { districtBlocks } from "../src/district-blocks.js";

const building={
  points:[[0,0],[0,12],[18,12],[18,0]],seed:23,floors:4,front:0,style:"glass",shop:false
};
const eye={x:9,z:-6};

test("only the shell enters the distant sun pass and near glazing has two separated faces",()=>{
  const scene=new Scene(), plaster=new Texture();
  const draw=districtBlocks(scene,[building],false,[],plaster);
  draw(eye,false);
  const [shell,garden,detail]=scene.children;
  assert.ok(shell.layers.isEnabled(0) && shell.layers.isEnabled(1));
  assert.ok(!detail.layers.isEnabled(1) && !garden.layers.isEnabled(1));
  assert.ok(shell.receiveShadow && detail.receiveShadow && garden.castShadow);
  const shader={uniforms:{},vertexShader:"",fragmentShader:""};
  shell.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.finishMap.value,plaster);
  assert.match(shader.fragmentShader,/getShadowMask\(\)/);
  const {position,normal,facade}=detail.geometry.attributes;
  const outside=[],inside=[];
  for(let i=0;i<position.count;i++){
    if(facade.getZ(i)!==-1 || facade.getW(i)!==1)continue;
    if(normal.getZ(i)===-1)outside.push(position.getZ(i));
    if(normal.getZ(i)===1)inside.push(position.getZ(i));
  }
  assert.ok(outside.length && inside.length);
  assert.ok(Math.max(...outside)+.02<Math.min(...inside));
  draw(eye,true);
  assert.equal(shader.uniforms.districtNight.value,true);
  assert.equal(scene.children[2],detail);
});

test("shop signs face both approaches and keep the pavement clear in both detail modes",()=>{
  for(const compact of [true,false]){
    const scene=new Scene();
    const front={...building,style:"shops",shop:true};
    districtBlocks(scene,[front],compact)(eye,false);
    assert.equal(scene.children.length,2);
    const {position,normal,facade}=scene.children[1].geometry.attributes;
    const directions=new Set();
    for(let i=0;i<position.count;i++){
      if(facade.getZ(i)!==-1 || facade.getW(i)<3 || facade.getW(i)>10)continue;
      directions.add(normal.getX(i));
      assert.ok(position.getY(i)>2.4 && position.getY(i)<3.1);
      assert.ok(position.getZ(i)>-1 && position.getZ(i)<0);
    }
    assert.deepEqual(directions,new Set([-1,1]));
  }
});
