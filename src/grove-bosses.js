import { on as Group, de as Mesh, On as Basic, Sr as Ring, Pi as Sphere,
  Ar as Standard, Le as Geometry, Qe as Attribute, Zt as Color } from "./three.js";

const { sin, cos, PI, max, min } = Math, tau=2*PI;
function pivot(parent,x=0,y=0,z=0){
  const node=new Group();
  node.position.set(x,y,z);
  parent.add(node);
  return node;
}

// A continuous coil, from the tip of the tail to the upright neck.
// Stagger the brass scales along the spine and darken the contact patches.
function coil(root) {
  const vertices=[],indices=[],colors=[],color=new Color();
  const steps=168,sides=20;
  for(let i=0;i<=steps;i++){
    const t=i/steps,a=t*2.43*tau+.6;
    const radius=1.73-1.67*t*t*t, width=.008+.386*min(t*5,1);
    const y=width+.47*t**3+.18*sin(PI*t);
    for(let j=0;j<sides;j++){
      const theta=j*tau/sides,d=radius+cos(theta)*width;
      vertices.push(sin(a)*d,y+sin(theta)*width,cos(a)*d);
      const band=(i+Math.abs(5-j))%21;
      color.setHex(j>11?0x7c4632:band<2?0xffbd64:band<8?0x4e3231:0xb85a31);
      color.multiplyScalar((.91+.085*((i+j)%2))*(1+min(0,sin(theta))*.6));
      colors.push(color.r,color.g,color.b);
      if(i){
        const k=i*sides+j,l=i*sides+(j+1)%sides;
        indices.push(k-sides,k,l,l,l-sides,k-sides);
      }
    }
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(new Float32Array(vertices),3));
  g.setAttribute("color",new Attribute(new Float32Array(colors),3));
  g.setIndex(indices);g.computeVertexNormals();
  const tail=new Mesh(g,new Standard({vertexColors:true,roughness:.53,metalness:.18}));
  tail.castShadow=tail.receiveShadow=true;root.add(tail);
}

export function createCobra(scene,{ell,link,mount}){
  const root=pivot(scene),base=pivot(root),neck=pivot(base,0,.72,0),head=pivot(neck,0,2.15,.31);
  const jaw=pivot(head,0,-.11,.08),tongue=pivot(jaw,0,.019,.88);
  const dark=0x2f1b25,bronze=0xac5237,copper=0xdc7643,amber=0xffb64e,cream=0xffe7a1;
  coil(base);
  link(bronze,[0,-.24,0],[0,1.97,.04],.39,.49);
  for(let j=0;j<15;j++){
    const t=j/14;
    ell(j%4===0?amber:cream,0,.04+2*t,.29+.14*t,.316+.066*t,.121,.171,.18);
  }
  mount(neck);
  const fans=[];
  for(const s of [-1,1]){
    const hood=pivot(neck);
    fans.push([hood,s]);
    ell(dark,s*.54,1.27,-.04,.77,1.07,.25,0,0,-s*.48);
    ell(copper,s*.57,1.32,0,.646,1.001,.246,0,0,-s*.48);
    for(let j=0;j<11;j++){
      const t=j/10,w=.19+.55*sin(t*PI),x=.34+.54*t,y=.34+1.9*t;
      ell(j%3?bronze:amber,s*x,y,.144,w*.83,.092,.113,0,0,-s*.35);
    }
    for(const side of [-1,1]){
      const z=side*.251;
      ell(dark,s*.883,1.71,z,.39,.427,.103,0,0,-s*.43);
      ell(amber,s*.89,1.71,z*1.29,.282,.317,.059,0,0,-s*.43);
      ell(dark,s*.89,1.71,z*1.47,.151,.22,.043,0,0,-s*.43);
    }
    mount(hood);
  }
  ell(bronze,0,.059,.17,.703,.411,.761);
  ell(copper,0,.04,.62,.549,.316,.526);
  ell(dark,0,-.122,.56,.562,.089,.589);
  for(const s of [-1,1]){
    ell(dark,s*.482,.157,.611,.189,.173,.203);
    ell(amber,s*.502,.166,.661,.157,.15,.195);
    ell(0x120c12,s*.555,.178,.82,.042,.112,.04);
    ell(cream,s*.565,.245,.839,.018,.022,.02);
    ell(bronze,s*.412,.312,.572,.298,.074,.282,.01,.15,-s*.33);
    ell(dark,s*.222,.084,1.082,.059,.041,.057);
    link(cream,[s*.378,-.148,.841],[s*.349,-.536,.74],.087,.008);
  }
  for(let j=-1;j<=1;j++)ell(amber,j*.186,.395,.218,.11,.072,.216,.117,j*.245);
  mount(head);
  ell(bronze,0,-.147,.415,.464,.143,.579);
  ell(0x822735,0,-.052,.425,.452,.093,.535);
  mount(jaw);
  link(0xde4b5f,[0,0,0],[0,.01,.46],.043,.027);
  for(const s of [-1,1])link(0xf15f66,[0,.01,.46],[s*.12,.093,.67],.026,.002);
  mount(tongue);
  return {root,pose(t,state,u,rage,hit,reduced,next){
    const wind=state==="windup"?u:0,down=state==="defeat"?u:0,shake=reduced?.18:1;
    const striking=state==="peck"||state==="slam",rush=state==="charge";
    const snap=striking?sin(PI*min(1,u/(state==="peck"?.74:1))):0;
    const sway=sin(t*(rage?3.44:2.1))*shake;
    base.rotation.y=state==="sweep"?tau*u:0;
    base.scale.y=1-.64*down;
    neck.rotation.z=.123*sway*(1-wind)+hit*.18+down*.85;
    neck.rotation.x=.07+.89*snap+.73*rush-.47*wind+.54*(state==="stagger");
    head.rotation.x=-neck.rotation.x*.55+.16*snap;
    head.rotation.y=.091*sway;
    jaw.rotation.x=.061+.73*max(wind,snap)+.368*rush;
    tongue.scale.z=.035+.965*max(wind,shake*max(0,sin(t*5))**4);
    for(const [fan,s] of fans)fan.rotation.y=s*(.32+.056*sway+.67*rush-.36*wind-.17*rage);
  }};
}

