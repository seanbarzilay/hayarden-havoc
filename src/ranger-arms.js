import {Sr as Ring,de as Mesh,On as Basic,en as DoubleSide} from "./three.js";

export const rangerArms=[
  {id:"hornbill",name:"Hornbill Hatchet",unlock:5,style:"Deal double damage while a target recovers from attacking or a boss is staggered.",damage:43,cost:19,reach:2.7,cooldown:.88,arc:-.15},
  {id:"impala",name:"Impala Spurs",unlock:8,style:"After a hit, land a stomp within 3 s for triple stomp damage and 25 stamina.",damage:29,cost:16,reach:3.1,cooldown:.63,arc:.61},
  {id:"honeyguide",name:"Honeyguide Flute",unlock:12,style:"Three hits plant nectar for 16 life and 20 stamina. Enter the circle once it turns green after 1.5 s.",damage:34,cost:19,reach:4.1,cooldown:.78,arc:-1},
  {id:"fever",name:"Fever Dart",unlock:16,style:"Mark the nearest target's location. After 0.8 s it explodes for 61 damage within 2.8 m.",damage:38,cost:27,reach:9.1,cooldown:1.32,arc:.955},
  {id:"acacia",name:"Acacia Crown",boss:"giraffe",style:"Hit with a bark to guard for 2 s. Halve the next blow and fire thorns for 58 damage within 4 m.",damage:41,cost:20,reach:3.25,cooldown:.81,arc:-.35},
  {id:"stripe",name:"Stripe Sabres",boss:"zebra",style:"Land cuts while moving to bank up to three stripes. Stop and strike to spend them for +28 damage each.",damage:28,cost:14,reach:2.65,cooldown:.57,arc:-.62}
];

export const rangerColors={hornbill:0xff8733,impala:0x70eafb,honeyguide:0xffda52,fever:0xd8fe6c,acacia:0x8af0a2,stripe:0xc5baff};
export const rangerIcons={
  hornbill:'<path stroke="#ce8554" stroke-width="5" d="m5 36 23-26"/><path fill="#ff8733" d="M11 3Q35 2 36 30L22 19 8 15Z"/><path fill="#ffe8b6" d="M10 9Q31 11 36 30L22 19 8 15Z"/><circle cx="18" cy="9" r="2"/>',
  impala:'<path stroke="#e09548" stroke-width="5" d="m6 34 16-16"/><path fill="#70eafb" d="M19 26Q7 12 26 2Q18 12 24 16Q28 20 38 12Q33 30 19 26"/><path stroke="#fff0c4" stroke-width="3" d="m9 17 14 14"/>',
  honeyguide:'<path fill="#e69026" d="M1 34 31 4 37 10 7 40Z"/><path stroke="#57352b" stroke-width="2.5" d="m12 27 2 2m3-7 2 2m3-7 2 2"/><path fill="#ffda52" d="M16 6 24 1 32 6 32 15 24 20 16 15Z"/><circle cx="24" cy="10" r="4" fill="#fff5b0"/>',
  fever:'<path stroke="#d8fe6c" stroke-width="5" d="m7 33 20-20"/><path fill="#9cbb55" d="M3 36 4 21 17 23 19 37Z"/><path fill="#fff1cd" d="M17 12 38 2 28 23Z"/><path stroke="#494551" stroke-width="3" d="m11 19 10 10"/>',
  acacia:'<path stroke="#cb8451" stroke-width="5" d="M20 37V21"/><path fill="#8af0a2" d="M4 6 13 14 20 1 27 14 36 6 30 25 10 25Z"/><path stroke="#ffcf60" stroke-width="3" d="M8 21H32"/><circle cx="20" cy="16" r="3" fill="#365547"/>',
  stripe:'<path fill="#c5baff" d="M1 3Q21 9 29 30L22 30Q6 20 1 3"/><path fill="#fff9e3" d="M39 3Q19 9 11 30L18 30Q34 20 39 3"/><path stroke="#293145" stroke-width="3" d="m29 11 3 6m-10 0 4 7m-16-13-2 6"/><path stroke="#f6b862" stroke-width="4" d="m6 24 13 9m2 0 13-9"/>'
};

const {PI,sin,cos}=Math,half=PI/2;
const gold=0xe5a244,ink=0x252239,bone=0xfff0d6,walnut=0x95462a;
const blastRadius=2.8,thornsRadius=4,bloomRadius=1.45;

