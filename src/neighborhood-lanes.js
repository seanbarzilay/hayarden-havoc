const distance=([x,z],[u,v])=>Math.hypot(u-x,v-z);

// Trim in metres, even where the survey puts several nodes in a junction.
function trim(points,metres){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],length=distance(a,b);
    if(length>metres){
      const t=metres/length;
      return [[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],...points.slice(i)];
    }
    metres-=length;
  }
  return [];
}

function rightLane(path,offset){
  // East is +X and south is +Z. Intersect the offset segments at bends
  // so even the long diagonal blocks keep their full lane separation.
  const normals=path.slice(1).map(([x,z],i)=>{
    const [u,v]=path[i],length=Math.hypot(x-u,z-v);
    return [(v-z)/length,(x-u)/length];
  });
  const lane=path.map(([x,z],i)=>{
    const [a,b]=normals[i-1]??normals[0],[c,d]=normals[i]??normals.at(-1);
    const k=offset/(1+a*c+b*d);
    return [x+k*(a+c),z+k*(b+d)];
  });
  // Steering follows each segment's heading. Round the sharper corners
  // with short quadratic arcs, leaving long straight blocks untouched.
  const points=[lane[0]];
  for(let i=1;i<lane.length-1;i++){
    const [a,b]=normals[i-1],[c,d]=normals[i],p=lane[i];
    const angle=Math.acos(Math.min(1,a*c+b*d));
    if(angle<.12){points.push(p);continue;}
    const cut=Math.min(4,.4*distance(lane[i-1],p),.4*distance(p,lane[i+1]));
    const steps=Math.ceil(angle/.12);
    for(let j=0;j<=steps;j++){
      const t=j/steps,u=cut*(1-t)**2,v=cut*t*t;
      points.push([p[0]-b*u+d*v,p[1]+a*u-c*v]);
    }
  }
  points.push(lane.at(-1));
  return points;
}

export function neighborhoodLanes(roads){
  const lanes=[];
  // Only the playable stretches left open by createTraffic and nationalTraffic.
  // Node slices are in way order, before trimming both ends for cross traffic.
  function add(id,{nodes=[],via,start=9,end=9,dir=0,offset=1.35,speed=6,spacing=58}={}){
    const road=roads.find(r=>r.id===id);
    if(!road)return;
    const section=road.points.slice(...nodes);
    if(via){
      const next=roads.find(r=>r.id===via);
      if(!next||distance(section.at(-1),next.points[0])>.01)return;
      section.push(...next.points.slice(1));
    }
    const path=section.filter((p,i,a)=>!i||distance(p,a[i-1])>.01);
    const center=trim(trim(path,start).reverse(),end).reverse();
    if(center.length<2)return;
    for(const side of dir?[dir]:[1,-1]){
      const points=rightLane(side===1?center:center.slice().reverse(),offset);
      lanes.push({points,speed,spacing,loop:false});
    }
  }

  // North of Rotenberg. Stop Metula at Mishmar HaYarden.
  add(189510895); // Yud Alef BeAdar
  add(189510892); // Nahala
  add(744820653,{start:68,end:22,dir:1,offset:.7}); // Tel Hai above Harod
  add(59327091); // Mishmar HaYarden
  add(59327064,{nodes:[0,6],dir:1,offset:.8,speed:5}); // Tight bend on Metula
  add(59327057,{nodes:[0,3]}); // Rosh Pina, west arm

  // Western approaches. Dayan traffic already runs east of x = -304.
  add(155506407,{nodes:[2],speed:7.5,spacing:48}); // HaRoe
  add(157512669,{nodes:[0,7],end:36,speed:7.5,spacing:48}); // Moshe Dayan
  add(157512671,{start:16,end:16,dir:1,offset:1}); // Rotenberg, parking on the north curb
  add(157512665,{via:220314357}); // Even Sapir
  add(843240985,{end:15,dir:1,offset:.7}); // Sderot HaKongress
  add(40052357,{nodes:[-4]}); // Sarah Aaronsohn, south arm

  // Gan HaEm has parking on both curbs. Keep one stream close to the
  // centre, and use the open east curb on northbound HaAliya HaShlishit.
  add(43888247,{nodes:[4,8],dir:1,offset:.45,speed:5});
  add(43888244,{nodes:[2,5],dir:1,offset:.35,speed:5}); // Harari
  add(43888245,{via:430430511,dir:1,offset:1.1});
  add(43888246,{dir:-1,offset:1.1}); // Stop, parking on the east curb

  // Aluf David's northern arm ends at Yair. The shorter National Park
  // copy of this way contains only the southern arm.
  add(45668055,{nodes:[17,27],start:13,end:13,speed:7.4,spacing:48});
  add(59327089,{end:13,dir:1,offset:.85}); // Malachi
  add(59327076,{dir:-1,offset:1.1}); // Hagai and Yirmiyahu have west-side parking
  add(59327073,{dir:1,offset:1.1});

  // National Park side streets and the separate approach carriageways.
  add(81812037); // Zecharya
  add(81812040); // Yehezkel
  add(81812042); // Ovadya
  add(81812044); // Hoshea
  add(1252559096); // Shaul Swiri
  add(1252763461,{nodes:[0,-1],offset:1.65,speed:7,spacing:52}); // Aluf Yitzhak Hofi
  add(1252763462); // Hofi link
  add(59327053,{nodes:[1,3]}); // Nesiey Israel
  for(const id of [1252763463,1252763464,1102882823,1102882824])
    add(id,{dir:1,offset:.45,start:20,end:20}); // Zalman Shazar and Ahad HaAm
  return lanes;
}
