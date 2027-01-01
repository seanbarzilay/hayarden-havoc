import {on as Group, de as Mesh, On as Basic, Sr as Ring, ti as Plane,
  Le as Geometry, Qe as Attribute, Zt as Color, Ar as Standard} from "./three.js";
const {PI,sin,cos,min,max,abs,sqrt}=Math, tau=2*PI;
function pivot(parent,x=0,y=0,z=0){
  const node=new Group();
  node.position.set(x,y,z);parent.add(node);
  return node;
}

// Irregular, fluted rim with two indented eye sockets and a pale, ridged belly.
function carapace(parent){
  const points=[],colors=[],triangles=[],color=new Color(),n=90;
  const rows=[
    [.005,-.53,0xf4cd8a],[.53,-.47,0xcf8b56],[.81,-.23,0xa84635],[1,.055,0x712d28],
    [1.02,.126,0xf08143],[.97,.19,0xc54229],[.85,.38,0xa33129],
    [.66,.51,0xc25533],[.41,.63,0x973726],[.005,.69,0x722827]
  ];
  for(let j=0;j<rows.length;j++){
    const [r,y,tint]=rows[j];
    for(let i=0;i<n;i++){
      const a=i*tau/n,s=sin(a),c=cos(a),eye=c>0?Math.exp(-((abs(s)-.46)**2)*180):0;
      const rib=.035*cos(a*10),thorn=(i%5===0?.114:0)*r**6*(1-eye);
      const scale=r*(1+rib+thorn-.143*eye*r**3);
      points.push(1.56*s*scale,y+rib*r+thorn*.78,c*1.13*scale);
      color.setHex(tint).multiplyScalar(.86+.12*cos(a*8+j)+.18*thorn);
      colors.push(color.r,color.g,color.b);
      if(j){
        const p=i+n*j,q=j*n+(i+1)%n;
        triangles.push(p-n,q-n,p,p,q-n,q);
      }
    }
  }
  const geometry=new Geometry();
  geometry.setAttribute("position",new Attribute(new Float32Array(points),3));
  geometry.setAttribute("color",new Attribute(new Float32Array(colors),3));
  geometry.setIndex(triangles);geometry.computeVertexNormals();
  const shell=new Mesh(geometry,new Standard({vertexColors:true,roughness:.34}));
  shell.castShadow=shell.receiveShadow=true;parent.add(shell);
}