// The common carrier supplies a wrapped bite bar from -.18 to +.18.
// Build out along local Y and keep broad silhouettes in the YZ plane.
export function rangerHead(id,{part,wave,band,profile,rod,bead,tip,hue,arc}){
  const angle=Math.acos(arc);
  const shape=(rows,tint,sides=8)=>part(profile(rows,sides,false),tint,0,0,0,1,1,1);
  const edge=(radius,tint)=>wave.part(new Ring(radius-.021,radius,48,1,half-angle,angle*2),tint,0,.26,0,1,1,1,half);
  edge(1,hue);
  if(id==="hornbill"){
    band(walnut,.413,.042,.51);
    band(gold,.305,.053,.033);
    const bill=[[.39,.015,.017,-.17],[.475,.056,.15,-.046],[.622,.078,.213,-.003],[.718,.038,.166,.082],[.769,.002,.003,.294]];
    shape(bill,hue);
    shape(bill.map(([h,w,d,z])=>[h,w*.85,d*.25,z+d*.8]),bone);
    part(bead,ink,0,.62,-.126,.078,.13,.119);
    for(const side of [-1,1]){
      part(bead,gold,side*.078,.624,-.106,.016,.043,.043);
      part(bead,ink,side*.092,.623,-.106,.01,.023,.023);
    }
    edge(.82,bone);
    for(let i=-3;i<=3;i++){
      const a=angle*i/4;
      wave.part(tip,hue,.7*sin(a),.265,.7*cos(a),.064,.28,.03,half,a);
    }
  }else if(id==="impala"){
    band(walnut,.27,.034,.24);
    band(gold,.34,.072,.046);
    for(const s of [-1,1]){
      const rows=[[.34,.034,.04,0],[.42,.045,.042,.086*s],[.58,.034,.036,.143*s],[.75,.022,.027,.084*s],[.915,.001,.001,.13*s]];
      shape(rows,hue);
      for(let j=0;j<4;j++)part(bead,ink,0,.43+j*.046,s*(.094+.016*j),.048-j*.003,.016,.046-j*.003);
      wave.part(tip,bone,s*.23,.29,.555,.037,.805,.025,half,s*.35);
      wave.part(tip,hue,s*.41,.29,.513,.051,.44,.038,half,s*.65);
    }
  }else if(id==="honeyguide"){
    band(walnut,.46,.061,.59);
    for(const y of [.215,.54,.602,.743])band(gold,y,.078,.031);
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)part(bead,ink,s*.061,.276+.068*j,0,.013,.024,.024);
      for(let j=0;j<6;j++){
        const a=j*PI/3;
        part(bead,hue,.064*s,.683+.083*sin(a),.083*cos(a),.042,.091,.044,half-a);
      }
      part(bead,gold,s*.115,.683,0,.063,.065,.063);
    }
    for(let j=0;j<6;j++){
      const a=j*PI/3;
      wave.part(new Ring(.215,.236,24),bone,.41*sin(a),.24,.41*cos(a),1,1,1,half);
    }
    edge(.72,hue);
  }else if(id==="fever"){
    band(ink,.405,.044,.48);
    for(let j=0;j<3;j++){
      const a=j*2*PI/3;
      part(bead,hue,.05*sin(a),.36,.05*cos(a),.031,.145,.031);
      part(rod,gold,.054*sin(a),.566,.054*cos(a),.01,.18,.01);
    }
    band(gold,.642,.089,.057);
    band(hue,.727,.036,.126);
    part(tip,bone,0,.857,0,.061,.193,.061);
    wave.part(rod,hue,0,.38,.455,.006,.865,.006,half);
    wave.part(tip,bone,0,.38,.87,.026,.25,.026,half);
  }else if(id==="acacia"){
    band(walnut,.39,.045,.48);
    band(gold,.545,.063,.04);
    for(let i=-2;i<=2;i++){
      const a=i*.45;
      part(rod,walnut,0,.616+.068*cos(a),.102*sin(a),.034,.24,.034,a);
      part(tip,hue,0,.771+.039*cos(a*2),.245*sin(a),.06,.242,.058,.49*a);
      part(bead,gold,0,.68+.026*cos(a),.192*sin(a),.068,.045,.059);
    }
    for(let i=-6;i<=6;i++){
      const a=i*angle/7;
      wave.part(tip,i%2?hue:gold,.643*sin(a),.23,.643*cos(a),.027,.61,.027,half,a);
    }
  }else if(id==="stripe"){
    band(gold,.212,.071,.076);
    for(const s of [-1,1]){
      const rows=[[.228,.034,.043,0],[.32,.048,.063,.134*s],[.496,.029,.067,.189*s],[.65,.021,.055,.17*s],[.835,.001,.001,.046*s]];
      shape(rows,s===1?bone:hue,6);
      for(let j=0;j<5;j++){
        const y=.341+j*.065,z=s*(.146+.051*sin(j*.67));
        part(bead,ink,0,y,z,.052-.004*j,.021,.063,.32*s);
      }
      wave.part(new Ring(.585,.627,36,1,.052,PI-.104),s===1?bone:hue,.25*s,.31,.22,1,1,1,half);
    }
  }
}

export function rangerPose(id,held,fx,u,reduced){
  const force=reduced?0:sin(u*PI);
  if(id==="hornbill")held.rotation.y=-.88+force*1.44;
  if(id==="impala")held.rotation.y=-.91+force*.81;
  if(id==="honeyguide")fx.rotation.y=force*half;
  if(id==="fever")held.rotation.x=-force*.25;
  if(id==="acacia")held.rotation.y=-.55+force*.85;
  if(id==="stripe")held.rotation.y=-1.1+force*2.43;
}

