import {safariMap,safariPlaces,safariLookouts} from "./safari-map.js";

// Follow the Safari drive (OSM relation 20742974) from the ticket booths,
// past the western herds and around Lion Range, returning via the exit road.
// Skip the optional zoo bypass and the keeper access roads.
const inbound=[1009999312,488333577,488333576,89163642,89163644];
const outbound=[1003998584,34248169,37557602,37557691,37557663,1004172336,488333578,1009999313];
const same=([x,z],[a,b])=>x===a&&z===b;
const length=([x,z],[a,b])=>Math.hypot(x-a,z-b);
const mix=([x,z],[a,b],t)=>[x+t*(a-x),z+t*(b-z)];

function route(){
  const roads=new Map(safariMap.paths.filter(p=>p.width===6.6).map(p=>[p.id,p.points]));
  const points=[];
  function append(p){
    if(points.length&&!same(points.at(-1),p[0]))throw new Error("Disconnected Safari drive");
    points.push(...p.slice(points.length?1:0));
  }
  for(const id of inbound)append(roads.get(id));
  // The roundabout way is stored clockwise. Take the first exit to the
  // right, counterclockwise in the local east/south coordinate system.
  const circle=roads.get(1003998583);
  const entry=circle.findIndex(p=>same(p,points.at(-1)));
  const exit=circle.findIndex(p=>same(p,roads.get(outbound[0])[0]));
  append(circle.slice(exit,entry+1).reverse());
  for(const id of outbound)append(roads.get(id));
  return points;
}

function lane(road){
  // Resample in metres before smoothing. The survey ranges from 85 cm
  // between roundabout nodes to over 200 m between straightaway nodes.
  let samples=[road[0]],next=1;
  for(let i=1;i<road.length;i++){
    const a=road[i-1],b=road[i],span=length(a,b);
    for(;next<span;next++)samples.push(mix(a,b,next/span));
    next-=span;
  }
  if(next>.5)samples.pop();
  samples.push(road.at(-1));

  // Round off the corners and the two junctions at the roundabout. Three
  // short symmetric passes maintain a tangent through each road seam.
  for(let pass=0;pass<3;pass++)samples=samples.map((p,i)=>{
    const n=Math.min(i,samples.length-1-i,4);
    let x=0,z=0;
    for(let k=i-n;k<=i+n;k++){
      x+=samples[k][0];z+=samples[k][1];
    }
    return [x/(2*n+1),z/(2*n+1)];
  });

  const stops=[...safariPlaces,...safariLookouts].filter(([,x,z])=>samples.some(([a,b])=>(a-x)**2+(b-z)**2<1));
  const centers=samples.map(([x,z],i)=>{
    // Tourist traffic steers wide around the three arrivals directly on
    // the drive. Fade that extra offset across the adjacent 25 m of road.
    const a=samples[Math.max(0,i-3)],b=samples[Math.min(i+3,samples.length-1)];
    const dx=b[0]-a[0],dz=b[1]-a[1];
    let nearest=Infinity;
    for(const [,u,v] of stops)nearest=Math.min(nearest,(x-u)**2+(z-v)**2);
    const extra=Math.exp(-nearest/420);
    const shift=(.42+1.43*extra)/Math.hypot(dx,dz);
    return [x-dz*shift,z+dx*shift];
  });
  // Reserve three metres for the vehicle overhang at each end. Thin
  // straightaways while retaining the one-metre samples at tight turns.
  const points=[centers[3]];
  const last=centers.length-4;
  for(let i=3;i<last;){
    let j=i+1;
    while(j<last&&j-i<8){
      const [x,z]=centers[j],mid=mix(centers[i],centers[j+1],(j-i)/(j+1-i));
      if((x-mid[0])**2+(z-mid[1])**2>.005**2)break;
      j++;
    }
    points.push(centers[j]);
    i=j;
  }
  return points;
}

export function safariLanes(){
  return [{points:lane(route()),speed:5,spacing:55,loop:false}];
}