export function createBaron(scene,{ell,link,mount}){
  const root=pivot(scene),body=pivot(root,0,1.04,0),legs=[],arms=[];
  const red=0xb73420,coral=0xef6237,wine=0x63212a,pale=0xffdda2,black=0x191827,amber=0xffb02d;
  carapace(body);
  for(const s of [-1,1]){
    // Raised eyes and paired mouth plates.
    link(wine,[s*.67,.03,.71],[s*.62,.57,.78],.213,.147);
    ell(amber,s*.62,.6,.771,.236,.26,.241);
    ell(black,s*.612,.642,.878,.195,.2,.177);
    ell(0xfff8cc,s*.553,.702,1.026,.048,.05,.05);
    ell(wine,s*.24,-.14,.968,.26,.215,.137,0,0,s*.53);
    ell(pale,s*.216,-.132,1.089,.148,.173,.069,0,0,s*.7);
    link(amber,[s*.1,-.13,1.04],[s*.305,.21,1.261],.04,.009);
    // Soft bands of barnacles down each shoulder.
    for(let i=0;i<14;i++){
      const a=i*2.4,r=.065*sqrt(i),x=s*(.82+r*cos(a)),z=-.27+r*sin(a);
      const y=.68-.25*x*x-.32*z*z,w=.032+(i%3)*.014;
      link(i%2?0xd69f6d:pale,[x,y-.11,z],[x,y+.07,z],w*1.23,w);
      ell(wine,x,y+.07,z,w*.68,.009,w*.68);
    }
  }
  mount(body);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const leg=pivot(body,.96*s,-.18,.39-j*.33);
      const k=(1.5-j)*.412,mid=[.7*s,.28,k],knee=[s*(1.1-.066*j),.23,1.38*k];
      const ankle=[s*(1.36-.07*j),-.47,k*1.75],toe=[s*1.29,-.86,k*1.81];
      link(wine,[0,0,0],mid,.14,.17);link(coral,mid,knee,.178,.135);
      ell(red,...knee,.147,.161,.156);
      link(red,knee,ankle,.142,.07);link(pale,ankle,toe,.091,.011);
      mount(leg);legs.push({s,j,leg});
    }
    const arm=pivot(body,s*1.09,-.111,.46),hand=pivot(arm,s*.625,.16,.78);
    const finger=pivot(hand,0,.21,.25);
    link(wine,[0,0,0],[s*.63,-.066,.21],.25,.19);
    link(coral,[s*.63,-.066,.21],[s*.625,.16,.78],.231,.303);
    mount(arm);
    // The smaller right claw is for cutting, the larger left for crushing.
    hand.scale.setScalar(s>0?1.1:.85);
    ell(red,0,0,.12,.47,.527,.597);
    ell(coral,0,.06,.03,.48,.43,.57);
    for(let j=-1;j<=1;j++)link(coral,[j*.23,.36,-.017],[j*.288,.692-j*j*.15,-.145],.105,.004);
    link(red,[0,-.18,.26],[0,-.36,.86],.322,.166);
    link(pale,[0,-.36,.86],[0,-.22,1.23],.165,.01);
    for(let j=0;j<4;j++)link(pale,[0,-.273,.53+j*.132],[0,-.063,.53+j*.132],.09,.024);
    mount(hand);
    link(coral,[0,0,0],[0,.13,.508],.258,.178);
    link(pale,[0,.13,.508],[0,-.094,.954],.178,.006);
    mount(finger);arms.push({s,arm,hand,finger});
  }
  return {root,pose(time,state,u,rage,hit,reduced){
    const wind=state==="windup"?u:0,down=state==="defeat"?u:0,stun=state==="stagger";
    const rush=state==="charge",walk=state==="walk",sweep=state==="sweep";
    const snap=state==="peck"?sin(PI*min(1,u/.77)):0,slam=state==="slam"?sin(PI*min(1,u/.62)):0;
    const motion=reduced?.18:1,wave=sin(time*(rage?4.1:2.47))*motion;
    body.position.y=1.04+.036*wave-.12*wind-.25*stun+.78*slam*motion-.43*down;
    body.position.z=.42*snap;
    body.rotation.z=.03*wave+.177*hit-.4*down;
    body.rotation.y=sweep?u*tau:0;
    for(const {leg,s,j} of legs){
      const step=(rush||walk)?time*(rush?24:13)+j*PI+s*PI/2:0;
      leg.rotation.x=s*.08*wave;
      leg.rotation.y=.22*sin(step)*motion;
      leg.rotation.z=s*(max(0,-sin(step))*.24*motion+down*.83);
    }
    for(const {s,arm,hand,finger} of arms){
      arm.rotation.x=-.16-.105*s*wave-.88*wind-1.01*slam+.27*stun;
      arm.rotation.y=s*(-.19-.53*snap+.36*wind+.82*sweep-.18*rush);
      hand.rotation.z=s*(.29+.27*wind+.13*wave);
      finger.rotation.x=-.11-.51*wind-.08*wave+.51*snap+.37*rush;
    }
  }};
}