export const hornbillBonus=(distance,hp,action)=>action==="recover"||action==="stagger"?2:1;

// One ground effect can be live at a time. Swapping weapons clears it.
// Let the combat tick dispatch hits, after the attack that armed the burst.
export function rangerSkills(scene,ground){
  let edge,disc,mark,expires,notes,stripes;
  function clear(){
    mark=null;
    expires=notes=stripes=0;
    if(edge)edge.visible=disc.visible=false;
  }
  clear();
  const moving=speed=>speed>.55;
  function bonus(id,speed){
    return id==="stripe"&&!moving(speed)?stripes*28:0;
  }
  function ready(id,time){
    return id==="impala"&&time<expires;
  }
  function plant(id,p,time,r,delay){
    if(!edge){
      function ring(inner,name){
        const m=new Mesh(new Ring(inner,1,48).rotateX(-half),new Basic({
          side:DoubleSide,transparent:true,toneMapped:false,depthWrite:false
        }));
        m.name=name;m.material.forceSinglePass=true;
        scene.add(m);
        return m;
      }
      edge=ring(.955,"Ranger boundary");disc=ring(.84,"Ranger timer");
    }
    mark={id,x:p.x,z:p.z,r,at:time+delay,delay,fired:false};
    edge.position.set(p.x,Math.max(.11,ground(p.x,p.z)+.05),p.z);
    disc.position.copy(edge.position);disc.position.y+=.008;
    edge.scale.setScalar(r);disc.scale.setScalar(.12*r);
    edge.visible=disc.visible=true;
    edge.material.color.setHex(rangerColors[id]);edge.material.opacity=.77;
    disc.material.color.setHex(bone);disc.material.opacity=.66;
  }
  function hit(id,kind,p,time,speed){
    if(id==="impala"){
      if(kind==="bite")expires=time+3;
      if(kind==="stomp"&&ready(id,time)){
        expires=0;
        return 25;
      }
    }
    if(id==="acacia"&&kind==="bark")expires=time+2;
    if(id==="stripe"&&kind==="bite")stripes=moving(speed)?Math.min(3,stripes+1):0;
    if(id==="honeyguide"&&kind==="bite"&&!mark&&++notes===3){
      notes=0;
      plant(id,p,time,bloomRadius,1.5);
    }
    return 0;
  }
  // The projectile stops at its first hit. Copy the point before the target
  // flees, recoils or changes phase. The area damage must never plant a dart.
  function dart(target,time){
    plant("fever",target.root?.position??target,time,blastRadius,.8);
    return 1;
  }
  function hurt(id,p,time,amount){
    if(id!=="acacia"||time>=expires||amount<=0)return 0;
    expires=0;
    plant(id,p,time,thornsRadius,0);
    return Math.floor(amount/2);
  }
  function tick(p,time,reduced,pulse,collect){
    if(!mark)return;
    const {id,x,z,at,r,delay}=mark;
    const age=time-at;
    if(age<0){
      if(!reduced)disc.scale.setScalar(r*(1+age/delay));
      return;
    }
    if(id==="honeyguide"){
      const taken=age<5&&(p.x-x)**2+(p.z-z)**2<=r*r;
      if(taken||age>=5){
        clear();
        if(taken)collect(16,20);
      }else{
        edge.material.color.setHex(0x86ff78);
        disc.material.color.setHex(0x86ff78);
        disc.scale.setScalar(.5*r);
      }
      return;
    }
    if(!mark.fired){
      mark.fired=true;
      pulse(mark,r,id==="fever"?61:58);
      if(!mark)return;
    }
    if(age>=.34){
      // A pending Acacia guard may have been armed during the last burst.
      edge.visible=disc.visible=false;
      mark=null;
      return;
    }
    disc.scale.setScalar(r*(reduced?1:.45+.55*age/.34));
    disc.material.opacity=edge.material.opacity=.85*(1-age/.34);
  }
  function label(id,time,speed){
    if(id==="hornbill")return "Recovery ×2";
    if(id==="impala")return ready(id,time)?"Stomp ×3 · "+(expires-time).toFixed(1)+"s":"Hit to prime";
    if(id==="honeyguide")return mark?time>=mark.at?"Collect nectar":"Bloom · "+(mark.at-time).toFixed(1)+"s":"Nectar · "+notes+"/3";
    if(id==="fever")return mark&&!mark.fired?"Blast · "+Math.max(0,mark.at-time).toFixed(1)+"s":"Fever Dart";
    if(id==="acacia")return time<expires?"Thorns · "+(expires-time).toFixed(1)+"s":"Bark to guard";
    if(id==="stripe")return bonus(id,speed)?"Slash +"+bonus(id,speed):"Run · "+stripes+"/3";
  }
  return {clear,hit,bonus,ready,dart,hurt,tick,label};
}
