const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const lerp = (a, b, t) => (1 - t) * a + t * b;
function smoothstep(x, min, max) {
  const t = clamp((x - min) / (max - min), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash(a, b) {
  let value = Math.imul(a, 1597334677) ^ Math.imul(b, 3812015801);
  value = Math.imul(value ^ (value >>> 15), 2246822519);
  return ((value ^ (value >>> 13)) >>> 0) / 4294967296;
}

export function latticeNoise(x, y) {
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const dx = x - ix,
    dy = y - iy;
  const sx = dx * dx * (3 - 2 * dx),
    sy = dy * dy * (3 - 2 * dy);
  return lerp(
    lerp(hash(ix, iy), hash(ix + 1, iy), sx),
    lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), sx),
    sy
  );
}

// A height field over a horizontal cloud deck. Rotate successive octaves and
// bend the smaller lobes around the larger ones to break up the noise grid.
function cloudHeight(u, v) {
  const bank = latticeNoise(.87 * u + 3, 1.16 * v - 8);
  const curl = latticeNoise(2.8 * v - .9 * u + 12, 2.1 * u + 1.2 * v);
  const x = u + .19 * curl, y = v + .14 * bank;
  return .31 * bank + .18 * curl
    + .25 * latticeNoise(2.4 * x + 1.7 * y, 3.8 * y - 2.2 * x + 7)
    + .14 * latticeNoise(7.3 * x + 11, 8.5 * y)
    + .08 * latticeNoise(11 * x - 8 * y, 10 * x + 15 * y)
    + .04 * latticeNoise(32 * x, 36 * y + 8);
}

// Finer, wind-sheared ice clouds above the main bank.
function highCloud(u, v) {
  const curl = latticeNoise(3.2 * u, 5.5 * v);
  const drift = v + .27 * u + .092 * curl;
  const streak = latticeNoise(3.1 * u + 4, 8.2 * drift);
  const fibres = latticeNoise(8.9 * u, 23 * drift);
  const fray = latticeNoise(15 * u - 7 * drift, 48 * drift);
  return .089 * smoothstep(.39 * streak + .31 * fibres + .3 * fray, .51, .86);
}

// Quantize in display space. One shared stochastic rounding threshold per
// texel breaks up gradient bands without adding coloured speckles to the sky.
const levels = 16384;
function srgbTable() {
  const table = new Float32Array(levels + 1);
  for (let i = 0; i < table.length; i++) {
    const v = i / levels;
    table[i] = 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
  }
  return table;
}

