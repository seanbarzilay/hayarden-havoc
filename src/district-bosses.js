import {on as Group,de as Mesh,zn as Shader,ti as Plane} from "./three.js";

// The train casts bands of eyes on the ground. The mantis instead locks
// each new pair of blades to the dog's position at the previous strike.
export function createDistrictHazards(scene){
  const fan={value:false},origin={value:[0,0]},axis={value:[0,1]},offset={value:0};
  const progress={value:0},still={value:false},radius={value:16},halfWidth={value:1.19};
  const material=new Shader({
    transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{fan,origin,axis,offset,progress,still,radius,halfWidth},
    vertexShader:`
      varying vec2 ground;
      void main(){
        ground=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 ground;
      uniform bool fan,still;
      uniform vec2 origin,axis;
      uniform float offset,progress,radius,halfWidth;
      void main(){
        if(length(ground)>radius)discard;
        vec2 p=ground-origin;
        float d=length(p);
        vec2 blade=abs(vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x))));
        float edge=fan?abs(mod(d+offset+4.,8.)-4.)-2.:min(blade.x,blade.y)-halfWidth;
        float outline=1.-smoothstep(.055,.15,abs(edge));
        float clock=1.-smoothstep(.045,.14,abs(edge+(fan?2.:halfWidth)*(1.-progress)));
        float motif=0.;
        if(fan){
          float a=atan(p.x,p.y)*12.;
          float iris=length(vec2(sin(a),1.25*(edge+2.)));
          motif=1.-smoothstep(.07,.16,abs(iris-.67));
        }else{
          float h=abs(fract((blade.x+blade.y)*.49-(still?0.:progress))-.5);
          motif=1.-smoothstep(.03,.11,h);
        }
        vec3 safe=vec3(.012,.88,.57),danger=fan?vec3(.99,.145,.027):vec3(.94,.029,.235);
        vec3 col=edge<0.?mix(danger,vec3(1.,.79,.32),motif*.71):safe;
        float opacity=edge<0.?.33+.32*progress+.18*motif:.18;
        float flare=still?0.:smoothstep(.9,1.,progress);
        gl_FragColor=vec4(mix(col,vec3(1.,.95,.72),max(clock*.8,flare*.45)),min(1.,opacity+.45*clock+.52*outline));
        #include <colorspace_fragment>
      }`});
  const mark=new Mesh(new Plane(32,32).rotateX(-Math.PI/2),material);
  mark.visible=false;scene.add(mark);
  let x,z,beat,count,interval,age,angle;
  function aim(target){
    x=target.x;z=target.z;
    origin.value=[x-mark.position.x,z-mark.position.z];
    const a=angle+(beat+1)*PI/4;
    axis.value=[sin(a),cos(a)];
  }
  function launch(site,player,boss,bearing,rage){
    fan.value=site.id==="peacock";
    mark.position.set(site.x,.136,site.z);mark.visible=true;
    radius.value=site.r;
    age=beat=offset.value=progress.value=0;
    count=(fan.value?1:2)+Number(rage);
    interval=fan.value?1.46:1.04;
    angle=bearing;
    aim(fan.value?boss:player);
  }
  function tick(dt,player,airborne,hurt,reduced=false){
    if(!mark.visible)return;
    still.value=reduced;
    age+=dt;
    if(age>=interval){
      const strikeX=x,strikeZ=z;
      const a=player.x-x,b=player.z-z,[u,v]=axis.value;
      const hit=fan.value?abs((Math.hypot(a,b)+offset.value+4)%8-4)<2:
        min(abs(a*u+b*v),abs(b*u-a*v))<halfWidth.value;
      age-=interval;
      if(++beat===count)mark.visible=false;
      else if(fan.value)offset.value=4;
      else aim(player);
      if(hit)hurt(fan.value?37:28,strikeX,strikeZ);
    }
    progress.value=age/interval;
  }
  return {launch,tick,clear(){mark.visible=false;},
    get hint(){
      if(!mark.visible)return "";
      const cue=fan.value?beat?"Bands switched · Move to green":"Stand in a green band":"Leave the pink cross";
      return cue+" · "+(interval-age).toFixed(1);
    }
  };
}

