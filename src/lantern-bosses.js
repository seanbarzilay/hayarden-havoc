import {on as Group,de as Mesh,Ar as Standard,On as Basic,Pi as Sphere,fn as Cylinder,ti as Plane,
  Le as Geometry,se as Attribute,Sr as Ring,Zt as Color,en as DoubleSide} from "./three.js";

const {PI,sin,cos,abs,min,max,sqrt,hypot}=Math,tau=PI*2;
function pivot(parent,x=0,y=0,z=0){
  const node=new Group();
  parent.add(node);node.position.set(x,y,z);return node;
}

export function createIronhide(scene,{link,ell,mount}){
  const root=pivot(scene),body=pivot(root,0,1.21,0),head=pivot(body,0,.14,.78),legs=[];
  const ink=0x281c21,fur=0x733b2e,red=0x9c4431,iron=0x353d47,brass=0xe29b41,bone=0xffe9b3;
  ell(fur,0,0,-.17,.81,.86,1.4);
  ell(ink,0,.27,-.21,.71,.74,1.35);
  ell(red,0,.14,.4,.93,.94,.85);
  // Overlapping metal plates with individually pinned brass edges.
  for(let i=0;i<4;i++){
    const z=.54-.41*i,w=.98-.041*i;
    ell(iron,0,.29,z,w,.86-.046*i,.41);
    ell(brass,0,.31,z-.19,w*.954,.81-.046*i,.267);
    for(const s of [-1,1])
      for(let j=0;j<3;j++)ell(brass,s*(w-.04*j*j),.22+.237*j,z,.054,.061,.064);
  }
  for(let i=0;i<21;i++){
    const z=.93-.103*i,y=.89-.14*z*z;
    link(i%3===0?red:ink,[.06*sin(i*4),y,z],[.11*sin(i*4),y+.6+.23*z+.11*cos(i*2),z-.42],.145,.006);
  }
  mount(body);
  ell(fur,0,.05,.37,.77,.75,.83);
  ell(ink,0,-.36,.94,.47,.27,.53);
  ell(red,0,-.13,.86,.49,.43,.676,.22);
  ell(0xad5c50,0,-.23,1.442,.416,.294,.176,.17);
  ell(iron,0,.34,.65,.57,.55,.44,.53);
  link(brass,[0,.16,1.26],[0,.9,.596],.082,.036);
  for(const s of [-1,1]){
    ell(ink,s*.175,-.237,1.59,.085,.119,.043,0,0,s*.21);
    ell(ink,.68*s,.65,.33,.248,.45,.17,.18,-s*.4,-s*.61);
    ell(red,.68*s,.69,.46,.153,.294,.061,.18,-s*.4,-s*.61);
    ell(ink,s*.433,.169,1.029,.179,.163,.109);
    ell(0xffad26,s*.439,.178,1.083,.11,.103,.091);
    ell(ink,s*.425,.186,1.166,.042,.072,.021);
    link(brass,[s*.236,.223,1.172],[s*.71,.51,.864],.079,.116);
    for(let j=0;j<4;j++)
      link(j%2?ink:fur,[s*.51,.094-j*.118,.663],[s*(1-.061*j),.047-j*.237,.41],.212,.017);
    // Ivory tusks curl up and back past the eye line.
    const point=t=>[s*(.308+.752*sin(1.97*t)),.18-.63*cos(2.63*t),1.03+.472*sin(3.14*t)];
    for(let j=0;j<12;j++)link(j===2||j===3?brass:bone,point(j/12),point((j+1)/12),.173*(1-j/12),.174*(1-(j+1)/12));
  }
  mount(head);
  for(const s of [-1,1])for(const front of [true,false]){
    const leg=pivot(body,s*.52,-.12,front?.62:-.85);
    ell(fur,0,-.22,0,.303,.464,.342);
    link(ink,[0,-.29,0],[0,-.99,.046],.238,.14);
    for(const y of [-.56,-.76])link(brass,[0,y,0],[0,y-.075,0],.22,.216);
    for(const side of [-1,1])ell(iron,.094*side,-.972,.113,.11,.135,.245);
    mount(leg);legs.push({leg,s,front});
  }
  return {root,pose(t,state,u,rage,hit,reduced){
    const move=reduced?.15:1,wind=state==="windup"?u:0,down=state==="defeat"?u:0;
    const slam=state==="slam"?sin(PI*min(1,u/.62)):0,snap=state==="peck"?sin(PI*u):0;
    const rush=state==="charge",stride=rush||state==="walk"?sin(t*(rush?21:12))*move:0;
    body.position.y=1.21+.035*sin(t*3)*move+.41*slam-.11*wind-.43*down;
    body.rotation.set(-.4*slam,0,.08*stride+.19*hit+down*1.41);
    body.rotation.y=state==="sweep"?u*tau:0;
    head.rotation.x=.43*wind-.46*snap+.21*rush+.61*(state==="stagger")+.05*stride;
    head.rotation.y=.1*sin(t*(rage?6:2))*move;
    head.position.z=.78+.43*snap;
    for(const {leg,s,front} of legs)leg.rotation.x=s*(front?1:-1)*stride*.62-.34*slam;
  }};
}

