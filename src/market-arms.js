import { Sr as Ring, de as Mesh, On as Basic, en as DoubleSide } from "./three.js";

// Workshop grips use Y for the shaft. Attack decals use Z for the dog's aim.
export const marketArms=[
  {id:"skipper",name:"Skipper Knife",unlock:2,style:"Land a cut to dodge once for free within 1.2 s.",damage:22,reach:1.82,cost:11,cooldown:.48,arc:.14},
  {id:"mosaic",name:"Mosaic Spear",unlock:4,style:"Alternate hits inside and beyond 2.5 m to deal double damage.",damage:32,reach:5,cost:17,cooldown:.83,arc:.79},
  {id:"thistle",name:"Thistle Cannon",unlock:6,style:"Three rapid shots. Reload in 1.8 s or bark to refill instantly.",damage:36,reach:8.5,cost:9,cooldown:.35,arc:.91},
  {id:"censer",name:"Saffron Censer",unlock:9,style:"Hit to light a circle for 3 s. Stay for up to 20 life. Recharges in 8 s.",damage:31,reach:3.15,cost:18,cooldown:.91,arc:-1},
  {id:"gyro",name:"Gyro Axe",unlock:12,style:"Connect to spin through enemies three more times as you move.",damage:26,reach:2.63,cost:31,cooldown:1.52,arc:-1},
  {id:"mirror",name:"Frost Mirror",unlock:14,style:"Catch a blow at the start of a swing to block it and reflect twice its damage within 6 m.",damage:24,reach:2.3,cost:18,cooldown:.95,arc:-.21}
];
export const marketColors={skipper:0x50dce8,mosaic:0x29d4ad,thistle:0xff7cb8,censer:0xffbd38,gyro:0xff6739,mirror:0xb8dfff};
export const marketIcons={
  skipper:'<path fill="#47dceb" d="M11 24 37 4l-7 17-13 8Z"/><path fill="#ecfffc" d="m15 26 22-22-8 18-12 7Z"/><path stroke="#ffbf71" stroke-width="4" d="m5 36 10-11M7 17l15 15"/><path fill="none" stroke="#58c2cf" stroke-width="2" d="M3 13h9M7 8h10"/>',
  mosaic:'<path stroke="#ecb465" stroke-width="4" d="m4 36 23-23"/><path fill="#4ae9bf" d="m12 20 9-13 17-5-6 17-13 9Z"/><path fill="#2683b1" d="M38 2 19 28l-4-4Z"/><path fill="none" stroke="#fff0a2" stroke-width="2" d="m13 17 9 10m-2-16 10 9m-5-13 8 7"/>',
  thistle:'<path fill="#62b885" d="m4 34 7-13-9-8 13 1L15 4l7 13 15 4-7 3 3 10-14-6-13 10Z"/><path fill="#fb85be" d="M11 16 20 4l1 7 9-8-1 8 10-2-12 20Z"/><path stroke="#fff4ba" stroke-width="3" d="m12 16 14 13"/>',
  censer:'<path fill="none" stroke="#fff6b9" stroke-width="2" d="M16 12Q11 8 17 3m6 8q-4-4 1-8"/><path fill="#f69135" d="M3 21h34L25 34H15ZM6 18q14-16 28 0"/><path stroke="#ffe395" stroke-width="3" d="M2 21h36m-27 15h18M17 13h6"/><circle cx="20" cy="26" r="3" fill="#6b3226"/>',
  gyro:'<path fill="#ff754f" d="M20 17Q7 17 12 2L2 13q4 9 15 7Q17 7 2 12L13 2q8 3 7 15M23 20Q23 7 38 12L27 2q-9 4-7 15M20 23q13 0 8 15l10-11q-4-9-15-7M17 20q0 13-15 8l11 10q9-4 7-15"/><circle cx="20" cy="20" r="7" fill="#ffd66d"/><circle cx="20" cy="20" r="3" fill="#953937"/>',
  mirror:'<path stroke="#aaa3e3" stroke-width="5" d="M20 26v13"/><ellipse fill="#65b5ea" stroke="#d8fcff" stroke-width="3" cx="20" cy="15" rx="13" ry="13"/><path stroke="#fff" stroke-width="3" d="M11 18 23 6m-7 17L29 10"/><path fill="#ffe8b4" d="m3 2 2 5 6 2-6 2-2 5L1 9Z"/>'
};
const {sin,cos,PI}=Math,turn=2*PI,half=PI/2;
const gilt=0xf2af48,cream=0xffedb6,iron=0x283044,ice=0xe2ffff;
export function marketHead(id,{part,wave,band,profile,rod,bead,tip,hue,arc,reach}){
  const rim=(r,y,c=hue,a=Math.acos(arc))=>wave.part(new Ring(r-.025,r,56,1,half-a,2*a),c,0,y,0,1,1,1,half);
  if(id==="skipper"){
    // Sea-glass knife with a hooked spine and an open knuckle bow.
    const edge=[[.18,.021,.066,0],[.31,.025,.081,.003],[.545,.018,.064,.016],[.665,.008,.038,.075],[.72,.001,.001,.124]];
    part(profile(edge,6,false),hue,0,0,0,1,1,1);
    part(profile(edge.map(([y,x,z,d])=>[y,x*.57,z*.21,d-.9*z]),6,false),ice,0,0,0,1,1,1);
    part(new Ring(.86,1,28,1,-half,PI),gilt,0,0,0,.161,.19,1);
    part(rod,gilt,0,.18,0,.024,.28,.024,half);
    for(let j=0;j<3;j++)rim(.97-j*.088,.17+j*.103,j===1?ice:hue,1.41-.25*j);
  }else if(id==="mosaic"){
    band(iron,.394,.028,.46);
    for(let j=0;j<7;j++)band(j%2?gilt:hue,.251+.049*j,.036,.016);
    const blade=[[.591,.032,.031],[.67,.048,.112],[.81,.036,.119],[1.084,.001,.001]];
    part(profile(blade,4,false),hue,0,0,0,1,1,1);
    part(rod,gilt,0,.667,0,.012,.226,.012,half);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)part(bead,j===1?0x215caf:cream,s*(.042-j*.008),.696+j*.092,0,.012,.058,.046,.7);
    }
    part(tip,gilt,0,.91,0,.054,.364,.024);
    for(const s of [-1,1])wave.part(rod,s>0?hue:cream,s*.039,.392,.5,.015,.96,.015,half);
    for(const r of [2.5/reach,1])wave.part(new Ring(.86,1,4),r===1?hue:cream,0,.392,r,.21,.21,1);
  }else if(id==="thistle"){
    // Three brass bores nested in the bracts of a flower.
    band(0x28745c,.379,.124,.325);
    for(let j=0;j<9;j++){
      const a=j*turn/9;
      part(tip,j%2?0x67b85f:0x97d776,.112*sin(a),.364,.112*cos(a),.058,.28,.058,.36,a);
      part(bead,j%2?hue:0xb42a76,.121*sin(a),.559,.121*cos(a),.056,.137,.056,.18,a);
    }
    for(let j=0;j<3;j++){
      const a=j*turn/3,x=.063*sin(a),z=.063*cos(a);
      part(rod,gilt,x,.584,z,.052,.267,.052);
      part(rod,iron,x,.719,z,.037,.009,.037);
      wave.part(tip,j===1?cream:hue,x,.45+z,.53,.033,.927,.033,half);
    }
    band(gilt,.226,.125,.026);band(cream,.483,.155,.022);
  }else if(id==="censer"){
    band(gilt,.298,.043,.26);
    part(bead,0xb04926,0,.477,0,.179,.159,.179);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      part(bead,j%2?gilt:hue,.148*sin(a),.464,.148*cos(a),.042,.112,.045,0,a);
      part(bead,cream,.143*sin(a),.566,.143*cos(a),.017,.018,.019);
    }
    band(cream,.404,.181,.026);band(gilt,.515,.193,.034);
    part(tip,gilt,0,.632,0,.124,.133,.124);
    part(bead,hue,0,.712,0,.039,.068,.039);
    for(const r of [.39,.69,1])rim(r,r*.26);
  }else if(id==="gyro"){
    band(iron,.356,.033,.35);band(gilt,.349,.075,.047);
    for(let j=0;j<4;j++){
      const a=j*half;
      part(new Ring(.4,1,18,1,a,.97),hue,0,.595,0,.257,.257,1);
      part(new Ring(.92,1,18,1,a,.97),cream,0,.595,0,.267,.267,1);
      part(rod,gilt,.094*cos(a),.595+.094*sin(a),0,.024,.19,.024,0,0,a-half);
      wave.part(new Ring(.895,1,24,1,a,1.18),hue,0,.32,0,1,1,1,half);
    }
    part(rod,iron,0,.595,0,.109,.103,.109,half);
    for(const s of [-1,1])part(bead,gilt,0,.595,.056*s,.061,.061,.028);
    rim(.626,.19,cream);
  }else if(id==="mirror"){
    band(0x686b9d,.278,.038,.199);
    part(bead,0x5798e4,0,.542,0,.19,.223,.057);
    for(const s of [-1,1]){
      part(new Ring(.82,1,10),ice,0,.542,s*.009,.221,.257,1);
      part(bead,ice,.021,.575,s*.047,.022,.126,.013,0,0,-.66);
    }
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      part(tip,j%2?hue:gilt,.211*sin(a),.542+.242*cos(a),0,.031,.095,.024,0,0,-a);
    }
    rim(.99,.2);rim(.889,.41,ice);
    for(let j=-2;j<=2;j++)wave.part(tip,hue,.92*sin(.59*j),.35,.92*cos(.59*j),.047,.55,.047);
  }
}

