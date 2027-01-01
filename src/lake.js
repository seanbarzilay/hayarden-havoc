import { Ci as DataTexture, Oe as LinearFilter } from "./three.js";

// Bake the closest bank once. R is distance in metres / 12, GB points away
// from the bank, A distinguishes soft, reedy island edges from the stone wall.
function shoreline({lake, islands}) {
  const size = 512, reach = 12;
  const xs = lake.map(p => p[0]), zs = lake.map(p => p[1]);
  const x0 = Math.min(...xs)-1, z0 = Math.min(...zs)-1;
  const span = Math.max(Math.max(...xs)-x0, Math.max(...zs)-z0)+1;
  const step = span/size, pixels = new Uint8Array(size*size*4);
  for (let i=0; i<pixels.length; i+=4) {
    pixels[i] = 255;
    pixels[i+1] = pixels[i+2] = 128;
  }
  for (const loop of [lake, ...islands]) {
    let [ax,az] = loop.at(-1);
    for (const [bx,bz] of loop) {
      const vx=bx-ax, vz=bz-az, len2=vx*vx+vz*vz;
      if (!len2) continue;
      const left=Math.max(0,Math.floor((Math.min(ax,bx)-reach-x0)/step));
      const right=Math.min(size,Math.ceil((Math.max(ax,bx)+reach-x0)/step));
      const top=Math.max(0,Math.floor((Math.min(az,bz)-reach-z0)/step));
      const bottom=Math.min(size,Math.ceil((Math.max(az,bz)+reach-z0)/step));
      for (let j=top; j<bottom; j++) for (let i=left; i<right; i++) {
        const x=x0+(i+.5)*step-ax, z=z0+(j+.5)*step-az;
        const f=Math.min(1,Math.max(0,(x*vx+z*vz)/len2));
        const dx=x-vx*f, dz=z-vz*f, dist=Math.sqrt(dx*dx+dz*dz);
        const p=4*(j*size+i);
        if (dist*255 >= pixels[p]*reach) continue;
        const norm=127/Math.max(.001,dist);
        pixels[p]=Math.round(dist*255/reach);
        pixels[p+1]=Math.round(128+dx*norm);
        pixels[p+2]=Math.round(128+dz*norm);
        pixels[p+3]=loop===lake?0:255;
      }
      ax=bx; az=bz;
    }
  }
  const texture = new DataTexture(pixels,size,size);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return {texture, bounds:new Float32Array([x0,z0,1/span])};
}

const uniforms = `
  uniform sampler2D lakeShore, lakeNoise;
  uniform vec3 lakeBounds;
  uniform float lakeTime;
  uniform bool lakeRain;

  // Randomize the centre, start time and frequency of individual rain rings.
  // Two rotated grids overlap, each drop dying out before it hits a cell edge.
  vec2 dropSlope(vec2 uv) {
    vec4 seed = textureLod(lakeNoise,(floor(uv)+.5)/256.,0.);
    float age = fract(lakeTime * (.83+.36*seed.w) + seed.z);
    vec2 radial = fract(uv)-.5 + (seed.xy-.5)*.2;
    float radius = length(radial);
    float phase = radius-.38*age;
    float wave = sin(phase*89.) * (1.-smoothstep(.014,.099,abs(phase)));
    return radial/max(radius,.025)*wave*(1.-age)*(1.-smoothstep(.34,.4,radius));
  }
`;

