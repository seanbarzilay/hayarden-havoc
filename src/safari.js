import {Ms as Shape, br as ShapeGeometry, dt as Point, Le as Geometry, se as Attribute,
  de as Mesh, Ar as Standard, Be as Group, Zt as Color, Bn as Box,
  lr as Instances} from "./three.js";
import {safariMap as map, safariSites, safariRails, populateSafari, paddockSites} from "./safari-map.js";
import {safariFlora} from "./safari-flora.js";
import {createPride} from "./safari-pride.js";
import {createSafariPonds} from "./safari-ponds.js";
import {createSafariZoo,zooSites} from "./safari-zoo.js";
import {createSafariHerds} from "./safari-herds.js";
import {addSafariLandmarks} from "./safari-landmarks.js";
import {dressLake} from "./lake.js";
import {reserveGround,weatherRails,herdContact} from "./reserve-surfaces.js";
import {dressLawn} from "./grass.js";

function land(parent,points,holes,y,material,scale){
  const loop=p=>new Shape(p.map(([x,z])=>new Point(x,-z)));
  const shape=loop(points);
  shape.holes=holes.map(loop);
  const g=new ShapeGeometry(shape);
  g.rotateX(-Math.PI/2);
  const uv=g.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)/scale,uv.getY(j)/scale);
  const mesh=new Mesh(g,material);
  mesh.position.y=y;mesh.receiveShadow=true;
  parent.add(mesh);
}

// Continuous ribbons use world-space textures at junctions. Two narrow dirt
// shoulders flank the game drive. Animal paths share the same dusty surface.
function drives(root,materials,compact){
  const trails={pos:[],uv:[],cross:[],ix:[]},paved={pos:[],uv:[],cross:[],ix:[]};
  function strip(target,points,width,scale){
    const {pos,uv,ix}=target,closed=points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1];
    for(let j=0;j<points.length;j++){
      const [x,z]=points[j],a=points[j-1]||(closed?points.at(-2):points[j]),b=points[j+1]||(closed?points[1]:points[j]);
      const dx=b[0]-a[0],dz=b[1]-a[1],r=width*.5/(Math.hypot(dx,dz)||1);
      const k=pos.length/3;
      for(const sign of [-1,1]){
        const u=x+sign*dz*r,v=z-sign*dx*r;
        pos.push(u,0,v);uv.push(u/scale,-v/scale);
        target.cross.push(sign*width*.5,width*.5);
      }
      if(j)ix.push(k-2,k,k-1,k-1,k,k+1);
    }
  }
  for(const {points,width,kind} of map.paths){
    if(kind==="service")strip(paved,points,width,6.7);
    strip(trails,points,width+(kind==="service"?.82:0),3.8);
  }
  for(const [batch,mode,y] of [[trails,"shoulder",.093],[paved,"drive",.099]]){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(batch.pos,3));
    g.setAttribute("uv",new Attribute(batch.uv,2));
    g.setAttribute("crossRoad",new Attribute(batch.cross,2));
    g.setIndex(batch.ix);g.computeVertexNormals();
    const mesh=new Mesh(g,reserveGround(materials,mode,compact));
    mesh.position.y=y;mesh.receiveShadow=true;root.add(mesh);
  }
}

function paddocks(root,noise){
  const members=[],pose=new Group(),tint=new Color();
  function timber(x,y,z,yaw,w,h,d,color){
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.y=yaw;
    pose.updateMatrix();members.push([pose.matrix.clone(),color]);
  }
  for(const {x,z,yaw,length} of safariRails){
    const count=Math.ceil(length/3.5),step=length/count,dx=Math.sin(yaw),dz=Math.cos(yaw);
    for(let k=0;k<=count;k++){
      const f=k*step-length/2;
      timber(x+dx*f,.58,z+dz*f,yaw,.15,1.13,.15,0x70523a);
      if(k===count)continue;
      for(const y of [.48,.9]){
        const t=f+.5*step;
        timber(x+t*dx,y,z+t*dz,yaw,.095,.11,step,0x947454);
      }
    }
  }
  for(const points of map.buildings){
    const [x,z]=points[0],[u,v]=points[1],[a,b]=points[2];
    const yaw=Math.atan2(u-x,v-z),w=Math.hypot(u-a,v-b),d=Math.hypot(x-u,z-v);
    for(const [y,h,extra,c] of [[1.6,3.2,0,0xb89669],[3.37,.31,1,0x496251]])
      timber((x+a)/2,y,(z+b)/2,yaw,w+extra,h,d+extra,c);
  }
  const fence=new Instances(new Box(),new Standard({roughness:.89}),members.length);
  members.forEach(([matrix,color],j)=>{fence.setMatrixAt(j,matrix);fence.setColorAt(j,tint.setHex(color));});
  weatherRails(fence.material,noise);
  fence.layers.enable(1);
  fence.receiveShadow=fence.castShadow=true;root.add(fence);
}

export function createSafari(scene,compact,courts,posts,materials){
  const sites=populateSafari(courts,posts,zooSites);
  const root=new Group();
  root.name="Ramat Gan Safari";
  root.visible=false;
  scene.add(root);
  let animate;
  function prepare(){
    const {turf,noise,wind,rain}=materials;
    const dry=new Standard({map:turf.map,normalMap:turf.normalMap,color:0xffdb91,roughness:.98});
    dressLawn(dry,noise);
    land(root,map.boundary,map.lakes,.082,dry,5);
    const sand=reserveGround(materials,"sand",compact);
    for(const site of map.exhibits)if(site.sand)land(root,site.points,[],.088,sand,4.15);
    for(const lake of map.lakes){
      const pond=new Standard({color:0x417972,roughness:.32,metalness:.1,envMapIntensity:.55});
      dressLake(pond,wind,noise,{lake,islands:[]},rain);
      land(root,lake,[],.035,pond,1);
    }
    drives(root,materials,compact);
    paddocks(root,noise);
    const updatePlants=safariFlora(root,sites.flora.concat(paddockSites(courts)),compact);
    const updateHerds=createSafariHerds(root,sites.herds,compact,herdContact(root,sites.herds.length));
    const updatePride=createPride(root,sites.pride,compact);
    const updatePonds=createSafariPonds(root,compact);
    const updateZoo=createSafariZoo(root,compact);
    const updateSites=addSafariLandmarks(root,safariSites,compact);
    return (eye,time,reduced,dog)=>{
      const night=!!scene.userData.night;
      updatePlants(eye,time,reduced,night);
      updateHerds(eye,time,reduced,dog);
      updatePride(eye,time,reduced,dog);
      updatePonds(eye,time,reduced,dog);
      updateZoo(eye,time,reduced,dog);
      updateSites(eye,night);
    };
  }
  return (eye,time,reduced,dog)=>{
    root.visible=eye.z>630 && eye.x<660 && eye.x> -1450;
    if(!root.visible)return;
    animate??=prepare();
    animate(eye,time,reduced,dog);
  };
}
