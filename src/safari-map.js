// Local metre coordinates. The outlines and roads are OpenStreetMap data
// (see map/README.md). Viewpoints, planting, herds and encounters are staged.
import data from "../map/safari.json" with {type:"json"};
export const safariMap=data;
export const safariPlaces=[
  ["Ramat Gan Safari",83.35,998.1,.46],
  ["Zebra crossing",142,1119,1.22],
  ["Watering hole",-140,1435,.12],
  ["Safari visitor centre",-516.13,1637.59,-.165],
  ["Giraffe lookout",-346,1808,.08],
  ["Antelope meadow",-290,1684,.16],
  ["Rhino trail",-861,1794,-.5],
  ["Western savanna",-1018,1583,1.18],
  ["Kofer pond",-528,2052,-.04]
];
export const safariSites=[
  ["gate",97.5,1026.65,.46],["gate",-519.1,1655.3,.02],
  ["shelter",-155,1433,.4],["shelter",-360,1816,.56],["shelter",-874,1807,-.5],
  ["shelter",60,1340,.3],["shelter",-546,2055,.8],["shelter",-1005,1566,.1],
  ["kiosk",-532,1668,-.3],["kiosk",-502,1787,1.7],["kiosk",-441,1851,-.4],
  ["sign",95,1009,0],["sign",153,1119,0],["sign",-280,1677,0],
  ["sign",-117,1723,2.1],["sign",-322,1740,.12],["sign",-35,2005,-.7]
].map(([kind,x,z,yaw])=>({kind,x,z,yaw}));

const {min,max,floor,cos,sin}=Math;
function grid(){
  const cells=new Map(),empty=[];
  const key=(x,z)=>floor(x/20)+4096*floor(z/20);
  return {
    put(q,x,z,u,v,r){
      for(let i=floor((min(x,u)-r)/20);i<=floor((max(x,u)+r)/20);i++)
        for(let j=floor((min(z,v)-r)/20);j<=floor((max(z,v)+r)/20);j++){
          const k=i+j*4096;
          if(!cells.has(k))cells.set(k,[]);
          cells.get(k).push(q);
        }
    },
    get:(x,z)=>cells.get(key(x,z))||empty
  };
}
function inside(p,x,z){
  let hit=false;
  for(let j=0,k=p.length-1;j<p.length;k=j++){
    const a=p[j],b=p[k];
    if((a[1]>z)!==(b[1]>z) && x<a[0]+(z-a[1])*(b[0]-a[0])/(b[1]-a[1]))hit=!hit;
  }
  return hit;
}
function dist2(x,z,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],u=x-a[0],v=z-a[1];
  const f=max(0,min(1,(u*dx+v*dz)/(dx*dx+dz*dz||1)));
  return (u-dx*f)**2+(v-dz*f)**2;
}
const roads=grid();
let objects;
for(const {points,width} of data.paths){
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],r=width/2;
    roads.put({a,b,r},...a,...b,r+6);
  }
}
function road(x,z,margin=0){
  for(const {a,b,r} of roads.get(x,z))if(dist2(x,z,a,b)<(r+margin)**2)return true;
  return false;
}
export function inSafari(x,z){
  return z>880&&z<2290&&x>-1130&&x<340&&(inside(data.boundary,x,z)||road(x,z,1.1));
}
export function safariWater(x,z,margin=0){
  if(z<1440-margin || z>2092+margin || x< -547-margin || x> -89+margin)return false;
  for(const p of data.lakes){
    const wet=inside(p,x,z);
    if(margin && wet===(margin<0)){
      for(let i=1;i<p.length;i++)if(dist2(x,z,p[i-1],p[i])<margin*margin)return !wet;
    }
    if(wet)return true;
  }
  return false;
}
export function safariHeight(x,z){
  if(!inSafari(x,z))return 0;
  if((x-24)**2+(z-2102)**2<=256 || (x+349)**2+(z-1760)**2<=256)return .1;
  return road(x,z)?.099:safariWater(x,z)?.035:.082;
}
function post(x,z,width,depth=width,yaw=0,rail=false){
  objects.put({x,z,width,depth,rail,s:sin(yaw),c:cos(yaw)},x,z,x,z,max(width,depth)*1.5+4);
}
// Leave 1.5 m open at either end of each rail for pedestrian access.
export const safariRails=[];
for(const exhibit of data.exhibits){
  if(["The Lions","Elephants","Wildlife Veterinary Hospital"].includes(exhibit.name))continue;
  const p=exhibit.points;
  for(let j=1;j<p.length;j++){
    const [x,z]=p[j-1],[u,v]=p[j],dx=u-x,dz=v-z,length=Math.hypot(dx,dz);
    if(length<6)continue;
    safariRails.push({x:(x+u)/2,z:(z+v)/2,yaw:Math.atan2(dx,dz),length:length-3});
  }
}