export function createAshenOwl(scene,{ell,link,mount}){
  const root=pivot(scene),body=pivot(root,0,1.94,0),head=pivot(body,0,.88,.38),wings=[],feet=[];
  const ash=0x584d58,ink=0x211d30,white=0xfff3d3,cream=0xe1bd86,clay=0xa67655,ochre=0xd79951;
  ell(ash,0,0,-.21,.833,1.21,.789,.425);
  ell(white,0,-.08,.267,.668,1.02,.47,.33);
  for(let j=-3;j<=3;j++)ell(j%2?ash:clay,j*.157,-.629,-1.013,.143,.127,.986,-.39,.119*j);
  for(let j=0;j<29;j++){
    const x=sin(j*2.4)*.48,y=cos(j*2.4)*.53-.2;
    ell(ash,x,y,.274+.48*sqrt(max(0,1-x*x/.45-y*y))+.33*y,.022,.043,.023);
  }
  mount(body);
  // Paired facial discs meet below the beak in a pale heart.
  ell(ash,0,0,-.13,.987,.864,.786);
  for(const s of [-1,1]){
    ell(clay,s*.369,.032,.224,.604,.826,.489,-.044,0,-s*.51);
    ell(cream,s*.337,.034,.294,.567,.799,.45,-.044,0,-s*.51);
    ell(white,s*.32,.029,.375,.52,.743,.405,-.044,0,-s*.51);
    ell(ochre,s*.325,.112,.676,.238,.265,.106,0,0,-s*.39);
    ell(ink,s*.31,.079,.714,.212,.215,.14);
    ell(0x0e0e16,s*.31,.066,.788,.161,.182,.106);
    ell(0xfff7eb,s*.268,.126,.88,.043,.049,.023);
    ell(white,s*.157,.28,.696,.091,.281,.066,0,0,-s*.534);
    for(let j=0;j<9;j++){
      const a=j*.297-.87;
      ell(cream,s*(.32+.406*cos(a)),.079+.524*sin(a),.545,.092,.026,.047,.08,s*.16,s*a);
    }
  }
  link(ochre,[0,.133,.725],[0,-.116,.921],.127,.085);
  link(cream,[0,-.116,.921],[0,-.334,.818],.085,.009);
  mount(head);
  for(const s of [-1,1]){
    const wing=pivot(body,s*.51,.405,-.042),tip=pivot(wing,s*1.36,.09,-.026);
    ell(clay,s*.728,0,-.09,.894,.193,.545,0,.075*s,s*.114);
    // Overlapping greater coverts with barred tips beneath the primaries.
    for(let j=0;j<8;j++){
      const x=.259+j*.152,z=-.539+.066*j;
      ell(j%2?cream:ash,s*x,-.048,z,.18,.101,.897,.175,-s*.29);
      ell(white,s*x,.002,z+.13,.188,.127,.703,.183,-s*.29);
      for(let k=0;k<3;k++)ell(ash,s*(x-.12*k),.097-k*.064,z-.314*k,.069,.025,.056);
    }
    mount(wing);
    for(let j=0;j<11;j++){
      const a=j*.124-.13,len=1.92-.011*j*j,x=cos(a)*len,z=-sin(a)*len;
      const hue=j%2?white:cream;
      ell(j<4?ash:clay,s*x*.51,-.117,z*.5,.56*len,.084,.187,s*.02,s*a,-s*.157);
      ell(hue,s*x*.39,-.039,z*.39,.466*len,.097,.174,0,s*a,-s*.157);
      for(let k=0;k<2;k++){
        const d=.49+k*.263;
        ell(j%2?clay:ash,s*x*d,-.155*x*d+.024,z*d,.064,.054,.145,0,s*a,-s*.157);
      }
    }
    mount(tip);
    const foot=pivot(body,s*.25,-.82,-.056);
    link(cream,[0,0,0],[0,-.42,.195],.143,.069);
    for(let j=-1;j<=1;j++){
      link(ochre,[0,-.42,.195],[j*.13,-.481,.402],.046,.033);
      link(ink,[j*.13,-.481,.402],[j*.15,-.596,.424],.04,.002);
    }
    mount(foot);feet.push(foot);
    wings.push({s,wing,tip});
  }
  // Violet light from the observatory dials reflects off the pale feathers.
  body.children.find(child=>child.isMesh).material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(.44,.37,.58);");
  };
  return {root,pose(time,state,u,rage,hit,reduced){
    const wind=state==="windup"?u:0,down=state==="defeat"?u:0,stun=state==="stagger";
    const rush=state==="charge",slash=state==="sweep",motion=reduced?.25:1;
    const snap=state==="peck"?sin(PI*min(1,u/.72)):0,slam=state==="slam"?sin(PI*min(1,u/.65)):0;
    const flap=motion*sin(time*(rage?8:5.2))*(rush||stun?.13:.48);
    body.position.y=1.94+.23*flap+.37*wind-.48*stun-.64*down-.57*rush-.51*snap+slam*motion;
    body.rotation.y=slash?u*tau:0;
    body.rotation.x=.08+.86*rush+.966*snap+.35*down-.26*wind;
    body.rotation.z=.092*hit-.444*down;
    head.rotation.x=-body.rotation.x*.72;
    head.rotation.z=.133*sin(time*1.33)*motion-.29*wind+.6*stun;
    for(const {s,wing,tip} of wings){
      wing.rotation.z=s*(.112+flap+.83*wind+.49*slam-.51*(stun+down));
      wing.rotation.y=s*(.29+.23*flap+.64*rush+.8*down);
      tip.rotation.z=s*(-.21+.56*flap-.39*(stun+down));
      tip.rotation.y=s*(.12+.29*rush+.34*down);
    }
    for(const foot of feet)foot.rotation.x=-.89*snap-.814*rush-.344*slam;
  }};
}

