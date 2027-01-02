import {$t as chunks} from "./three.js";

// Both street meshes use planar coordinates, with the same scale and
// orientation at every junction. Keep the bends continuous across UV seams.
// The second scan is rotated nearly a quarter turn. Irregular islands of it
// break up the long diagonal cracks that otherwise repeat every 4.4 metres.
export const roadField = `
  vec2 q = mat2(.112,.062,-.062,.112) * p;
  vec2 f = fract(q);
  vec4 district = texture2D(streetNoise, (floor(q)+f*f*(3.-2.*f)+.5)/256.) - .5;
  vec4 mottling = texture2D(streetNoise, (mat2(.68,-.91,.91,.68)*p + district.rg)/256.) - .5;
`;

export const asphaltScan = `
  const mat2 tarRotation = mat2(.28, .96, -.96, .28);
  vec2 tarA = vMapUv + district.rg*.46;
  vec2 tarB = tarRotation*(vMapUv*.893 - district.gb*.31) + vec2(.174,.522);
  float tarMix = smoothstep(-.16, .16, district.a + .81*mottling.r);
  vec3 aggregate = mix(texture2D(map,tarA).rgb, texture2D(map,tarB).rgb, tarMix);
`;

// Bring the second normal back into the first tangent frame before mixing.
// The combined occlusion/roughness map shares the same two coordinates.
export const asphaltNormal = `
  vec3 tarFirst = texture2D(normalMap,tarA).xyz*2.-1.;
  vec3 tarSecond = texture2D(normalMap,tarB).xyz*2.-1.;
  tarSecond.xy = tarSecond.xy * tarRotation;
  vec3 grain = mix(tarFirst,tarSecond,tarMix);
`;

export function alignAsphalt(shader) {
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <normal_fragment_maps>", `
      #ifdef USE_NORMALMAP_TANGENTSPACE
        ${asphaltNormal}
        grain.xy *= normalScale;
        normal = normalize(tbn*grain);
      #endif`)
    .replace("#include <roughnessmap_fragment>", `
      float roughnessFactor = roughness;
      #ifdef USE_ROUGHNESSMAP
        vec2 tarARM = mix(texture2D(roughnessMap,tarA).rg, texture2D(roughnessMap,tarB).rg, tarMix);
        roughnessFactor *= tarARM.g;
      #endif`)
    .replace("#include <aomap_fragment>", chunks.aomap_fragment
      .replace("texture2D( aoMap, vAoMapUv ).r","tarARM.r"));
}