const {sin,cos,abs,min,PI}=Math,tau=2*PI;
function joint(parent,x=0,y=0,z=0){
  const node=new Group();
  node.position.set(x,y,z);parent.add(node);
  return node;
}

// Each half of the train folds independently. The eyes on the inner row
// sit between the long feathers, just above the shorter covert feathers.
export function createPeacock(scene,{ell,link,mount}){
  const root=joint(scene),body=joint(root,0,1.31),neck=joint(body,0,.19,.48);
  const head=joint(neck,0,1.18,.38),train=joint(body,0,.07,-.84);
  const jade=0x008578,mint=0x53fada,ocean=0x164fa6,navy=0x142b61,ink=0x11122c;
  const gold=0xffbf39,pearl=0xfff4d8,lapis=0x287aff,bronze=0xbc6b27;
  const wings=[],legs=[],fans=[];
  ell(navy,0,0,-.18,.71,.66,1.21,-.14);
  ell(ocean,0,.01,.35,.65,.74,.79);
  ell(jade,0,.3,-.59,.67,.48,.88);
  mount(body);
  ell(ocean,0,.41,.21,.47,.86,.455,.38);
  ell(lapis,0,.65,.51,.26,.64,.182,.19);
  for(let j=0;j<3;j++){
    const y=.24+j*.09;
    link(j===1?bronze:gold,[0,y,.19],[0,y+.09,.2],.538-j*.02,.518-j*.02);
  }
  ell(mint,0,.32,.71,.109,.166,.073);
  mount(neck);
  ell(ocean,0,0,0,.427,.423,.501);
  for(let j=-2;j<=2;j++){
    const x=j*.19,y=.92-.057*abs(j);
    link(ink,[0,.3,-.12],[x,y,-.28],.032,.022);
    ell(jade,x,y,-.28,.105,.157,.082,-.2,0,-.26*j);
    ell(mint,x,y,-.219,.062,.098,.034,-.2,0,-.26*j);
  }
  for(const s of [-1,1]){
    ell(pearl,s*.31,.037,.19,.142,.152,.307,0,-s*.38,.2*s);
    ell(ink,s*.358,.05,.278,.114,.129,.127);
    ell(gold,s*.407,.05,.341,.074,.088,.067);
    ell(ink,s*.423,.053,.378,.043,.07,.048);
    ell(pearl,s*.434,.097,.409,.026,.024,.023);
    link(navy,[s*.22,.14,.41],[s*.4,.21,.083],.057,.086);
  }
  link(gold,[0,-.033,.344],[0,-.104,.76],.175,.081);
  link(bronze,[0,-.104,.76],[0,-.23,.877],.082,.007);
  mount(head);
  for(const s of [-1,1]){
    const leg=joint(body,s*.31,-.21);
    link(bronze,[0,0,0],[0,-.57,-.153],.112,.084);
    link(gold,[0,-.57,-.153],[0,-1.03,.024],.086,.068);
    for(let j=-1;j<=1;j++)link(bronze,[0,-1.03,.024],[j*.21,-1.08,j?.37:.54],.073,.017);
    mount(leg);legs.push({leg,s});
    const wing=joint(body,s*.51,.25,.22);
    ell(jade,s*.15,0,-.19,.264,.486,.832,.24);
    for(let j=0;j<7;j++){
      const a=j*.18;
      ell(j%2?navy:ocean,s*.24,-.49+.052*j,-.41-.123*j,.147,.176,.68,-.95+a);
      ell(j%2?gold:mint,s*.355,-.231+.048*j,-.027-.137*j,.087,.118,.286,-1+a);
    }
    mount(wing);wings.push({wing,s});
    const fan=joint(train);
    for(let j=s<0?1:0;j<=14;j++){
      const a=s*j*.115,short=j%2,d=short?2.24:3.18-.27*abs(a),z=(short?.23:0)-.34*cos(a);
      const at=(r,h=0)=>[sin(a)*r,cos(a)*r,z+h];
      const feather=(c,r,h,w,l,b)=>ell(c,...at(r,h),w,l,b,0,0,-a);
      feather(short?ocean:jade,d*.55,0,.35,d*.66,.127);
      link(short?mint:gold,[0,0,.16],at(d,.135),.038,.014);
      feather(short?jade:0x5bbf58,d,.066,.339,.518,.111);
      feather(gold,d,.144,.267,.384,.094);
      feather(mint,d-.032,.194,.222,.294,.083);
      feather(navy,d-.064,.244,.165,.209,.071);
      feather(lapis,d-.105,.297,.106,.105,.04);
    }
    mount(fan);fans.push({fan,s});
  }
  return {root,pose(t,state,u,rage,hit,reduced){
    const m=reduced?0:1,wind=state==="windup"?u:0,rush=state==="charge";
    const fall=state==="defeat"?u:0,strike=state==="peck"?sin(PI*u):0;
    const leap=state==="slam"?sin(PI*min(1,u/.6)):0,sweep=state==="sweep";
    const stride=rush||state==="walk"?sin(t*(rush?17:10))*m:0;
    body.position.y=1.31+.042*m*sin(t*3)+leap*.91-.19*wind-.81*fall;
    body.rotation.set(.1*rush-.19*leap,sweep?tau*u:0,fall*1.04+m*(.062*stride+.21*hit));
    neck.rotation.x=1.04*strike+.48*rush-.32*wind+.87*(state==="stagger");
    neck.position.z=.48+.46*strike;
    head.rotation.y=state==="idle"?.38*sin(1.81*t)*m:0;
    head.rotation.x=.17*strike+.064*sin(t*4)*m;
    train.rotation.x=-.21-1.12*rush-.95*fall+.19*wind+.07*m*sin(3*t);
    train.scale.x=(rush?.32:sweep||rage?1.1:.92+.09*wind)*(1-.64*fall);
    for(const {fan,s} of fans)fan.rotation.y=s*(.106+.055*m*sin(t*3+s)-.29*wind-.53*rush);
    for(const {leg,s} of legs)leg.rotation.x=.54*s*stride+.61*leap;
    for(const {wing,s} of wings)wing.rotation.z=s*((rush||leap||sweep?1.28:.07)+.47*wind+.38*m*leap*sin(t*15));
  }};
}

