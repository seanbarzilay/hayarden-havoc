// Metres in the same east (+x), south (+z) grid as district-roads.
// Cruise speed and mean headway are per street class, not per OSM way.
const classes={
  primary:[12.2,44],secondary:[10.9,48],tertiary:[9.1,57],
  residential:[6.9,84],unclassified:[6.3,95],road:[6.3,95],living_street:[4.2,122]
};
const {abs,min,max,ceil,hypot}=Math;
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

// A curbside car takes up nearly two metres on each side of a narrow
// street. Allow a single stream through such blocks to avoid a stand-off.
function hasParking(map,road){
  for(let j=1;j<road.points.length;j++){
    const a=road.points[j-1],b=road.points[j],length=distance(a,b);
    for(let s=0;s<length;s+=4){
      const [x,z]=mix(a,b,s/length);
      if(map.obstacle(x,z,2.34,true)?.kind==="parked")return true;
    }
  }
  return false;
}

function graph(map){
  const nodes=new Map(),edges=[];
  function node(p){
    const id=p[0]+","+p[1];
    if(!nodes.has(id))nodes.set(id,{p,incoming:[],outgoing:[]});
    return nodes.get(id);
  }
  function link(a,b,road,offset){
    const length=distance(a.p,b.p);
    if(length<.01||a.outgoing.some(e=>e.b===b))return;
    const dx=(b.p[0]-a.p[0])/length,dz=(b.p[1]-a.p[1])/length;
    const edge={a,b,dx,dz,length,road,offset};
    a.outgoing.push(edge);b.incoming.push(edge);edges.push(edge);
  }
  for(const road of map.roads){
    const {points,width,kind}=road;
    if(!classes[kind]||width<5.4||points.length<2)continue;
    const loop=distance(points[0],points.at(-1))<.01;
    // map/import.py encodes one-way carriageways as 6.4 m in way order.
    // The small closed roundabouts also retain their circulation direction.
    const parked=width>=7&&hasParking(map,road);
    const single=loop||width===6.4||width<6||parked;
    const offset=parked?min(.36,width/2-3.26):loop?.56:single?.84:min(1.54,width*.21);
    for(let j=1;j<points.length;j++){
      const a=node(points[j-1]),b=node(points[j]);
      link(a,b,road,offset);
      if(!single)link(b,a,road,offset);
    }
  }

  // Match each inlet to at most one outlet. Through movements win over
  // turns, especially through a long street split at every side road.
  for(const {incoming,outgoing} of nodes.values()){
    const options=[];
    for(const a of incoming)for(const b of outgoing){
      const dot=a.dx*b.dx+a.dz*b.dz;
      if(dot<-.38||a.a===b.b)continue;
      const same=a.road.name&&a.road.name===b.road.name;
      const score=dot+(a.road===b.road?.66:same?.48:0)+(a.road.kind===b.road.kind?.15:0);
      options.push({a,b,score});
    }
    options.sort((a,b)=>b.score-a.score);
    for(const {a,b} of options){
      if(a.next||b.prev)continue;
      a.next=b;b.prev=a;
    }
  }
  return edges;
}

// Intersect the offset tangents at each corner, then cut the miter back
// with a quadratic arc. Limit each cut on short roundabout segments.
function curve(chain,closed){
  const points=[];
  const start=e=>[e.a.p[0]-e.dz*e.offset,e.a.p[1]+e.dx*e.offset];
  const end=e=>[e.b.p[0]-e.dz*e.offset,e.b.p[1]+e.dx*e.offset];
  if(!closed)points.push(start(chain[0]));
  for(const a of chain){
    const b=a.next;
    if(!b){points.push(end(a));break;}
    const p=a.b.p,dot=a.dx*b.dx+a.dz*b.dz,offset=(a.offset+b.offset)/(2+2*dot);
    const mid=[p[0]-(a.dz+b.dz)*offset,p[1]+(a.dx+b.dx)*offset];
    if(dot>.997&&abs(a.offset-b.offset)<.01){points.push(mid);continue;}
    const cut=min(5.6,1.5+4.1*(1-dot)+4*abs(a.offset-b.offset));
    const enter=mix(end(a),start(a),min(.42,cut/a.length));
    const leave=mix(start(b),end(b),min(.42,cut/b.length));
    const steps=max(2,ceil(Math.acos(min(1,dot))/.19));
    for(let j=0;j<=steps;j++){
      const t=j/steps;
      points.push(mix(mix(enter,mid,t),mix(mid,leave,t),t));
    }
  }
  if(closed)points.push(points[0]);
  return points;
}

