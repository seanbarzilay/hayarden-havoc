import {safariMap} from "./safari-map.js";
// Short, irrigated park turf. The ground and the shoots use the same world
// coordinates so the greener and drier patches stay put at every distance.
import { Ar as Standard, Le as Geometry, se as Attribute, lr as Instances,
  en as DoubleSide } from "./three.js";
import { meadow } from "./meadow.js";
import { fireflies } from "./park-life.js";
import { rain } from "./rain.js";

const moisture = `
  uniform sampler2D turfNoise;
  uniform bool lawnRain;
  // The first two channels describe irrigation over several metres. A
  // second, finer pass breaks the edges and locates the taller growth.
  vec2 sward(vec2 p) {
    vec2 cell = p * .14 + 16., f = fract(cell);
    vec2 low = texture2D(turfNoise, (floor(cell) + f*f*(3.-2.*f) + .5) / 256.).rg;
    vec2 fine = texture2D(turfNoise, (p * .76 + low * .84) / 256.).ba;
    float dry = smoothstep(.41,.90, dot(low,vec2(.43,.19)) + dot(fine,vec2(.24,.14)));
    return vec2(dry, fine.y - fine.x);
  }`;

export function dressLawn(material, noise) {
  material.normalScale.setScalar(.61);
  material.customProgramCacheKey = () => "mown-turf";
  material.onBeforeCompile = shader => {
    shader.uniforms.turfNoise = {value:noise};
    shader.uniforms.lawnRain = rain;
    // Keep the same grain across the triangles of a park and across the
    // rotated, instanced verges beside the park roads.
    shader.vertexShader = shader.vertexShader.replace("#include <uv_vertex>", `
      #include <uv_vertex>
      vec4 ground = vec4(position, 1.);
      #ifdef USE_INSTANCING
        ground = instanceMatrix * ground;
      #endif
      vMapUv = (modelMatrix * ground).xz * vec2(.49, -.49);
      vNormalMapUv = vMapUv;`);
    shader.fragmentShader = moisture + "\n" + shader.fragmentShader.replace("#include <map_fragment>", `
      vec2 p = vMapUv * vec2(1.,-1.) / .49;
      vec2 growth = sward(p);
      float dry = growth.x;
      vec3 closeCut = texture2D(map,vMapUv).rgb;
      vec3 thatch = texture2D(map,mat2(.52,.39,-.39,.52)*vMapUv + growth*.22).rgb;
      vec3 turf = mix(closeCut,thatch,.19 + dry*.24);
      float value = dot(turf,vec3(.24,.66,.10));
      // Let the surface take over from individual blades. Narrow streaks
      // follow the cut, broken by irregular islands of old straw and shade.
      vec2 cut = mat2(.84,-.55,.55,.84)*p;
      vec2 clumps = texture2D(turfNoise, (cut*vec2(2.2,4.1)+growth) / 256.).gb - .5;
      float tuft = texture2D(turfNoise, (cut*vec2(10.,17.) + clumps) / 256.).r - .5;
      float straw = clamp(dry + .21*clumps.x + .14*tuft,0.,1.);
      vec3 tint = mix(vec3(.33,.76,.195),vec3(1.04,.81,.335),straw);
      float distant = smoothstep(2.,8.,length(vViewPosition));
      float mottling = .32*clumps.r + .19*clumps.g + .42*tuft + .23*growth.y;
      float shade = mix(.75,.96,distant) + mottling * (.62+.38*distant);
      diffuseColor.rgb *= mix(turf,vec3(value),.77) * tint * shade;
      if(lawnRain) diffuseColor.rgb *= vec3(.71,.79,.81);
    `).replace("#include <roughnessmap_fragment>",`
      #include <roughnessmap_fragment>
      if(lawnRain) roughnessFactor = .68 + .06*dry + .09*tuft + .15*distant;
    `);
  };
}