export function createMantis(scene,{ell,link,mount}){
  const root=joint(scene),body=joint(root,0,1.21),chest=joint(body,0,.09,.37);
  const head=joint(chest,0,1.39,.45),abdomen=joint(body,0,0,-.49);
  const wine=0x6a1645,berry=0xc91653,rose=0xff6499,pink=0xffafc8,white=0xfff3e7;
  const gold=0xffb842,ink=0x211437,mint=0x63ffb7;
  const legs=[],arms=[],petals=[];
  ell(wine,0,0,0,.478,.324,.917);
  mount(body);
  for(let j=0;j<6;j++){
    const w=.53+.14*sin(j*.99);
    ell(j%2?berry:rose,0,j*j*.049,-j*.312,w,.51,.422,-.14*j);
  }
  mount(abdomen);
  link(berry,[0,0,0],[0,1.17,.395],.32,.29);
  ell(pink,0,.72,.284,.434,.671,.353,.35);
  ell(white,0,.79,.434,.319,.585,.273,.37);
  for(let j=0;j<3;j++)ell(gold,0,.44+j*.18,.594+j*.073,.074,.106,.052,.35);
  mount(chest);
  ell(pink,0,.044,0,.69,.427,.469);
  link(white,[0,-.583,.213],[0,.09,.026],.095,.572);
  for(const s of [-1,1]){
    ell(berry,s*.532,.094,.146,.357,.443,.292,0,.51*s,-.69*s);
    ell(ink,s*.554,.064,.195,.344,.397,.296,0,.51*s,-.69*s);
    ell(mint,s*.582,.108,.374,.231,.278,.168,0,.51*s,-.69*s);
    ell(ink,s*.596,.083,.515,.051,.184,.063,0,.51*s,-.41*s);
    ell(white,s*.521,.199,.513,.063,.064,.061);
    link(wine,[s*.17,.31,0],[s*.43,.94,-.177],.052,.032);
    link(berry,[s*.43,.94,-.177],[s*.82,1.26,-.17],.033,.017);
    ell(gold,s*.82,1.26,-.17,.068,.094,.064,0,0,-.8*s);
    link(wine,[s*.215,-.26,.303],[s*.034,-.575,.444],.087,.005);
    ell(rose,s*.31,.361,-.158,.173,.523,.135,-.48,0,-s*.45);
  }
  mount(head);
  for(const s of [-1,1]){
    for(const f of [-1,1]){
      const leg=joint(body,s*.29,0,f*.46);
      const knee=[s*.846,.36,f*.584],ankle=[s*1.11,-1.121,f*.943];
      link(berry,[0,0,0],knee,.092,.148);
      ell(pink,s*.54,.216,f*.362,.197,.341,.586,.28,.98*f*s,-.2*s);
      link(white,knee,ankle,.109,.044);
      link(wine,ankle,[s*1.146,-1.18,f*1.34],.068,.008);
      mount(leg);legs.push({leg,s,f});
      const petal=joint(abdomen,s*.26,.23,-.19);
      ell(f>0?white:rose,0,0,-.91,.386,.17,1.28);
      ell(f>0?pink:berry,0,.13,-.71,.19,.083,.73);
      mount(petal);petals.push({petal,s,f});
    }
    const arm=joint(chest,s*.34,1.03,.393),claw=joint(arm,s*.651,.38,1.19);
    link(berry,[0,0,0],[s*.835,-.56,.428],.174,.114);
    link(wine,[s*.835,-.56,.428],[s*.651,.38,1.19],.119,.168);
    ell(white,s*.773,-.114,.814,.273,.661,.247,.69);
    ell(rose,s*.881,-.104,.763,.226,.561,.216,.69);
    ell(gold,s*.651,.38,1.19,.216,.21,.214);
    mount(arm);
    // A hooked blade with a crimson spine and a serrated ivory edge.
    const curve=(a,d)=>[s*(.22*sin(a*PI)-.59*a*a+d*.8),-1.62*a,.51*sin(a*PI)+d];
    for(let j=0;j<9;j++){
      const a=j/9,b=(j+1)/9,w=t=>.218*(1-t*t);
      link(berry,curve(a,0),curve(b,0),w(a),w(b));
      link(white,curve(a,-w(a)*.54),curve(b,-w(b)*.54),w(a)*.73,w(b)*.73);
      if(j%2)link(gold,curve(a,-.106),curve(a+.112,-.439),.079,.004);
    }
    mount(claw);arms.push({arm,claw,s});
  }
  return {root,pose(t,state,u,rage,hit,reduced){
    const m=reduced?0:1,wind=state==="windup"?u:0,fall=state==="defeat"?u:0;
    const rush=state==="charge",spin=state==="sweep",slash=state==="peck"?sin(PI*u):0;
    const leap=state==="slam"?sin(PI*min(1,u/.6)):0,stride=rush||state==="walk"?m*sin(t*15):0;
    body.position.y=1.21+.035*m*sin(t*3.8)-.19*wind+1.13*leap-.76*fall;
    body.rotation.set(0,spin?tau*u:0,1.42*fall+.21*m*hit);
    chest.rotation.x=.48*rush+.36*slash-.33*wind+.69*(state==="stagger");
    abdomen.rotation.x=.17*sin(3*t)*m+.18*wind;
    head.rotation.z=.17*m*sin(2.3*t);
    head.rotation.y=state==="idle"?.31*m*sin(1.63*t):0;
    for(const {petal,s,f} of petals){
      petal.rotation.set(.44+.18*f+.42*wind,-s*(.61+.31*f+.44*leap+.14*rage),s*.17);
    }
    for(const {leg,s,f} of legs)leg.rotation.x=s*f*.34*stride+.37*f*leap;
    for(const {arm,claw,s} of arms){
      arm.rotation.set(-.63*wind-.51*leap+.081*m*sin(3*t+s),s*(.19+.36*wind+.72*spin-.55*slash),s*.17*rage);
      claw.rotation.x=-1.79*slash-1.06*rush-1.31*spin-.46*wind;
      claw.rotation.z=s*(.35*wind+.19*rage+.094*m*cos(t*3));
    }
  }};
}
