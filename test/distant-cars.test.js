import test from "node:test";
import assert from "node:assert/strict";
import { rr as Scene, Be as Object3D, Zt as Color, ne as Matrix4, On as Basic } from "../src/three.js";
import { distantCars } from "../src/district-life.js";

test("distant cars batch matching bodies and clear every instance between exposures", () => {
  const scene = new Scene(), shadow = new Basic();
  const batch = distantCars(scene, 3, shadow);
  const object = new Object3D(), color = new Color(0x742100);
  const profile = { kind: "sedan", width: .9, height: 1.45, front: 2.1, back: -2.3 };
  object.position.set(8, .035, 13);
  object.rotation.y = Math.PI / 2;
  batch.add({ object, profile }, color);
  assert.deepEqual(object.position.toArray(), [8, .035, 13]);
  object.position.x = 28;
  batch.add({ object, profile }, color);
  batch.add({ object, profile: { ...profile, crossover: true } }, color);
  batch.show();

  const visible = scene.children.filter(m => m.visible);
  assert.equal(visible.length, 3);
  const spots = visible.find(m => m.material === shadow);
  assert.equal(spots.count, 3);
  const sedan = visible.find(m => m.count === 2);
  const matrix = new Matrix4(), tint = new Color();
  sedan.getMatrixAt(0, matrix);
  assert.ok(Math.abs(matrix.elements[12] - 7.9) < 1e-5);
  assert.equal(matrix.elements[14], 13);
  sedan.getColorAt(0, tint);
  assert.equal(tint.getHex(), color.getHex());

  batch.clear();
  assert.ok(scene.children.every(m => !m.visible && !m.count));
  batch.add({ object, profile }, color);
  batch.show();
  assert.equal(sedan.count, 1);
  assert.equal(spots.count, 1);
  sedan.getMatrixAt(0, matrix);
  assert.ok(Math.abs(matrix.elements[12] - 27.9) < 1e-5);
});
