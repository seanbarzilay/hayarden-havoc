import {Pr as DirectionalLight, P as Vector3} from "./three.js";

// The second light supplies only a depth texture. Three maintains the
// texture, frustum and shadow uniforms, including after a WebGL reset.
// Layer 1 excludes traffic and other moving objects from the cached pass.
export function distantSun(scene, compact) {
  const sun = new DirectionalLight(0xffffff, 0);
  sun.name = "Distant scenery shadow";
  const {shadow} = sun, width = compact ? 160 : 224, size = compact ? 1024 : 2048;
  sun.castShadow = true;
  shadow.autoUpdate = false;
  shadow.needsUpdate = true;
  shadow.mapSize.set(size, size);
  shadow.normalBias = .085;
  shadow.bias = -.00032;
  shadow.radius = 1.4;
  Object.assign(shadow.camera, {
    left: -width/2, right: width/2, bottom: -width/2, top: width/2, near: 1, far: 500
  });
  shadow.camera.layers.set(1);
  scene.add(sun, sun.target);
  const across = new Vector3(), up = new Vector3();
  let lastX = Infinity, lastZ = Infinity, lastDirection, nextRefresh = 0, previousLoad;
  return function update(position, direction, loadRevision, now, force = false) {
    const x = position.x, z = position.z;
    // Refresh once after streaming, or after damage to buildings and trees.
    // Quantize in light space so the broad shadows do not slide when walking.
    if (!force && lastDirection === direction && (x-lastX)**2 + (z-lastZ)**2 < 12**2 &&
        (previousLoad === loadRevision || now < nextRefresh) && shadow.map) return false;
    previousLoad = loadRevision;
    nextRefresh = now + 550;
    lastDirection = direction;
    lastX = x;
    lastZ = z;
    across.set(direction.z, 0, -direction.x).normalize();
    up.crossVectors(direction, across);
    const target = sun.target.position.set(x, 0, z);
    const step = width / size;
    for (const axis of [across, up]) {
      const offset = target.dot(axis);
      target.addScaledVector(axis, Math.round(offset / step) * step - offset);
    }
    sun.position.copy(target).addScaledVector(direction, 260);
    shadow.needsUpdate = true;
    return true;
  };
}

// Combine the two maps before applying direct light. Only the overlap
// samples both maps. Other Three scenes (including the PMREM capture)
// retain the stock path when they have no directional shadows.
export function installSunShadows(chunks) {
  const enabled = "defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS == 2";
  chunks.shadowmap_pars_fragment += `
    #if ${enabled}
      // A separable tent over the neighbouring texels. Hardware depth
      // comparisons interpolate the two inner pairs along each axis.
      // Unlike screen-space jitter, this pattern stays on the ground.
      float sunFilter(sampler2DShadow tex, vec3 pos, DirectionalLightShadow light) {
        vec2 size = light.shadowMapSize;
        vec2 q = pos.xy * size;
        vec2 cell = floor(q + .5);
        vec2 f = q + .5 - cell;
        vec2 a = 3. - 2. * f, b = 1. + 2. * f;
        vec2 lo = (cell + (2. - f) / a - 1.5) / size;
        vec2 hi = (cell + f / b + .5) / size;
        float z = pos.z + light.shadowBias;
        float value = a.x*a.y*texture(tex,vec3(lo,z))
                    + b.x*a.y*texture(tex,vec3(hi.x,lo.y,z))
                    + a.x*b.y*texture(tex,vec3(lo.x,hi.y,z))
                    + b.x*b.y*texture(tex,vec3(hi,z));
        return mix(1., value * .0625, directionalLightShadows[0].shadowIntensity);
      }
      float shadowEdge(vec3 p) {
        vec3 border = abs(p - .5);
        return max(max(border.x, border.y), border.z);
      }
      float streetSun(float horizon) {
        vec3 closeCoord = vDirectionalShadowCoord[0].xyz;
        vec3 wideCoord = vDirectionalShadowCoord[1].xyz;
        float blend = smoothstep(.31, .482, shadowEdge(closeCoord));
        float result = horizon;
        if (blend > 0. && shadowEdge(wideCoord) < .49) {
          float wide = sunFilter(directionalShadowMap[1], wideCoord, directionalLightShadows[1]);
          result = mix(wide, horizon, smoothstep(.36, .49, shadowEdge(wideCoord)));
        }
        if (blend < 1.) {
          float close = sunFilter(directionalShadowMap[0], closeCoord, directionalLightShadows[0]);
          result = mix(close, result, blend);
        }
        return result;
      }
    #endif
  `;
  const direct = chunks.lights_fragment_begin;
  const start = direct.indexOf("#if ( NUM_DIR_LIGHTS > 0 )");
  const end = direct.indexOf("#if ( NUM_RECT_AREA_LIGHTS", start);
  if (start < 0 || end < 0) throw new Error("Missing directional light shader");
  chunks.lights_fragment_begin = direct.slice(0, start) + `
    #if ${enabled} && defined(RE_Direct)
      getDirectionalLightInfo(directionalLights[0], directLight);
      directLight.color *= receiveShadow ? streetSun(1.) : 1.;
      RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir,
                geometryClearcoatNormal, material, reflectedLight);
    #else
      ${direct.slice(start, end)}
    #endif
  ` + direct.slice(end);
  chunks.shadowmask_pars_fragment = chunks.shadowmask_pars_fragment.replace(
    "#if NUM_DIR_LIGHT_SHADOWS > 0", `#if ${enabled}
      shadow *= receiveShadow ? streetSun(1.) : 1.;
    #elif NUM_DIR_LIGHT_SHADOWS > 0`);
}
