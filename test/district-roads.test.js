import test from "node:test";
import assert from "node:assert/strict";
import { rr as Scene, tn as Texture } from "../src/three.js";
import { districtRoads } from "../src/district-roads.js";

function streets(...ways) {
  const scene = new Scene();
  const surface = { map:new Texture(), normalMap:new Texture() };
  const roads = ways.map(points=>({kind:"residential", width:7, points}));
  const update = districtRoads(scene, roads, false, surface, surface);
  return { scene, update };
}

test("T-junction removes only the sidewalk across the mouth of the side street",()=>{
  const {scene} = streets([[-40,0],[0,0],[40,0]], [[0,0],[0,40]]);
  let opposite = false, crossing = false;
  for (const mesh of scene.children) {
    const {position,street} = mesh.geometry.attributes;
    for (let i=0;i<position.count;i++) {
      const x = position.getX(i), z = position.getZ(i);
      if (position.getY(i)>.22 && Math.abs(x)<3.49) {
        assert.ok(z<0);
        opposite = true;
      }
      if (street.getZ(i)>0 && street.getW(i)<0) crossing=true;
    }
  }
  assert.ok(opposite && crossing);
});

test("road tiles follow the camera through bends and repeated OSM points",()=>{
  const {scene,update} = streets([[0,0],[0,0],[4,0],[5,3]], [[1200,0],[1250,0]]);
  assert.equal(scene.children.length,2);
  for (const x of [0,1200]) {
    update({x,z:0},true);
    assert.equal(scene.children.filter(m=>m.visible).length,1);
    assert.ok(Math.abs(scene.children.find(m=>m.visible).geometry.boundingSphere.center.x-x)<30);
  }
});
