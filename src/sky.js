const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const lerp = (a, b, t) => (1 - t) * a + t * b;
function smoothstep(x, min, max) {
  const t = clamp((x - min) / (max - min), 0, 1);
  return t * t * (3 - 2 * t);
}

export function latticeNoise(x, y) {
  const ty = Math.floor(x),
    iy = Math.floor(y);
  const dx = x - ty,
    dy = y - iy;
  const sx = dx * dx * (3 - 2 * dx),
    sy = dy * dy * (3 - 2 * dy);
  function hash(a, b) {
    let value = Math.imul(a, 1597334677) ^ Math.imul(b, 3812015801);
    value = Math.imul(value ^ (value >>> 15), 2246822519);
    return ((value ^ (value >>> 13)) >>> 0) / 4294967296;
  }
  return lerp(
    lerp(hash(ty, iy), hash(ty + 1, iy), sx),
    lerp(hash(ty, iy + 1), hash(ty + 1, iy + 1), sx),
    sy
  );
}

// Equirectangular pixels of the sky, plus linear radiance for reflections by day.
export function paintSky({ evening, night = false, overcast = false, direction, low, high, glow, limestone, sunTint, cloudBase, cloudLight }) {
  const width = night ? 2048 : 1024, height = width / 2;
  const mist = evening ? [.56,.41,.44] : [.42,.53,.62];
  const ceiling = evening ? [.155,.15,.23] : [.17,.23,.31];
  const visible = new Uint8Array(width * height * 4);
  const radiance = evening || overcast || night ? null : new Float32Array(width * height * 4);
  const encode = value => value <= .0031308 ? value * 12.92 : 1.055 * Math.min(value, 1) ** (1 / 2.4) - .055;
  for (let y = 0; y < height; y++) {
    const altitude = Math.PI * ((y + 0.5) / height - 0.5);
    const up = Math.sin(altitude),
      radius = Math.cos(altitude);
    const blueWeight = 1 - Math.exp(-Math.max(0, up) * (evening ? 3.8 : 6.4));
    const groundWeight = 1 - Math.exp(Math.min(0, up) * 10);
    for (let x = 0; x < width; x++) {
      const azimuth = 2 * Math.PI * ((x + 0.5) / width - 0.5);
      const dx = radius * Math.cos(azimuth),
        dz = radius * Math.sin(azimuth);
      const mu = clamp(dx * direction[0] + up * direction[1] + dz * direction[2], -1, 1);
      const sunDistance = Math.acos(mu);
      const forwardLobe = (0.5 + 0.5 * mu) ** 4;
      const aureole = Math.exp(-sunDistance * 13);
      const disc = night ? 1 - smoothstep(sunDistance,.017,.021)
                         : evening ? 1 - smoothstep(sunDistance, .012, .019)
                           : 1 - smoothstep(sunDistance, 0.004, 0.012);
      const scatter = 0.12 * Math.exp(-sunDistance * sunDistance * 11) * (1 - groundWeight);
      let cloud = 0, cloudSun = 0;
      if (up > 0.022) {
        const u = (dx + 0.52 * dz) / (up + 0.18),
          v = (dz - 0.28 * dx) / (up + 0.18);
        const warp = latticeNoise(u * 1.6 - 4, v * 3.4 + 19);
        const wisps =
          0.43 * latticeNoise(u * 2.1 + warp, v * 3.7 + warp * 2) +
          0.26 * latticeNoise(u * 5.1 + 8, v * 8 - 10) +
          0.17 * latticeNoise(u * 11 - 4, v * 17) +
          0.09 * latticeNoise(u * 23 + warp, v * 35) +
          0.05 * latticeNoise(u * 50, v * 77);
        // Thin sunlit margins, cooler dense cores. Fade the cloud sheet
        // into the same air as the rooftops as it approaches the horizon.
        const thickness = smoothstep(wisps, 0.535, 0.795);
        cloud = 0.75 * thickness * smoothstep(up, 0.022, 0.16);
        cloudSun = 0.72 - 0.46 * thickness + 0.28 * forwardLobe;
      }
      if (overcast) {
        // A low cloud ceiling erases the solar disc but leaves a warm band
        // under the clouds at sundown.
        cloud = smoothstep(up, .015, .24) * (.6 + .4*cloud);
        cloudSun = .12 + .32 * cloudSun;
      }
      const terrain = up < 0 && !night ? (latticeNoise(dx * 9 + 4, dz * 9 - 8) - 0.5) * 0.065 * groundWeight : 0;
      let stars = 0, moon = 0;
      if (night && !overcast && up > 0) {
        // Sparse pinpoints fade into the city glow. Cloud cover attenuates
        // the stars and lunar surface, but scatters light around the moon.
        const seed = latticeNoise(x,y);
        stars = smoothstep(seed,.99928,1)*smoothstep(up,.06,.36)*radius*(1-cloud)*.48;
        if (disc) moon = disc*(.68+.24*latticeNoise(dx*164,up*164)+.08*latticeNoise(dx*412,up*412))*(1-cloud*.7);
      }
      const index = (y * width + x) * 4;
      for (let channel = 0; channel < 3; channel++) {
        const horizon = lerp(low[channel], glow[channel], forwardLobe);
        const zenith = high[channel] + glow[channel] * (0.16 * forwardLobe);
        let color = lerp(horizon, zenith, blueWeight);
        color = lerp(color, limestone[channel] + terrain, groundWeight);
        color = lerp(color, lerp(cloudBase[channel], cloudLight[channel], cloudSun), cloud);
        color = lerp(color, sunTint[channel], Math.min(1, scatter + 0.45 * aureole + disc));
        if (evening) color += glow[channel] * (.65 * aureole + 1.3 * scatter);
        if (overcast) {
          const skylight = ceiling[channel] * (.58 + 1.6*cloudSun);
          color = lerp(mist[channel], skylight, cloud) + forwardLobe*(evening ? .23 : .09)*sunTint[channel];
        }
        if (night) {
          const halo = (.047 * aureole + .136 * Math.exp(-sunDistance*50))*(overcast?.09:1);
          const vapour = lerp(cloudBase[channel],cloudLight[channel],cloudSun);
          color = lerp(lerp(horizon,high[channel],blueWeight),vapour,cloud);
          color = lerp(color,limestone[channel],groundWeight);
          color += stars + (halo+moon)*sunTint[channel];
        }
        visible[index + channel] = Math.round(255 * encode(color));
        if (radiance) radiance[index + channel] = color + (aureole * 0.48 + disc * 8) * sunTint[channel];
      }
      visible[index + 3] = 255;
      if (radiance) radiance[index + 3] = 1;
    }
  }
  return { width, height, visible, radiance };
}
