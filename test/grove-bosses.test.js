import test from "node:test";
import assert from "node:assert/strict";
import { rr as Scene } from "../src/three.js";
import { createCourtHazard } from "../src/grove-bosses.js";

function simulate(id, rage, reduced, x, airborne = false) {
  const hazard = createCourtHazard(new Scene());
  const player = { x: 0, z: 6 };
  const boss = { x: 0, z: 0 };
  hazard.launch({ id, x: 0, z: 0, r: 16 }, player, boss, 0, rage);
  // The boss and dog can move independently once the warning appears.
  player.x = x;
  boss.x = -7;
  const hits = [];
  const hurt = amount => hits.push(amount);
  for (let frame = 0; frame < 240; frame++) {
    hazard.tick(1 / 60, player, airborne, hurt, reduced);
    if (frame === 1) assert.ok(hazard.hint);
  }
  assert.equal(hazard.hint, "");
  return hits;
}

test("Cobra bolts strike once per volley, leaving room to jump or move between lanes", () => {
  for (const rage of [true, false]) for (const reduced of [true, false]) {
    assert.deepEqual(simulate("cobra", rage, reduced, 0), [26]);
    assert.deepEqual(simulate("cobra", rage, reduced, 0, true), []);
    assert.deepEqual(simulate("cobra", rage, reduced, 1.5), []);
  }
});

test("Moonfall checks the player's position when the countdown ends in both phases", () => {
  for (const rage of [true, false]) for (const reduced of [true, false]) {
    assert.deepEqual(simulate("stag", rage, reduced, 0), [32]);
    assert.deepEqual(simulate("stag", rage, reduced, -5), []);
  }
});
