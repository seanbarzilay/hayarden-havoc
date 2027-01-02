import {on as Group,de as Mesh,zn as Shader,ti as Plane} from "./three.js";

const {PI,sin,cos,abs}=Math,tau=PI*2;
function pivot(parent,x=0,y=0,z=0){
  const joint=new Group();
  parent.add(joint);joint.position.set(x,y,z);
  return joint;
}

// Long black flight feathers, an S-shaped neck and a swinging temple bell.
export function createCrane(scene,{link,ell,mount}){
  const root=pivot(scene),body=pivot(root,0,1.82,0),neck=pivot(body,0,.18,.66);
  const head=pivot(neck,0,1.38,.32),bell=pivot(neck,0,.36,.43);
  const red=0xce301c,ink=0x192032,cream=0xfff2d4,white=0xfffdf3,gold=0xfbb842,bronze=0x925023;
  const wings=[],legs=[];
  ell(cream,0,0,0,.6,.65,1.13,-.18);
  ell(white,0,.23,-.18,.61,.48,1.06);
  for(let j=-3;j<=3;j++){
    ell(j%2?ink:white,.12*j,.13,-1.13,.13,.126,.87-.08*abs(j),.18,-.106*j);
  }
  mount(body);
  const spine=t=>[0,t*1.38,.33*t+.2*sin(t*tau)];
  for(let j=0;j<18;j++){
    const size=t=>.28-.137*sin(2.27*t);
    link(j===5?gold:j>5?ink:white,spine(j/18),spine((j+1)/18),size(j/18),size((j+1)/18));
  }
  for(const s of [-1,1])link(gold,[s*.19,.45,.29],[0,.36,.43],.031);
  mount(neck);
  link(bronze,[0,0,0],[0,-.35,0],.069,.184);
  link(gold,[0,-.31,0],[0,-.37,0],.17,.23);
  ell(red,0,-.39,0,.073,.106,.073);mount(bell);
  ell(ink,0,0,0,.29,.283,.45);
  ell(red,0,.192,.024,.262,.147,.34);
  link(gold,[0,-.026,.32],[0,-.158,1.58],.152,.009);
  link(bronze,[0,-.069,.32],[0,-.179,1.55],.12,.009);
  for(const s of [-1,1]){
    ell(white,s*.2,-.073,-.012,.104,.138,.41,.14);
    ell(ink,s*.245,.051,.193,.078,.096,.125);
    ell(gold,s*.285,.066,.239,.052,.059,.069);
    ell(ink,s*.319,.069,.264,.022,.043,.022);
    link(red,[s*.13,.23,-.04],[s*.29,.42,-1.06],.076,.004);
  }
  mount(head);
  for(const s of [-1,1]){
    const leg=pivot(body,s*.237,-.22,0);legs.push(leg);
    link(ink,[0,0,0],[0,-.76,-.22],.088,.062);
    ell(gold,0,-.76,-.22,.087,.084,.086);
    link(ink,[0,-.76,-.22],[0,-1.54,.01],.053,.047);
    for(let j=-1;j<=1;j++)link(bronze,[0,-1.54,.01],[j*.206,-1.59,.43-j*j*.077],.054,.016);
    mount(leg);
    const wing=pivot(body,s*.35,.27,.03),fan=pivot(wing,s*1.32,.33,.04);
    wings.push({wing,fan,s});
    ell(white,s*.69,.12,.02,.92,.301,.56,0,0,s*.226);
    for(let j=0;j<8;j++){
      const f=j/7;
      ell(cream,s*(.26+1.23*f),.31*f,-.45,.144,.137,.83-.21*f,.13,-s*.23);
    }
    mount(wing);
    for(let j=0;j<12;j++){
      const f=j/11,a=.14+1.28*f;
      const x=s*.85*sin(a),z=.19-.88*cos(a);
      ell(j%2?0x2b3449:ink,x,.092*f,z,.158,.082,1.18-.16*f,.09,-s*a);
      ell(j<8?white:red,x*.63,.094+.07*f,z*.66,.158,.084,.674,.075,-s*a);
      link(gold,[x,.105,z],[x*1.89,.121,z*1.89-.14],.017,.003);
    }
    mount(fan);
  }
  return {root,pose(t,state,u,rage,hit,reduced){
    const m=reduced?.11:1,wind=state==="windup"?u:0,rush=state==="charge"?1:0;
    const down=state==="defeat"?u:0,dip=state==="peck"||state==="slam"?sin(PI*u):0;
    const flap=sin(t*(rage?7:4.5))*m,walk=state==="walk"?sin(9*t)*m:0;
    body.position.y=1.82+.048*flap+.48*wind+.33*rush-.37*dip-1.13*down-.48*(state==="stagger");
    body.rotation.set(.17*rush+.22*dip,state==="sweep"?tau*u:0,.14*hit+1.34*down);
    neck.rotation.x=.049*flap-.28*wind+1.09*dip+.78*rush;
    head.rotation.x=.24*dip-.67*rush-.047*flap;
    head.rotation.y=state==="idle"?.25*sin(1.7*t)*m:0;
    bell.rotation.x=-neck.rotation.x+.31*flap;
    for(const {wing,fan,s} of wings){
      wing.rotation.z=s*(.22*flap+.71*wind-.43*dip+.18*rage);
      wing.rotation.y=s*(state==="sweep"?0:.36+.46*rush-.31*wind);
      fan.rotation.z=s*(.31*sin(4.5*t-1.18)*m-.28+.3*wind);
    }
    legs.forEach((leg,j)=>leg.rotation.x=(j?1:-1)*.39*walk+.95*rush+.38*wind);
  }};
}

