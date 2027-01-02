import {download} from "./street/pack.js";
import {Le as Geometry, se as Attribute, de as Mesh} from "./three.js";
import {survey} from "./district-survey.js";
import {districtBlocks} from "./district-blocks.js";
import {districtRoads} from "./district-roads.js";
import {districtFurniture} from "./district-furniture.js";
import {districtLife,parkedSurface} from "./district-life.js";
import {courtyardField, courtyardSurface, gardenTrees, plantedBeds} from "./courtyards.js";
import {districtTrees} from "./district-trees.js";

// Index the geometry in metres, independent of the streamed drawing batches.
// The dog, atlas, collision checks and headless map audit share this data.
const cell = v => Math.floor(v/24);
const key = (x,z) => x*4096+z;
const none=[];
function grid(){
  const bins=new Map();
  return {
    put(data,x,z,u,v,r){
      for(let a=cell(Math.min(x,u)-r);a<=cell(Math.max(x,u)+r);a++)
        for(let b=cell(Math.min(z,v)-r);b<=cell(Math.max(z,v)+r);b++){
          const k=key(a,b);
          if(!bins.has(k))bins.set(k,[]);
          bins.get(k).push(data);
        }
    },
    get(x,z){return bins.get(key(cell(x),cell(z)))||none;}
  };
}
function inside(points,x,z){
  let hit=false;
  for(let a=0,b=points.length-1;a<points.length;b=a++){
    const [u,v]=points[a],[s,t]=points[b];
    if((v>z)!==(t>z) && x<u+(s-u)*(z-v)/(t-v))hit=!hit;
  }
  return hit;
}
function distance2(x,z,ax,az,dx,dz,inv){
  const u=x-ax,v=z-az;
  const f=Math.min(1,Math.max(0,(u*dx+v*dz)*inv));
  return (u-dx*f)**2+(v-dz*f)**2;
}

export const streetCourtRadius=court=>court.r+6.5;

// The district extract includes a 26 m backdrop outside its roads. At the
// edge of the old map that strip can extend right through a fighting ring.
// Cut the near wall back to a tangent, keeping the street-facing side of
// the lot. Do this before indexing so the atlas, collision and both levels
// of building detail agree about the opening.
function courtSetback(points,courts){
  if(!courts.length)return points;
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs);
  for(const court of courts){
    const {x,z}=court, radius=streetCourtRadius(court)+1;
    if(x<left-radius || x>right+radius || z<top-radius || z>bottom+radius)continue;
    if(inside(points,x,z))return null;
    let nearest=radius, nx, nz;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[j], dx=points[i][0]-a,dz=points[i][1]-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
      const u=a+t*dx-x,v=b+t*dz-z,d=Math.hypot(u,v);
      if(d<1e-6)return null;
      if(d<nearest){nearest=d;nx=u/d;nz=v/d;}
    }
    if(nearest>=radius)continue;
    const gap=([u,v])=>(u-x)*nx+(v-z)*nz-radius;
    const kept=[];
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const a=points[j],b=points[i],p=gap(a),q=gap(b);
      if(p*q<0){
        const t=p/(p-q);
        kept.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
      }
      if(q>=0)kept.push(b);
    }
    // A leftover strip can't support a building.
    if(kept.length<3 || !kept.some(p=>gap(p)>=5))return null;
    points=kept;
  }
  return points;
}