export function createStag(scene,{ell,link,mount}){
  const root=pivot(scene),body=pivot(root,0,1.63,0),neck=pivot(body,0,.18,.68),head=pivot(neck,0,1.05,.55);
  const ink=0x151c31,coat=0x46547c,light=0x859ac4,silver=0xe6ecff,tip=0x76f8ff;
  ell(coat,0,.02,0,.53,.604,1.27);
  ell(ink,0,.198,-.15,.471,.47,1.15);
  ell(light,0,-.177,.03,.479,.483,1.02);
  ell(coat,0,.015,.69,.563,.672,.624);
  ell(silver,0,.16,-1.21,.14,.292,.166,-.463);
  for(const s of [-1,1])for(let j=0;j<12;j++){
    const z=j*.117-.713,y=.06+.18*cos(j*2.37);
    ell(silver,s*(.524-.147*z*z),y,z,.031,.034,.066,.49);
  }
  mount(body);
  const legs=[];
  for(const s of [-1,1])for(const rear of [false,true]){
    const limb=pivot(body,s*.365,0,rear?-.769:.81),knee=pivot(limb,0,-.83,rear?.22:-.06);
    ell(coat,0,-.033,0,.237,.561,.37,rear?-.229:.107);
    link(coat,[0,-.13,0],[0,-.84,knee.position.z],.234,.114);
    mount(limb);
    const bend=rear?-.397:.084;
    ell(ink,0,0,0,.122,.13,.139);
    link(ink,[0,0,0],[0,-.36,bend],.108,.074);
    link(light,[0,-.36,bend],[0,-.73,bend+.061],.081,.065);
    link(tip,[0,-.56,bend+.034],[0,-.62,bend+.043],.087,.088);
    for(const toe of [-1,1])ell(ink,.053*toe,-.714,bend+.116,.062,.097,.149,.132,-.07*toe);
    mount(knee);legs.push({limb,knee,s,rear});
  }
  link(coat,[0,0,0],[0,1.02,.55],.507,.282);
  for(let j=0;j<9;j++){
    const t=j/8;
    ell(j%2?light:silver,0,.05+t*.84,.438+.292*t,.301-.073*t,.456-.133*t,.142,.46);
  }
  mount(neck);
  ell(coat,0,0,0,.361,.397,.454);
  ell(light,0,-.145,.339,.241,.21,.431,.354);
  ell(ink,0,-.213,.701,.187,.123,.141);
  ell(silver,0,-.321,.47,.154,.093,.272,.31);
  ell(tip,0,.153,.399,.048,.124,.049,.26);
  for(const s of [-1,1]){
    ell(ink,s*.278,.043,.226,.091,.103,.122);
    ell(tip,s*.302,.053,.274,.068,.073,.09);
    ell(coat,s*.512,.13,-.091,.379,.146,.13,.2,0,s*.53);
    ell(light,s*.548,.163,-.01,.282,.08,.061,.2,0,s*.53);
    // Broad beams carry a brow tine, a swept trez tine and a three-point crown.
    const branches=[
      [[.21,.22,-.06],[.48,.604,-.246],[.944,.732,-.31],[1.301,1.135,-.47],[1.383,1.495,-.642],[1.267,1.951,-.644]],
      [[.435,.543,-.204],[.416,.855,.193],[.257,1.104,.379]],
      [[.806,.686,-.288],[.847,1.143,-.089],[.773,1.456,.156]],
      [[1.201,1.03,-.42],[1.587,1.248,-.387],[1.871,1.697,-.296]],
      [[1.373,1.449,-.617],[1.096,1.626,-.406],[1.008,1.813,-.248]]
    ];
    for(const [i,points] of branches.entries()){
      let radius=i?.077:.112;
      for(let k=1;k<points.length;k++){
        const [ax,ay,az]=points[k-1],[bx,by,bz]=points[k];
        const end=k===points.length-1?.005:radius*.84;
        link(end===.005?tip:i||k>2?silver:light,[s*ax,ay,az],[s*bx,by,bz],radius,end);
        if(k>1)ell(silver,s*ax,ay,az,radius,radius,radius);
        radius=end;
      }
    }
  }
  mount(head);
  // Cold fill light on the fur and branching antlers keeps their silhouette
  // readable at night. All joints share one vertex-coloured material.
  const coatMaterial=body.children.find(child=>child.isMesh).material;
  coatMaterial.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(.27,.49,.77);");
  };
  const lights=new Group();head.add(lights);
  const bead=new Sphere(1,8,5),glow=new Basic({color:tip,toneMapped:false});
  for(const side of [-1,1]){
    const eye=new Mesh(bead,glow);
    eye.scale.set(.038,.05,.053);eye.position.set(.327*side,.05,.316);lights.add(eye);
  }
  return {root,pose(t,state,u,rage,hit,reduced,next){
    const run=state==="charge",walk=state==="walk",down=state==="defeat"?u:0;
    const antlers=state==="peck"?sin(PI*u):0,w=state==="windup"?u:0;
    const rear=w&&next==="slam"?w:state==="slam"?max(0,1-u/.6):0;
    const stride=t*(run?18:8),swing=run?.73:walk?.37:0,motion=reduced?.22:1;
    body.rotation.y=state==="sweep"?tau*u:0;
    body.rotation.x=-.51*rear+.13*antlers;
    body.rotation.z=down*1.46+.17*hit;
    body.position.y=1.63+.43*rear-1.01*down+motion*(swing*.164*Math.abs(sin(stride))+.02*sin(3*t));
    neck.rotation.x=-.12+.87*run+.86*w*(next!=="slam")+1.19*antlers+.76*(state==="stagger");
    head.rotation.x=.13+.55*run+.35*antlers+.29*w;
    head.rotation.y=state==="idle"?.19*sin(t*1.5)*motion:0;
    glow.color.setHex(rage?0xffca53:tip);
    for(const leg of legs){
      const phase=stride+(leg.rear?PI:0)+(leg.s<0?(run?.58:PI):0);
      leg.limb.rotation.x=swing*cos(phase)+(leg.rear?.4:-.76)*rear;
      leg.knee.rotation.x=max(0,sin(phase))*swing*(leg.rear?-1:1)+1.12*rear*(!leg.rear);
    }
  }};
}