// Each rosette has young, upright leaves and older, arching outer blades.
// The edges twist around the midrib as the tip unrolls. Keep a few short
// shoots triangular so extra segments cost little across the whole field.
function tuftGeometry() {
  const positions=[], normals=[], uv=[], colors=[], indices=[];
  for(let j=0;j<16;j++){
    const a=j*2.39996,x=Math.cos(a),z=Math.sin(a),age=j/15;
    const angle=a+.84*Math.sin(j*4.75),dx=Math.cos(angle),dz=Math.sin(angle);
    const curved=j%2===0,reach=.015+.048*age;
    const height=curved?.104-.029*age+.017*Math.cos(j*1.3):.049+.018*age;
    const w=.0041+.00046*(j%5),base=positions.length/3;
    const r=.012+Math.sqrt(age)*.073;
    const vertices=curved?[[0,-.81],[0,.81],[.54,-1],[.54,1],[1,0]]:[[0,-1],[0,1],[1,0]];
    for(const [t,s] of vertices){
      const run=reach*t*(.13+.87*t),twist=.89*Math.cos(j*2.1)*t;
      const u=Math.sin(angle+twist),v=Math.cos(angle+twist);
      const rise=height*t+reach*t*(1-t)*.82;
      positions.push(x*r+dx*run+u*w*s,rise+s*w*twist,z*r+dz*run-v*w*s);
      const roll=.36*s,bend=.44-.26*t;
      normals.push(-dx*bend+u*roll,1,-dz*bend-v*roll);
      uv.push(t,s);
      // Each blade keeps its own phase, brightness and tip discolouration.
      colors.push((j*7%16)/16,.86+.23*(j%5)/4+.06*s,age*age);
    }
    for(const n of curved?[0,1,2,2,1,3,2,3,4]:[0,1,2])indices.push(base+n);
  }
  const geometry=new Geometry();
  geometry.setAttribute("position",new Attribute(positions,3));
  geometry.setAttribute("normal",new Attribute(normals,3));
  geometry.setAttribute("uv",new Attribute(uv,2));
  geometry.setAttribute("color",new Attribute(colors,3));
  geometry.setIndex(indices);
  return geometry;
}

