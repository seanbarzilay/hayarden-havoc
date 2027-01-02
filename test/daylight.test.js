import test from "node:test";
import assert from "node:assert/strict";
import {rr as Scene, P as Vector, $t as chunks} from "../src/three.js";
import {distantSun, installSunShadows} from "../src/daylight.js";

const noon = new Vector(.49,.54,-.78).normalize();
const dusk = new Vector(.29,.225,-.88).normalize();

test("wide sun samples static scenery on whole texels in both quality settings", () => {
  for (const compact of [true,false]) {
    const scene=new Scene();
    const update=distantSun(scene,compact);
    const light=scene.children.find(n=>n.isDirectionalLight);
    const {shadow,target}=light;
    assert.equal(light.intensity,0);
    assert.equal(shadow.autoUpdate,false);
    assert.equal(shadow.camera.layers.mask,1<<1);
    assert.equal(shadow.mapSize.width,compact?1024:2048);
    for(const direction of [noon,dusk]) {
      const at = {x:-311.348,z:1427.239};
      assert.equal(update(at,direction,1,0),true);
      const pixel=(shadow.camera.right-shadow.camera.left)/shadow.mapSize.width;
      const right=new Vector(direction.z,0,-direction.x).normalize();
      const up=new Vector().crossVectors(direction,right);
      for (const axis of [right,up]) {
        const coord=axis.dot(target.position)/pixel;
        assert.ok(Math.abs(coord-Math.round(coord))<1e-7);
      }
      assert.ok(target.position.distanceTo(new Vector(at.x,0,at.z))<pixel);
      assert.ok(light.position.clone().sub(target.position).normalize().distanceTo(direction)<1e-8);
    }
  }
});

test("shadow cache coalesces street streams and invalidates for a move, a new sun or a restored context",()=>{
  const scene=new Scene(), update=distantSun(scene,false), light=scene.children[0];
  const here={x:0,z:100},step={x:3,z:101},move={x:15,z:101};
  assert.equal(update(here,noon,1,0),true);
  light.shadow.map={}; light.shadow.needsUpdate=false;
  assert.equal(update(step,noon,2,200),false);
  assert.equal(light.shadow.needsUpdate,false);
  assert.equal(update(step,noon,4,551),true);
  assert.equal(light.shadow.needsUpdate,true);
  assert.equal(update(step,noon,4,1500),false);
  assert.equal(update(move,noon,4,1501),true);
  assert.equal(update(move,dusk,4,1502),true);
  assert.equal(update(move,dusk,4,1503,true),true);
  light.shadow.map=null;
  assert.equal(update(move,dusk,4,1504),true);
});

test("sun integration preserves the bundled single-light path and uses both PCF maps",()=>{
  const local={...chunks};
  installSunShadows(local);
  const source=local.lights_fragment_begin;
  assert.match(source,/NUM_DIR_LIGHT_SHADOWS == 2/);
  for(const index of [0,1])
    assert.ok(local.shadowmap_pars_fragment.includes('sunFilter(directionalShadowMap['+index+']'));
  assert.match(local.shadowmask_pars_fragment,/streetSun\(1\.\)/);
  assert.match(source,/streetSun\(1\.\)/);
  assert.ok(source.includes(chunks.lights_fragment_begin.slice(
    chunks.lights_fragment_begin.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'),
    chunks.lights_fragment_begin.indexOf('#if ( NUM_RECT_AREA_LIGHTS'))));
});