// Each wing is a pair of curved, scalloped membranes. Colour the vertices
// in wing space so that the eyespots and veins move with the folds.
function membrane(side,hind){
  const pts=[],colors=[],indices=[],c=new Color(),rows=48,cols=32;
  for(let i=0;i<=rows;i++){
    const t=i/rows;
    for(let j=0;j<=cols;j++){
      const v=j/cols,u=v*2-1;
      const width=(.085+.86*sqrt(sin(PI*t)))*(1-.045*cos(43*t));
      const x=t*(hind?1.76:2.84)+.18*u*width;
      const y=(hind?-1.51:1.46)*t+width*u*(hind?.76:1.05)+.17*sin(t*PI);
      pts.push(side*x,y,.19*sin(t*PI)-.25*u*u*width+.036*sin(31*t+3*u));
      const d=hypot((t-.67)*5.46,(u+.04)*1.59);
      const vein=abs(sin(u*11+3.4*t+.5*sin(t*6)));
      const tint=d<.21?0xfff3c0:d<.48?0x142453:d<.62?0xfbb243:d<.77?0x351b48:
        abs(u)>.91||t>.97||t<.11?0x3b2654:t>.84?0xffbe68:
        vein<.24?0x6e357e:hind?0x9a64cc:0x37cdb9;
      c.setHex(tint).multiplyScalar(.79+.15*cos(t*64+v*24)+.16*sin(t*PI));
      colors.push(c.r,c.g,c.b);
      const k=pts.length/3-1;
      if(i&&j)indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
    }
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(pts,3));g.setAttribute("color",new Attribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}

export function createGlasswing(scene,{ell,link,mount}){
  const root=pivot(scene),body=pivot(root,0,2.26,0),wings=[];
  const silk=0xffdfa6,ink=0x241831,plum=0x6f3262,gold=0xffab33;
  ell(ink,0,-.51,-.04,.342,.826,.324,.44);
  for(let j=0;j<6;j++)ell(j%2?plum:gold,0,-.25-.174*j,.01-.08*j,.356-.025*j,.164,.33-.018*j,.36);
  ell(silk,0,.16,.046,.536,.543,.526);
  ell(plum,0,.446,.21,.489,.406,.478);
  for(const s of [-1,1]){
    ell(ink,s*.286,.496,.532,.244,.266,.21);
    ell(0x51ffd1,s*.266,.54,.685,.144,.164,.086);
    ell(ink,s*.251,.536,.748,.073,.111,.035);
    ell(0xffffff,s*.229,.596,.779,.036,.034,.024);
    for(let j=0;j<6;j++){
      const tip=t=>[s*(.14+.11*t),.734+.25*t-.022*t*t,.28];
      link(gold,tip(j),tip(j+1),.043,.029);
      link(silk,tip(j),[s*(.148+.11*j),tip(j)[1]+.24,.26],.047,.002);
    }
    for(let j=0;j<3;j++){
      const mid=[s*(.83-j*.084),.084-j*.217,.36];
      link(ink,[.21*s,.02-j*.18,.06],mid,.062,.035);
      link(gold,mid,[s*(.72-j*.113),-.29-j*.282,.742],.043,.01);
    }
    for(const hind of [true,false]){
      const wing=new Mesh(membrane(s,hind),new Standard({vertexColors:true,side:DoubleSide,
        metalness:.12,roughness:.47,emissive:hind?0x381743:0x103b39}));
      wing.castShadow=true;wing.position.set(.18*s,.08,hind?-.15:0);
      body.add(wing);wings.push({s,hind,wing});
    }
  }
  mount(body);
  // Retain the eyespots and pale silk in the garden's night lighting.
  body.traverse(part=>{
    if(part.isMesh)part.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace("#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(.34,.41,.49);");
    };
  });
  return {root,pose(t,state,u,rage,hit,reduced){
    const rush=state==="charge",wind=state==="windup"?u:0,down=state==="defeat"?u:0,stun=state==="stagger";
    const strike=state==="peck"||state==="slam"?sin(PI*u):0;
    const m=reduced?.13:1,flap=sin(t*(rush?19:rage?12:7))*m;
    body.position.y=2.26+.18*sin(t*3)*m-.9*stun-1.26*strike-.81*rush+.49*wind-1.73*down;
    body.position.z=1.25*strike+.42*rush;
    body.rotation.x=.67*rush+.5*strike+1.31*down;
    body.rotation.y=state==="sweep"?tau*u:0;
    body.rotation.z=.11*sin(t*2)*m+.24*hit;
    for(const {s,hind,wing} of wings){
      wing.rotation.y=s*(.24+flap*(hind?.51:.74)+.84*wind+.42*rush-.21*down);
      wing.rotation.z=s*(.12*flap-.43*stun-.36*down);
    }
  }};
}

