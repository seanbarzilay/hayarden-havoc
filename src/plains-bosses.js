import {on as Group,de as Mesh,zn as Shader,ti as Plane} from "./three.js";
import {safariAnimal,safariSpecies} from "./safari-herds.js";

const {sin,cos,abs,min,max,hypot,PI}=Math,tau=2*PI,sides=[-1,1];
const gold=0xe49a31,sun=0xffdc7e,leaf=0x207f50,emerald=0x46ffc1,wood=0x6f391c;
const blue=0x273879,night=0x191934,ice=0x81faff,silver=0xc3e7ff,violet=0x9652f4;

function joint(parent,x=0,y=0,z=0){
  const node=new Group();
  node.position.set(x,y,z);parent.add(node);
  return node;
}

// A hooked pair of flowering antlers frames the shorter natural ossicones.
function regalia({ell,link,mount},head,neck,body){
  for(const s of sides){
    const branch=[[0,.09,.195],[s*.154,.137,.11],[s*.32,.32,-.034],
      [s*.49,.43,-.16],[s*.536,.663,-.27]];
    for(let i=1;i<branch.length;i++){
      link(i===1?gold:wood,branch[i-1],branch[i],.073-.009*i,.066-.009*i);
      ell(gold,...branch[i],.043,.04,.044);
    }
    for(const [i,dx,dy] of [[2,.01,.273],[3,.243,.214],[4,.098,.196]]){
      const [x,y,z]=branch[i];
      link(sun,branch[i],[x+s*dx,y+dy,z-.045],.055,.003);
      ell(leaf,x+s*.034,y+.062,z+.034,.051,.138,.027,.28,0,-s*1.06);
      ell(emerald,x-s*.047,y+.108,z+.027,.043,.106,.019,0,0,s*.55);
    }
    link(gold,[s*.129,.067,.08],[s*.091,.04,.41],.032,.016);
    ell(sun,s*.102,.052,.35,.034,.025,.048);
    link(sun,[s*.187,.012,.103],[s*.198,-.17,.05],.012);
    ell(emerald,s*.198,-.191,.05,.026,.065,.028);
  }
  for(let i=0;i<7;i++){
    const a=tau*i/7;
    ell(sun,.091*sin(a),.121+.091*cos(a),.228,.039,.074,.026,0,0,-a);
  }
  ell(emerald,0,.121,.239,.081,.083,.052);
  mount(head);

  // Overlapping leaf-shaped gorget. The neck runs along local +Z.
  for(const z of [.34,.54,1.86]){
    const w=z>1?.194:.302;
    link(z===.54?leaf:gold,[0,0,z],[0,0,z+.083],w,w*.98);
  }
  for(const s of sides)for(let j=0;j<10;j++){
    const z=.51+.135*j,d=.298-.011*j;
    ell(j%2?leaf:0x13533e,s*d*.51,-d*.79,z,.121,.065,.199,-.2,s*.61,s*.29);
    ell(j%3?gold:sun,s*d*.64,-d*.98,z,.024,.033,.139,-.2,s*.61,s*.29);
  }
  mount(neck);
  for(const s of sides){
    ell(wood,s*.445,2.27,.408,.103,.413,.374,.28);
    for(let j=0;j<10;j++){
      const a=tau*j/10;
      ell(j%2?gold:leaf,s*.528,2.27+.188*sin(a),.408+.188*cos(a),.047,.083,.201,-a);
    }
    ell(emerald,s*.576,2.27,.408,.039,.128,.128);
    link(gold,[s*.475,2.26,.491],[s*.25,1.994,.968],.051);
    link(gold,[s*.25,1.994,.968],[0,1.881,1.025],.052);
  }
  ell(leaf,0,1.895,1.032,.142,.214,.084);
  ell(emerald,0,1.895,1.107,.079,.144,.046);
  mount(body);
}