// A bobtail cat with tufted ears, split cheek ruffs, articulated forepaws
// and a suspended eclipse halo. Local +Z always faces the dog.
export function createLynx(scene,{link,ell,mount}){
  const root=pivot(scene),body=pivot(root,0,1.15,0),head=pivot(body,0,.36,.96);
  const halo=pivot(body,0,.96,-.39),legs=[];
  const black=0x14132a,indigo=0x383450,fur=0x686281,silver=0xd9d7ea,moon=0xffcf6a,ice=0x70ffff;
  ell(indigo,0,.04,-.18,.64,.63,1.27);
  ell(fur,0,.21,.44,.73,.65,.68);
  ell(indigo,0,.14,-.93,.696,.62,.65);
  link(fur,[0,.26,-1.29],[0,.64,-1.81],.141,.18);
  ell(black,0,.66,-1.81,.176,.18,.21,-.74);
  for(const s of [-1,1])for(let j=0;j<5;j++){
    ell(black,s*.596,.15,-.97+.277*j,.102,.339,.11,.45,0,.18*s);
  }
  mount(body);
  for(let j=0;j<36;j++){
    const point=a=>[1.226*cos(a),1.226*sin(a),0];
    const a=j*tau/36;
    link(j%3?moon:ice,point(a),point(a+tau/36),.049);
    if(j%3===0)link(moon,point(a),[1.484*cos(a),1.484*sin(a),0],.092,.002);
  }
  mount(halo);
  ell(indigo,0,.032,0,.62,.562,.64);
  ell(black,0,-.124,.439,.445,.27,.264);
  for(const s of [-1,1]){
    link(fur,[s*.35,.283,-.097],[s*.588,.94,-.117],.293,.053);
    link(black,[s*.397,.372,.045],[s*.588,.909,-.069],.172,.043);
    for(let j=0;j<3;j++)link(black,[s*.566,.832,-.112],[s*(.56+.065*j),1.2-.043*j,-.25],.052,.003);
    for(let j=0;j<4;j++){
      link(j%2?silver:fur,[s*.374,.185-j*.125,.11],[s*(.932-.075*j),-.17-.144*j,.025],.202,.006);
    }
    ell(black,s*.251,.091,.513,.23,.14,.096,0,.32*s,s*.28);
    ell(ice,s*.246,.103,.549,.157,.086,.088,0,.32*s,s*.28);
    ell(black,s*.244,.097,.634,.027,.078,.021);
    link(moon,[s*.07,.203,.592],[s*.537,.412,.231],.042,.013);
    ell(silver,s*.144,-.143,.617,.177,.121,.12);
    for(let j=0;j<3;j++)link(silver,[s*.22,-.154,.659],[s*.83,-.216+.08*j,.72],.011,.003);
    link(moon,[s*.178,-.191,.654],[s*.158,-.384,.686],.052,.004);
  }
  ell(black,0,-.042,.723,.114,.069,.062);mount(head);
  for(const s of [-1,1])for(const front of [false,true]){
    const leg=pivot(body,s*.453,0,front?.56:-.91),foot=pivot(leg,0,-.664,front?-.12:.211);
    legs.push({leg,foot,s,front});
    ell(front?fur:indigo,0,-.139,0,.324,.548,.367,front?.23:-.28);
    link(indigo,[0,-.16,0],[0,-.664,foot.position.z],.277,.167);mount(leg);
    link(black,[0,.03,0],[0,-.36,.016],.17,.193);
    link(moon,[0,-.197,.016],[0,-.26,.016],.196);
    ell(fur,0,-.342,.12,.214,.149,.306);
    for(let j=-1;j<=1;j++)link(ice,[j*.128,-.327,.286],[j*.149,-.464,.527-.07*j*j],.053,.006);
    mount(foot);
  }
  return {root,pose(t,state,u,rage,hit,reduced){
    const m=reduced?.1:1,rush=state==="charge",wind=state==="windup"?u:0;
    const down=state==="defeat"?u:0,paw=state==="peck"?sin(PI*u):0;
    const leap=rush||state==="slam"?sin(PI*u):0,sweep=state==="sweep";
    const stride=state==="walk"||rush?sin(t*(rush?16:9))*m:0;
    body.position.y=1.15+.042*sin(t*4)*m+.88*leap-.25*wind-.66*down-.48*(state==="stagger");
    body.position.z=.56*paw;
    body.rotation.set(.18*wind-.195*leap,sweep?tau*u:0,.24*hit+.22*paw+1.47*down);
    head.rotation.x=.072*cos(t*4)*m+.21*paw-.32*wind;
    head.rotation.y=state==="idle"?.29*sin(t*2)*m:0;
    halo.rotation.z=t*(rage?.89:.34)*m;
    halo.scale.setScalar(1+.17*wind+.085*rage-.94*down);
    for(const {leg,foot,s,front} of legs){
      const swipe=front&&(s>0||sweep)?paw+Number(sweep):0;
      leg.rotation.x=(front?-1:1)*(.48*s*stride+.97*leap)-1.48*swipe;
      leg.rotation.z=.74*s*swipe;
      foot.rotation.x=-.33*leg.rotation.x-.44*swipe;
    }
  }};
}