const surface = `
  #include <normal_fragment_maps>
  // The original triangulated lake stays flat at y=.035. All wave motion
  // is in the shading so the dog, wakes and pier meet the same waterline.
  vec2 lakeP = (cameraPosition + (vec4(-vViewPosition,0.)*viewMatrix).xyz).xz;
  vec4 shore = texture2D(lakeShore,(lakeP-lakeBounds.xy)*lakeBounds.z);
  float bank = shore.r*12.;
  float footprint = length(fwidth(lakeP));
  float fineWaves = 1.-smoothstep(.04,.38,footprint);
  vec4 bed = texture2D(lakeNoise,(lakeP*.103+.5)/256.);
  vec2 gust = texture2D(lakeNoise,(lakeP*.18-lakeTime*vec2(.21,.1))/256.).ga;
  float wind = (.68+.62*gust.y) * (lakeRain?1.23:1.);
  float deep = smoothstep(.22,8.,bank*(.79+.54*bed.g));
  vec3 shallow = mix(vec3(.106,.191,.143),vec3(.128,.165,.077),shore.a);
  vec3 basin = mix(vec3(.014,.064,.067),vec3(.022,.104,.099),bed.r);
  diffuseColor.rgb = mix(shallow,basin,deep) * (.91+.17*bed.b);
  diffuseColor.rgb *= .64+.36*smoothstep(.21,1.28,bank);

  // A broad fetch down the lake, oblique cross waves, and short ripples
  // swept into streaks. Fade unresolved scales before they start to sparkle.
  mat2 windAxes = mat2(.8,-.6,.6,.8);
  vec2 uv = windAxes*lakeP;
  vec2 roll = texture2D(lakeNoise,(uv*vec2(1.42,.64)-lakeTime*vec2(1.41,.29))/256.).rg-.5;
  vec2 chop = texture2D(lakeNoise,(uv*vec2(7.8,2.56)+roll*.83-lakeTime*vec2(3.2,-.76))/256.).ba-.5;
  vec2 facets = texture2D(lakeNoise,(uv*vec2(22.,14.)-lakeTime*vec2(5.4,2.7))/256.).rg-.5;
  float swell = sin(uv.x*4.1+uv.y*.74-3.43*lakeTime+3.4*gust.x+roll.y);
  float crossWave = cos(uv.x*7.73-uv.y*6.31-4.68*lakeTime+4.1*roll.x);
  vec2 slope = roll*vec2(.103,.073) + vec2(.029,.006)*swell;
  slope += (chop*vec2(.168,.102)+vec2(.027,-.022)*crossWave)*fineWaves;
  slope += facets*.091*(1.-smoothstep(.013,.095,footprint));
  slope = (slope * windAxes)*wind*(.72+.28*deep);
  float lap = sin(4.9*bank+lakeTime*2.86+roll.x*1.63);
  slope += (shore.gb*2.-1.) * (.027*lap*(1.-smoothstep(.5,3.6,bank))*fineWaves);
  if (lakeRain) {
    slope += .19*(dropSlope(lakeP*1.62) + dropSlope(uv*2.19+71.)*windAxes)
             * (1.-smoothstep(.014,.094,footprint));
  }
  vec3 waveNormal = mat3(viewMatrix)*vec3(slope.x,0.,slope.y);
  normal = normalize(normal+waveNormal);
  // Let the physical sun lobe and environment light catch the wave crests.
  roughnessFactor = .148+.066*gust.y+.074*(1.-fineWaves)+(lakeRain?.065:0.);
  metalnessFactor = 0.;
  float waveDistortion = .5+dot(waveNormal,vec3(1.95,.45,1.73));
`;

export function dressLake(pond, time, noise, map, rain) {
  const {texture, bounds} = shoreline(map);
  pond.addEventListener("dispose", () => texture.dispose());
  pond.customProgramCacheKey = () => "national-lake-waves";
  pond.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, {
      lakeTime:time, lakeRain:rain, lakeNoise:{value:noise},
      lakeShore:{value:texture}, lakeBounds:{value:bounds}
    });
    shader.fragmentShader = uniforms + shader.fragmentShader
      .replace("#include <normal_fragment_maps>", surface)
      .replace("#include <opaque_fragment>", `
        float grazing = 1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        outgoingLight += vec3(.062,.116,.167)*pow(grazing,3.)*(lakeRain?.65:1.);
        #include <opaque_fragment>
        gl_FragColor.a = 3.0 + clamp(waveDistortion,0.,1.);
      `);
  };
}
