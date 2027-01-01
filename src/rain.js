import { Le as Geometry, se as Attribute, de as Mesh, zn as ShaderMaterial } from "./three.js";

// Shared by all restored pavement materials, the sky and the camera pass.
export const rain = { value: false };

export function wetPavement(shader, clock, road) {
  shader.uniforms.raining = rain;
  shader.uniforms.rainTime = clock;
  shader.fragmentShader = "uniform bool raining; uniform float rainTime;\n" + shader.fragmentShader
    .replace("#include <roughnessmap_fragment>", `
      #include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor + wear*.15 + edgeDirt*.055 - polish*.085, .38, 1.);
      float film = 0.;
      if (raining) {
        // Water settles in depressions and in the gutter. Use the actual
        // road wear field so wet edges follow bends and intersections.
        float level = .52*mottling.g + .39*district.r + .17*dust + .055*grit
                    + .17*edgeDirt + .08*polish;
        float pool = smoothstep(.09, .21, level);
        diffuseColor.rgb *= mix(vec3(.61,.65,.69), vec3(.28,.32,.36), pool);
        roughnessFactor = mix(roughnessFactor*.74, .18, pool);
        film = (.12 + .78*pool + .12*mottling.b) * ${road ? "1." : ".69"};
        // One impact per jittered cell. Phase is locked to the street, so
        // pausing and moving the photo camera cannot disturb the ripples.
        vec2 cell = p*2.45;
        vec3 seed = textureLod(streetNoise, (floor(cell)+.5)/256., 0.).rgb;
        float age = fract(seed.b + rainTime*(.46 + seed.g*.42));
        float radius = length(fract(cell)-.5+(seed.rg-.5)*.48);
        float crest = 1. - smoothstep(.006,.032,abs(radius-age*.47));
        float splash = crest*(1.-smoothstep(.05,.45,age))*(1.-smoothstep(4.,11.,vViewPosition.z));
        film *= 1.-splash*.85;
        diffuseColor.rgb += (.12 + pool*.38)*splash;
      }
    `)
    // HDR alpha > 1 is reserved for pavement. Ordinary transparent geometry
    // cannot be mistaken for a mirror. A standard canvas just clamps to one.
    .replace("#include <opaque_fragment>", `#include <opaque_fragment>
      gl_FragColor.a += film;`);
}

export function reflections(compact) {
  return `
    uniform bool raining;
    uniform vec3 viewUp;
    vec3 reflectStreet(vec3 base, vec3 p, float film, bool lake, float wave) {
      vec3 eye = normalize(p);
      float facing = max(0.,-dot(eye,viewUp));
      vec3 direction = reflect(eye, viewUp);
      direction.xy += vec2(.048,.13)*wave;
      vec3 sky = eveningGrade ? vec3(.54,.34,.25) : vec3(.37,.45,.54);
      if(moonlit) sky=vec3(.021,.036,.071);
      if(lake)sky=mix(base,sky,raining?.2:.12);
      vec3 reflected = sky;
      float stride = lake ? .21 : .105;
      float travel = 0.;
      // Start above the surface to avoid self-hits on coplanar road paint.
      p += viewUp*.036;
      for (int i=0; i<${compact ? 8 : 13}; i++) {
        travel += stride;
        vec3 ray = p + direction*travel;
        if (ray.z >= -.1) break;
        vec2 uv = .5 - .5*ray.xy/(ray.z*slope);
        vec2 margin = min(uv,1.-uv);
        if (min(margin.x,margin.y)<=0.) break;
        float gap = -ray.z - distanceAt(uv);
        if (gap >= 0.) {
          // Refine the silhouette, then reject foreground occluders.
          float lo = travel-stride, hi = travel;
          for (int j=0;j<3;j++) {
            float mid = (lo+hi)*.5;
            vec3 m = p+direction*mid;
            vec2 hit = .5-.5*m.xy/(m.z*slope);
            float d = -m.z-distanceAt(hit);
            if (d<0.) lo=mid;
            else { hi=mid; gap=d; uv=hit; }
          }
          float fade = smoothstep(0.,.07,min(margin.x,margin.y))
                     * (1.-smoothstep(.18,.58+stride*.24,gap));
          vec2 blur = pixel * (1.6-film);
          vec3 hit = texture2D(photo,uv).rgb*.5
                   + .25*(texture2D(photo,uv+blur).rgb+texture2D(photo,uv-blur).rgb);
          reflected = mix(sky, min(hit,vec3(1.6)), fade);
          break;
        }
        stride *= lake ? ${compact ? "2.12" : "1.62"} : ${compact ? "1.82" : "1.43"};
      }
      float fresnel = .17 + .64*pow(1.-facing,3.);
      float visibility = lake ? 1.-smoothstep(38.,95.,-p.z) : 1.-smoothstep(12.,30.,-p.z);
      return mix(base,reflected,film*fresnel*visibility);
    }
  `;
}

