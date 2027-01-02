import {on as Group,de as Mesh,zn as Shader,ti as Plane} from "./three.js";
const {sin,cos,abs,min,PI}=Math,tau=2*PI,sides=[-1,1];

function joint(parent,x=0,y=0,z=0){
  const g=new Group();
  parent.add(g);g.position.set(x,y,z);
  return g;
}

// Solar Roar covers the court except for a wedge behind the King.
// Rift Roll uses the line's signed displacement, so even a slow frame
// crossing the entire wave cannot accidentally skip a grounded hit.
export function createSavannaHazards(scene){
  const roar={value:false},origin={value:[0,0]},axis={value:[0,1]},cone={value:0};
  const progress={value:0},front={value:0},reverse={value:false},still={value:false};
  const radius={value:16},width={value:.68};
  const mat=new Shader({
    uniforms:{roar,origin,axis,cone,progress,front,reverse,still,radius,width},
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 local;
      void main(){
        local=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 local;
      uniform bool roar,reverse,still;
      uniform vec2 origin,axis;
      uniform float progress,front,radius,cone,width;
      void main(){
        if(length(local)>radius)discard;
        if(roar){
          vec2 p=local-origin;
          float d=length(p);
          float edge=dot(p,axis)+d*cone;
          float rays=smoothstep(.6,.9,cos(18.*atan(p.x,p.y)+.22*d));
          float band=abs(d-(1.-progress)*radius*1.8);
          float ripple=cos(d*3.1-(still?0.:progress*12.));
          vec3 heat=mix(vec3(1.,.12,.01),vec3(1.,.76,.08),.37+.22*ripple+.33*rays);
          float rim=1.-smoothstep(.04,.17,abs(edge));
          float glow=1.-smoothstep(.09,.32,band);
          vec3 col=edge<0.?vec3(.02,.92,.5):heat;
          gl_FragColor=vec4(mix(col,vec3(1.,.95,.7),max(glow,rim)),
            min(1.,.26+.25*progress+.52*max(glow,rim)));
        }else{
          float d=(dot(local,axis)-front)*(reverse?-1.:1.);
          float crosswise=dot(local,vec2(axis.y,-axis.x));
          float edge=abs(d)-width;
          float chevron=abs(fract(crosswise*.5)-.5);
          float line=1.-smoothstep(.025,.11,abs(fract((d+chevron)*.58)-.5));
          float fade=1.-smoothstep(0.,4.,edge);
          vec3 color=reverse?vec3(.56,.12,1.):vec3(.02,.48,1.);
          if(edge<=0.)color=vec3(1.,.16,.045);
          float rim=1.-smoothstep(.015,.13,abs(edge));
          gl_FragColor=vec4(mix(color,vec3(.97,1.,1.),max(rim,.6*line)),fade*(edge<=0.?.88:.28+.35*line));
        }
        #include <colorspace_fragment>
      }`
  });
  const mark=new Mesh(new Plane(32,32).rotateX(-PI/2),mat);
  mark.visible=false;scene.add(mark);
  let age,duration,x,z,echo,spent;
  function launch(site,player,boss,yaw,rage){
    mark.position.set(site.x,.137,site.z);mark.visible=true;
    radius.value=site.r;axis.value=[sin(yaw),cos(yaw)];
    x=boss.x;z=boss.z;origin.value=[x-site.x,z-site.z];
    roar.value=site.id==="lion";
    age=progress.value=0;spent=reverse.value=false;
    cone.value=rage?.62:.32;
    duration=roar.value?(rage?1.47:1.92):1.95;
    echo=rage&&!roar.value;
    front.value=-radius.value-1;
  }
  function tick(dt,player,airborne,hurt,reduced){
    if(!mark.visible)return;
    still.value=!!reduced;
    age+=dt;
    const t=progress.value=min(1,age/duration),[u,v]=axis.value;
    if(roar.value){
      if(t<1)return;
      mark.visible=false;
      const a=player.x-x,b=player.z-z;
      if(a*u+b*v>=-Math.hypot(a,b)*cone.value)hurt(43,x,z);
      return;
    }
    const sign=reverse.value?-1:1;
    const p=(player.x-mark.position.x)*u+(player.z-mark.position.z)*v;
    const before=sign*(p-front.value);
    front.value=sign*(radius.value+1)*(2*t-1);
    if(!spent&&before>=-width.value&&sign*(p-front.value)<=width.value){
      spent=true;
      if(!airborne)hurt(35,x,z);
    }
    if(t===1){
      if(echo&&mark.visible){
        echo=spent=false;reverse.value=true;
        age=progress.value=0;
      }else mark.visible=false;
    }
  }
  return {launch,tick,clear(){mark.visible=false;},
    interrupt(){
      if(!mark.visible||!roar.value)return false;
      mark.visible=false;return true;
    },
    get hint(){
      if(!mark.visible)return "";
      if(roar.value)return "Bark now or get behind · "+(duration-age).toFixed(1);
      return reverse.value?"Jump the returning wave":"Jump over the red line";
    }
  };
}

export function createLion(scene,{ell,link,mount}){
  const root=joint(scene),body=joint(root,0,1.35),head=joint(body,0,.42,.88);
  const jaw=joint(head,0,-.23,.53),tail=joint(body,0,.06,-1.16);
  const amber=0xb96a24,fur=0xdf9034,cream=0xffdea0,russet=0x793416;
  const mane=0x491f1a,ink=0x1b1420,gold=0xffb526,ivory=0xfff4d7,teal=0x28ddd1;
  const legs=[];
  ell(amber,0,0,-.13,.57,.58,1.2);
  ell(fur,0,.01,.36,.68,.75,.91);
  ell(cream,0,-.25,-.17,.49,.38,.98);
  ell(fur,0,0,-.77,.6,.59,.59);
  mount(body);
  ell(mane,0,-.11,-.13,.93,1.02,.69);
  // Overlap pointed outer locks with the smaller, lighter inner ruff.
  for(let i=0;i<21;i++){
    const a=tau*i/21,c=cos(a),s=sin(a),r=.93+.087*sin(i*7);
    link(i%2?russet:mane,[.66*s,.71*c-.12,.03],[1.15*r*s,1.22*r*c-.22,-.25],.315,.011);
    ell(i%3?russet:0x923b17,.696*s,.751*c-.1,.24,.234,.4,.263,-.23,0,-a);
  }
  ell(fur,0,0,.27,.64,.668,.58);
  for(const s of sides){
    ell(fur,s*.57,.52,.275,.218,.244,.115,0,0,-s*.39);
    ell(mane,s*.59,.53,.335,.146,.154,.086);
    ell(cream,s*.413,-.197,.513,.208,.315,.215,0,0,-s*.36);
    ell(ink,s*.281,.073,.769,.184,.117,.093,0,s*.36,s*.28);
    ell(gold,s*.268,.075,.815,.113,.089,.075);
    ell(ink,s*.267,.068,.872,.038,.077,.033);
    ell(ivory,s*.237,.098,.904,.024,.024,.018);
    link(russet,[s*.079,.136,.833],[s*.482,.29,.67],.059,.089);
    ell(cream,s*.182,-.196,.851,.254,.186,.215);
    for(let j=0;j<3;j++)ell(mane,s*(.18+.073*j),-.186-.031*(j%2),1.063-.017*j,.018,.018,.016);
    link(ivory,[s*.241,-.282,.909],[s*.19,-.523,.922],.074,.008);
    link(gold,[0,.429,.715],[s*.463,.47,.554],.081,.096);
    link(gold,[s*.463,.47,.554],[s*.52,.99,.344],.101,.012);
  }
  ell(amber,0,.002,.778,.2,.286,.158,.54);
  ell(ink,0,-.112,1.009,.195,.113,.108);
  link(gold,[0,.458,.672],[0,1.209,.443],.205,.012);
  ell(teal,0,.65,.65,.112,.15,.076);
  mount(head);
  ell(cream,0,-.123,.19,.352,.169,.319);
  ell(ink,0,-.035,.209,.358,.093,.334);
  ell(0xac4a52,0,.023,.255,.212,.053,.228);
  mount(jaw);
  const path=t=>[.31*sin(2.6*t),-.84*sin(2.85*t),-1.06*t];
  for(let i=0;i<9;i++)link(amber,path(i/9),path((i+1)/9),.097-i*.005,.093-i*.005);
  ell(mane,...path(1),.128,.231,.155,-.47);
  mount(tail);
  for(const s of sides)for(const f of sides){
    const leg=joint(body,s*.43,0,.669*f);
    const knee=[0,-.63,-.156*f],ankle=[0,-1.19,.037];
    ell(f>0?amber:fur,0,-.266,.011,.269,.497,.319,.2*f);
    link(amber,knee,ankle,.187,.116);
    link(gold,[0,-.882,-.09*f],[0,-.984,-.055*f],.183,.179);
    ell(cream,0,-1.21,.116,.216,.148,.282);
    for(let i=-1;i<=1;i++)ell(amber,i*.115,-1.223,.288,.086,.119,.145);
    mount(leg);legs.push({leg,s,f});
  }
  return {root,pose(t,state,u,rage,hit,reduced){
    const m=+!reduced,wind=state==="windup"?u:0,fall=state==="defeat"?u:0;
    const pounce=state==="charge",run=state==="walk"||pounce;
    const stride=run?m*sin(t*(pounce?19:10)):0,swipe=state==="sweep"?sin(PI*u):0;
    const bite=state==="peck"?sin(PI*u):0,jump=state==="slam"?sin(PI*min(1,u/.6)):0;
    body.position.y=1.35-.18*wind+.73*jump+.025*m*sin(3*t)-.68*fall;
    body.rotation.set(.18*wind-.25*jump,state==="sweep"?tau*u:0,.14*m*hit+fall*1.36);
    head.rotation.set(.11+.56*bite-.69*jump-.41*wind+.62*(state==="stagger"),.07*m*sin(t*2),m*.053*stride);
    head.position.z=.88+.45*bite;
    jaw.rotation.x=.08+.29*rage+.44*wind+.74*bite+.63*jump;
    tail.rotation.y=m*.55*sin(3*t);tail.rotation.x=.14+.66*swipe;
    for(const {leg,s,f} of legs){
      leg.rotation.x=s*f*stride*(pounce?.64:.36)-f*.44*jump-(f>0?swipe:0);
      leg.rotation.z=f>0?s*swipe*.65:0;
    }
  }};
}

export function createElephant(scene,{ell,link,mount}){
  const root=joint(scene),body=joint(root,0,1.89),head=joint(body,0,.37,.89);
  const ears=[],legs=[],trunk=[];
  const hide=0x696881,slate=0x454960,silver=0x9996ac,rose=0x99697c,ink=0x17162b;
  const gold=0xf2b750,cyan=0x58eee2,lapis=0x144c76,ivory=0xffefd2;
  ell(hide,0,.04,-.17,1.02,1.03,1.51);
  ell(slate,0,-.11,-.36,.95,.93,1.27);
  ell(hide,0,.04,.58,.96,1.044,.97);
  for(const s of sides){
    ell(lapis,s*.88,.221,-.22,.188,.78,.87,0,0,s*.154);
    for(let j=0;j<=6;j++){
      const r=(j-3)*.219;
      ell(gold,s*.966,-.49+.51*r*r,-.22+r,.068,.122,.103);
    }
  }
  mount(body);
  ell(hide,0,0,.209,.898,.894,.767);
  ell(silver,0,.26,.525,.676,.59,.493);
  for(const s of sides){
    ell(hide,s*.44,-.24,.554,.392,.46,.372);
    ell(ink,s*.531,.047,.809,.16,.111,.111,0,s*.38,-s*.216);
    ell(gold,s*.539,.059,.87,.107,.079,.073);
    ell(ink,s*.516,.042,.917,.05,.064,.04);
    ell(ivory,s*.489,.094,.94,.023,.023,.022);
    ell(slate,s*.56,.234,.792,.265,.077,.094,0,s*.491,s*.226);
    // Tusks flare out, sweep forward, then turn up at the tip.
    const at=t=>[s*(.46+.76*t-.18*t*t),-.413-.6*t+.94*t*t,.639+1.46*t-.41*t*t];
    for(let i=0;i<9;i++)link(i===1?gold:ivory,at(i/9),at((i+1)/9),.163-.017*i,.146-.017*i);
    for(let i=0;i<3;i++)link(i===1?lapis:gold,[0,.285+.068*i,1.005],[s*.653,.551+.056*i,.665],.058);
  }
  ell(gold,0,.372,1.001,.187,.291,.075);
  ell(cyan,0,.37,1.05,.115,.199,.055);
  mount(head);
  for(const s of sides){
    const ear=joint(head,s*.613,.25,.077);
    ell(slate,s*.559,.023,-.053,.694,.839,.199,0,.15*s,-.39*s);
    ell(hide,s*.624,-.367,-.078,.471,.646,.16,0,.15*s,-.28*s);
    ell(rose,s*.548,-.068,.037,.534,.667,.133,0,.18*s,-.34*s);
    for(let j=0;j<5;j++){
      const a=j*.53-.76;
      link(hide,[s*.21,-.071,.148],[s*(.3+.65*cos(a)),.564*sin(a),.113],.046,.012);
    }
    link(gold,[s*.788,-.837,0],[s*.791,-1.134,0],.055,.027);
    ell(cyan,s*.791,-1.162,0,.09,.146,.091);
    mount(ear);ears.push({s,ear});
    for(const f of sides){
      const leg=joint(body,s*.577,-.14,f*.842-.164);
      link(hide,[0,0,0],[0,-1.596,0],.39,.284);
      ell(hide,0,-.31,0,.411,.59,.416);
      ell(slate,0,-1.536,0,.346,.213,.401);
      for(let k=0;k<3;k++){
        const y=-1.28+.092*k;
        link(k===1?lapis:gold,[0,y,0],[0,y+.091,0],.323);
        ell(silver,.176*(k-1),-1.641,.323-.063*abs(k-1),.101,.098,.076);
      }
      mount(leg);legs.push({leg,s,f});
    }
  }
  // A chain of tapering joints keeps the tip attached during the hook.
  for(let i=0;i<7;i++){
    const r=.302-.026*i;
    const part=i?joint(trunk[i-1],0,-.289,0):joint(head,0,-.081,.914);
    link(hide,[0,.024,0],[0,-.302,0],r,r-.026);
    ell(hide,0,0,0,r,r,r);
    link(i===5?gold:slate,[0,-.148,0],[0,-.173,0],r-.005);
    if(i===6)ell(ink,0,-.302,0,.064,.011,.059);
    mount(part);trunk.push(part);
  }
  return {root,pose(t,state,u,rage,hit,reduced){
    const m=+!reduced,wind=state==="windup"?u:0,fall=state==="defeat"?u:0;
    const rush=state==="charge",spin=state==="sweep",jab=state==="peck"?sin(PI*u):0;
    const stomp=state==="slam"?sin(PI*min(1,u/.6)):0;
    const stride=rush||state==="walk"?m*sin(t*(rush?13:7)):0;
    body.position.y=1.89+.026*m*sin(t*2.4)-.21*wind+.43*stomp-1.05*fall;
    body.rotation.set(-.27*stomp+.085*wind,spin?tau*u:0,.13*m*hit+1.43*fall);
    head.rotation.x=.07-.36*wind-.133*stomp+.3*(state==="stagger");
    head.rotation.y=.069*m*sin(1.73*t);
    for(const {s,ear} of ears){
      ear.rotation.y=s*(.37-.41*wind+.26*rush+.172*m*cos(4*t));
      ear.rotation.z=s*(.11*rage+.12*stomp);
    }
    for(const [i,part] of trunk.entries()){
      part.rotation.x=i===0?-.42-1.08*jab-.85*spin-.34*rush:
        .115-.50*(i>3)-.17*wind-.03*rage+.058*m*sin(3*t-i*.27);
      part.rotation.z=.043*m*sin(2*t+i*.31)+.126*spin;
    }
    for(const {leg,s,f} of legs)leg.rotation.x=.29*stride*s*f-(f>0?.52*stomp:0);
  }};
}

// Solar discs and paired ivory arches alternate with the arena standards.
export function savannaCourt(root,site,{ell,link,mount}){
  const lion=site.id==="lion";
  for(let i=0;i<8;i++){
    const a=(i+.5)*tau/8,s=sin(a),c=cos(a),r=site.r+6;
    const at=(w,h,d=0)=>[s*(r-d)+c*w,h,c*(r-d)-s*w];
    link(0x493235,at(0,0),at(0,2.25),.57,.392);
    for(const h of [.21,.52,1.86,2.22])link(0xc48a30,at(0,h),at(0,h+.113),.519,.519);
    if(lion){
      for(let j=0;j<12;j++){
        const b=tau*j/12;
        link(0xdf7422,at(.59*sin(b),3.32+.59*cos(b)),at(1.27*sin(b),3.32+1.27*cos(b)),.195,.01);
      }
      ell(0xffb83d,...at(0,3.32),.85,.85,.24,0,a);
      ell(0xe84716,...at(0,3.32,.17),.62,.62,.144,0,a);
    }else{
      for(const side of sides){
        const arch=t=>at(side*(.19+3.18*t*(1-t)),2.23+t*2.48);
        for(let j=0;j<8;j++)link(0xffefd2,arch(j/8),arch((j+1)/8),.25-j*.028,.222-j*.028);
      }
      ell(0x26c6d9,...at(0,3.57),.42,.717,.42);
    }
  }
  mount(root);
}
