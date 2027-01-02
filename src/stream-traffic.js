// Distance along a directed road, in metres. Sampling by arclength keeps
// speed independent of how densely the street survey sampled a bend.
export function drivingRoute(lane) {
  const {points}=lane, arc=new Float64Array(points.length);
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i];
    arc[i]=arc[i-1]+Math.hypot(u-x,v-z);
  }
  const length=arc.at(-1);
  function pose(s,out){
    let lo=0,hi=arc.length-1;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(arc[mid]<=s)lo=mid;
      else hi=mid;
    }
    const [x,z]=points[lo],[u,v]=points[hi],d=arc[hi]-arc[lo];
    out.dx=(u-x)/d;out.dz=(v-z)/d;
    out.x=x+out.dx*(s-arc[lo]);out.z=z+out.dz*(s-arc[lo]);
  }
  return {...lane,length,pose,vehicles:[],crossings:[],stops:[]};
}

export function trafficDepot(){
  return {pool:true,axis:"z",bounds:[-10000,10000],length:1,vehicles:[],crossings:[],stops:[],
    distanceAt:()=>0,pose:(_,p)=>{p.x=p.z=9999;p.dx=0;p.dz=1}};
}

// Only streamed drivers need to negotiate crossings with the fixed
// traffic network. Build a conservative rectangle once per simulation
// step. Keep vehicle order intact for the arrival-time tie breaker.
const crossingReach=24;
export function crossingChecks(vehicles){
  const streamed=[],candidates=[];
  let west,east,north,south;
  const inside=({x,z})=>x>=west && x<=east && z>=north && z<=south;
  return {
    refresh(){
      streamed.length=candidates.length=0;
      west=north=Infinity;
      east=south=-Infinity;
      for(const v of vehicles)if(v.streamed&&!v.idle){
        streamed.push(v);
        west=Math.min(west,v.pose.x-crossingReach);
        east=Math.max(east,v.pose.x+crossingReach);
        north=Math.min(north,v.pose.z-crossingReach);
        south=Math.max(south,v.pose.z+crossingReach);
      }
      if(streamed.length)for(const v of vehicles)if(!v.idle&&inside(v.pose))candidates.push(v);
    },
    gap(v){
      if(!inside(v.pose))return Infinity;
      return crossingGap(v,v.streamed?candidates:streamed);
    }
  };
}

// Give way to crossing traffic. Compare arrival times at the intersection
// of the two headings. Once a driver has entered, let them clear it first.
export function crossingGap(car,traffic){
  const p=car.pose;
  let gap=Infinity;
  for(const other of traffic){
    if(other.route===car.route||other.idle)continue;
    const q=other.pose,x=q.x-p.x,z=q.z-p.z;
    if(Math.abs(x)>crossingReach||Math.abs(z)>crossingReach)continue;
    const cross=p.dx*q.dz-p.dz*q.dx;
    if(Math.abs(cross)<.24)continue;
    const ahead=(x*q.dz-z*q.dx)/cross,across=(x*p.dz-z*p.dx)/cross;
    const a=ahead-car.halfLength-other.halfWidth/Math.abs(cross);
    const b=across-other.halfLength-car.halfWidth/Math.abs(cross);
    if(a<0||a>18||b< -2*(other.halfLength+car.halfWidth/Math.abs(cross)))continue;
    if(b>0){
      if(other.speed<.3)continue;
      const delta=b/other.speed-a/Math.max(car.speed,2);
      if(delta>.15||Math.abs(delta)<=.15&&other.voice>car.voice)continue;
    }
    gap=Math.min(gap,Math.max(0,a-.85));
  }
  return gap;
}