// A single draw. Wrap in world space around the lens rather than sticking
// drops to the screen. The scene depth test hides rain behind nearby objects.
export function makeRain(scene, compact, clock, random) {
  const count = compact ? 2100 : 4600;
  const vertices = new Float32Array(count*12), corners = new Float32Array(count*8);
  const indices = [];
  for (let i=0; i<count; i++) {
    const seed = [random(), random(), random()], j=i*4;
    for (let k=0;k<4;k++) vertices.set(seed, i*12+k*3);
    corners.set([-1,0,1,0,1,1,-1,1],i*8);
    indices.push(j,j+1,j+2,j,j+2,j+3);
  }
  const geometry = new Geometry();
  geometry.setAttribute("position",new Attribute(vertices,3));
  geometry.setAttribute("uv",new Attribute(corners,2));
  geometry.setIndex(indices);
  const drops = new Mesh(geometry,new ShaderMaterial({
    uniforms: { time:clock }, transparent:true, depthWrite:false,
    vertexShader:`
      uniform float time;
      varying float opacity;
      void main() {
        vec3 span = vec3(23.,11.,23.);
        vec3 velocity = vec3(1.14,-8.9,.43)*(.76+.46*position.x);
        vec3 offset = mod(position*span + velocity*time - cameraPosition,span)-span*.5;
        vec3 v = mat3(viewMatrix)*(offset-velocity*(.014*uv.y));
        v.x += uv.x*(.002-.00054*v.z);
        opacity = (.065+.17*position.z)*smoothstep(.6,2.3,-v.z)
                * (1.-smoothstep(6.,11.4,length(offset.xz))) * (1.-uv.y);
        gl_Position = projectionMatrix*vec4(v,1.);
      }`,
    fragmentShader:`
      varying float opacity;
      void main() { gl_FragColor = vec4(.69,.78,.89,opacity); }`
  }));
  drops.frustumCulled=false;
  scene.add(drops);
  return drops;
}

// Wind-filtered hiss and brief, scattered impacts in the existing sound mix.
export function patter(ctx, output, random) {
  const buffer = ctx.createBuffer(2,ctx.sampleRate*5,ctx.sampleRate);
  for (let c=0;c<2;c++) {
    const data=buffer.getChannelData(c);
    let low=0, broad=0, impact=0;
    for (let j=0;j<data.length;j++) {
      if (random()<95/ctx.sampleRate) impact=random()**3;
      impact *= .994;
      const white=random()-.5;
      broad += .63*(white-broad);
      low += .054*(broad-low);
      data[j]=low*1.2 + broad*(.16+impact);
    }
  }
  const source=ctx.createBufferSource(), level=ctx.createGain();
  source.buffer=buffer;
  source.loop=true;
  level.gain.value=0;
  source.connect(level).connect(output);
  source.start();
  let active=false;
  return enabled=>{
    if (active===enabled) return;
    active=enabled;
    level.gain.setTargetAtTime(active ? .29 : 0,ctx.currentTime,.19);
  };
}
