import test from "node:test";
import assert from "node:assert/strict";
import { createParkDamage } from "../src/park-damage.js";
import { createDemolition } from "../src/street/demolition.js";

test("hitting multiple supports breaks one park structure and restores its entire mesh", () => {
  const system = createParkDamage();
  const post = {}, other = {};
  const owner = system.item("tree", 7.9, 0, .3, 2, post);
  system.anchor(owner, 8.1, 0, .3, other);
  const array = Float32Array.from({length:48}, (_,i) => i+1);
  const original = array.slice();
  system.instance(owner, {instanceMatrix:{array}}, 1);
  const sign = {visible:true};
  owner.parts.push({mesh:sign});
  const events = [];
  const strike = () => system.hit(8, 0, .6, 1, () => events.push("break"), () => events.push("chip"));
  assert.equal(strike(), 1);
  assert.equal(strike(), 1);
  assert.equal(strike(), 0);
  assert.deepEqual(events, ["chip", "break"]);
  assert.ok(post.razed && other.razed && !sign.visible);
  assert.deepEqual(array, original.slice().fill(0,16,32));
  system.reset();
  assert.deepEqual(array, original);
  assert.ok(!post.razed && !other.razed && sign.visible);
});

test("destroyed buildings stay gone across streaming and recover on reset", () => {
  const points = [[0,0],[4,0],[0,4]];
  const graph = {
    street:{world:{traverse(){}},footObstacles:[],props:[]},
    state:{roadsidePosts:[],blockCasters:[{}],crownCasters:[]}
  };
  const system = createDemolition([2,2,2,2,3],graph,[{points}],()=>{});
  const chunk = () => ({array:Uint16Array.of(1,2,3,4,5,6),addUpdateRange(){}});
  const spans = [0,0,3,1,3,3];
  const first=chunk(), second=chunk();
  system.attach(first,spans);
  // A bounding box hit in the empty corner must not damage the diagonal wall.
  assert.equal(system.hit(3.8,3.8,.2,5),0);
  system.hit(2,2,.2,3);
  assert.deepEqual(first.array,chunk().array);
  system.hit(2,2,.2,2);
  assert.equal(points.razed,true);
  assert.deepEqual([...first.array],[1,2,3,0,0,0]);
  system.detach(first);
  system.attach(second,spans);
  assert.deepEqual(second.array,first.array);
  system.reset();
  assert.equal(points.razed,false);
  assert.deepEqual(second.array,chunk().array);
});
