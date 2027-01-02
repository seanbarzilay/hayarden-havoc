import { wetDistrictPavement } from "./rain.js";
import { roadField, asphaltScan, asphaltNormal } from "./pavement.js";
import { Ar as Standard, Le as Geometry, se as Attribute, de as Mesh } from "./three.js";

const paths = new Set(["path", "footway", "steps", "cycleway"]);
const tileSize = 192;
const cellSize = 32;

// Use the same world projection on both ways through a junction. Tire polish,
// traffic paint and curb blocks use metres along and across the way instead.
function streetMaterial(asphalt, pavers, compact, noise) {
  const material = new Standard({
    map: asphalt.map, normalMap: compact ? null : asphalt.normalMap, roughness: .95,
    polygonOffset: true, polygonOffsetUnits: -2
  });
  material.normalScale.setScalar(.55);
  material.customProgramCacheKey = () => "district-street";
  material.onBeforeCompile = shader => {
    shader.uniforms.paving = { value: pavers.map };
    shader.uniforms.pavingNormal = { value: pavers.normalMap };
    shader.uniforms.streetNoise = { value: noise };
    shader.vertexShader = "attribute vec4 street; varying vec4 vStreet;\n" +
      shader.vertexShader.replace("#include <uv_vertex>", `
        #include <uv_vertex>
        vStreet = street;
      `);
    shader.fragmentShader = `
      varying vec4 vStreet;
      uniform sampler2D streetNoise;
      uniform sampler2D paving;
      uniform sampler2D pavingNormal;
      float band(float d, float halfWidth, float aa) {
        return 1. - smoothstep(halfWidth-aa, halfWidth+aa, abs(d));
      }
    ` + shader.fragmentShader.replace("#include <map_fragment>", `
      float s = vStreet.x, t = vStreet.y, radius = vStreet.z;
      float ds = max(.007, .55*fwidth(s)), dt = max(.007, .55*fwidth(t));
      vec2 stoneUV = vMapUv * (4.4 / 2.12);
      vec2 p = vMapUv * vec2(4.4,-4.4);
      ${roadField}
      ${asphaltScan}
      float speckle = texture2D(streetNoise,p*.264+district.gb*.33).r-.5;
      float grit = clamp(aggregate.g * 5.7 + speckle*.56, .22, 1.35);
      float stain = .2 + .32*district.b + .32*mottling.b;
      float scuff = 0.;
      if (radius > 0.) {
        // Positive distance from the junction lip. At a junction both
        // directions meet the same unpainted surface.
        float d = vStreet.w, edge = radius - abs(t);
        float nearRoad = smoothstep(.0, 2., d);
        float dd = max(.007,.55*fwidth(d));
        float lane = radius >= 5.8 ? radius*.5 : radius;
        float tracks = abs(mod(t, lane) - lane*.5);
        float polish = band(tracks-.79 + .08*district.r, .22, .24+dt);
        vec3 tar = aggregate * vec3(.65,.675,.708) * (.94+stain*.85+speckle*.22);
        float gutter = exp(-max(edge,0.)*4.6);
        float sand = (1.-smoothstep(.0,.52,edge+.26*mottling.g))*(.65+.65*speckle);
        scuff = nearRoad*polish*(.93+.45*mottling.a);
        tar *= 1. - .165*scuff;
        tar = mix(tar,vec3(.25,.195,.125)*grit,nearRoad*.53*sand);
        tar *= 1. - nearRoad*.53*gutter;
        float paint = 0.;
        if (radius >= 2.85) {
          float dash = band(mod(s, 6.)-3., 1.27, ds);
          float centre = radius >= 4.4 ? band(abs(t)-.13,.065,dt) : band(t,.069,dt)*dash;
          if (radius >= 5.8) centre = max(centre,band(abs(t)-lane,.07,dt)*dash);
          paint = radius>=3.5 ? centre * smoothstep(5.8,6.1,d) : 0.;
          // The transverse bars leave a gutter. The stop line is on the
          // right for vehicles travelling towards the junction.
          float bars = band(mod(t+.47,.94)-.47,.242,dt) * band(d-2.8,1.55,dd);
          float stopLine = band(d-5.18,.19,dd) * step(0.,t);
          paint = max(paint,max(bars, stopLine)*smoothstep(.24,.32,edge));
          if (radius >= 4.4) {
            float arrowX = t - lane*.5;
            float shaft = band(arrowX,.108,dt)*band(d-12.,1.65,dd);
            float head = band(arrowX,max(0.,(d-9.53)*.46),dt)*band(d-10.17,.64,dd);
            paint = max(paint,max(shaft,head));
          }
        }
        vec3 ivory = vec3(.74,.71,.625)*(.69+grit*.36);
        float flake = smoothstep(.19,.58,grit-.2*scuff-.13*mottling.g);
        diffuseColor.rgb = mix(tar,ivory,paint*flake*(.64+.21*grit-.16*scuff));
      } else if (radius == 0.) {
        // Vertical concrete fascia around the outer pavement edge.
        diffuseColor.rgb = vec3(.24,.21,.18)*(.65+.35*grit);
      } else {
        vec3 slab = texture2D(paving, stoneUV).rgb * vec3(2.25,2.52,2.91);
        if (radius < -3.5) {
          // Paths, faded oxide cycle surfacing and stair nosings.
          if (radius < -5.5) slab = aggregate*vec3(1.74,.69,.48);
          else if (radius < -4.5) slab *= 1.-.39*band(mod(s,.32)-.16,.022,ds);
        } else {
          float block = band(mod(s,1.84)-.92,.46,ds);
          vec3 curb = vec3(.42,.395,.335);
          if (radius > -2.5) curb = mix(vec3(.64,.60,.51),
            radius > -1.5 ? vec3(.54,.055,.032) : vec3(.035,.155,.39),block);
          float joint = band(mod(s+.46,.92)-.46,.011,ds);
          float chip = 1.-smoothstep(.19,.54,grit + .15*district.r);
          curb = mix(curb,vec3(.32,.281,.235),chip*.8);
          curb *= (.59+.44*grit) * (1.-.46*joint);
          slab *= (.77 + .75*stain + .14*speckle) * (1.-.24*band(t-.20,.016,dt));
          slab = mix(slab,curb,1.-smoothstep(.19-dt,.19+dt,t));
        }
        diffuseColor.rgb = slab;
      }
    `).replace("#include <normal_fragment_maps>", `
      #ifdef USE_NORMALMAP
        ${asphaltNormal}
        if (vStreet.z < 0. && vStreet.z > -5.5 && vStreet.y > .195)
          grain = texture2D(pavingNormal,stoneUV).xyz * 2.-1.;
        grain.xy *= normalScale;
        normal = normalize(tbn * grain);
      #endif
    `);
    wetDistrictPavement(shader);
    shader.fragmentShader = shader.fragmentShader.replace("#include <roughnessmap_fragment>", `
      #include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor-.165*scuff+.09*mottling.b, .53, 1.);
    `);
  };
  return material;
}

