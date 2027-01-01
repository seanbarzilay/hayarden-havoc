// One plain material that stands in for every other until their programs are ready.
import { P, Zt, zn, en, Ci } from "./three.js";

export function createDraft(scene, sunlight, swatches) {
  const white = new Ci(new Uint8Array([255, 255, 255, 255]), 1, 1);
  white.needsUpdate = true;
  const uniforms = {
    map: { value: white }, mapTransform: { value: null }, swatches, tint: { value: new Zt() }, glow: { value: new Zt() },
    usePalette: { value: false }, cutoff: { value: 0 }, opacity: { value: 1 }, sun: { value: new P().copy(sunlight).normalize() },
    haze: { value: scene.fog.color }, density: { value: scene.fog.density }
  };
  const material = new zn({
    uniforms, side: en,
    vertexShader: `
      attribute float palette;
      attribute vec3 color;
      uniform mat3 mapTransform;
      uniform highp sampler2D swatches;
      uniform bool usePalette;
      uniform vec3 tint, glow, sun;
      varying vec2 at;
      varying vec3 lit, shine;
      varying float away;
      #include <skinning_pars_vertex>
      void main() {
        #include <skinbase_vertex>
        #include <beginnormal_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 world = vec4(transformed, 1.);
        vec3 facing = objectNormal;
        #ifdef USE_INSTANCING
          world = instanceMatrix * world;
          facing = mat3(instanceMatrix) * facing;
        #endif
        facing = normalize(mat3(modelMatrix) * facing);
        vec3 paint = usePalette ? texelFetch(swatches, ivec2(int(palette), 0), 0).rgb : tint;
        shine = usePalette ? texelFetch(swatches, ivec2(int(palette), 1), 0).rgb : glow;
        lit = paint * color * (mix(vec3(.3, .24, .2), vec3(.42, .5, .62), facing.y * .5 + .5) + vec3(1.3, 1.12, .9) * max(0., dot(facing, sun)));
        at = (mapTransform * vec3(uv, 1.)).xy;
        vec4 mvPosition = modelViewMatrix * world;
        away = -mvPosition.z;
        gl_Position = projectionMatrix * mvPosition;
      }`,
    fragmentShader: `
      uniform sampler2D map;
      uniform vec3 haze;
      uniform float cutoff, density, opacity;
      varying vec2 at;
      varying vec3 lit, shine;
      varying float away;
      void main() {
        vec4 texel = texture2D(map, at);
        if (texel.a < cutoff) discard;
        gl_FragColor = vec4(mix(haze, lit * texel.rgb + shine, exp(-density * density * away * away)), texel.a * opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.defaultAttributeValues = { color: [1, 1, 1], uv: [0, 0], palette: [0] };
  material.onBeforeRender = (renderer, scene, camera, geometry, { material: real }) => {
    const map = real.map?.image ? real.map : white;
    map.updateMatrix();
    uniforms.map.value = map;
    uniforms.mapTransform.value = map.matrix;
    uniforms.tint.value.copy(real.color);
    uniforms.glow.value.setScalar(0);
    if (real.emissive) uniforms.glow.value.copy(real.emissive).multiplyScalar(real.emissiveIntensity);
    uniforms.usePalette.value = !!geometry.attributes.palette;
    uniforms.cutoff.value = real.alphaTest;
    uniforms.opacity.value = real.opacity;
    material.transparent = real.transparent;
    material.depthWrite = real.depthWrite;
    material.blending = real.blending;
    material.premultipliedAlpha = real.premultipliedAlpha;
    material.uniformsNeedUpdate = true;
  };
  return material;
}
