import test from "node:test";
import assert from "node:assert/strict";
import { rr as Scene } from "../src/three.js";
import { createWake } from "../src/wake.js";
import { createCatfish } from "../src/lake-boss.js";

test("continuous paddling produces valid indexed wake geometry through turns", () => {
  const scene = new Scene();
  const update = createWake(scene, () => true);
  const wake = scene.getObjectByName("Lake wake");
  const { index, attributes, drawRange } = wake.geometry;
  // WebGL drawElements requires an unsigned integer index buffer.
  assert.ok(index.array instanceof Uint16Array || index.array instanceof Uint32Array);
  for (let frame = 0; frame < 240; frame++) {
    const t = frame / 60;
    update(1 / 60, { x: -3 * Math.cos(t), z: 3 * Math.sin(t) }, t, 1, 3, false);
    assert.ok(wake.visible);
    assert.ok(drawRange.count > 0 && drawRange.count <= index.count);
    assert.equal(drawRange.count % 3, 0);
    const vertices = Math.min(attributes.position.count, attributes.color.count);
    for (let i = 0; i < drawRange.count; i++) assert.ok(index.array[i] < vertices);
  }
});

test("wake fades at the shore and clears immediately on fast travel or reduced motion", () => {
  const scene = new Scene();
  const update = createWake(scene, (x, z) => z > 0);
  const wake = scene.getObjectByName("Lake wake");
  const tick = (z, reduced = false) => update(.05, { x: 0, z }, 0, 1, 2, reduced);
  tick(-1);
  assert.equal(wake.visible, false);
  tick(1);
  assert.equal(wake.visible, true);
  tick(-1);
  assert.equal(wake.visible, true);
  for (let i = 0; i < 40; i++) tick(-1);
  assert.equal(wake.visible, false);
  tick(1);
  tick(-20);
  assert.equal(wake.visible, false);
  tick(1);
  tick(1, true);
  assert.equal(wake.visible, false);
});

test("Leviathan dives for a charge, breaches for a slam, then resets its pose", () => {
  const { root, pose } = createCatfish(new Scene());
  const [body] = root.children;
  function height(state, progress, reduced = false) {
    pose(0, state, progress, true, 0, reduced, "charge");
    root.updateMatrixWorld(true);
    root.traverse(node => assert.ok(node.matrixWorld.elements.every(Number.isFinite)));
    return body.position.y;
  }
  const idle = height("idle", 0);
  assert.ok(height("windup", 1) < idle);
  assert.ok(height("charge", .5) < idle);
  const peak = height("slam", .3);
  assert.ok(peak > idle);
  assert.ok(height("slam", .3, true) < peak);
  assert.ok(height("slam", .8) < idle);
  assert.equal(height("recover", 0), idle);
  assert.ok(height("defeat", 1) < 0);
  assert.equal(height("idle", 0), idle);
});