// x,z and interpolated coordinates in metres. Each blocker is a convex
// carriageway quad. Keep the pieces outside its four half planes, including
// both halves of a sidewalk split by the mouth of a side street.
function cut(poly, blocker) {
  const pieces = [];
  let inside = poly;
  for (let i = 0; i < blocker.length; i++) {
    const [x,z] = blocker[i], [u,v] = blocker[(i+1)%blocker.length];
    const distance = p => (u-x)*(p[1]-z) - (v-z)*(p[0]-x);
    const keep = [], out = [];
    let a = inside.at(-1), da = distance(a);
    for (const b of inside) {
      const db = distance(b);
      if ((da < 0) !== (db < 0)) {
        const t = da/(da-db);
        const p = a.map((val,j) => val+(b[j]-val)*t);
        keep.push(p);
        out.push(p);
      }
      (db < 0 ? out : keep).push(b);
      a=b; da=db;
    }
    if (keep.length < 3) return [poly];
    if (out.length >= 3) pieces.push(out);
    inside = keep;
  }
  return pieces;
}

function bounds(poly) {
  const x = poly.map(p=>p[0]), z = poly.map(p=>p[1]);
  return [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)];
}
function cells([x,z,u,v], visit) {
  for (let i = Math.floor(x/cellSize); i <= Math.floor(u/cellSize); i++)
    for (let j = Math.floor(z/cellSize); j <= Math.floor(v/cellSize); j++) visit(i*65536+j);
}