// The boar sends rolling timber along the attack axis. The moth leaves a
// sequence of buds at the dog's footprints, each flowering on its own timer.
export function createLanternHazards(scene){
  const root=pivot(scene),mill=pivot(root),garden=pivot(root);
  root.visible=false;
  function paint(parent,g,color,opacity=1){
    const mesh=new Mesh(g,new Basic({color,transparent:true,opacity,depthWrite:false,side:DoubleSide,toneMapped:false}));
    parent.add(mesh);return mesh;
  }
  const ring=(a,b)=>new Ring(a,b,56).rotateX(-PI/2);
  const blooms=Array.from({length:4},()=>{
    const bud=pivot(garden);
    const disc=paint(bud,ring(0,1),0xce326e,.32);
    paint(bud,ring(.97,1),0xffe580,.88);
    const pulse=paint(bud,ring(.918,1),0xff8ec1,.93);
    const petals=pivot(bud);
    for(let j=0;j<7;j++){
      const a=j*tau/7;
      const petal=paint(petals,new Sphere(1,8,5),j%2?0xfe9fbf:0xffdf7a,.63);
      petal.position.set(sin(a)*.47,.17,cos(a)*.47);
      petal.rotation.set(-.28,a,0,"YXZ");petal.scale.set(.19,.08,.56);
    }
    return {bud,disc,pulse,petals};
  });
  const logs=Array.from({length:2},()=>{
    const lane=pivot(mill),log=pivot(lane,0,.39,0);
    const path=paint(lane,new Plane(1,1).rotateX(-PI/2),0xff692f,.24);
    const bark=new Mesh(new Cylinder(.44,.44,4.4,16).rotateZ(PI/2),new Standard({color:0x965133}));
    log.add(bark);bark.castShadow=true;
    for(const s of [-1,1]){
      const end=new Mesh(new Cylinder(.414,.414,.03,16).rotateZ(PI/2),new Standard({color:0xeeb670}));
      end.position.x=s*2.2;log.add(end);
      const strap=new Mesh(new Cylinder(.461,.461,.19,16).rotateZ(PI/2),new Standard({color:0xe59332}));
      strap.position.x=s*1.76;log.add(strap);
    }
    for(let j=0;j<5;j++){
      const a=tau*j/5;
      const ridge=new Mesh(new Cylinder(.026,.026,3.35,5).rotateZ(PI/2),new Standard({color:0x552f20}));
      ridge.position.set(0,.433*sin(a),.433*cos(a));log.add(ridge);
    }
    return {lane,log,path};
  });
  let age,site,rage,heading;
  function launch(arena,player,boss,bearing,fierce){
    age=0;site=arena;rage=fierce;heading=bearing;
    root.visible=true;
    mill.visible=arena.id==="boar";garden.visible=!mill.visible;
    mill.position.set(site.x,.124,site.z);mill.rotation.y=heading;
    for(const entry of mill.visible?logs:blooms){
      entry.started=false;entry.spent=false;
      (entry.lane||entry.bud).visible=false;
    }
    tick(0,player,false,()=>{},false);
  }
  function tick(dt,player,airborne,hurt,reduced){
    if(!root.visible)return;
    age+=dt;
    if(mill.visible){
      const sx=sin(heading),sz=cos(heading),x=player.x-site.x,z=player.z-site.z;
      const across=x*sz-z*sx,along=x*sx+z*sz;
      const count=rage?2:1;
      for(let i=0;i<count;i++){
        const t=age-1.12*i;
        if(t<0)continue;
        const entry=logs[i],{lane,log,path}=entry;
        if(!entry.started){
          entry.started=lane.visible=true;
          lane.position.x=max(2.2-site.r,min(site.r-2.2,across));
          entry.edge=sqrt(site.r**2-lane.position.x**2);
          path.scale.set(4.4,1,entry.edge*2);
        }
        const edge=entry.edge,front=-edge+max(0,t-.57)*16;
        lane.visible=front<=edge+.45;
        log.position.z=front;log.rotation.x=reduced?0:front/.44;
        path.material.opacity=t<.57?.46:.19;
        if(!entry.spent&&t>=.57&&abs(front-along)<.63&&abs(across-lane.position.x)<2.2){
          entry.spent=true;
          if(!airborne)hurt(32,player.x-sx,player.z-sz);
        }
      }
      if(age>2.65+(count-1)*1.12)root.visible=false;
    }else{
      const count=rage?4:3,radius=rage?2.29:1.94;
      for(let i=0;i<count;i++){
        const t=age-i*.54;
        if(t<0)continue;
        const entry=blooms[i],{bud,disc,pulse,petals}=entry;
        if(!entry.started){
          entry.started=true;
          bud.position.set(player.x,.132+i*.002,player.z);
          bud.scale.setScalar(radius);
        }
        bud.visible=t<1.31;
        pulse.scale.setScalar(max(.01,1-t/.94));
        petals.scale.setScalar(t<.94?.24:min(1,.24+8*(t-.94)));
        if(!reduced)petals.rotation.y=t*1.83;
        disc.material.opacity=t<.94?.31:.61;
        if(t>=.94&&!entry.spent){
          entry.spent=true;
          if(hypot(player.x-bud.position.x,player.z-bud.position.z)<radius)
            hurt(24,bud.position.x,bud.position.z);
        }
      }
      if(age>1.31+(count-1)*.54)root.visible=false;
    }
  }
  return {launch,tick,clear(){root.visible=false;},
    get hint(){
      if(!root.visible)return "";
      if(mill.visible)return rage?"Twin logs · Dodge both lanes":"Timber · Sidestep or jump the log";
      return "Night bloom · Keep moving off the buds";
    }};
}