function shootMaterial(noise,wind,dog,trail,range){
  const mat=new Standard({roughness:.86,side:DoubleSide,vertexColors:true});
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{turfNoise:{value:noise},grassWind:wind,paws:{value:dog},trail:{value:trail},
      grassRange:{value:range},lawnRain:rain});
    shader.vertexShader=moisture+`
      uniform float grassWind, grassRange;
      uniform vec3 paws, trail;
      varying vec3 vBlade;
    `+shader.vertexShader.replace("#include <project_vertex>",`
      vec3 base = instanceMatrix[3].xyz;
      vec3 blade = mat3(instanceMatrix)*transformed;
      vec2 growth = sward(base.xz);
      float dry = growth.x;
      float tip = uv.x;
      float d = distance(cameraPosition.xz,base.xz);
      float fade = 1. - smoothstep(.61,1.,d/(grassRange * instanceColor.r));
      float gust = sin(dot(base.xz,vec2(.47,.26))+grassWind*.83)
                 + .43*sin(dot(base.xz,vec2(2.71,-1.52))-grassWind*3.2+color.r*2.8);
      vec2 motion=trail.xz-paws.xz;
      float along=clamp(dot(base.xz-paws.xz,motion)/max(.0001,dot(motion,motion)),0.,1.);
      vec3 foot=mix(paws,trail,along);
      vec2 delta=base.xz-foot.xz;
      float press=(1.-smoothstep(.06,.37,length(delta)))*(1.-smoothstep(.12,.36,foot.y-base.y))*(1.-.82*along);
      blade.xz += tip*tip*(vec2(.014,.006)*gust + .33*delta*press);
      blade.xz *= min(1.,fade*5.);
      blade.y *= fade * (1.-.75*press)*(1.09-.26*dry+.22*growth.y);
      float dryTip = color.b*tip*tip;
      float straw = clamp(.84*dry+.32*instanceColor.g+.29*dryTip-.16,0.,1.);
      vec3 pigment = mix(vec3(.075,.204,.036),vec3(.296,.212,.060),straw);
      float light = color.g*instanceColor.b*(1.-.46*press)*(.98+.12*growth.y);
      vColor.rgb = pigment * light * mix(vec3(.51,.54,.42),vec3(1.56,1.47,1.12),tip);
      // Blend away strong root contrast and folded normals as the blades
      // become subpixel. This limits sparkle in motion without an alpha pass.
      float distant = smoothstep(.19,.79,d/grassRange);
      vBlade = vec3(uv,distant);
      vColor.rgb = mix(vColor.rgb,pigment*.97,distant);
      vNormal = normalize(mix(vNormal,normalMatrix[1],distant));
      if(lawnRain){
        blade.y *= 1.-.095*tip;
        vColor.rgb *= vec3(.73,.82,.85);
      }
      vec4 worldPosition=vec4(base+blade,1.);
      vec4 mvPosition=viewMatrix*worldPosition;
      gl_Position=projectionMatrix*mvPosition;`)
      // Shadows and haze must sample the displaced tip, including underfoot.
      .replace("#include <worldpos_vertex>","");
    shader.fragmentShader="varying vec3 vBlade; uniform bool lawnRain;\n"+shader.fragmentShader
      .replace("#include <normal_fragment_begin>",`
        #include <normal_fragment_begin>
        normal *= faceDirection;
        // Resolve the pale midrib only while the leaf is wide enough.
        float vein = (1.-smoothstep(.01,.16,abs(vBlade.y))) *
          (1.-smoothstep(.14,.67,fwidth(vBlade.y)));
        diffuseColor.rgb *= 1. + .22*vein;
      `)
      .replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        if(lawnRain) roughnessFactor = mix(.75-.28*vBlade.x,.88,vBlade.z);
      `)
      .replace("#include <lights_physical_pars_fragment>",`
        #include <lights_physical_pars_fragment>
        // Transmit the shadowed light through the thin upper leaf.
        void grassDirect(const in IncidentLight light, const in vec3 pos, const in vec3 N,
                         const in vec3 V, const in vec3 coat, const in PhysicalMaterial mat,
                         inout ReflectedLight sum) {
          RE_Direct_Physical(light, pos, N, V, coat, mat, sum);
          float forward = saturate(-dot(V,light.direction));
          float thin = (.09 + .34*forward*forward) * vBlade.x * saturate(1.-dot(N,light.direction));
          sum.directDiffuse += light.color * BRDF_Lambert(mat.diffuseContribution)
            * vec3(.91,1.,.47) * thin;
        }
        #undef RE_Direct
        #define RE_Direct grassDirect
      `);
  };
  return mat;
}

// Draw surveyed footprints into small, lazy CPU masks. No whole-city texture
// and no path search per blade. The map's paths include bridges and cycleways.
function parkCover(map){
  const path=points=>{
    const line=new Path2D();
    for(const [x,z] of points)line.lineTo(x,z);
    return line;
  };
  const savanna=path(safariMap.boundary),land=path(map.boundary),lake=path(map.lake),islands=map.islands.map(path);
  const paving=[path(map.plaza),path(map.boardwalk),...safariMap.lakes.map(path),
    ...safariMap.exhibits.filter(p=>p.sand).map(p=>path(p.points)),...safariMap.buildings.map(path)];
  const walks=[...map.paths,...safariMap.paths].map(p=>[path(p.points),p.width+(p.kind==="service"?1:.53)]);
  const canvas=document.createElement("canvas");
  const width=64,scale=8,size=width*scale;
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),cells=new Map();
  function raster(x,z){
    ctx.setTransform(scale,0,0,scale,-x*scale,-z*scale);
    ctx.clearRect(x,z,width,width);
    ctx.fillStyle="white";ctx.fill(land);ctx.fill(savanna);
    ctx.fillStyle="black";ctx.fill(lake);
    ctx.fillStyle="white";for(const island of islands)ctx.fill(island);
    ctx.fillStyle="black";for(const area of paving)ctx.fill(area);
    ctx.lineWidth=.8;ctx.stroke(lake);
    ctx.lineCap=ctx.lineJoin="round";
    for(const [line,thickness] of walks){ctx.lineWidth=thickness;ctx.stroke(line);}
    ctx.fillRect(-469.85,1203.45,21.7,15.5);
    ctx.translate(-545.6,1357.1);ctx.rotate(-.663);ctx.fillRect(-27.2,-12.7,54.4,25.4);
    const rgba=ctx.getImageData(0,0,size,size).data,mask=new Uint8Array(size*size);
    for(let i=0;i<mask.length;i++)mask[i]=rgba[i*4+3]===255&&rgba[i*4]===255;
    return mask;
  }
  return (x,z)=>{
    const u=Math.floor(x/width)*width,v=Math.floor(z/width)*width,key=u*32768+v;
    let mask=cells.get(key);
    if(!mask){
      if(cells.size>=9)cells.delete(cells.keys().next().value);
      cells.set(key,mask=raster(u,v));
    }
    return mask[Math.floor((z-v)*scale)*size+Math.floor((x-u)*scale)];
  };
}

export function createGrass({scene,map,courts,ground,plots,verges,noise,wind,dog,compact,seededRandom}) {
  const side=3,range=compact?8:11,density=compact?56:96,capacity=side*side*density;
  const trail=dog.clone();
  let last=wind.value;
  const geometry=tuftGeometry(),mat=shootMaterial(noise,wind,dog,trail,range);
  const updateFlowers=meadow(scene,wind,dog,range,compact);
  const updateLights=fireflies(scene,wind,dog,range,compact);
  const pool=[],radius=Math.ceil(range/side),slots=radius*2+1;
  let cover;
  const reach=[1,.70,.47],amount=[capacity/8,capacity/4,capacity*5/8];
  // Only generate blades where there is turf. In the smaller gardens the
  // existing height index already cuts out raised beds, paths and play mats.
  const bounds=[...plots,{outline:map.boundary,height:.08},{outline:safariMap.boundary,height:.08}].map(({outline,height})=>{
    const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
    return {x0:Math.min(...xs)-side,x1:Math.max(...xs),z0:Math.min(...zs)-side,z1:Math.max(...zs),height};
  });

  // Distribute the instances in nested, independently fading distance bands.
  // The first eighth reaches the horizon of the patch. Other bands fill it in.
  function populate(tile,x,z,y,areas){
    const random=seededRandom((Math.imul(x,73856093)^Math.imul(z,19349663))>>>0);
    const park=y===.08;
    if(park)cover??=parkCover(map);
    const transforms=tile.instanceMatrix.array,tints=tile.instanceColor.array;
    // A jittered low-discrepancy sequence keeps the sparse distance bands
    // evenly covered. Random tile offsets hide the boundary between patches.
    const offsetX=random(),offsetZ=random();
    let count=0,sample=0;
    for(let band=0;band<3;band++){
      for(let j=0;j<amount[band];j++){
        const u=x+side*((offsetX+sample*.754877666+random()*.024)%1);
        const v=z+side*((offsetZ+sample*.569840296+random()*.024)%1);
        sample++;
        let base=y;
        if(park ? !cover(u,v) : y==null || ground(u,v)!==y){
          if(!areas || ground(u,v)>.01)continue;
          base=null;
          for(const p of areas){
            const dx=u-p.x,dz=v-p.z;
            if(Math.abs(dx*p.a-dz*p.b)<p.w && Math.abs(dx*p.b+dz*p.a)<p.h){
              base=p.y;
              break;
            }
          }
          if(base==null)continue;
        }
        const a=random()*6.283185,s=Math.sin(a),c=Math.cos(a);
        let h=(.66+.64*random())*(.98+.18*Math.sin(u*1.8+Math.sin(v))+.13*Math.cos(5*v+u));
        // Keep combat telegraphs and the inlaid boundary rings legible.
        if(park)for(const court of courts){
          const d2=(u-court.x)**2+(v-court.z)**2;
          if(d2<(court.r+2)**2)h*=.13+.87*Math.max(0,(Math.sqrt(d2)-court.r-1));
        }
        const w=.85+.45*random(),i=count*16;
        transforms[i]=w*c;transforms[i+2]=-w*s;transforms[i+5]=h;
        transforms[i+8]=w*s;transforms[i+10]=w*c;
        transforms[i+12]=u;transforms[i+13]=base-.002;transforms[i+14]=v;
        // Sun-bleached shoots outside the irrigated park.
        tints[count*3]=reach[band];
        tints[count*3+1]=random()+(park&&v>1430?1.125:0);
        tints[count*3+2]=.64+.58*random();
        count++;
      }
      tile.bands[band]=count;
    }
    tile.instanceMatrix.needsUpdate=tile.instanceColor.needsUpdate=true;
    tile.x=x;tile.z=z;
  }
  function makeTile(){
    const tile=new Instances(geometry,mat,capacity);
    tile.name="Mown grass";tile.receiveShadow=true;tile.bands=[];
    tile.setColorAt(0,mat.color);
    tile.computeBoundingSphere();
    tile.boundingSphere.radius=side*.71+.24;
    scene.add(tile);
    return tile;
  }
  return (camera,active)=>{
    // A short wake springs back after a stride. Skip it across teleports,
    // when airborne or with reduced motion (the breeze clock is paused).
    const dt=wind.value-last;
    if(trail.distanceToSquared(dog)>9 || Math.abs(dog.y-trail.y)>.17)trail.copy(dog);
    else if(dt>0)trail.lerp(dog,1-Math.exp(-dt*5.4));
    else if(!trail.equals(dog))trail.copy(dog);
    last=wind.value;
    const cx=Math.floor(camera.x/side),cz=Math.floor(camera.z/side);
    let changed=false;
    for(let a=cx-radius;a<=cx+radius;a++)for(let b=cz-radius;b<=cz+radius;b++){
      const x=a*side,z=b*side,key=((a%slots+slots)%slots)*slots+(b%slots+slots)%slots;
      const d=Math.hypot(Math.max(0,Math.abs(camera.x-x-side/2)-side/2),
        Math.max(0,Math.abs(camera.z-z-side/2)-side/2));
      let tile=pool[key];
      if(d>range){if(tile?.visible){tile.visible=false;changed=true;}continue;}
      if(!tile||tile.x!==x||tile.z!==z){
        const plot=bounds.find(p=>x>=p.x0&&x<p.x1&&z>=p.z0&&z<p.z1);
        const areas=verges.areas.get(a*4096+b);
        if(!plot&&!areas){if(tile?.visible){tile.visible=false;changed=true;}continue;}
        if(!tile)tile=pool[key]=makeTile();
        populate(tile,x,z,plot?.height,areas);
        changed=true;
        tile.boundingSphere.center.set(x+side/2,.16,z+side/2);
      }
      tile.count=tile.bands[d<range*reach[2]?2:d<range*reach[1]?1:0];
      if(tile.visible!==(tile.count>0))changed=true;
      tile.visible=tile.count>0;
    }
    if(changed)updateFlowers(pool);
    updateLights(pool,changed,active);
  };
}