// Check the lane against the road and static objects. Include the
// overhang at bends, where the bumpers swing outside the centre path.
function clear(map,x,z,dx,dz,w){
  return !map.obstacle(x,z,w)&&!map.built(x,z,w)&&
    map.height(x-dz*w,z+dx*w)===.103&&map.height(x+dz*w,z-dx*w)===.103;
}

function fitsBus(map,points){
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[u,v]=points[j],length=hypot(u-x,v-z);
    const dx=(u-x)/length,dz=(v-z)/length;
    for(const d of [-4.75,0,4.75]){
      if(!clear(map,x+dx*d,z+dz*d,dx,dz,1.3)||!clear(map,u+dx*d,v+dz*d,dx,dz,1.3))return false;
    }
  }
  return true;
}

export function districtLanes(map){
  const edges=graph(map),lanes=[];
  function follow(first){
    if(first.used)return;
    const chain=[];
    let edge=first,total=0,seconds=0,traffic=0,longest=first;
    while(edge&&!edge.used){
      const [speed,spacing]=classes[edge.road.kind];
      edge.used=true;
      chain.push(edge);total+=edge.length;
      seconds+=edge.length/speed;traffic+=edge.length/spacing;
      if(edge.length>longest.length)longest=edge;
      edge=edge.next;
    }
    if(total<42)return;
    const closed=edge===first;
    const path=curve(chain,closed);
    const {name,kind}=longest.road;
    const cruise=total/seconds,spacing=total/traffic;
    const main=cruise>=8.45&&!closed;
    let points=[],length=0;
    function flush(){
      const circuit=closed&&length>0&&points[0]===points.at(-1);
      if(!circuit){
        // End before a T-junction or a clip edge so the car doesn't sit
        // across another lane when it leaves the simulation.
        const first=points[0],last=points.at(-1);
        while(points.length>1&&distance(points[0],first)<6){
          length-=distance(points[0],points[1]);points.shift();
        }
        while(points.length>1&&distance(points.at(-1),last)<6){
          length-=distance(points.at(-1),points.at(-2));points.pop();
        }
      }
      if(length>=42){
        const speed=circuit?min(cruise,Math.sqrt(length*.36)):cruise;
        const bus=main&&length>105&&fitsBus(map,points);
        lanes.push({name,kind,speed,spacing,points,bus,closed:circuit});
      }
      points=[];length=0;
    }
    // Even a mapped roadway can cross a battle court or a building spur.
    // Keep both clear parts if a route has to break mid-block.
    for(let i=0;i<path.length;i++){
      const b=path[i],a=path[i-1]||b;
      const run=distance(a,b);
      const steps=max(1,ceil(run/2));
      const dx=run?(b[0]-a[0])/run:0,dz=run?(b[1]-a[1])/run:0;
      for(let j=1;j<=steps;j++){
        const p=j===steps?b:mix(a,b,j/steps),[x,z]=p;
        const onBend=j===steps||j===1;
        if(!clear(map,x,z,dx,dz,1.13)||onBend&&(
          !clear(map,x-2.25*dx,z-2.25*dz,dx,dz,1.09)||
          !clear(map,x+2.25*dx,z+2.25*dz,dx,dz,1.09)||
          j===1&&!clear(map,a[0]-2.25*dx,a[1]-2.25*dz,dx,dz,1.09))){
          flush();continue;
        }
        if(points.length)length+=distance(points.at(-1),p);
        points.push(p);
      }
    }
    flush();
  }
  // Process genuine starts first. Only complete cycles will remain.
  for(const edge of edges)if(!edge.prev)follow(edge);
  for(const edge of edges)follow(edge);
  return lanes;
}