// Equirectangular pixels of the sky, plus linear radiance for reflections by day.
export function paintSky({
  evening, night = false, overcast = false, direction,
  low, high, glow, limestone, sunTint, cloudBase, cloudLight
}) {
  const width = night ? 2048 : 1024, height = width / 2;
  const visible = new Uint8Array(width * height * 4);
  const radiance = evening || overcast || night ? null : new Float32Array(visible.length);
  const encode = srgbTable(), step = Math.PI / height;
  const cos = new Float64Array(width), sin = new Float64Array(width);
  for (let x = 0; x < width; x++) {
    const azimuth = step * (x + .5) - Math.PI;
    cos[x] = Math.cos(azimuth);
    sin[x] = Math.sin(azimuth);
  }

  // Match the street's fog at the skyline. Red light drops away first,
  // leaving a cooler vault above the warmer, longer path through the haze.
  const extinction = night ? [6, 6, 5] : evening ? [6.8, 4.1, 3.8] : [7.4, 6.0, 4.7];
  const zenith = night ? high.map((v, c) => v + .085 * low[c])
    : evening ? [high[0] * .73, high[1] * 1.35, high[2] * .97] : high;
  const shadow = cloudBase.map(v => evening ? lerp(v, .167, .79) : .56 * v);
  const lit = evening ? cloudLight.map((v, c) => lerp(v, sunTint[c], .26)) : cloudLight;
  const mist = night ? low : evening ? [.56, .41, .44] : [.42, .53, .62];
  const ceiling = night ? [.017, .023, .044] : evening ? [.193, .176, .215] : [.17, .23, .31];
  const haze = [0, 0, 0];
  const sunRadius = night ? .012 : evening ? .01 : .007;

  // The largest shift is cloudTop * sin(altitude) * cos(altitude) / step.
  // Keep just those scanlines and the two neighbours for interpolation.
  const cloudTop = .19;
  const history = Math.ceil(.5 * cloudTop / step) + 2;
  const field = new Float32Array(width * history);
  const rowStart = y => (y % history) * width;
  function layer(y) {
    const i = Math.floor(y);
    return { a: rowStart(i), b: rowStart(i + 1), t: y - i };
  }

  for (let y = 0; y < height; y++) {
    const altitude = step * (y + .5 - height / 2);
    const up = Math.sin(altitude), radius = Math.cos(altitude);
    const ground = 1 - Math.exp(Math.min(0, up) * 10);
    const air = smoothstep(up, 0, .15);
    const cloudFade = smoothstep(up, .018, overcast ? .26 : .165);
    const threshold = .495 + .07 * up;
    const row = rowStart(y);
    if (up > 0) {
      const scale = radius / (up + .115);
      for (let x = 0; x < width; x++) {
        field[row + x] = cloudHeight(cos[x] * scale, sin[x] * scale);
      }
    }

    // At greater heights the ray crosses the same deck farther away. Read
    // its lower elevations again to build up the sides and tops of clouds.
    const parallax = up * radius / step;
    const mid = layer(y - .092 * parallax), top = layer(y - cloudTop * parallax);
    for (let c = 0; c < 3; c++) haze[c] = Math.exp(-Math.max(up, 0) * extinction[c]);

    for (let x = 0; x < width; x++) {
      const dx = radius * cos[x], dz = radius * sin[x];
      const mu = clamp(dx * direction[0] + up * direction[1] + dz * direction[2], -1, 1);
      const hemi = .5 + .5 * mu;
      const forward = hemi * hemi * hemi * hemi;
      // Squared chord distance stays well behaved at the centre of the disc.
      const distance2 = 2 - 2 * mu;
      const aureole = air / (1 + 88 * distance2);
      const scatter = air / (1 + 8 * distance2);
      const disc = overcast || distance2 > .001 ? 0 :
        1 - smoothstep(Math.sqrt(distance2), sunRadius - .55 * step, sunRadius + .55 * step);
      let cloud = 0, light = 0, cirrus = 0;
      if (cloudFade > 0) {
        const base = field[row + x];
        const middle = lerp(field[mid.a + x], field[mid.b + x], mid.t);
        const crown = lerp(field[top.a + x], field[top.b + x], top.t);
        const bottom = smoothstep(base, threshold, threshold + .127);
        const body = smoothstep(middle, threshold + .034, threshold + .147);
        const cap = smoothstep(crown, threshold + .087, threshold + .174);
        const density = 1 - (1 - .95 * bottom) * (1 - .91 * body) * (1 - .88 * cap);
        if (overcast) {
          cloud = cloudFade;
          light = clamp(1.16 - .79 * base - .43 * middle - .095 * density, .095, 1);
        } else {
          // Cool undersides, warm exposed tops and a scattering fringe on
          // the sunward side. Wrap the slope across the panorama's seam.
          const east = cos[x] * direction[2] - sin[x] * direction[0];
          const slope = field[row + (x + width - 2) % width] - field[row + (x + 2) % width];
          light = clamp(.43 + .18 * body + .29 * cap - .47 * bottom
            + 1.37 * east * slope + .24 * forward * (1 - bottom) + .12 * (1 - density), 0, 1);
          cloud = density * cloudFade;
          cirrus = air * highCloud(dx / (up + .27), dz / (up + .27));
        }
      }
      const terrain = up < 0 && !night ? (latticeNoise(dx * 9 + 4, dz * 9 - 8) - .5) * .065 * ground : 0;
      const clear = (1 - cloud) * (1 - cirrus);
      const seed = hash(x, y);
      let stars = 0, moon = 0;
      if (night && !overcast && up > 0) {
        stars = smoothstep(seed, .99928, 1) * smoothstep(up, .06, .36) * radius * clear * (1 - disc) * .44;
        if (disc) moon = disc * (.54 + .38 * latticeNoise(dx * 184, up * 184)
          + .08 * latticeNoise(dx * 412, up * 412)) * clear;
      }
      const index = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        const horizon = lerp(low[c], glow[c], forward);
        let color = lerp(zenith[c], horizon, haze[c]);
        if (overcast) {
          const deck = ceiling[c] * (.58 + 1.75 * light);
          color = lerp(mist[c], deck, cloud) + forward * sunTint[c] * (night ? .007 : evening ? .18 : .065);
        } else if (night) {
          const vapour = lerp(cloudBase[c], cloudLight[c], light * (.29 + .51 * forward));
          color = lerp(color, vapour, 1 - clear);
          color += stars + sunTint[c] * (moon + .009 * scatter + .045 * aureole + .16 * air / (1 + 1100 * distance2));
        } else {
          color += glow[c] * ((evening ? .31 : .085) * scatter + (evening ? .144 : .065) * forward * (1 - haze[c]));
          color = lerp(color, lit[c], cirrus);
          const vapour = lerp(shadow[c], lit[c], light * (evening ? .63 + .34 * forward : 1));
          color = lerp(color, vapour, cloud);
          color += sunTint[c] * (.2 * aureole + .24 * air / (1 + 840 * distance2)) * (.36 + .64 * clear);
          color = lerp(color, 1, disc * clear);
        }
        color = lerp(color, limestone[c] + terrain, ground);
        visible[index + c] = encode[clamp(Math.round(levels * color), 0, levels)] + seed;
        if (radiance) radiance[index + c] = color + (.48 * aureole + disc * 8) * clear * sunTint[c];
      }
      visible[index + 3] = 255;
      if (radiance) radiance[index + 3] = 1;
    }
  }
  return { width, height, visible, radiance };
}