export function indexDistricts(data,courts=[]){
  const {places,tiles}=data;
  const streetCourts=courts.filter(c=>c.street);
  const districtCourts=courts.filter(c=>!c.street);
  // Clear the approaches too. A pedestrian can cut across the court even
  // if both ends of the walking segment are outside the boundary.
  const clear=([x,z])=>courts.every(c=>(x-c.x)**2+(z-c.z)**2>(c.r+7)**2);
  const walks=data.walks.filter(([x,z,u,v])=>{
    const dx=u-x,dz=v-z;
    return courts.every(c=>distance2(c.x,c.z,x,z,dx,dz,1/(dx*dx+dz*dz||1))>(c.r+7)**2);
  });
  const trees=data.trees.filter(clear);
  const roads=data.roads.map(([name,kind,width,points])=>({name,kind,width,points}));
  const blocks=[];
  for(const [footprint,floors,seed] of data.blocks){
    const points=courtSetback(footprint,streetCourts);
    if(points)blocks.push({points,floors,seed,...data.architecture?.[seed],...survey[seed]});
  }
  const parks=data.parks.map(([points])=>points);
  const cars=data.cars.filter(clear).map(([x,z,yaw,seed])=>({x,z,yaw,seed}));
  const props=data.props.filter(clear).map(([x,z,yaw,type,seed])=>({x,z,yaw,type,seed}));
  const lanes=grid(),greens=grid(),walls=grid(),objects=grid();
  function storePolygon(index,points){
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
    index.put(points,Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),2);
  }
  for(const park of parks)storePolygon(greens,park);
  for(const {points} of blocks)storePolygon(walls,points);
  for(const {points,kind,width} of roads){
    const path=["path","footway","steps","cycleway"].includes(kind);
    const radius=width/2,side=path?radius:radius+(width>=7.5?2.3:1.75);
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[u,v]=points[j],dx=u-x,dz=v-z;
      if(!dx&&!dz)continue;
      const reach=side+(path?4:7);
      lanes.put({x,z,dx,dz,inv:1/(dx*dx+dz*dz),radius,side,reach,path},x,z,u,v,reach);
    }
  }
  function garden(x,z){
    for(const shape of greens.get(x,z))if(inside(shape,x,z))return true;
    return false;
  }
  function built(x,z,margin){
    for(const points of walls.get(x,z)){
      if(inside(points,x,z))return true;
      for(let a=0,b=points.length-1;a<points.length;b=a++){
        const [u,v]=points[a],dx=points[b][0]-u,dz=points[b][1]-v;
        if(distance2(x,z,u,v,dx,dz,1/(dx*dx+dz*dz||1))<margin*margin)return true;
      }
    }
    return false;
  }
  function object(x,z,yaw,width,depth,y,kind,seed){
    objects.put({x,z,width,depth,y,kind,seed,dx:Math.sin(yaw),dz:Math.cos(yaw)},x,z,x,z,4);
  }
  for(const [x,z] of trees)object(x,z,0,.19,.19,0,"tree");
  for(const car of cars)object(car.x,car.z,car.yaw,.9,2.13,parkedSurface(car.seed,0),"parked",car.seed);
  const sizes={bench:[.92,.34,.55],lamp:[.16,.16,0],stop:[1.6,.64,0],bin:[.3,.3,.99],kiosk:[1.75,1.15,0]};
  for(const p of props)object(p.x,p.z,p.yaw,...sizes[p.type],p.type);
  function obstacle(x,z,margin,perchOnly=false,clearSeat=false){
    for(const q of objects.get(x,z)){
      if((perchOnly&&!q.y)||(clearSeat&&q.y))continue;
      const a=x-q.x,b=z-q.z;
      if(Math.abs(a*q.dz-b*q.dx)<q.width+margin && Math.abs(a*q.dx+b*q.dz)<q.depth+margin)return q;
    }
  }
  // Shade the deep setbacks between homes and the pavement. Only plant
  // inside an empty verge, clear of the footway and existing street props.
  for(const {points,seed,shop,floors} of blocks){
    if(shop || floors>4)continue;
    for(let j=0;j<points.length;j++){
      const [x,z]=points[j],[u,v]=points[(j+1)%points.length];
      const dx=u-x,dz=v-z,length=Math.hypot(dx,dz);
      if(length<8)continue;
      const t=seed%2?.24:.76;
      const a=x+dx*t-3.1*dz/length,b=z+dz*t+3.1*dx/length;
      if(height(a,b)!==.08 || !clear([a,b]) || built(a,b,1.9) || obstacle(a,b,2.8))continue;
      trees.push([a,b,seed]);
      object(a,b,0,.19,.19,0,"tree");
      break;
    }
  }
  function height(x,z){
    // The older street courts already have a deck in the core terrain.
    for(const c of districtCourts)if((x-c.x)**2+(z-c.z)**2<=c.r*c.r)return .10;
    let floor=0;
    for(const s of lanes.get(x,z)){
      const d=distance2(x,z,s.x,s.z,s.dx,s.dz,s.inv);
      if(d>s.reach*s.reach)continue;
      if(d<=s.radius*s.radius&&!s.path)return .103;
      if(d<=s.side*s.side)floor=Math.max(floor,s.path?.094:.225);
      else if(!floor)floor=.08;
    }
    if(floor>.08)return floor;
    return garden(x,z) ? .086 : floor;
  }
  return {courts,tiles,roads,blocks,buildings:blocks.map(b=>b.points),places,parks,trees,cars,props,walks,
    bounds:[-1860,-1720,1420,1632],surfaces:data.parks,height,built,obstacle};
}

export async function loadDistricts(courts){
  const response=await download("map/districts.pack");
  const raw=new Response(response.body.pipeThrough(new DecompressionStream("gzip")));
  return indexDistricts(await raw.json(),courts);
}

function floor(scene,shapes,y,material,scale){
  const g=new Geometry(),pos=[],uv=[],indices=[];
  for(const [points,faces] of shapes){
    const base=pos.length/3;
    for(const [x,z] of points){
      pos.push(x,y,z);
      uv.push(x/scale,-z/scale);
    }
    for(let j=0;j<faces.length;j+=3)indices.push(base+faces[j],base+faces[j+2],base+faces[j+1]);
  }
  g.setAttribute("position",new Attribute(pos,3));
  g.setAttribute("uv",new Attribute(uv,2));
  g.setIndex(indices);
  g.computeVertexNormals();
  const mesh=new Mesh(g,material);
  mesh.receiveShadow=true;
  scene.add(mesh);
}
export function renderDistricts(scene,map,compact,asphalt,pavers,yard,grass,noise,storefrontLights){
  const field=courtyardField(map);
  const gardens=courtyardSurface(field,yard,grass,noise);
  const plants=plantedBeds(scene,map,field,compact);
  floor(scene,map.tiles.map(([x,z,u,v])=>[[[x,z],[u,z],[u,v],[x,v]],[0,1,2,0,2,3]]),.08,gardens,3.7);
  floor(scene,map.surfaces,.086,grass,3.75);
  const streets=districtRoads(scene,map.roads,compact,asphalt,pavers,noise);
  // Reuse the streamed plaster scan, including its low-resolution preview.
  const blocks=districtBlocks(scene,map.blocks,compact,map.roads,yard.map,storefrontLights);
  const furniture=districtFurniture(scene,map.props,compact,map);
  const trees=districtTrees(scene,map.trees.concat(gardenTrees(map,field)),compact);
  const activity=districtLife(scene,map.cars,map.walks,compact,map);
  return (eye,time,reduced,dog,threat,sight)=>{
    const night=!!scene.userData.night;
    streets(eye,night);
    blocks(eye,night);
    trees(eye,night);
    plants(eye);
    furniture(eye,night);
    activity(eye,night,time,reduced,dog,threat,sight);
  };
}
