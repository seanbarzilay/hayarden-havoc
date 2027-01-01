import test from "node:test";
import assert from "node:assert/strict";
import { scrubHunters } from "../src/scrub-hunters.js";

test("scrub contracts have distinct patrol sites and a reachable dodge lane", () => {
  const sites = new Set();
  for (const hunter of scrubHunters) {
    assert.equal(hunter.sites.length, 3);
    for (const site of hunter.sites) {
      const key = site.join(",");
      assert.ok(!sites.has(key), hunter.name);
      sites.add(key);
    }
    for (const range of [.5, hunter.reach / 2, hunter.reach]) {
      const markers = hunter.discs(range);
      // The pooled rig allocates markers once at maximum reach.
      assert.equal(markers.length, hunter.discs(hunter.reach).length);
      for (const [x,z,start,end] of markers) {
        assert.ok(start >= 0 && start < end && end <= 1, hunter.name);
        assert.ok((end - start) * hunter.duration > .05, hunter.name);
        if (hunter.flight) assert.ok(start >= hunter.flight);
        assert.ok(Math.hypot(5 - x, range - z) > hunter.r, hunter.name);
      }
    }
  }
});

test("standing in a scrub hunter's aim can be punished even on a slow frame", () => {
  for (const hunter of scrubHunters) {
    const range = Math.min(hunter.reach, 5.6);
    const markers = hunter.discs(range);
    let contact = false;
    for (let elapsed = .05; elapsed <= hunter.duration; elapsed += .05) {
      const u = elapsed / hunter.duration;
      contact ||= markers.some(([x,z,start,end]) =>
        u >= start && u <= end && Math.hypot(x, range - z) <= hunter.r);
      if (hunter.travel) assert.ok(hunter.travel(u, range).every(Number.isFinite));
    }
    assert.ok(contact, hunter.name);
  }
});
