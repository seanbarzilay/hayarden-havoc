import test from "node:test";
import assert from "node:assert/strict";
import { P as Vector, Zt as Color } from "../src/three.js";
import { nightSky } from "../src/night.js";
import { paintSky } from "../src/sky.js";

const rgb = hex => new Color(hex).toArray();
const day = {
  direction: new Vector(.49, .54, -.78).normalize().toArray(),
  low: rgb(0xbcd4e9), high: rgb(0x2769ae), glow: rgb(0xffe5c3),
  limestone: rgb(0x83705b), sunTint: rgb(0xffedcb),
  cloudBase: rgb(0xc3d1df), cloudLight: rgb(0xfff6e5)
};
const dusk = {
  evening: true, direction: new Vector(.29, .225, -.88).normalize().toArray(),
  low: rgb(0xfaa892), high: rgb(0x484f8b), glow: rgb(0xffbf66),
  limestone: day.limestone, sunTint: rgb(0xfff4c6),
  cloudBase: rgb(0x895d79), cloudLight: rgb(0xffba76)
};

function lightPixel({ width, height }, [x, y, z]) {
  const column = Math.floor(width * (.5 + Math.atan2(z, x) / (2 * Math.PI)));
  const row = Math.floor(height * (.5 + Math.asin(y) / Math.PI));
  return 4 * (row * width + column);
}

test("daylight keeps an unclipped sun in the linear reflection map across rebakes", () => {
  const sky = paintSky(day);
  assert.ok(sky.visible instanceof Uint8Array);
  assert.ok(sky.radiance instanceof Float32Array);
  assert.equal(sky.visible.length, 4 * sky.width * sky.height);
  assert.equal(sky.radiance.length, sky.visible.length);
  assert.ok(sky.radiance.every(v => Number.isFinite(v) && v >= 0));
  const sun = lightPixel(sky, day.direction);
  assert.ok(sky.radiance[sun] > 1);
  assert.equal(sky.radiance[sun + 3], 1);
  const restored = paintSky(day);
  assert.ok(Buffer.from(sky.visible.buffer).equals(Buffer.from(restored.visible.buffer)));
  assert.ok(Buffer.from(sky.radiance.buffer).equals(Buffer.from(restored.radiance.buffer)));
});

test("cloud cover obscures the sun and moon without replacing the daylight probe", () => {
  for (const config of [day, dusk, nightSky(false)]) {
    const clear = paintSky(config);
    const wet = paintSky(config.night ? nightSky(true) : { ...config, overcast: true });
    if (config.night || config.evening) assert.equal(clear.radiance, null);
    assert.equal(wet.radiance, null);
    assert.equal(clear.width, 2 * clear.height);
    assert.equal(wet.width, clear.width);
    assert.equal(wet.height, clear.height);
    const light = lightPixel(clear, config.direction);
    assert.ok(clear.visible[light] > wet.visible[light]);
    assert.equal(clear.visible[light + 3], 255);
    assert.equal(wet.visible[light + 3], 255);
  }
});