// One ground projection for both rites. The crane tests the last quarter
// second of movement on its silent beat, so landing early is a safe choice.
// The lynx locks its aim when it lands, leaving every other sector open.
export function createEclipseHazards(scene){
  const mode={value:0},progress={value:0},origin={value:[0,0]},angle={value:0},radius={value:16};
  const material=new Shader({
    uniforms:{mode,progress,origin,angle,radius,reduced:{value:false}},transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 arena;
      void main(){
        arena=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float mode,progress,angle,radius;
      uniform bool reduced;
      uniform vec2 origin;
      varying vec2 arena;
      void main(){
        if(length(arena)>radius)discard;
        vec2 delta=arena-origin;
        float d=length(delta);
        vec3 color;
        float opacity;
        if(mode<1.5){
          float wave=abs(fract(d*.32+(reduced?0.:progress))-.5);
          float crest=1.-smoothstep(.025,.079,wave);
          color=mode<.5?vec3(1.,.129,.029):vec3(.046,.69,1.);
          opacity=.14+.31*progress+.29*crest;
        }else{
          float sector=cos((atan(delta.x,delta.y)-angle)*6.);
          float edge=1.-smoothstep(.025,.12,abs(sector));
          color=sector>0.?vec3(.77,.055,.31):vec3(.07,1.,.77);
          opacity=(sector>0.?.22+.36*progress:.095)+.39*edge;
        }
        float front=reduced?0.:1.-smoothstep(.09,.29,abs(d-(1.-progress)*radius*2.));
        gl_FragColor=vec4(mix(color,vec3(1.,.8,.45),front),opacity+front*.31);
        #include <colorspace_fragment>
      }`});
  const mark=new Mesh(new Plane(32,32).rotateX(-PI/2),material);
  mark.visible=false;scene.add(mark);
  let x,z,crane,beat,beats,age,interval,lastX,lastZ,travel;
  function launch(site,player,boss,bearing,rage){
    crane=site.id==="crane";
    x=boss.x;z=boss.z;lastX=player.x;lastZ=player.z;
    origin.value=[x-site.x,z-site.z];angle.value=bearing;radius.value=site.r;
    interval=crane?1.22:1.32;
    beats=(crane?2:1)+Number(rage);
    travel=age=beat=progress.value=0;
    mode.value=crane?0:2;
    mark.position.set(site.x,.134,site.z);mark.visible=true;
  }
  function tick(dt,player,airborne,hurt,reduced=false){
    if(!mark.visible)return;
    material.uniforms.reduced.value=reduced;
    age+=dt;
    if(crane&&beat===1&&age>=interval-.25)travel+=Math.hypot(player.x-lastX,player.z-lastZ);
    lastX=player.x;lastZ=player.z;
    if(age>=interval){
      const hit=crane?(beat===1?airborne||travel>.18:!airborne):
        cos(6*(Math.atan2(player.x-x,player.z-z)-angle.value))>0;
      age-=interval;
      if(++beat===beats)mark.visible=false;
      if(crane)mode.value=beat%2;
      else angle.value+=PI/6;
      if(hit)hurt(crane?27:38,x,z);
    }
    progress.value=age/interval;
  }
  return {launch,tick,clear(){mark.visible=false;},
    get hint(){
      if(!mark.visible)return "";
      if(crane&&beat!==1&&interval-age<.43)return "Chime · Jump now";
      const cue=!crane?"Claws · Find a green gap":beat===1?"Hush · Land and stand still":"Chime · Get ready";
      return cue+" · "+(interval-age).toFixed(1);
    }};
}
