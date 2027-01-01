import { Sr as Ring, de as Mesh, On as Basic, en as DoubleSide } from "./three.js";

export const forgeArms=[
  {id:"khopesh",name:"Wayfarer Khopesh",unlock:3,style:"Travel 7 m to charge a free double-damage sweep.",damage:27,reach:2.48,cost:13,cooldown:.59,arc:-.42},
  {id:"reef",name:"Reef Pike",unlock:5,style:"Thrust during the enemy's windup for triple damage, even through a boss guard.",damage:30,reach:4.25,cost:18,cooldown:.83,arc:.74},
  {id:"rattle",name:"Jade Rattle",unlock:7,style:"Land four hits to ward off the next blow automatically.",damage:27,reach:2.74,cost:14,cooldown:.69,arc:-1},
  {id:"firefly",name:"Firefly Rod",unlock:8,style:"Dodge to send out three sparks that hit all enemies within 4 m as you move.",damage:29,reach:4,cost:16,cooldown:.78,arc:-1},
  {id:"sunshot",name:"Sunstroke Pistol",unlock:11,style:"Rapid shots get hotter and stronger. After four, jump to vent or wait two seconds.",damage:21,reach:8,cost:9,cooldown:.37,arc:.94},
  {id:"fault",name:"Fault Maul",unlock:15,style:"Slam the ground to send three smaller eruptions forward, reaching 7.6 m.",damage:53,reach:2.58,cost:32,cooldown:1.42,arc:-1}
];
export const forgeColors={khopesh:0x64ddfd,reef:0xff7458,rattle:0x43ef9b,firefly:0xe9ff5e,sunshot:0xffab33,fault:0xff4d29};
export const forgeIcons={
  khopesh:'<path stroke="#ffa94f" stroke-width="4" d="M4 36 18 22M6 21l13 13"/><path fill="#67dfff" d="M11 25 21 15Q34 18 34 2 45 27 22 24L16 30Z"/><path fill="none" stroke="#ebffff" stroke-width="2" d="M16 28l6-6q13 2 14-11"/>',
  reef:'<path stroke="#efc779" stroke-width="4" d="M5 36 22 19"/><path fill="#ff735f" d="m18 16 1-9 4 7 14-12-8 17 8 2-11 3-6-3-6 1-1-11Z"/><path stroke="#ffe1c8" stroke-width="2" d="M19 23 33 7"/>',
  rattle:'<path stroke="#dc9546" stroke-width="6" d="M20 38V22"/><path fill="#32c88f" d="M7 10 20 2l13 8v13l-13 7-13-7Z"/><path fill="none" stroke="#acffe4" stroke-width="2" d="M7 13 20 7l13 6M7 19l13 6 13-6M2 12v8m36-8v8"/><circle fill="#ffe98a" cx="20" cy="16" r="5"/>',
  firefly:'<path stroke="#8ac875" stroke-width="4" d="M7 37 24 16"/><path fill="#96e8aa" d="M22 18Q4 21 6 7q5-4 16 11Zm2 2q19 0 11 12-8 3-11-12Z"/><circle fill="#faff84" cx="25" cy="14" r="7"/><path fill="#fff7b5" d="M35 2v7l-4-4ZM4 26v5l4-4Zm24 7v6l-4-4Z"/>',
  sunshot:'<path fill="#ffad31" d="M4 12h32v12H18L13 36H4l6-16H4Z"/><path stroke="#fff2ba" stroke-width="3" d="M19 15h17M5 8h18M6 33l6-11"/><circle cx="16" cy="19" r="6" fill="#ed5525"/><circle cx="16" cy="19" r="3" fill="#fff99c"/>',
  fault:'<path stroke="#9e695a" stroke-width="6" d="M5 36 22 18"/><path fill="#76879b" d="m7 11 9-9 22 22-9 9Z"/><path fill="#ff5628" d="M3 13 15 1l5 5L8 18Zm19 19 13-13 4 5-12 13Z"/><path stroke="#ffdc69" stroke-width="2" fill="none" d="m18 11 4 8 2-4 4 7"/>'
};

