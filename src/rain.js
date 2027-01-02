import { Le as Geometry, se as Attribute, de as Mesh, zn as ShaderMaterial } from "./three.js";

// Shared by all restored pavement materials, the sky and the camera pass.
export const rain = { value: false };

// District tiles may compile before the first shower. Follow the same clock
// as the drop geometry, including pauses, photo mode and reduced motion.
let dropClock;
const districtTime = { get value() { return dropClock?.value ?? 0; } };

function waterFilm(shader, clock, field, dry = "") {
  shader.uniforms.raining = rain;
  shader.uniforms.rainTime = clock;
  shader.fragmentShader = "uniform bool raining; uniform float rainTime;\n" + shader.fragmentShader
    .replace("#include <roughnessmap_fragment>", `
      #include <roughnessmap_fragment>
      ${dry}
      float film = 0.;
      vec2 ripple = vec2(0.);
      if (raining) {
        ${field}
        float pool = smoothstep(.01, .161, level);
        diffuseColor.rgb *= mix(vec3(.60,.63,.65), vec3(.34,.37,.41), pool*retention);
        film = retention * (.19 + .72*pool);
        roughnessFactor = mix(max(.38,roughnessFactor*.76), .19, film);

        // A short-lived ripple on the water, anchored in metres.
        // Cull unresolved rings before their subpixel edges start sparkling.
        vec2 cell = p*2.35;
        float footprint = length(fwidth(cell));
        if (footprint < .17 && film > .23) {
          vec3 seed = textureLod(streetNoise,(floor(cell)+.5)/256.,0.).rgb;
          float age = fract(seed.b + rainTime*(.63 + seed.g*.52));
          vec2 radial = fract(cell)-.5+(seed.rg-.5)*.48;
          float radius = length(radial);
          float ring = radius - age*.49;
          float crest = 1.-smoothstep(.007,.023+footprint*.36,abs(ring));
          float splash = crest*(1.-smoothstep(.04,.46,age))
                       * (1.-smoothstep(.033,.17,footprint))*pool;
          vec2 slope = radial / max(.025,radius);
          ripple = slope * (splash * .09);
          film *= 1.-splash*.56;
          // Only the sunward side of the ring catches a bright glint.
          diffuseColor.rgb += splash*(.069+dot(slope,vec2(.02,-.048)));
        }
      }
    `)
    .replace("#include <lights_physical_fragment>", `
      if (raining) {
        // A connected film fills the fine grooves in the road normal map.
        vec3 tilt = mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y);
        normal = normalize(mix(normal,nonPerturbedNormal,.88*film)+tilt);
      }
      #include <lights_physical_fragment>
    `)
    .replace("#include <lights_fragment_end>", `
      #include <lights_fragment_end>
      if (raining) {
        // Cloud cover softens the directional highlight. Keep its tint and
        // reserve the strongest highlights for reflected lamps and windows.
        vec3 shine = reflectedLight.directSpecular;
        reflectedLight.directSpecular /= 1.+2.4*max(shine.r,max(shine.g,shine.b));
      }
    `)
    // HDR alpha > 1 is reserved for pavement. Ordinary transparent geometry
    // cannot be mistaken for a mirror. A standard canvas just clamps to one.
    .replace("#include <opaque_fragment>", `#include <opaque_fragment>
      gl_FragColor.a += film;`);
}

export function wetPavement(shader, clock, road) {
  waterFilm(shader, clock, `
    // Pool in the same depressions, gutters and tracks as the dry wear map.
    float retention = ${road ? "1." : ".56"};
    float level = .52*mottling.g + .39*district.r + .17*dust + .065*grit
                + .20*edgeDirt + .085*polish;
  `, "roughnessFactor = clamp(roughnessFactor + wear*.15 + edgeDirt*.055 - polish*.085, .38, 1.);");
}