// Long-distance traffic advances on a timetable. Only nearby drivers need
// meshes, wheels, damage, sound and collision checks. Keep actor references
// stable for the light, jump and damage systems, including during fast travel.
export function streamTraffic(lanes,depot,vehicles,place){
  const pool=depot.vehicles.splice(0),slots=[],probe={};
  let time=0,next=0,lastX=Infinity,lastZ=Infinity;
  lanes.forEach((lane,i)=>{
    const route=drivingRoute(lane);
    const n=Math.max(1,Math.round(route.length/(lane.spacing*.68)));
    const buses=lane.bus?Math.max(1,Math.round(route.length/173)):0;
    for(let j=0;j<n;j++){
      const bus=Math.floor((j+1)*buses/n)>Math.floor(j*buses/n);
      const start=route.length*(j+(i*.618034+.37)%1)/n;
      slots.push({route,bus,start,origin:start,car:null});
    }
  });
  function park(v){
    const slot=v.slot;
    if(slot){
      slot.origin=v.distance-time*v.cruise;
      slot.car=null;
      const lane=v.route.vehicles;
      lane.splice(lane.indexOf(v),1);
    }
    v.served=null;v.dwell=0;
    v.slot=null;v.route=depot;v.idle=true;v.object.visible=false;
    v.lead=null;v.blocked=v.dogAhead=false;
    v.speed=v.nextSpeed=v.distance=v.nextDistance=v.honkLeft=v.jamFor=0;
    place(v);
  }
  function reset(){
    for(const v of pool)park(v);
    for(const s of slots)s.origin=s.start;
    time=next=0;lastX=Infinity;
  }
  function clear(v,p,dog){
    const x=dog.x-p.x,z=dog.z-p.z;
    if(Math.abs(x*p.dx+z*p.dz)<v.halfLength+2 && Math.abs(x*p.dz-z*p.dx)<v.halfWidth+1)return false;
    for(const other of vehicles){
      if(other===v||other.idle)continue;
      const q=other.pose,x=q.x-p.x,z=q.z-p.z;
      if(Math.abs(x)>14||Math.abs(z)>14)continue;
      const side=Math.abs(p.dx*q.dz-p.dz*q.dx);
      if(Math.abs(x*p.dz-z*p.dx)<v.halfWidth+other.halfWidth+side*other.halfLength+.1&&
        Math.abs(x*p.dx+z*p.dz)<v.halfLength+other.halfLength+2)return false;
    }
    return true;
  }
  function tick(dt,dog){
    time+=dt;
    const jump=(dog.x-lastX)**2+(dog.z-lastZ)**2>24**2;
    if(time<next&&!jump)return;
    next=time+.24;lastX=dog.x;lastZ=dog.z;
    for(const v of pool)if(!v.idle&&!v.stage&&!v.wear&&
      (v.pose.x-lastX)**2+(v.pose.z-lastZ)**2>117**2)park(v);
    const close=[];
    for(const s of slots){
      if(s.car)continue;
      const r=s.route;
      const at=(s.origin+time*r.speed)%r.length;
      r.pose(at,probe);
      const d=(probe.x-lastX)**2+(probe.z-lastZ)**2;
      if(d>101**2||!jump&&d<95**2&&at>r.speed*.3)continue;
      close.push({s,at,d});
    }
    close.sort((a,b)=>a.d-b.d);
    for(const {s,at} of close){
      const v=pool.find(v=>v.idle&&v.bus===s.bus);
      if(!v)continue;
      s.route.pose(at,probe);
      if(!clear(v,probe,dog))continue;
      v.slot=s;s.car=v;v.route=s.route;v.route.vehicles.push(v);
      v.distance=v.nextDistance=at;
      v.cruise=v.speed=v.nextSpeed=v.route.speed;
      v.idle=false;v.object.visible=true;
      place(v);
    }
  }
  function canWrap(v,dog){
    v.route.pose(0,probe);
    return clear(v,probe,dog);
  }
  return {tick,reset,canWrap};
}

// Project shelters onto the lane on their side of the road. Pull up with
// the front door beside the shelter and avoid back-to-back stops.
export function shelterStops(points,shelters){
  let at=0;
  const stops=[];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],len=Math.hypot(u-x,v-z);
    const dx=(u-x)/len,dz=(v-z)/len;
    for(const p of shelters){
      const a=p.x-x,b=p.z-z;
      if(Math.abs(a)>len+9||Math.abs(b)>len+9)continue;
      const side=b*dx-a*dz,along=a*dx+b*dz;
      if(side>1.5&&side<9&&along>=0&&along<len)stops.push(at+along-3.35);
    }
    at+=len;
  }
  return stops.sort((a,b)=>a-b).filter((s,i,a)=>s>17&&s<at-17&&(!i||s-a[i-1]>40));
}

export function busGap(bus,dt){
  const stops=bus.route.shelters;
  if(!stops?.length)return Infinity;
  const next=stops.find(at=>at>=bus.distance-.02&&at!==bus.served);
  if(next===undefined)return Infinity;
  const gap=next-bus.distance;
  if(gap>.08)return gap;
  bus.dwell=(bus.dwell??0)+dt;
  if(bus.dwell>=2.6){
    bus.served=next;
    bus.dwell=0;
  }
  return 0;
}