// A dark chamfron, forked lightning crest and overlapping shoulder plates.
function harness({ell,link,mount},head,neck,body){
  ell(night,0,.103,.139,.103,.079,.199,.19);
  ell(blue,0,.166,.085,.064,.033,.15,.19);
  for(const s of sides){
    link(silver,[0,.186,.093],[s*.127,.097,.149],.025,.017);
    link(ice,[s*.127,.097,.149],[s*.058,.035,.367],.015,.01);
    link(blue,[s*.12,.046,.034],[s*.204,.23,-.096],.043,.036);
    link(ice,[s*.204,.23,-.096],[s*.266,.446,-.179],.043,.002);
    ell(violet,s*.11,-.04,.153,.031,.053,.123,.36);
    ell(ice,s*.123,-.039,.153,.028,.025,.098,.36);
  }
  ell(ice,0,.197,.146,.034,.029,.076,.19);
  mount(head);
  for(let j=0;j<10;j++){
    const t=j/10,z=.052+.078*j,y=.208-.075*t;
    link(j%2?night:blue,[0,y,z],[0,y+.312-.093*t,z-.166],.117-.047*t,.008);
    link(j%2?violet:ice,[0,y+.135,z-.028],[0,y+.36-.093*t,z-.192],.057,.003);
  }
  mount(neck);
  for(const s of sides){
    for(let j=0;j<3;j++){
      const y=1.263-j*.138;
      ell(j===2?night:blue,s*(.319+.02*j),y,.383,.078,.159,.247,.29);
      link(j===1?violet:ice,[s*.403,y,.227],[s*.433,y-.095,.43],.024,.019);
      link(silver,[s*.433,y-.095,.43],[s*.361,y-.081,.579],.021,.015);
    }
    // Swept fins make the silhouette recognizable at night from the front.
    for(let j=0;j<3;j++){
      const x=s*(.599+.075*j),y=1.66-.139*j,z=.119-.095*j;
      link(night,[s*.28,1.29-.083*j,.409],[x,y,z],.128,.004);
      link(j===1?violet:ice,[s*.379,1.29-.085*j,.412],[x,y,z],.051,.002);
    }
    link(silver,[s*.364,1.145,.57],[0,.916,.823],.033);
    link(blue,[s*.343,1.058,.547],[0,.853,.818],.057);
  }
  ell(night,0,.957,.817,.107,.162,.063);
  ell(ice,0,.957,.867,.063,.107,.037);
  mount(body);
}

function createRunner(scene,kind,art){
  const tall=kind==="giraffe",p=safariSpecies[kind];
  const [hip,hind,fore,track,r]=p.legs,[base,height,reach,,rest]=p.neck;
  const [length,width,depth,pitch]=p.head,[dock,back,,rump]=p.barrel[0];
  const root=joint(scene),pivot=joint(root,0,hip),body=joint(pivot,0,-hip);
  const neck=joint(body,0,height,base),head=joint(neck,0,0,reach);
  const tail=joint(body,0,back+rump*.47,dock+.01);
  root.scale.setScalar(tall?1.04:1.68);
  head.scale.setScalar(tall?1.48:1.33);
  const parts=safariAnimal(body,kind,1,false);
  function attach(mesh,parent){
    mesh.visible=true;mesh.count=1;mesh.setMatrixAt(0,identity);
    if(mesh.parent!==parent)parent.add(mesh);
  }
  const identity=new Group().matrix;
  attach(parts.body,body);attach(parts.head,head);attach(parts.tail,tail);attach(parts.neck,neck);
  (tall?regalia:harness)(art,head,neck,body);
  const ears=[],legs=[];
  const ankle=1.93*r,bone=(hip-ankle)*.51;
  for(const s of sides){
    const ear=joint(head,s*width*.693,depth*.738,length*.025);
    ears.push({ear,s});
    for(const f of sides){
      const shin=joint(body);
      for(let i=0;i<3;i++){
        const z=bone*(.56+i*.097),w=r*(1.43-.096*i);
        art.link(i===1?(tall?leaf:blue):(tall?gold:ice),[0,0,z],[0,0,z+.095*bone],w,w);
      }
      art.mount(shin);
      legs.push({s,f,shin});
    }
  }
  for(const mesh of [parts.ear,parts.upper,parts.lower,parts.foot])mesh.visible=true;
  const transform=new Group();
  function plant(mesh,i,x,y,z,angle,scale=1){
    transform.position.set(x,y,z);transform.rotation.x=angle;
    transform.scale.z=scale;transform.updateMatrix();
    mesh.setMatrixAt(i,transform.matrix);
  }
  return {root,pose(t,state,u,rage,hit,reduced,next){
    const m=+!reduced,wind=state==="windup"?u:0,fall=state==="defeat"?u:0;
    const charge=state==="charge",running=state==="walk"||charge;
    const gait=m*(charge?1:running?.57:0),clock=t*(charge?14:8.6);
    const swing=state==="sweep"?sin(PI*u):0;
    const thrust=state==="peck"?sin(PI*min(1,u/.78)):0;
    const rear=state==="slam"?sin(PI*min(1,u/.6)):next==="slam"?wind*.27:0;
    const recoil=state==="stagger"?sin(PI*u):0;
    const bob=.019*m*sin(2.5*t)+.049*gait*sin(clock*2);
    pivot.position.y=hip+bob-.117*wind+.24*rear-(hip-.44)*fall;
    pivot.rotation.set(-.25*rear+.056*thrust,state==="sweep"?tau*u:0,.12*hit*m+1.46*fall);
    const nod=rest+.47*charge+.25*recoil+.024*m*cos(2*t)-.18*rear+.094*wind;
    const strike=tall?max(thrust,swing):thrust;
    const dip=nod+((tall?.81:.54)-nod)*strike;
    neck.rotation.set(dip,.053*m*sin(1.6*t)+.22*swing,0,"YXZ");
    head.rotation.set(pitch-dip+.57*strike+.071*rage,.046*m*cos(1.8*t),-.074*m*hit);
    tail.rotation.set(.115+.52*gait,0,.15*m*sin(4.3*t)+.28*swing);
    for(const [i,{ear,s}] of ears.entries()){
      ear.rotation.set(-.16-.4*wind,s*.42,-s*(.56+.11*m*sin(t*4.1+s)));
      ear.updateMatrix();parts.ear.setMatrixAt(i,ear.matrix);
    }
    // Solve each knee against the planted hoof before applying the body
    // rotation. Front knees fold forward, rear hocks fold backward.
    for(const [i,{s,f,shin}] of legs.entries()){
      const phase=clock+(s===1?PI:0)+(f===1?PI:0);
      const along=hip*(.31*gait*sin(phase)+(f===1?.29*rear:!tall?-.39*swing:0));
      const lift=hip*(.155*gait*max(0,cos(phase))+(f===1?.28*rear:!tall?.28*swing:0));
      const y=ankle+lift-bob+.117*wind;
      const drop=hip-y,len=hypot(drop,along),angle=PI/2-Math.atan2(along,drop);
      const bend=f*Math.acos(min(1,len/(2*bone))),segment=len/(2*cos(bend));
      const x=s*track,z=f===1?fore:hind;
      const ky=hip-segment*sin(angle-bend),kz=z+segment*cos(angle-bend);
      plant(parts.upper,i,x,hip,z,angle-bend,segment/bone);
      plant(parts.lower,i,x,ky,kz,angle+bend,segment/bone);
      shin.position.set(x,ky,kz);shin.rotation.x=angle+bend;shin.scale.z=segment/bone;
      plant(parts.foot,i,x,y,z+along,.13*gait*cos(phase));
    }
    for(const mesh of [parts.ear,parts.upper,parts.lower,parts.foot]){
      mesh.count=mesh===parts.ear?2:4;
      mesh.instanceMatrix.needsUpdate=true;
    }
  }};
}
export const createGiraffe=(scene,art)=>createRunner(scene,"giraffe",art);
export const createZebra=(scene,art)=>createRunner(scene,"zebra",art);

