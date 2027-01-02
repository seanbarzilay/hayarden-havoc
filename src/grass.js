import {safariMap} from "./safari-map.js";
// Short, irrigated park turf. The ground and the shoots use the same world
// coordinates so the greener and drier patches stay put at every distance.
import { Ar as Standard, Le as Geometry, se as Attribute, lr as Instances,
  en as DoubleSide } from "./three.js";
import { meadow } from "./meadow.js";
import { fireflies } from "./park-life.js";

const moisture = `
  uniform sampler2D turfNoise;
  float dryness(vec2 p) {
    vec2 low = texture2D(turfNoise, (p * .14 + 16.5) / 256.).rg;
    vec2 fine = texture2D(turfNoise, (p * .63 + low * .55) / 256.).ba;
    return smoothstep(.28,.80, dot(low,vec2(.44,.22)) + dot(fine,vec2(.21,.13)));
  }`;

export function dressLawn(material, noise) {
  material.normalScale.setScalar(.52);
  material.customProgramCacheKey = () => "mown-turf";
  material.onBeforeCompile = shader => {
    shader.uniforms.turfNoise = {value:noise};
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
      float dry = dryness(p);
      vec3 closeCut = texture2D(map,vMapUv).rgb;
      vec3 thatch = texture2D(map,mat2(.47,.32,-.32,.47)*vMapUv).rgb;
      vec3 turf = mix(closeCut,thatch,.23 + dry*.20);
      float value = dot(turf,vec3(.24,.66,.10));
      // Strands merge into the mip chain at grazing angles. Preserve the
      // lower frequencies of the sward there, including the root shading.
      vec2 clumps = texture2D(turfNoise, (p*3.25+dry) / 256.).gb - .5;
      float tuft = texture2D(turfNoise, (p*12. + clumps) / 256.).r - .5;
      vec3 tint = mix(vec3(.5,.83,.234),vec3(.94,.86,.35),dry);
      float grazing = smoothstep(3.,10.,length(vViewPosition));
      float mottling = .26*clumps.r + .19*clumps.g + .37*tuft;
      diffuseColor.rgb *= mix(turf,vec3(value),.65) * tint *
        (1. + mottling * (.54+.46*grazing) - .10*grazing);
    `);
  };
}

// A loose spray of ribbons shares one draw instance. The normals fan up
// from the root so a turning camera doesn't flip the light on the back faces.
function tuftGeometry() {
  const positions=[], normals=[], uv=[], colors=[], indices=[];
  for(let j=0;j<15;j++){
    const a=j*2.4, x=Math.cos(a), z=Math.sin(a);
    const angle=1.47*j+.53,dx=Math.sin(angle),dz=Math.cos(angle);
    const reach=.017+.026*(j%4)/3, height=.056+.035*((j*7)%15)/14;
    const w=.0045+.0006*(j%4), base=positions.length/3;
    const r=.018+Math.sqrt(j/15)*.087;
    // Give the longest shoots a second segment. Short leaves stay triangular.
    const curved=height>.078;
    const vertices=curved?[[0,-1],[0,1],[.57,-.76],[.57,.76],[1,0]]:[[0,-1],[0,1],[1,0]];
    for(const [t,s] of vertices){
      const run=reach*t*(.42+.58*t);
      positions.push(x*r+dx*run+dz*w*s,height*t,z*r+dz*run-dx*w*s);
      const bend=.16+.22*t;
      normals.push(dx*bend,1,dz*bend);
      uv.push(t,j/15);
      const shade=(.66+.79*t)*(j%3===1?.87:1);
      colors.push(shade*(1+.06*s),shade,shade*(1-.07*s));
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
  const mat=new Standard({roughness:.96,side:DoubleSide,vertexColors:true});
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{turfNoise:{value:noise},grassWind:wind,paws:{value:dog},trail:{value:trail},
      grassRange:{value:range}});
    shader.vertexShader=moisture+`
      uniform float grassWind, grassRange;
      uniform vec3 paws, trail;
    `+shader.vertexShader.replace("#include <project_vertex>",`
      vec3 base = instanceMatrix[3].xyz;
      vec3 blade = mat3(instanceMatrix)*transformed;
      float dry = dryness(base.xz);
      float tip = uv.x;
      float d = distance(cameraPosition.xz,base.xz);
      float fade = 1. - smoothstep(.53,1.,d/(grassRange * instanceColor.r));
      float gust = sin(dot(base.xz,vec2(.47,.26))+grassWind*.83)
                 + .45*sin(dot(base.xz,vec2(2.71,-1.52))-grassWind*3.2+uv.y);
      vec2 motion=trail.xz-paws.xz;
      float along=clamp(dot(base.xz-paws.xz,motion)/max(.0001,dot(motion,motion)),0.,1.);
      vec3 foot=mix(paws,trail,along);
      vec2 delta=base.xz-foot.xz;
      float press=(1.-smoothstep(.06,.37,length(delta)))*(1.-smoothstep(.12,.36,foot.y-base.y))*(1.-.82*along);
      blade.xz += tip*tip*(vec2(.012,.005)*gust + .28*delta*press);
      blade.y *= (1.-.70*press)*(1.13-.32*dry);
      vec3 lightGreen = vec3(.119,.255,.054);
      vec3 straw = vec3(.33,.308,.11);
      float sunbleach = clamp(.67*dry+.32*instanceColor.g + .13*uv.y-.14,0.,1.);
      vColor.rgb = color.rgb*mix(lightGreen,straw,sunbleach)*instanceColor.b*(1.-.42*press);
      vec4 mvPosition = viewMatrix*vec4(base+vec3(blade.x,blade.y*fade,blade.z),1.);
      gl_Position=projectionMatrix*mvPosition;`);
    shader.fragmentShader=shader.fragmentShader.replace("#include <normal_fragment_begin>",
      "#include <normal_fragment_begin>\n normal *= faceDirection;");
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
  const side=3,range=compact?8:11,density=compact?64:112,capacity=side*side*density;
  const trail=dog.clone();
  let last=wind.value;
  const geometry=tuftGeometry(),mat=shootMaterial(noise,wind,dog,trail,range);
  const updateFlowers=meadow(scene,wind,dog,range,compact);
  const updateLights=fireflies(scene,wind,dog,range,compact);
  const cover=parkCover(map),pool=[],radius=Math.ceil(range/side),slots=radius*2+1;
  const reach=[1,.71,.48],amount=[capacity/8,capacity/4,capacity*5/8];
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
    const transforms=tile.instanceMatrix.array,tints=tile.instanceColor.array;
    let count=0;
    for(let band=0;band<3;band++){
      for(let j=0;j<amount[band];j++){
        const u=x+random()*side,v=z+random()*side;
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