const {sin,cos,PI}=Math,half=PI/2,turn=2*PI;
const brass=0xf2b34b,ivory=0xfff3ce,steel=0x32405b;
export function forgeHead(id,{part,wave,band,profile,rod,bead,tip,hue,arc}){
  const ring=(r,y,c=hue,n=64,a=Math.acos(arc))=>wave.part(new Ring(r-.029,r,n,1,half-a,2*a),c,0,y,0,1,1,1,half);
  if(id==="khopesh"){
    const blade=[[.17,.028,.04,0],[.41,.025,.044,0],[.53,.023,.067,.096],[.67,.024,.09,.133],[.79,.019,.062,.097],[.92,.002,.002,-.045]];
    part(profile(blade,6,false),hue,0,0,0,1,1,1);
    part(profile(blade.map(([y,x,z,d])=>[y,1.14*x,.18*z,d+.8*z]),6,false),ivory,0,0,0,1,1,1);
    part(rod,brass,0,.186,0,.024,.235,.024,half);
    for(const s of [-1,1])part(bead,hue,0,.186,.118*s,.038,.038,.038);
    ring(.99,.26);ring(.928,.28,ivory);
    for(let i=-3;i<=3;i++)wave.part(tip,hue,.8*sin(i*.6),.27,.8*cos(i*.6),.023,.19,.023,half,i*.6);
  }else if(id==="reef"){
    band(0x783e35,.463,.035,.59);
    band(brass,.63,.06,.093);
    part(tip,ivory,0,.858,0,.079,.492,.076);
    for(let i=0;i<6;i++){
      const a=i*PI/3,x=sin(a),z=cos(a);
      part(rod,hue,.075*x,.715,.075*z,.031,.23,.029,.63,a);
      part(tip,i%2?hue:brass,.132*x,.883,.132*z,.039,.204,.039,-.15,a);
      wave.part(tip,i%2?ivory:hue,.114*x,.46+.114*z,.57,.04,.85,.04,half);
    }
    for(const z of [.48,.74,.94])wave.part(new Ring(.87,1,6),hue,0,.46,z,.24,.24,1);
  }else if(id==="rattle"){
    band(brass,.324,.044,.277);
    part(bead,0x12785d,0,.56,0,.18,.201,.18);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      part(bead,hue,.15*sin(a),.56,.15*cos(a),.05,.163,.041,0,a);
      part(bead,ivory,.193*sin(a),.56,.193*cos(a),.027,.032,.027);
    }
    band(brass,.56,.202,.033);
    for(const s of [-1,1])band(brass,.56+s*.158,.127,.035);
    ring(1,.22);ring(.76,.245,ivory,8);ring(.53,.27,hue,8);
  }else if(id==="firefly"){
    band(0x528439,.39,.038,.47);
    part(bead,hue,0,.64,0,.105,.131,.105);
    for(let j=0;j<4;j++){
      const a=j*half;
      part(bead,0x88dda3,.102*sin(a),.507,.102*cos(a),.046,.156,.067,.78,a);
      part(bead,ivory,.172*sin(a),.597,.172*cos(a),.022,.037,.022);
      wave.part(new Ring(.956,1,14,1,a,1.31),hue,0,.32,0,1,1,1,half);
    }
    for(let j=0;j<12;j++)wave.part(bead,ivory,.77*sin(j*PI/6),.31+.14*sin(j*2),.77*cos(j*PI/6),.014,.06,.014);
  }else if(id==="sunshot"){
    band(steel,.431,.083,.51);
    band(0xa94724,.32,.133,.216);
    for(let j=0;j<6;j++){
      const a=j*PI/3;
      part(rod,hue,.122*sin(a),.32,.122*cos(a),.03,.193,.03);
      part(bead,ivory,.122*sin(a),.417,.122*cos(a),.02,.02,.02);
    }
    for(const y of [.214,.416,.588,.671])band(brass,y,y<.5?.148:.099,.032);
    part(rod,brass,0,.338,-.105,.023,.228,.023,half);
    part(bead,steel,0,.32,-.21,.042,.071,.042);
    wave.part(tip,ivory,0,.42,.5,.05,1,.05,half);
    for(const z of [.12,.19,.26])wave.part(new Ring(.63,1,8),hue,0,.42,z,.19,.19,1);
  }else if(id==="fault"){
    band(steel,.367,.048,.402);
    for(let j=0;j<9;j++){
      const z=(j-4)*.059;
      part(rod,j%2?steel:j===4?brass:hue,0,.607,z,j%2?.165:.145,.061,j%2?.165:.145,half);
    }
    for(const s of [-1,1])part(rod,steel,0,.607,s*.276,.19,.049,.19,half);
    ring(.97,.16,hue,10);ring(.75,.2,ivory,10);
    for(let j=0;j<10;j++)wave.part(tip,hue,.92*sin(j*PI/5),.22,.92*cos(j*PI/5),.041,.4,.041);
  }
}