function segments(roads) {
  const nodes = new Map(), chains = [];
  function node([x,z]) {
    const key = Math.round(x*10)*1000000+Math.round(z*10);
    if (!nodes.has(key)) nodes.set(key,{x,z,arms:[],r:0});
    return nodes.get(key);
  }
  for (const {kind,points,width} of roads) {
    const path = paths.has(kind), r = width*.5, chain = [];
    let s = 0;
    for (let i=1; i<points.length; i++) {
      const a = node(points[i-1]), b = node(points[i]);
      const length = Math.hypot(b.x-a.x,b.z-a.z);
      if (length < .01) continue;
      const dx = (b.x-a.x)/length, dz = (b.z-a.z)/length;
      const seg = {a,b,dx,dz,length,s,r,path,kind};
      if (!path) for (const n of [a,b]) {
        n.arms.push(seg);
        n.r = Math.max(n.r,r);
      }
      chain.push(seg);
      s += length;
    }
    chains.push(chain);
  }
  const all = [];
  for (const chain of chains) {
    // Carry a crossing through short consecutive OSM sections.
    let before = 1e5, after = 1e5;
    for (const seg of chain) {
      if (seg.a.arms.length >= 3) before = -seg.a.r;
      seg.before = before;
      before += seg.length;
    }
    for (let i=chain.length-1; i>=0; i--) {
      const seg=chain[i];
      if (seg.b.arms.length >= 3) after = -seg.b.r;
      seg.after = after;
      after += seg.length;
      // Miter joins, including where OSM splits a road into multiple ways.
      // Bound the extension on tight corners so a strip cannot fold back.
      const {a,b,dx,dz,r,path,length} = seg;
      const walk = r >= 3.75 ? 2.3 : 1.75;
      function join(n,other) {
        if (!path && n.arms.length === 2) other = n.arms.find(arm=>arm!==seg);
        if (!other) return 0;
        const sign = (other.a===n)===(n===a) ? -1 : 1;
        const dot = sign*(dx*other.dx+dz*other.dz);
        const offset = sign*(dx*other.dz-dz*other.dx)/Math.max(.01,1+dot);
        return Math.max(-2,Math.min(2,offset));
      }
      const start = join(a,chain[i-1]), end = join(b,chain[i+1]);
      seg.point = (t,offset) => {
        // Limit only the inside of the bend. The outside tips still
        // meet even where the OSM sample spacing is shorter than a lane.
        const lo = Math.min(.48*length,-offset*start);
        const hi = Math.max(.52*length,length-offset*end);
        const along = lo+(hi-lo)*t;
        return [a.x+dx*along-dz*offset,a.z+dz*along+dx*offset,seg.s+t*length,offset];
      };
      seg.walk = walk;
      seg.poly = [seg.point(0,-r),seg.point(1,-r),seg.point(1,r),seg.point(0,r)];
      seg.bounds = bounds(seg.poly);
      all.push(seg);
    }
  }
  return all;
}

