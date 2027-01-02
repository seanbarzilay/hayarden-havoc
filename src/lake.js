import { Ci as DataTexture, Zt as Color, Oe as LinearFilter, ni as LinearMipmapLinearFilter,
  os as RepeatWrapping, Ui as EquirectangularReflectionMapping } from "./three.js";

// Sum directional waves once, on a periodic grid. Integer wave vectors make
// the slopes continuous across the repeat seam. Shorter waves spread farther
// across the wind. Mip filtering averages out ripples smaller than a pixel.
function makeWaves() {
  const pixels=new Uint8Array(256*256*4), sine=new Float32Array(256);
  for(let i=0;i<256;i++)sine[i]=Math.sin(i*Math.PI/128);
  const modes=[[4,1],[5,-2],[6,0],[7,3],[8,-3],[9,1],[9,5],[10,-6],
    [13,2],[11,-8],[12,7],[16,-4],[8,13],[7,-16],[19,8],[15,-14]];
  const waves=modes.map(([x,z],i)=>{
    const k=Math.hypot(x,z),scale=1/(k*(1+k*.055));
    return {x,z,dx:x*scale,dz:z*scale,phase:(i*i*73+31*i)&255};
  });
  let seed=11283;
  for(let z=0;z<256;z++)for(let x=0;x<256;x++){
    let sx=0,sz=0,xx=0,zz=0,xz=0;
    for(let j=0;j<waves.length;j++){
      const a=waves[j],phase=(a.x*x+a.z*z+a.phase)&255;
      const slope=sine[(phase+64)&255],curve=sine[phase];
      sx+=a.dx*slope;sz+=a.dz*slope;
      xx+=a.dx*a.x*curve;zz+=a.dz*a.z*curve;xz+=a.dx*a.z*curve;
    }
    // The local area change of the refracted rays concentrates light on
    // the bed. Store their bright folds in B and fine sediment noise in A.
    const area=(1-.055*xx)*(1-.055*zz)-(.055*xz)**2;
    const p=(z*256+x)*4;
    pixels[p]=Math.max(0,Math.min(255,128+sx*25));
    pixels[p+1]=Math.max(0,Math.min(255,128+sz*25));
    pixels[p+2]=255/(1+16*area*area);
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    pixels[p+3]=seed>>>24;
  }
  const texture=new DataTexture(pixels,256,256);
  texture.wrapS=texture.wrapT=RepeatWrapping;
  texture.magFilter=LinearFilter;
  texture.minFilter=LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.needsUpdate=true;
  return texture;
}

// One field shared by the lake, Safari ponds and surface effects.
let waveTexture,users=0;
export function waterDetail(material){
  waveTexture??=makeWaves();
  users++;
  material.addEventListener("dispose",function release(){
    material.removeEventListener("dispose",release);
    if(--users===0){waveTexture.dispose();waveTexture=null;}
  });
  return waveTexture;
}

// Keep the underlying water's reflection mask in HDR alpha. The transparent
// crests only contribute RGB and pick up the changing colour of the sky.
export function waterOverlay(material) {
  const CustomBlending=5,ZeroFactor=200,OneFactor=201;
  material.blending=CustomBlending;
  material.blendSrcAlpha=ZeroFactor;
  material.blendDstAlpha=OneFactor;
  const tint=new Color();
  material.onBeforeRender=(renderer,scene)=>{
    if(scene.fog)tint.copy(scene.fog.color).multiplyScalar(.85)
      .addScalar(scene.userData.night ? .018 : .35);
  };
  return {foamTint:{value:tint},foamMap:{value:waterDetail(material)}};
}