// Only one burst may be live. The attack freezes its bearing on the ground
// before firing so a turn or knockback never moves the promised safe paths.
export function createCourtHazard(scene) {
  const layer=pivot(scene);
  layer.visible=false;
  function circle(parent,inner,outer,color,opacity){
    const mesh=new Mesh(new Ring(inner,outer,80).rotateX(-PI/2),new Basic({
      color,opacity,transparent:true,depthWrite:false,toneMapped:false
    }));
    parent.add(mesh);
    return mesh;
  }
  const moon=pivot(layer),safe=pivot(moon);
  const glow=circle(safe,0,1,0x1ceaff,.47);
  const rim=circle(safe,.95,1,0xbcffff,1);
  const countdown=circle(safe,.98,1,0xffd36f,.9);
  const eclipse=circle(moon,0,1,0x681877,.42);
  // Surface marks stay visible beneath the airborne balls of venom.
  const venom=pivot(layer);
  const orbs=Array.from({length:5},()=>{
    const path=pivot(venom);
    const trail=circle(path,0,1,0xc4f92e,.42);
    const spit=new Mesh(new Sphere(1,12,8),new Standard({color:0xc7ff36,roughness:.23,emissive:0x628400}));
    spit.scale.set(.42,.39,.59);path.add(spit);
    const shadow=circle(path,.82,1,0xe7ff82,.98);
    return {path,trail,spit,shadow};
  });
  const steps=Array.from({length:5},()=>circle(moon,0,.13,0x95fffc,.92));
  const directions=["↑","↖","←","↙","↓","↘","→","↗"];
  let age,delay,spent=false,alternator=1,guide;
  function launch(site,player,boss,bearing,rage) {
    age=0;spent=false;layer.visible=true;
    moon.visible=site.id==="stag";venom.visible=!moon.visible;
    if(moon.visible){
      moon.position.set(site.x,.13,site.z);
      eclipse.scale.setScalar(site.r);
      delay=rage?1.42:1.82;
      // Pick a nearby patch of moonlight. Project the whole safe circle
      // inside the fight boundary even when the player hugs the fence.
      const side=(alternator*=-1)*(rage?5.6:4.9);
      const x=player.x-site.x+side*cos(bearing),z=player.z-site.z-side*sin(bearing);
      const d=min(1,(site.r-3)/Math.hypot(x,z));
      safe.position.set(x*d,.012,z*d);
      safe.scale.setScalar(rage?2.02:2.49);
    }else{
      venom.position.set(boss.x,.13,boss.z);
      delay=rage?.52:.71;
      orbs.forEach(({path,trail},j)=>{
        path.visible=rage||Math.abs(j-2)<=1;
        const a=bearing+(j-2)*(rage?.52:.65);
        path.rotation.y=a;
        const v=(boss.x-site.x)*sin(a)+(boss.z-site.z)*cos(a);
        const length=Math.sqrt(v*v+site.r**2-(boss.x-site.x)**2-(boss.z-site.z)**2)-v;
        trail.scale.set(.61,1,length/2);trail.position.z=length/2;
      });
    }
  }
  function tick(dt,player,airborne,hurt,reduced,facing=0) {
    if(!layer.visible)return;
    age+=dt;
    const t=age-delay;
    if(moon.visible){
      if(t>.42){layer.visible=false;return;}
      const progress=min(1,age/delay);
      eclipse.material.opacity=t<0?.14+progress*.31:.46*(1-t/.42);
      countdown.scale.setScalar(1+(1-progress)*1.6);
      // The patch may start just outside a phone camera's field of view.
      // A trail and a heading relative to the locked camera lead to it.
      const x=player.x-moon.position.x,z=player.z-moon.position.z;
      const dx=safe.position.x-x,dz=safe.position.z-z;
      const dist=Math.hypot(dx,dz),inside=dist<=safe.scale.x;
      const arrow=directions[(8+Math.round((Math.atan2(dx,dz)-facing)*4/PI))%8];
      guide=inside?"Moonfall · Safe, stay here":"Moonfall · "+arrow+" Reach the blue circle";
      for(let j=0;j<steps.length;j++){
        const step=steps[j];
        step.visible=!inside;
        if(inside)continue;
        const t=(j+1)/6*(dist-safe.scale.x)/dist;
        step.position.set(x+dx*t,.018,z+dz*t);
        step.material.opacity=reduced?.92:.72+.27*cos(j-age*11);
      }
      glow.material.opacity=inside?.62:.34;
      rim.material.color.setHex(inside?0xeeff94:0xafffff);
      if(t>=0&&!spent){
        spent=true;
        if(!inside)hurt(32,moon.position.x,moon.position.z);
      }
    }else{
      const d=1+max(0,t)*11;
      let flying=false;
      for(const {path,trail,spit,shadow} of orbs){
        if(!path.visible)continue;
        if(d>trail.scale.z*2){path.visible=false;continue;}
        flying=true;
        trail.material.opacity=t<0?.23+age*.45:.17;
        shadow.position.z=d;
        shadow.scale.setScalar(.63);
        spit.position.set(0,.32+(reduced?0:.17*Math.abs(sin(d))),d);
        const x=venom.position.x+d*sin(path.rotation.y),z=venom.position.z+d*cos(path.rotation.y);
        if(t>=0&&!spent&&!airborne&&Math.hypot(player.x-x,player.z-z)<.65){
          spent=true;
          hurt(26,x,z);
        }
      }
      if(!flying)layer.visible=false;
    }
  }
  return {launch,tick,clear(){layer.visible=false;alternator=1;},
    get hint(){return !layer.visible||spent?"":moon.visible?guide:"Forked venom · Jump or slip between bolts";}
  };
}