export function districtRoads(scene, roads, compact, asphalt, pavers, noise) {
  const tiles = new Map(), blockers = new Map(), all = segments(roads);
  const material = streetMaterial(asphalt,pavers,compact,noise);
  for (const seg of all) if (!seg.path) cells(seg.bounds, key=>{
    if (!blockers.has(key)) blockers.set(key,[]);
    blockers.get(key).push(seg);
  });
  for (const seg of all) {
    const {r,point,a,b,kind,length} = seg;
    const key = Math.floor((a.x+b.x)/(2*tileSize))*65536+Math.floor((a.z+b.z)/(2*tileSize));
    if (!tiles.has(key)) tiles.set(key,{pos:[],uv:[],street:[],normal:[],index:[]});
    const {pos,uv,street,normal,index} = tiles.get(key);
    function face(poly,height,style,distance=()=>0,reverse=false) {
      const first = pos.length/3;
      for (const p of poly) {
        pos.push(p[0],height,p[1]);
        uv.push(p[0]/7.3,-p[1]/7.3);
        street.push(p[2],p[3],style,distance(p));
        normal.push(0,1,0);
      }
      for (let j=2; j<poly.length; j++)
        index.push(first,first+j-(reverse?1:0),first+j-(reverse?0:1));
    }
    if (seg.path) {
      face(seg.poly,.094,kind==="cycleway"?-6:kind==="steps"?-5:-4);
      continue;
    }
    // Split at the nearest junction's changeover. Flip the transverse
    // coordinate to keep t positive on the approaching driver's right.
    const split = Math.min(seg.before,seg.after)>15 ? 1 :
      Math.max(0,Math.min(1,(length+seg.after-seg.before)/(2*length)));
    for (const [lo,hi,sign] of [[0,split,1],[split,1,-1]]) {
      if (lo===hi) continue;
      const poly = [point(lo,-r),point(hi,-r),point(hi,r),point(lo,r)];
      for (const p of poly) p[3]*=-sign;
      face(poly,.103,r,p=>sign===1?seg.before+p[2]-seg.s:seg.after+length-p[2]+seg.s);
    }
    for (const side of [-1,1]) {
      const outer = side*(r+seg.walk);
      const strip = [point(0,side*r),point(1,side*r),point(1,outer),point(0,outer)];
      for (const p of strip) p[3]=Math.abs(p[3])-r;
      const box = bounds(strip), nearby = new Set();
      cells(box,key=>{
        for (const other of blockers.get(key)||[]) {
          const [x,z,u,v] = other.bounds;
          if (other!==seg && x<box[2] && z<box[3] && u>box[0] && v>box[1]) nearby.add(other);
        }
      });
      let pieces = [strip];
      for (const other of nearby) pieces = pieces.flatMap(p=>cut(p,other.poly));
      const paint = r >= 4.4 ? -1 : r >= 2.85 ? -2 : -3;
      for (const poly of pieces) {
        face(poly,.225,paint,undefined,side<0);
        for (let j=0;j<poly.length;j++) {
          const p=poly[j], q=poly[(j+1)%poly.length];
          const dx=q[0]-p[0], dz=q[1]-p[1], len=Math.hypot(dx,dz);
          if (len<.01) continue;
          // Omit buried end caps at continuous joins.
          if (p[2]===q[2]) {
            const n = p[2]===seg.s ? a : p[2]===seg.s+length ? b : null;
            if (n?.arms.length===2 && n.arms.every(arm=>arm.r===r)) continue;
          }
          const curb = p[3]+q[3]<.01;
          const first=pos.length/3;
          for (const v of [p,q]) for (const y of [.08,.225]) {
            pos.push(v[0],y,v[1]);
            normal.push(side*dz/len,0,-side*dx/len);
            uv.push(v[2]/7.3,y/7.3);
            street.push(v[2],0,curb?paint:0,0);
          }
          for (const k of side>0?[0,1,2,2,1,3]:[0,2,1,2,3,1]) index.push(first+k);
        }
      }
    }
  }
  const meshes = [];
  for (const {pos,uv,street,normal,index} of tiles.values()) {
    const g = new Geometry();
    g.setAttribute("position",new Attribute(pos,3));
    g.setAttribute("normal",new Attribute(normal,3));
    g.setAttribute("uv",new Attribute(uv,2));
    g.setAttribute("street",new Attribute(street,4));
    g.setIndex(index);
    g.computeBoundingSphere();
    const mesh = new Mesh(g,material);
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    meshes.push(mesh);
    scene.add(mesh);
  }
  return function update({x,z}, night) {
    const far = night ? 350 : compact ? 420 : 620;
    for (const mesh of meshes) {
      const {center,radius} = mesh.geometry.boundingSphere;
      mesh.visible = (center.x-x)**2+(center.z-z)**2 < (far+radius)**2;
    }
  };
}