// Bake the closest bank once. R is distance in metres / 12, A distinguishes
// soft reedy banks from the park's stone wall. Within one metre store the
// actual offset in GB so interpolation across the waterline stays accurate.
function shoreline({lake, islands}) {
  const reach = 12;
  const xs = lake.map(p => p[0]), zs = lake.map(p => p[1]);
  const x0 = Math.min(...xs)-1, z0 = Math.min(...zs)-1;
  const span = Math.max(Math.max(...xs)-x0, Math.max(...zs)-z0)+1;
  // About 60 cm per texel on the big lake. Small Safari ponds don't need
  // the same allocation, especially on phones.
  const size = span>150 ? 512 : span>72 ? 256 : 128;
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
        const norm=127/Math.max(1,dist);
        pixels[p]=Math.round(dist*255/reach);
        pixels[p+1]=Math.round(128+dx*norm);
        pixels[p+2]=Math.round(128+dz*norm);
        pixels[p+3]=loop===lake&&islands.length?0:255;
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
  uniform sampler2D lakeShore, lakeNoise, lakeWaves, lakeSky;
  uniform vec3 lakeBounds;
  uniform float lakeTime;
  uniform bool lakeRain, lakeHasSky;

  // Two rotated grids overlap. Each impact starts at a random point and
  // time, sending out a damped wave packet that dies before the cell edge.
  vec2 dropSlope(vec2 uv) {
    vec4 seed = textureLod(lakeNoise,(floor(uv)+.5)/256.,0.);
    float age = fract(lakeTime * (.83+.36*seed.w) + seed.z);
    vec2 radial = fract(uv)-.5 + (seed.xy-.5)*.3;
    float radius = length(radial);
    float phase = radius-.34*age;
    float wave = sin(phase*104.) * (1.-smoothstep(.012,.118,abs(phase)));
    return radial/max(radius,.025)*wave*(1.-age)*(1.-smoothstep(.27,.35,radius));
  }
`;

const surface = `
  #include <normal_fragment_maps>
  // Keep the triangulated surface at y=.035 for swimming, wakes and piers.
  vec3 lakeRay = (vec4(-vViewPosition,0.)*viewMatrix).xyz;
  vec2 lakeP = cameraPosition.xz+lakeRay.xz;
  vec4 shore = texture2D(lakeShore,(lakeP-lakeBounds.xy)*lakeBounds.z);
  vec2 offsetToWater = (shore.gb*255.-128.)/127.;
  float bank = mix(length(offsetToWater),shore.r*12.,smoothstep(.55,1.,shore.r*12.));
  bank = max(0.,bank-.29*(1.-shore.a));
  float footprint = length(fwidth(lakeP));
  float fineWaves = 1.-smoothstep(.025,.32,footprint);
  vec4 bed = texture2D(lakeNoise,(lakeP*.17+.5)/256.);
  vec2 gust = texture2D(lakeNoise,(lakeP*.23-lakeTime*vec2(.26,.15))/256.).ga;
  float wind = (.62+.77*gust.y)*(lakeRain?1.21:1.);
  float shelter = smoothstep(.0,3.6,bank);
  float lap = sin(9.1*bank+lakeTime*3.84+gust.x*5.7);

  // Long wind waves, a crossing train and small capillary ripples. Separate
  // speeds let the long crests overtake and bend the shorter ripples.
  mat2 windAxes = mat2(.8,-.6,.6,.8);
  mat2 crossAxes = mat2(.68,.733,-.733,.68);
  vec2 uv = windAxes*lakeP + .64*gust;
  vec4 roll = texture2D(lakeWaves,(uv-lakeTime*vec2(1.16,.12))/9.3);
  vec2 bend = roll.rg-.5;
  vec4 chop = texture2D(lakeWaves,(crossAxes*uv+.263*bend-lakeTime*vec2(.68,-.13))/3.43);
  vec4 facets = texture2D(lakeWaves,(uv+.115*chop.rg-lakeTime*vec2(.37,.05))/1.13);
  vec2 slope = bend*vec2(.36,.32) + ((chop.rg-.5)*crossAxes)*.29;
  slope += (facets.rg-.5)*.21*fineWaves;
  slope = (slope*windAxes)*wind*(.72+.28*shelter);
  slope += offsetToWater * (.064*lap*(1.-shelter)*fineWaves);
  if (lakeRain) {
    slope += .19*(dropSlope(lakeP*1.62) + dropSlope(windAxes*lakeP*2.19+71.)*windAxes)
             * (1.-smoothstep(.014,.094,footprint));
  }
  vec3 waveNormal = mat3(viewMatrix)*vec3(slope.x,0.,slope.y);
  normal = normalize(normal+waveNormal);
  roughnessFactor = .105+.063*gust.y+.103*(1.-fineWaves)+(lakeRain?.082:0.);
  metalnessFactor = 0.;

  // Approximate the length of the refracted path through the shallows.
  // Warm bottom sediment gives way to blue-green scattered light as the
  // water absorbs the red wavelengths. Only the bed carries caustics.
  vec3 under = refract(normalize(lakeRay),normalize(vec3(slope.x,1.,slope.y)),.75);
  float depth = (.105+bank*(.28+.24*bed.g))*(1.-.22*shore.a*(1.-shelter));
  float path = depth/max(.5,-under.y);
  vec2 sandP = lakeP+under.xz*min(path,2.8);
  vec4 sand = texture2D(lakeNoise,(sandP*3.8+bed.rb)/256.);
  float gravel = texture2D(lakeWaves,sandP*.235).a;
  float lightFold = roll.b*chop.b + .32*chop.b + .21*roll.b;
  vec3 bottom = mix(vec3(.139,.154,.093),vec3(.165,.127,.061),shore.a);
  bottom *= (.47+.78*sand.g+.32*gravel)*(.81+.36*bed.b);
  bottom *= 1.+(lightFold-.11)*(lakeRain?.17:.96)*fineWaves;
  vec3 basin = mix(vec3(.007,.043,.050),vec3(.012,.084,.082),bed.r);
  diffuseColor.rgb = mix(basin,bottom,exp2(-path*vec3(2.65,1.52,1.87)));
  float contact = smoothstep(0.,.28,bank+.036*lap+.075*(sand.r-.5));
  diffuseColor.rgb *= .43+.57*contact;
  // Scattered bubbles at the advancing edge of a wave, broken by the bank.
  float bubbles = (1.-smoothstep(.01,.13,abs(bank-.1-.052*lap)))
              * smoothstep(.66,.95,gravel+.31*(sand.b-.5))*fineWaves;
  diffuseColor.rgb += vec3(.19,.24,.18)*bubbles;
`;

// The scene environment is a filtered daylight capture. The actual backdrop
// changes at sunset, in the rain and at night. Use it for the specular sky
// while keeping the renderer's sun, shadows, diffuse light and Fresnel BRDF.
const reflection = `
  #include <lights_fragment_maps>
  vec3 lakeReflection = reflect(-geometryViewDir,normal);
  if(lakeHasSky){
    vec3 ray = (vec4(lakeReflection,0.)*viewMatrix).xyz;
    ray.y = max(.012,ray.y);
    vec3 skyLight = texture2D(lakeSky,equirectUv(ray)).rgb;
    radiance = skyLight*(.74+.16*fineWaves)*(.44+.56*contact);
  }
  // The existing screen-space reflection pass reads a signed displacement
  // about 3.5 from HDR alpha. Project the same crests into the chase camera.
  vec3 deflection = lakeReflection-reflect(-geometryViewDir,nonPerturbedNormal);
  float waveDistortion = clamp(dot(deflection.xy,vec2(.94,1.72)),-.49,.49);
`;

export function dressLake(pond, time, noise, map, rain) {
  const {texture, bounds} = shoreline(map);
  const detail=waterDetail(pond), sky={value:null}, hasSky={value:false};
  pond.addEventListener("dispose", () => texture.dispose());
  pond.onBeforeRender = (renderer,scene) => {
    hasSky.value = scene.background?.mapping===EquirectangularReflectionMapping;
    sky.value = hasSky.value ? scene.background : null;
  };
  pond.customProgramCacheKey = () => "national-lake-waves";
  pond.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, {
      lakeTime:time, lakeRain:rain, lakeNoise:{value:noise},
      lakeShore:{value:texture}, lakeBounds:{value:bounds},
      lakeWaves:{value:detail}, lakeSky:sky, lakeHasSky:hasSky
    });
    shader.fragmentShader = uniforms + shader.fragmentShader
      .replace("#include <normal_fragment_maps>", surface)
      .replace("#include <lights_physical_fragment>", `
        #include <lights_physical_fragment>
        // Water's index of refraction is 1.333.
        material.specularColor = material.specularColorBlended = vec3(.0204);
      `)
      .replace("#include <lights_fragment_maps>", reflection)
      .replace("#include <opaque_fragment>", `
        #include <opaque_fragment>
        gl_FragColor.a = 3.5 + waveDistortion;
      `);
  };
}