// Streamed districts have their own road markings but share the noise field.
// Let the curb drain at junctions and exclude its vertical face from the film.
export function wetDistrictPavement(shader) {
  waterFilm(shader, districtTime, `
    float retention = vStreet.z > 0. ? 1. : .56;
    retention *= smoothstep(.45,.85,dot(vNormal,viewMatrix[1].xyz));
    float road = smoothstep(.05,1.7,vStreet.w);
    float gutter = road*(1.-smoothstep(.08,.88,vStreet.z-abs(vStreet.y)));
    float crown = road*(1.-smoothstep(0.,max(.1,vStreet.z),abs(vStreet.y)));
    float level = .53*mottling.g + .28*district.r + .11*mottling.a + .075*speckle
                + .19*gutter + .085*scuff - .065*crown + clamp((.1-aggregate.g)*1.35,-.07,.07);
  `);
}

export function reflections(compact) {
  return `
    uniform bool raining;
    uniform vec3 viewUp;
    vec3 reflectStreet(vec3 base, vec3 p, float film, bool lake, float wave) {
      vec3 eye = normalize(p);
      float facing = clamp(-dot(eye,viewUp),0.,1.);
      vec3 direction = reflect(eye, viewUp);
      direction.xy += vec2(.048,.13)*wave;
      float fresnel = lake ? .17 + .64*pow(1.-facing,3.)
                           : .09 + .09*film + .63*pow(1.-facing,3.);
      float visibility = lake ? 1.-smoothstep(38.,95.,-p.z) : 1.-smoothstep(12.,30.,-p.z);
      float weight = film*fresnel*visibility;
      vec3 sky = eveningGrade ? vec3(.54,.34,.25) : vec3(.37,.45,.54);
      if(moonlit) sky=vec3(.021,.036,.071);
      if(lake) sky=mix(base,sky,raining?.2:.12);
      else {
        // Rough damp patches only see a broad sky lobe. Trace silhouettes
        // in deeper water, feathering the transition at the puddle fringe.
        sky *= (moonlit ? 1. : .64)*(1.-.52*facing);
        if(film <= .2) return mix(base,sky,weight);
      }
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
          if(!lake) {
            fade *= smoothstep(.2,.53,film);
            // Stretch the footprint along the reflection, especially on
            // wet aggregate where individual reflected windows break up.
            blur *= vec2(1.1,1.75+.085*travel);
          }
          vec3 hit = texture2D(photo,uv).rgb*.5
                   + .25*(texture2D(photo,uv+blur).rgb+texture2D(photo,uv-blur).rgb);
          reflected = mix(sky, min(hit,vec3(1.6)), fade);
          break;
        }
        stride *= lake ? ${compact ? "2.12" : "1.62"} : ${compact ? "1.82" : "1.43"};
      }
      return mix(base,reflected,weight);
    }
  `;
}

// A single draw. Wrap in world space around the lens rather than sticking
// drops to the screen. The scene depth test hides rain behind nearby objects.
export function makeRain(scene, compact, clock, random) {
  dropClock = clock;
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
      varying vec2 shape;
      void main() {
        vec3 span = vec3(23.,11.,23.);
        float size = fract(dot(position,vec3(15.21,34.7,11.39)));
        vec3 velocity = vec3(.94+.48*position.y,-6.2-3.7*size,.32+.29*position.x);
        vec3 offset = mod(position*span + velocity*time - cameraPosition,span)-span*.5;
        vec3 v = mat3(viewMatrix)*(offset-velocity*(.012*uv.y));
        vec2 axis = (mat3(viewMatrix)*velocity).xy;
        v.xy += vec2(-axis.y,axis.x)*inversesqrt(dot(axis,axis)+.001)
              * uv.x*(.0009+.00085*size-.00072*v.z);
        opacity = (.063+.19*size*size)*smoothstep(.85,2.5,-v.z)
                * (1.-smoothstep(5.,11.4,length(offset.xz)))
                * (1.-smoothstep(4.6,5.48,abs(offset.y)));
        shape = uv;
        gl_Position = projectionMatrix*vec4(v,1.);
      }`,
    fragmentShader:`
      varying float opacity;
      varying vec2 shape;
      void main() {
        float taper = (1.-shape.x*shape.x)*(1.-shape.y)*smoothstep(0.,.1,shape.y);
        gl_FragColor = vec4(.60,.71,.83,opacity*taper);
      }`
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