// Each effect has its own world-space origin. A weapon swap, defeat or
// mission start cancels the remaining ticks through clear().
export function marketSkills(scene) {
  const state={};
  const circles=new Map();
  function circle(id,player,radius) {
    let mesh=circles.get(id);
    if(!mesh){
      mesh=new Mesh(new Ring(.954,1,64).rotateX(-half),new Basic({
        color:marketColors[id],side:DoubleSide,transparent:true,depthWrite:false,toneMapped:false
      }));
      mesh.material.forceSinglePass=true;
      mesh.name=id+" pulse";
      circles.set(id,mesh);scene.add(mesh);
    }
    mesh.visible=true;
    mesh.position.set(player.x,Math.max(.09,player.y+.045),player.z);
    mesh.scale.setScalar(radius);mesh.material.opacity=.86;
    return mesh;
  }
  function clear(){
    Object.assign(state,{skip:0,near:null,shots:3,reload:0,ready:0,heals:0,spins:0,counter:0,flash:0});
    for(const mesh of circles.values())mesh.visible=false;
  }
  clear();
  function healCircle(player,time){
    circle("censer",player,2.35);
    state.ready=time+8;state.heals=4;state.nextHeal=time+.75;
  }
  function tick(player,time,reduced,heal,strike){
    if(state.reload&&time>=state.reload){state.shots=3;state.reload=0;}
    if(state.heals){
      const ring=circles.get("censer"),p=ring.position;
      const inside=Math.hypot(player.x-p.x,player.z-p.z)<=2.35;
      ring.material.color.setHex(inside?0xa7ff82:marketColors.censer);
      ring.material.opacity=reduced?.78:.74+.21*cos((state.nextHeal-time)*turn/.75);
      if(time>=state.nextHeal){
        if(inside)heal(5);
        state.nextHeal+=.75;
        if(!--state.heals)ring.visible=false;
      }
    }
    if(state.counter){
      state.flash=time+.4;
      circle("mirror",player,6);
      strike(state.counter);state.counter=0;
    }
    if(state.spins&&time>=state.nextSpin){
      state.nextSpin+=state.interval;state.spins--;
      circle("gyro",player,2.63);state.flash=time+.17;
      strike();
    }
    if(state.flash){
      const gyro=circles.get("gyro"),spinning=gyro?.visible;
      const mesh=spinning?gyro:circles.get("mirror");
      const f=Math.max(0,(state.flash-time)/(spinning?.17:.4));
      mesh.material.opacity=.88*f;
      if(!reduced)mesh.scale.setScalar((spinning?2.63:6)*(1-.67*f*f));
      if(spinning){mesh.position.x=player.x;mesh.position.z=player.z;}
      if(!f){mesh.visible=false;state.flash=0;}
    }
  }
  function label(id,time){
    if(id==="skipper"&&state.skip>time)return "Free dodge";
    if(id==="mosaic"&&state.near!==null)return state.near?"Next > 2.5 m":"Next ≤ 2.5 m";
    if(id==="thistle")return state.reload?"Reload "+Math.max(0,state.reload-time).toFixed(1)+"s":"Thistle "+state.shots+"/3";
    if(id==="censer"&&time<state.ready)return state.heals?"Healing circle":"Censer "+Math.ceil(state.ready-time)+"s";
  }
  return {state,clear,healCircle,tick,label};
}