// Both wildlife families and the boss controller pass their own windup state.
export function reefBonus(distance,health,state){
  return state==="wind"||state==="windup"?3:1;
}

export function forgeSkills(scene){
  let distance=0,lastX,lastZ,ward=0,heat=0,coolAt=0,flight=false;
  let pulse=null,flash=0,ring,radius;
  function clear(){
    distance=ward=heat=coolAt=flash=0;lastX=lastZ=undefined;
    flight=false;pulse=null;
    if(ring)ring.visible=false;
  }
  function show(id,p,r,time){
    if(!ring){
      ring=new Mesh(new Ring(.939,1,48).rotateX(-half),new Basic({
        transparent:true,side:DoubleSide,toneMapped:false,depthWrite:false
      }));
      ring.material.forceSinglePass=true;
      ring.name="Forge pulse";scene.add(ring);
    }
    ring.material.color.setHex(forgeColors[id]);ring.visible=true;
    ring.material.opacity=.9;ring.position.set(p.x,Math.max(.1,p.y+.08),p.z);
    radius=r;ring.scale.setScalar(r);flash=time+.22;
  }
  function hit(id,p,time){
    if(id==="khopesh"&&distance>=7){
      distance=0;show(id,p,2.48,time);return "Wayfarer · Free double cut";
    }
    if(id==="rattle"&&ward<4&&++ward===4){
      show(id,p,1.1,time);return "Ward ready";
    }
  }
  function block(p,time){
    if(ward!==4)return false;
    ward=0;show("rattle",p,1.7,time);return true;
  }
  function fire(time){
    coolAt=time+2;return 1+.33*heat++;
  }
  function erupt(p,dx,dz,time){
    pulse={id:"fault",x:p.x,y:p.y,z:p.z,dx,dz,i:0,at:time+.19};
  }
  function dodge(time){pulse={id:"firefly",i:0,at:time+.12};}
  function tick(id,p,time,airborne,reduced,clearPath,strike){
    if(id==="khopesh"){
      const step=Math.hypot(p.x-lastX,p.z-lastZ);
      // Ignore fast travel and respawn displacements.
      if(step<2)distance=Math.min(7,distance+step);
      lastX=p.x;lastZ=p.z;
    }
    if(id==="sunshot"){
      if(time>=coolAt||airborne&&!flight&&heat===4)heat=0;
      flight=airborne;
    }
    if(pulse&&pulse.at<=time){
      const q=pulse,fault=q.id==="fault";
      const origin=fault?{x:q.x,y:q.y,z:q.z}:p;
      if(fault){
        // Trace from the previous eruption so terrain can stop the cascade.
        for(let i=0;i<5;i++){
          origin.x+=.4*q.dx;origin.z+=.4*q.dz;
          if(!clearPath(origin.x,origin.z)){pulse=null;break;}
        }
        q.x=origin.x;q.z=origin.z;
      }
      if(pulse){
        if(++q.i===3)pulse=null;
        q.at+=fault?.19:.34;
        const r=fault?1.6:4;
        show(q.id,origin,r,time);
        strike(origin,r,fault?28:13);
      }
    }
    if(flash){
      const f=Math.max(0,(flash-time)/.22);
      ring.material.opacity=.86*f;
      ring.scale.setScalar(radius*(reduced?1:1-.64*f*f));
      if(!f){ring.visible=false;flash=0;}
    }
  }
  function label(id){
    if(id==="khopesh")return distance>=7?"Double cut":Math.ceil(7-distance)+" m to charge";
    if(id==="rattle")return ward===4?"Ward ready":"Ward "+ward+"/4";
    if(id==="sunshot")return heat===4?"Jump to vent":"Heat "+heat+"/4";
  }
  return {clear,hit,block,fire,erupt,dodge,tick,label,get charged(){return distance>=7;},get hot(){return heat===4;}};
}