// Cross tides travel across a chord of the ring. The owl's searchlights
// rotate about a fixed point, leaving a quiet eye directly beneath it.
export function createWharfHazards(scene) {
  const root=pivot(scene),surf=pivot(root),sweep=pivot(root);
  root.visible=false;
  function draw(parent,geometry,color,opacity){
    const item=new Mesh(geometry,new Basic({color,transparent:true,opacity,depthWrite:false,toneMapped:false,side:2}));
    parent.add(item);
    return item;
  }
  function patch(parent,width,length,color,opacity,y=0){
    const mesh=draw(parent,new Plane(width,length).rotateX(-PI/2),color,opacity);
    mesh.position.y=y;
    return mesh;
  }
  const waves=Array.from({length:2},()=>{
    const band=pivot(surf);
    patch(band,2,1.1,0x0098cb,.64);
    const lip=patch(band,2,.221,0xbafafa,.95,.18);
    lip.rotation.x=-.72;
    const crest=patch(band,2,.54,0x39cfff,.79,.163);
    crest.rotation.x=-.76;
    const foam=new Plane(2,.16,57,1).rotateX(-2.47),p=foam.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i);
      p.setXYZ(i,u,p.getY(i)+.342+.04*sin(67*u)+.054*cos(38*u),p.getZ(i)+.08*sin(17*u));
    }
    draw(band,foam,0xc6ffff,.97);
    return {band,lip,crest,spent:false};
  });
  draw(sweep,new Ring(2.41,2.58,64).rotateX(-PI/2),0x72ffe7,.91);
  draw(sweep,new Ring(0,2.41,64).rotateX(-PI/2),0x46e9b9,.38);
  const rays=Array.from({length:4},()=>{
    const beam=pivot(sweep);
    const fan=patch(beam,1,1,0xb74bdd,.7);
    const spine=patch(beam,.23,1,0xffdfab,.85,.014);
    return {beam,fan,spine};
  });
  let age,heading,site,rage,hit;
  function launch(arena,player,boss,bearing,fierce){
    site=arena;heading=bearing;rage=fierce;age=0;hit=false;
    root.visible=true;
    surf.visible=arena.id==="crab";sweep.visible=!surf.visible;
    surf.rotation.y=heading;
    surf.position.set(site.x,.129,site.z);
    sweep.position.set(boss.x,.13,boss.z);
    for(const wave of waves)wave.spent=false;
  }
  function tick(dt,player,airborne,hurt,reduced){
    if(!root.visible)return;
    age+=dt;
    const {r,x,z}=site;
    if(surf.visible){
      const along=sin(heading)*(player.x-x)+cos(heading)*(player.z-z);
      for(let j=0;j<2;j++){
        const {band,crest,lip}=waves[j],t=age-j*1.2;
        const front=(t-.28)*12.5-r;
        band.visible=(j===0||rage)&&front<r&&t>=0;
        if(!band.visible)continue;
        const d=max(-r+.6,front);
        band.position.z=d;
        band.scale.x=sqrt(max(0,r*r-d*d));
        lip.position.y=.29+(reduced?0:.053*sin(t*12));
        crest.material.opacity=front<d?.27:.86;
        if(!waves[j].spent&&front===d&&abs(along-front)<.56){
          waves[j].spent=true;
          if(!airborne)hurt(29,player.x-2*sin(heading),player.z-2*cos(heading));
        }
      }
      if(!waves.some(w=>w.band.visible))root.visible=false;
      return;
    }
    if(age>2.45){root.visible=false;return;}
    const dx=sweep.position.x-x,dz=sweep.position.z-z;
    const ux=player.x-sweep.position.x,uz=player.z-sweep.position.z;
    const n=rage?4:3,live=age>=.85;
    for(let j=0;j<rays.length;j++){
      const {beam,fan,spine}=rays[j];
      beam.visible=j<n;
      if(!beam.visible)continue;
      const angle=heading+j*tau/n+max(0,age-.85)*(rage?-1.29:1.06);
      beam.rotation.y=angle;
      const a=sin(angle),b=cos(angle),dot=dx*a+dz*b;
      const edge=sqrt(max(0,r*r-dx*dx-dz*dz+dot*dot))-dot;
      const length=max(0,edge-2.5);
      fan.scale.set(1.38,1,length);spine.scale.z=length;
      fan.position.z=spine.position.z=2.5+length*.5;
      fan.material.opacity=live?.73:.24;
      spine.material.opacity=live?1:.56;
      if(!hit&&live&&ux*a+uz*b>2.5&&abs(ux*b-uz*a)<.69){
        hit=true;
        hurt(31,sweep.position.x,sweep.position.z);
      }
    }
  }
  return {launch,tick,clear(){root.visible=false;},
    get hint(){
      if(!root.visible)return "";
      if(surf.visible)return rage?"Twin tide · Jump both waves":"High tide · Jump the wave";
      return "Night watch · Get inside the green eye";
    }};
}