function resetObjects(){
  objects=grid();
  for(const {x,z,length,yaw} of safariRails)post(x,z,.08,length/2+.075,yaw,true);
  for(const {kind,x,z,yaw} of safariSites){
    const part=(u,v,w,d=w)=>post(x+u*cos(yaw)+v*sin(yaw),z-u*sin(yaw)+v*cos(yaw),w/2,d/2,yaw);
    if(kind==="gate"){
      for(const side of [-1,1]){part(side*5.25,0,1.2,2);part(side*8.6,0,4);}
      part(7.5,-3.65,2);
    }else if(kind==="kiosk"){part(0,0,4,3.4);part(3.65,0,2.1,1.7);}
    else if(kind==="shelter"){
      part(0,1.45,4.8,.15);part(0,-.95,2.6,.54);
      for(const side of [-1,1])part(side*2.4,-1.45,.3);
    }else part(0,0,.48);
  }
}
resetObjects();
function touches(q,x,z,r){
  const u=x-q.x,v=z-q.z;
  return Math.abs(u*q.c-v*q.s)<q.width+r && Math.abs(u*q.s+v*q.c)<q.depth+r;
}
export function nearSafariRail(x,z,r){
  return z>920 && objects.get(x,z).some(q=>q.rail&&touches(q,x,z,r));
}
export function safariBlocked(x,z,r,overRail=false){
  if(z<920)return false;
  for(const q of objects.get(x,z)){
    if(overRail&&q.rail)continue;
    if(touches(q,x,z,r))return true;
  }
  for(const p of data.buildings)if(inside(p,x,z))return true;
  return false;
}

// Seed all scenery together so travel, combat, and rendering agree before
// the first visit. Keep a buffer for the herd's short grazing loops.
export function populateSafari(courts,posts){
  resetObjects();
  let seed=20270103;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const flora=[],herds=[];
  const clear=(x,z,r)=>inside(data.boundary,x,z)&&!safariWater(x,z,r)&&
    !road(x,z,r)&&!safariBlocked(x,z,r)&&
    !courts.some(c=>(x-c.x)**2+(z-c.z)**2<(c.r+r+7)**2)&&
    !posts.some(([u,v])=>(x-u)**2+(z-v)**2<(r+12)**2)&&
    !safariPlaces.some(([,u,v])=>(x-u)**2+(z-v)**2<(r+3)**2);
  for(const [kind,x,z,n] of [
    ["zebra",157,1126,7],["giraffe",-346,1828,4],["giraffe",-285,1848,3],
    ["gazelle",-285,1692,6],["rhino",-868,1807,3],["wildebeest",-1000,1591,7],
    ["gazelle",-140,1427,6],["gazelle",105,1160,5],["zebra",45,1290,6],
    ["wildebeest",62,1572,5],["rhino",106,1645,3],["gazelle",-703,1742,5],
    ["wildebeest",-416,2105,5],["zebra",-268,2113,6],["gazelle",-823,1566,6]
  ]){
    let count=0;
    for(let j=0;j<120&&count<n;j++){
      const a=x+(random()-.5)*28,b=z+(random()-.5)*25;
      if(!clear(a,b,4)||herds.some(h=>(a-h.x)**2+(b-h.z)**2<27))continue;
      herds.push({x:a,z:b,kind});count++;
    }
  }
  function plant(x,z,kind){
    const tree=kind!=="scrub"&&kind!=="reed";
    if(!clear(x,z,tree?1.6:.36)||herds.some(h=>(x-h.x)**2+(z-h.z)**2<19))return;
    if(tree)post(x,z,.25);
    flora.push([x,z,kind,Math.floor(random()*2**31)]);
  }
  for(let i=0;i<4500;i++){
    const x=random()*1465-1127,z=950+random()*1340;
    const zoo=z>1510&&z<1970&&x>-710&&x< -150;
    const grove=sin(x*.034+cos(z*.071))+cos(z*.035+x*.028);
    if(!zoo&&grove<.32&&random()<.68)continue;
    plant(x,z,random()<.56?"scrub":zoo?(random()<.34?"palm":"gum"):random()<.78?"acacia":"gum");
  }
  for(const p of data.lakes){
    for(let j=1;j<p.length;j++){
      const [x,z]=p[j-1],[u,v]=p[j];
      for(let k=0;k<5;k++){
        const t=random();
        plant(x+t*(u-x)+random()*5-2.5,z+t*(v-z)+random()*5-2.5,"reed");
      }
    }
  }
  for(const side of [-1,1])for(let j=0;j<10;j++){
    const z=1039+10*j;
    plant(101+(z-1034)*.48+side*10,z,"palm");
  }
  // Broken belts of trees behind the animals keep the open views from
  // reading as a flat horizon. Leave sunlit gaps between the clumps.
  for(const [x,z] of [[180,1138],[172,1163],[-110,1592],[-162,1603],[-354,1852],
    [-314,1846],[-270,1714],[-302,1722],[-892,1839],[-866,1836],[-965,1603],
    [-973,1631],[-499,2119],[-553,2108],[-491,1681],[-551,1695],[112,1071],[146,1079]]){
    for(let j=0;j<36;j++){
      const a=random()*Math.PI*2,r=random()**.6*19;
      plant(x+cos(a)*r,z+sin(a)*r,j%3?"scrub":j%2?"acacia":"gum");
    }
  }
  return {flora,herds};
}