// One court-sized decal uses the same coordinates and timing as the hit
// tests. The second bloom inverts the safe area. The returning lightning
// takes the previous gaps, with a fresh warning before it moves.
export function createPlainsHazards(scene){
  const radius={value:16},origin={value:[0,0]},axis={value:[0,1]},briar={value:false};
  const beat={value:0},reverse={value:false},front={value:-17},still={value:false};
  const spacing={value:5.8},width={value:1.42},bloom={value:3.1};
  const mat=new Shader({
    uniforms:{radius,origin,axis,briar,beat,reverse,front,still,spacing,width,bloom},
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 local;
      void main(){
        local=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 local;
      uniform bool briar,reverse,still;
      uniform vec2 origin,axis;
      uniform float radius,beat,front,spacing,width,bloom;
      void main(){
        if(length(local)>radius)discard;
        vec2 p=local-origin;
        float edge,pattern,impact;
        vec3 danger;
        if(briar){
          float d=length(p);
          float a=atan(p.x,p.y+.0001);
          edge=(d-bloom)*(reverse?-1.:1.);
          float petals=abs(sin(a*6.));
          pattern=smoothstep(.77,.99,cos(d*5.-petals*3.));
          impact=1.-smoothstep(.04,.18,abs(d-bloom*(reverse?beat:1.-beat)));
          danger=vec3(1.,.12,.055);
        }else{
          float across=dot(p,vec2(axis.y,-axis.x));
          float along=dot(local,axis);
          float stripe=mod(across+(reverse?0.:.5*spacing),spacing)-.5*spacing;
          edge=abs(stripe)-width;
          float wave=(along-front)*(reverse?-1.:1.);
          float zig=abs(fract(along*.84)-.5)-.25;
          pattern=1.-smoothstep(.02,.13,abs(stripe-1.47*zig));
          impact=(1.-smoothstep(.16,1.8,abs(wave)))*step(edge,0.)*step(1.,beat);
          danger=mix(vec3(.44,.022,1.),vec3(1.,.093,.24),beat);
          if(beat>=1.&&wave<-.92)discard;
        }
        float rim=1.-smoothstep(.04,.15,abs(edge));
        vec3 col=edge<0.?mix(danger,vec3(1.,.77,.49),.42*pattern):vec3(.012,.85,.55);
        float pulse=still?0.:.059*cos(beat*10.);
        gl_FragColor=vec4(mix(col,vec3(.92,1.,.91),max(rim,impact)),
          min(.98,(edge<0.?.38+.21*beat:.22)+pulse+max(.54*rim,impact)));
        #include <colorspace_fragment>
      }`
  });
  const mark=new Mesh(new Plane(32,32).rotateX(-PI/2),mat);
  mark.visible=false;scene.add(mark);
  let age,interval,echo,spent;
  function launch(site,dog,boss,bearing,rage){
    mark.position.set(site.x,.139,site.z);mark.visible=true;
    origin.value=[dog.x-site.x,dog.z-site.z];
    axis.value=[sin(bearing),cos(bearing)];radius.value=site.r;
    briar.value=site.id==="giraffe";echo=rage;
    interval=briar.value?(rage?1.32:1.64):1.06;
    front.value=-radius.value-1;age=beat.value=0;spent=reverse.value=false;
  }
  function tick(dt,dog,airborne,hurt,reduced){
    if(!mark.visible)return;
    still.value=!!reduced;
    age+=dt;beat.value=min(1,age/interval);
    if(age<interval)return;
    const x=dog.x-mark.position.x,z=dog.z-mark.position.z;
    const [a,b]=origin.value,[u,v]=axis.value,back=reverse.value;
    const run=briar.value?0:1.82;
    let hit=false;
    if(briar.value){
      hit=(hypot(x-a,z-b)<bloom.value)!==back;
    }else{
      const sign=back?-1:1;
      const along=x*u+z*v,across=(x-a)*v-(z-b)*u;
      const from=front.value;
      front.value=sign*(radius.value+1)*(2*min(1,(age-interval)/run)-1);
      if(!spent&&sign*(along-from)>=-.79&&sign*(along-front.value)<=.79){
        const lane=across/spacing.value+(back?.5:0);
        hit=abs(lane-Math.round(lane))*spacing.value<width.value;
        spent=hit;
      }
    }
    if(age>=interval+run){
      if(echo){
        echo=spent=false;reverse.value=true;
        age=beat.value=0;
      }else mark.visible=false;
    }
    if(hit)hurt(briar.value?38:36,mark.position.x+a,mark.position.z+b);
  }
  return {launch,tick,clear(){mark.visible=false;},
    get hint(){
      if(!mark.visible)return "";
      const back=reverse.value;
      const cue=briar.value?(back?"Return to the green circle":"Leave the thorn circle"):
        back?"Switch to a new green lane":"Strafe to a green lane";
      return age<interval?cue+" · "+(interval-age).toFixed(1):cue;
    }
  };
}

export function plainsCourt(root,site,{ell,link,mount}){
  const tall=site.id==="giraffe";
  for(let i=0;i<8;i++){
    const a=(i+.5)*tau/8,s=sin(a),c=cos(a),r=site.r+6;
    const at=(w,h,d=0)=>[s*(r-d)+c*w,h,c*(r-d)-s*w];
    link(tall?wood:night,at(0,0),at(0,2.25),.55,.32);
    for(const y of [.15,.4,2.15])link(tall?gold:blue,at(0,y),at(0,y+.13),.59);
    if(tall){
      for(const sign of sides){
        link(gold,at(0,2.25),at(.97*sign,3.08),.22,.171);
        link(sun,at(.97*sign,3.08),at(1.18*sign,4.29),.181,.012);
        link(wood,at(.97*sign,3.08),at(1.7*sign,3.64),.167,.022);
        ell(leaf,...at(1.38*sign,3.68),.22,.59,.21,0,a,-sign*.78);
      }
      ell(emerald,...at(0,3.65),.39,.63,.33);
    }else{
      for(const sign of sides){
        link(blue,at(.76*sign,0),at(.95*sign,3.92),.37,.063);
        link(ice,at(.78*sign,.49,.26),at(.92*sign,3.73,.09),.065,.025);
      }
      const bolt=[at(.48,5),at(-.41,3.61),at(.33,3.61),at(-.49,2.27)];
      for(let j=1;j<bolt.length;j++)link(j===2?violet:ice,bolt[j-1],bolt[j],.119,.088);
    }
  }
  mount(root);
}
