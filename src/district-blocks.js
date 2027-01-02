import { Le as Geometry, se as FloatAttribute, Qe as Attribute, de as Mesh,
  On as Basic, Ms as Shape, br as ShapeGeometry, dt as Point, Zt as Color } from "./three.js";

const ground = .08, storey = 3.1;
const plaster = [0xdacdb8, 0xe8dfcf, 0xe3bf9f, 0xbdb8ae, 0xd8c29f, 0xf2e8d7, 0xceaaa0];
const awnings = [0x416c69, 0x87503e, 0x385568, 0x997849];
const stone = 0xe4dac7, steel = 0x50616a;

// Keep a whole facade on one quad. The bay coordinates are in units of
// windows and floors, with the entrance column in w (-1 on the other walls).
function apartments(night, sunset, overcast, compact) {
  const material = new Basic({vertexColors:true});
  if(!compact) material.defines = {CLOSE_MASONRY:1};
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, {districtNight:night, sunset, overcast});
    const common = `
      uniform bool districtNight;
      varying vec4 bay;
      varying vec3 viewLocal;
    `;
    shader.vertexShader = common + `
      attribute vec4 facade;
      uniform bool sunset, overcast;
    ` + shader.vertexShader.replace("#include <color_vertex>", `
      #include <color_vertex>
      bay = facade;
      vec3 eye = cameraPosition - position;
      viewLocal = vec3(dot(eye.xz, normal.zx * vec2(1.,-1.)), eye.y, dot(eye,normal));
      vec3 sun = sunset ? vec3(.30,.23,-.92) : vec3(.46,.51,-.73);
      float key = max(0.,dot(sun,normal));
      vec3 fill = vec3(.37,.40,.44) + normal.y*.14;
      vec3 light = fill + key * (sunset ? vec3(1.32,.59,.23) : vec3(1.17,.97,.75));
      if(overcast) light = fill + .21;
      if(districtNight) light = (fill + key*.29)*vec3(.09,.13,.23);
      vColor.rgb *= light;
    `);
    shader.fragmentShader = common + shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      vec2 aa = clamp(fwidth(bay.xy)*.55,.002,.46);
      if(bay.z >= 0.){
        vec2 cell = floor(bay.xy);
        vec2 p = fract(bay.xy)-.5;
        float room = fract(52.982*fract(dot(cell,vec2(.06711,.00584))+bay.z*.618));
        bool lobby = cell.y == 0. && abs(cell.x-bay.w)<.25;
        bool modern = fract(bay.z) > .76;
        vec2 size = modern ? vec2(.414,.351) : vec2(.303,.256);
        if(lobby){size = vec2(.348,.394); p.y += .106;}
        // Offset the glazing behind the opening, revealing the jambs when
        // looking along a wall. Blinds sit behind the central metal mullion.
        vec2 glass = p - .045*clamp(viewLocal.xy/max(.05,viewLocal.z),-3.,3.);
        vec2 reveal = 1.-smoothstep(size-aa,size+aa,abs(p));
        vec2 pane = 1.-smoothstep(size-.021-aa,size-.021+aa,abs(glass));
        float opening = reveal.x*reveal.y;
        float frame = 1.-smoothstep(.008,.013+aa.x,abs(glass.x));
        float shutter = lobby ? 0. : step(.4,room)*smoothstep(-aa.y,aa.y,
          glass.y-.27+.44*fract(room*7.));
        float slats = cos(182.*glass.y)*.09*(1.-smoothstep(.002,.02,aa.y));
        vec3 wall = diffuseColor.rgb;
        #ifdef CLOSE_MASONRY
          // Staggered limestone facing, with runoff below the corners of the sill.
          float detail = 1.-smoothstep(.004,.021,max(aa.x,aa.y));
          vec2 stone = bay.xy*vec2(4.,9.);
          stone.x += .5*mod(floor(stone.y),2.);
          vec2 gap = abs(fract(stone)-.5);
          float grout = smoothstep(.455,.5,max(gap.x,gap.y));
          float grain = fract(52.982*fract(dot(floor(stone),vec2(.06711,.00584))));
          float stain = (1.-smoothstep(.0,.048,abs(abs(p.x)-size.x))) *
            (1.-smoothstep(-size.y-.07,-size.y,p.y));
          wall *= 1.+detail*(.057*(grain-.5)-.073*grout-.095*stain);
        #endif
        vec3 windowTint = districtNight ? vec3(.009,.018,.034) : vec3(.067,.127,.174);
        vec3 windowColor = windowTint*(.53+room+.52*glass.y);
        if(districtNight && (room > .68 || lobby))
          windowColor = (room>.94 ? vec3(.65,.86,1.2) : vec3(1.65,.83,.27))*(.5+room*.5);
        windowColor = mix(windowColor,wall*(.72+slats),shutter);
        windowColor = mix(windowColor,wall*.44,frame);
        vec3 recess = mix(wall*.23,windowColor,pane.x*pane.y);
        float lintel = 1.-smoothstep(.009,.017+aa.y,abs(p.y+size.y+.017));
        float joint = smoothstep(.475-aa.y,.49+aa.y,abs(p.y));
        wall *= (.81+.19*smoothstep(.0,2.4,bay.y))*(1.-joint*.24);
        wall *= 1.+lintel*reveal.x*.27;
        diffuseColor.rgb = mix(wall,recess,opening);
      }
    `);
  };
  return material;
}

// Static, world-space faces. Never create a Mesh per building or balcony.
class Batch {
  positions = [];
  colors = [];
  profiles = [];
  indices = [];
  color = new Color();

  vertex(x,y,z,tint,u=0,v=0,id=-1,door=-1) {
    this.positions.push(x,y,z);
    this.profiles.push(u,v,id,door);
    const c = this.color.setHex(tint);
    this.colors.push(Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255));
  }
  quad() {
    const i = this.positions.length/3;
    this.indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  mesh(material) {
    const g = new Geometry();
    g.setAttribute("position",new FloatAttribute(this.positions,3));
    g.setAttribute("color",new Attribute(new Uint8Array(this.colors),3,true));
    g.setAttribute("facade",new FloatAttribute(this.profiles,4));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const mesh = new Mesh(g,material);
    mesh.castShadow = true;
    mesh.matrixAutoUpdate = false;
    return mesh;
  }
}

function shell(batch, building) {
  const {points, seed} = building;
  const floors = Math.max(1,Math.round(building.floors));
  const height = ground + floors*storey;
  const id = (Math.imul(seed,2654435761)>>>0)/4294967296;
  const tint = plaster[Math.floor(id*plaster.length)];
  // ShapeGeometry normalizes either winding to clockwise and triangulates
  // concave footprints. Reverse its triangle order when mapping XY to XZ.
  const roof = new ShapeGeometry(new Shape(points.map(([x,z])=>new Point(x,z))));
  const p = roof.attributes.position, index = roof.index.array;
  const base = batch.positions.length/3;
  let front = 0, longest = 0, area = 0, anchor;
  for(let i=0;i<p.count;i++){
    const j = (i+1)%p.count;
    const length = Math.hypot(p.getX(j)-p.getX(i),p.getY(j)-p.getY(i));
    if(length>longest){longest = length; front = i;}
    batch.vertex(p.getX(i),height,p.getY(i),0xc0b6a6);
  }
  for(let i=0;i<index.length;i+=3){
    const a=index[i], b=index[i+1], c=index[i+2];
    batch.indices.push(base+a,base+c,base+b);
    // The mean of all vertices can fall outside an L-shaped apartment.
    // Place equipment inside the largest roof triangle instead.
    const x=p.getX(a), z=p.getY(a);
    const size = (p.getX(b)-x)*(p.getY(c)-z)-(p.getX(c)-x)*(p.getY(b)-z);
    if(size>area){
      area = size;
      anchor = [(x+p.getX(b)+p.getX(c))/3,(z+p.getY(b)+p.getY(c))/3];
    }
  }
  let details;
  for(let i=0;i<p.count;i++){
    const j = (i+1)%p.count;
    const x=p.getX(i), z=p.getY(i), endX=p.getX(j), endZ=p.getY(j);
    const length = Math.hypot(endX-x,endZ-z);
    if(length<.01) continue;
    const bays = Math.max(1,Math.round(length/3.25));
    const door = i===front && length>3 ? Math.floor(bays/2) : -1;
    const profile = length<2.2 ? -1 : id+i;
    batch.quad();
    batch.vertex(x,ground,z,tint,0,0,profile,door);
    batch.vertex(endX,ground,endZ,tint,bays,0,profile,door);
    batch.vertex(endX,height,endZ,tint,bays,floors,profile,door);
    batch.vertex(x,height,z,tint,0,floors,profile,door);
    if(door>=0) details = {x,z,dx:(endX-x)/length,dz:(endZ-z)/length,
      length,bays,door,floors,height,anchor:area>14 && anchor,id};
  }
  roof.dispose();
  return details;
}

// Local axes run along the entrance facade, up, and out towards the street.
function dress(batch,{x,z,dx,dz,length,bays,door,floors,height,anchor,id},compact) {
  function point(u,y,d,color){
    batch.vertex(x+u*dx-d*dz,y,z+u*dz+d*dx,color);
  }
  function ledge(center,y,width,h,depth,color,start=0){
    const a=center-width/2, b=center+width/2, top=y+h;
    function face(u,v,d,s){
      batch.quad();
      point(u,y,d,color); point(v,y,s,color); point(v,top,s,color); point(u,top,d,color);
    }
    face(a,b,depth,depth);
    face(b,b,depth,start);
    face(a,a,start,depth);
    if(start>0) face(b,a,start,start);
    batch.quad();
    point(a,top,depth,color); point(b,top,depth,color); point(b,top,start,color); point(a,top,start,color);
    batch.quad();
    point(b,y,depth,color); point(a,y,depth,color); point(a,y,start,color); point(b,y,start,color);
  }
  const width = length/bays, entrance = width*(door+.5);
  const accent = awnings[Math.floor(id*awnings.length)];
  ledge(entrance,ground+2.54,width*.94,.17,1.12,accent);
  ledge(entrance,ground+2.44,width*.94,.1,1.12,stone,1.04);
  ledge(entrance,ground,width*.88,.095,.48,0xa49d91);
  // Plinth, address plaque and a short bank of letter boxes.
  const left = entrance-width*.4, right = length-entrance-width*.4;
  ledge(left/2,ground,left,.22,.065,0x968977);
  ledge(length-right/2,ground,right,.22,.065,0x968977);
  ledge(entrance-width*.41,ground+1.62,.3,.26,.06,steel);
  if(bays>1) for(let i=0;i<3;i++) ledge(entrance-width*.55,ground+.96+i*.165,.63,.148,.13,0x8e8a82);
  ledge(length/2,height-.23,length,.23,.18,stone);
  if(bays>=2){
    const offset = id>.5 && bays>2 ? bays-.5 : .5;
    const center = offset*width, span=width*.93;
    const railing = id>.76 ? 0x668795 : 0xc4b59e;
    // Wrap the parapet around three edges without making intersecting boxes.
    function rail(y,h,color){
      const a=center-span/2, b=center+span/2;
      const edge = (u,d,v,s)=>{
        batch.quad();
        point(u,y,d,color); point(v,y,s,color); point(v,y+h,s,color); point(u,y+h,d,color);
      };
      edge(a,0,a,1.05); edge(a,1.05,b,1.05); edge(b,1.05,b,0);
      edge(b-.09,0,b-.09,.96); edge(b-.09,.96,a+.09,.96); edge(a+.09,.96,a+.09,0);
    }
    for(let i=1;i<floors;i++){
      const y=ground+storey*i;
      ledge(center,y,span,.18,1.08,stone);
      rail(y+.18,.71,railing);
      rail(y+.89,.065,steel);
      const a=center-span/2, b=center+span/2;
      for(const [l,r,d,s] of [[a,b,1.05,.96],[a,a+.09,.96,0],[b-.09,b,.96,0]]){
        batch.quad();
        point(l,y+.955,d,steel); point(r,y+.955,d,steel);
        point(r,y+.955,s,steel); point(l,y+.955,s,steel);
      }
      if(!compact && (id+i*.618)%1<.35){
        const pos = center+span*(id-.5)*.52;
        ledge(pos,y+.89,.95,.23,1.24,0xac6145,.97);
        ledge(pos,y+1.12,.9,.16,1.21,0x506427,1.0);
        ledge(pos-.16,y+1.28,.37,.11,1.18,0x73833e,1.03);
      }
    }
  }
  if(!anchor || floors<2) return;
  // Horizontal white solar tank and a south-facing sloped collector.
  const [cx,cz] = anchor;
  const tank = (i,end)=>{
    const angle=i*Math.PI/4;
    batch.vertex(cx+end,height+1.16+.32*Math.cos(angle),cz-.55+.32*Math.sin(angle),0xf5f3e8);
  };
  for(let i=0;i<8;i++){
    batch.quad();
    tank(i,-.72); tank(i+1,-.72); tank(i+1,.72); tank(i,.72);
  }
  for(const side of [-1,1]){
    const base = batch.positions.length/3;
    for(let i=0;i<8;i++) tank(i*side,.72*side);
    for(let i=1;i<7;i++) batch.indices.push(base,base+i,base+i+1);
  }
  batch.quad();
  for(const [u,v] of [[-.6,1],[.6,1],[.6,0],[-.6,0]])
    batch.vertex(cx+u,height+.99-v*.93,cz-.39+v*1.42,0x263f52);
}

export function districtBlocks(scene,buildings,compact) {
  const cells = new Map(), size = 76;
  const night={value:false}, sunset={value:false}, overcast={value:false};
  const material = apartments(night,sunset,overcast,compact);
  for(const building of buildings){
    const {points} = building;
    if(points.length<3) continue;
    let x=0,z=0;
    for(const p of points){ x+=p[0]; z+=p[1]; }
    const key = Math.floor(x/points.length/size)+","+Math.floor(z/points.length/size);
    if(!cells.has(key)) cells.set(key,{items:[],left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity});
    const cell = cells.get(key);
    cell.items.push(building);
    for(const [u,v] of points){
      cell.left=Math.min(cell.left,u); cell.right=Math.max(cell.right,u);
      cell.top=Math.min(cell.top,v); cell.bottom=Math.max(cell.bottom,v);
    }
  }
  const range = compact ? 180 : 280, close = compact ? 42 : 85;
  let lastX=Infinity, lastZ=Infinity;
  function unload(cell,key){
    scene.remove(cell[key]);
    cell[key].geometry.dispose();
    cell[key]=null;
  }
  return function update({x,z},afterDark){
    night.value=!!afterDark;
    sunset.value=!!scene.userData.sunset;
    overcast.value=scene.fog?.density>.009;
    if((x-lastX)**2+(z-lastZ)**2<16) return;
    lastX=x; lastZ=z;
    for(const cell of cells.values()){
      const distance = Math.max(cell.left-x,0,x-cell.right)**2+Math.max(cell.top-z,0,z-cell.bottom)**2;
      if(!cell.block && distance<range*range){
        const batch = new Batch();
        cell.fronts = cell.items.map(item=>shell(batch,item)).filter(Boolean);
        cell.block = batch.mesh(material);
        scene.add(cell.block);
      }
      if(!cell.detail && distance<close*close && cell.fronts.length){
        const batch = new Batch();
        for(const front of cell.fronts) dress(batch,front,compact);
        cell.detail = batch.mesh(material);
        scene.add(cell.detail);
      }
      // Keep a buffer so moving back and forth across a boundary is cheap.
      if(cell.detail && distance>(close+24)**2) unload(cell,"detail");
      if(cell.block && distance>(range+40)**2){
        unload(cell,"block");
        cell.fronts=null;
      }
    }
  };
}
