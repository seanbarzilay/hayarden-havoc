import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene,P as Vector} from "../src/three.js";
import {createGrass} from "../src/grass.js";
import {hedgeGeometry} from "../src/hedge.js";
import {createLeafFall} from "../src/leaf-fall.js";

function seededRandom(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

function checkGeometry(g){
  const {position}=g.attributes;
  for(const attribute of Object.values(g.attributes)){
    assert.equal(attribute.count,position.count);
    assert.ok(attribute.array.every(Number.isFinite));
  }
  const vertex=i=>new Vector().fromBufferAttribute(position,g.index.getX(i));
  for(let i=0;i<g.index.count;i+=3){
    const origin=vertex(i);
    const area=vertex(i+1).sub(origin).cross(vertex(i+2).sub(origin)).lengthSq();
    assert.ok(area>1e-16,"empty or invalid triangle");
  }
}

test("hedge growth is deterministic and stays within the clipped crown's detail budget",()=>{
  const {mass,tips}=hedgeGeometry(seededRandom(655373));
  const other=hedgeGeometry(seededRandom(655373));
  assert.deepEqual(tips.attributes.position.array,other.tips.attributes.position.array);
  for(const g of [mass,tips]){
    checkGeometry(g);
    g.computeBoundingBox();
  }
  assert.ok(tips.boundingBox.max.y>mass.boundingBox.max.y);
  assert.ok(tips.boundingBox.max.y<mass.boundingBox.max.y+.24);
  assert.ok(mass.index.count/3<=400);
  assert.ok(tips.index.count/3<=3600);
});

test("rain darkens the same fallen leaves and dry weather restores their finish",()=>{
  const scene=new Scene(),dog=new Vector(),tree={center:{x:0,y:4,z:0}};
  const tick=createLeafFall(scene,[tree],()=>0,()=>false,seededRandom,true);
  const leaves=scene.getObjectByName("Windblown leaves");
  checkGeometry(leaves.geometry);
  const weather=wet=>tick(.01,dog,0,null,wet,false,false);
  weather(false);
  const {roughness}=leaves.material,pose=leaves.instanceMatrix.array.slice();
  weather(true);
  assert.ok(leaves.material.roughness<roughness && leaves.material.color.g<1);
  assert.deepEqual(leaves.instanceMatrix.array,pose);
  weather(false);
  assert.equal(leaves.material.roughness,roughness);
  assert.equal(leaves.material.color.g,1);
});

test("lawn bands keep paths clear and repopulate identically when the tile pool wraps",()=>{
  for(const compact of [false,true]){
    const scene=new Scene(),dog=new Vector(0,.155,0),wind={value:0};
    const plots=[{outline:[[-64,-32],[64,-32],[64,32],[-64,32]],height:.155}];
    const update=createGrass({scene,plots,compact,wind,dog,seededRandom,courts:[],
      map:{boundary:[[80,80],[90,80],[90,90]]},verges:{areas:new Map()},
      ground:x=>Math.abs(x)<.68?0:.155});
    update(dog,true);
    const tiles=scene.children.filter(m=>m.name==="Mown grass"&&m.visible);
    const flower=scene.getObjectByName("Meadow daisies");
    assert.ok(flower.visible && flower.count>0);
    checkGeometry(flower.geometry);
    checkGeometry(tiles[0].geometry);
    assert.ok(tiles.every(tile=>tile.geometry===tiles[0].geometry));
    for(const tile of [...tiles,flower]){
      for(let i=0;i<tile.count;i++){
        const p=new Vector().fromArray(tile.instanceMatrix.array,i*16+12);
        assert.ok(Math.abs(p.x)>=.6799 && Math.abs(p.y-.153)<.0001);
      }
    }
    const center=tiles.find(tile=>tile.x===0&&tile.z===0);
    assert.ok(center.bands[0]<center.bands[1] && center.bands[1]<center.bands[2]);
    assert.equal(center.count,center.bands[2]);
    assert.ok(tiles.some(tile=>tile.count===tile.bands[0]));
    // Unused slots may retain values from a different tile.
    const positions=()=>center.instanceMatrix.array.slice(0,center.count*16);
    const colors=()=>center.instanceColor.array.slice(0,center.count*3);
    const original=[positions(),colors()];
    const wrap=compact?21:27;
    update(dog.setX(wrap),true);
    assert.equal(center.x,wrap);
    update(dog.setX(0),true);
    assert.deepEqual([positions(),colors()],original);
    update(dog.setX(-120),false);
    assert.ok(scene.children.every(m=>!m.visible));
  }
});
