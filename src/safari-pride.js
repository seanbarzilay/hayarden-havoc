import {Ar as Standard,Le as Geometry,se as Attribute,lr as Instances,
  Be as Transform,Zt as Color,P as Vector,Ci as DataTexture,Je as SRGB,
  Oe as LinearFilter,ni as MipFilter} from "./three.js";

const {sin,cos,PI,floor,min,max,abs,hypot,atan2}=Math;
const tau=2*PI,sides=[-1,1],ink=0x281d1b,cream=0xf0ddba,ochre=0xbd894f,
  hide=0x968e86,crease=0x736964,dust=0xb0a094;
const unit=x=>min(1,max(0,x)),ease=x=>unit(x)**2*(3-2*unit(x));
function hash(seed){
  const n=sin(13.371*seed+46.17)*43927.53;
  return n-floor(n);
}

// First visit only. One small, mipmapped relief pattern per family.
// Wrinkles cross the elephant's joints. Short hair runs along each loft.
function coat(compact,big){
  const n=compact?96:192,texels=new Uint8Array(4*n*n);
  let seed=437;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n,v=y/n,i=4*(n*y+x);
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const grain=seed/4294967296-.5;
    const flow=sin(17*v+3*sin(u*14))+.41*sin(v*53+u*39);
    let value;
    if(big){
      const line=sin(102*u+2.53*flow+.74*sin(97*v+11*u)+grain*.57);
      const fold=max(0,line)**6;
      value=237+26*grain+6*flow-28*fold+6*sin(233*v+4*sin(u*41)+flow);
    }else{
      value=243+21*grain+5*flow+5*sin(457*v+7*sin(9*u)+flow*3);
    }
    texels[i]=min(255,value+3);texels[i+1]=min(255,value);texels[i+2]=min(255,value-3);
    texels[i+3]=255;
  }
  const map=new DataTexture(texels,n,n);
  map.colorSpace=SRGB;map.generateMipmaps=true;
  map.magFilter=LinearFilter;map.minFilter=MipFilter;map.needsUpdate=true;
  return new Standard({roughness:big?.96:.88,vertexColors:true,map});
}

// Each joint has one indexed mesh. Rings are [x,y,z,radius,depth,tint].
// Keep transverse slices level on the torso and legs, but follow the
// tangent on curved details such as the tusks and locks of the mane.
function sculpt(compact,big,part){
  const pos=[],rgb=[],uv=[],index=[],color=new Color(),shade=new Color();
  const axis=new Vector(),right=new Vector(),up=new Vector();
  function loft(tint,rows,n=10,plane,belly){
    if(compact)n=max(4,n-(n>=12?6:4));
    const start=pos.length/3,back=plane==="back",down=plane==="down";
    const scale=big?3.85:1.68;
    let distance=0,radius=0;
    for(const row of rows)radius=max(radius,row[3],row[4]||0);
    // Keep the texture's aspect on narrow limbs and vary the sample on
    // each lock. The mirrored flanks share vertices along the spine.
    const extent=min(.98,3.15*radius/scale),offset=(1-extent)*hash(start);
    for(let i=0;i<rows.length;i++){
      const [x,y,z,w,d=w,c=tint]=rows[i];
      if(i){
        const prev=rows[i-1];
        distance+=hypot(x-prev[0],y-prev[1],z-prev[2]);
      }
      if(plane==="back")axis.set(0,0,1);
      else if(plane==="down")axis.set(0,-1,0);
      else{
        const a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)];
        axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      }
      if(!i)right.set(abs(axis.x)>.9?0:1,abs(axis.x)>.9?1:0,0);
      up.crossVectors(axis,right).normalize();
      right.crossVectors(up,axis);
      for(let j=0;j<n;j++){
        const angle=tau*j/n,u=cos(angle),v=sin(angle),r=w*u,h=d*v;
        pos.push(x+r*right.x+h*up.x,y+r*right.y+h*up.y,z+r*right.z+h*up.z);
        uv.push(.012+min(.975,distance/scale),offset+extent*Math.acos(back?v:u)/PI);
        color.setHex(c);
        let tone=1;
        if(belly){
          color.lerp(shade.setHex(belly),ease((-v-.29)*1.83));
          tone=1-.27*max(0,-v)-.08*v*v;
          if(part==="body"){
            const hollow=max(0,1-abs(z+(big?.51:.235))/(big?.52:.204));
            tone-=.155*hollow*u*u;
          }else if(!big&&part==="head"&&z>.075){
            // Warm orbital shadow over a pale crescent of cheek fur.
            const eye=(abs(r)-.113)/.083;
            const cheek=unit(1-eye*eye-((y+h+.024)/.078)**2);
            color.lerp(shade.setHex(0xf1d29f),cheek*.95);
            tone-=.38*unit(1-eye*eye-((y+h-.04)/.044)**2);
          }
        }else if(down)tone=.81+.19*ease(i*.79)-.09*max(0,-v);
        else if(back)tone=1-.18*max(0,-v);
        rgb.push(color.r*tone,color.g*tone,color.b*tone);
        const p=start+n*i+j,q=start+n*i+(j+1)%n;
        if(i)index.push(p-n,q-n,p,p,q-n,q);
        if(j&&j<n-1){
          if(!i)index.push(start,q,p);
          if(i===rows.length-1)index.push(start+n*i,p,q);
        }
      }
    }
  }
  function oval(c,x,y,z,w,h,d,n=8){
    const rows=[],steps=compact?(n>=12?4:3):(n>=12?6:n<=6?3:4);
    for(let i=0;i<=steps;i++){
      const a=(i/steps-.5)*3.06;
      rows.push([x,y,z+d*sin(a),w*cos(a),h*cos(a)]);
    }
    loft(c,rows,n,"back");
  }
  function finish(){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(pos,3));
    g.setAttribute("color",new Attribute(rgb,3));
    g.setAttribute("uv",new Attribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();
    return g;
  }
  return {loft,oval,finish};
}

function eyes(g,x,y,z,r){
  for(const s of sides){
    g.oval(ink,s*x,y,z,r*1.24,r*.86,r*.82,10);
    g.oval(0xa9652d,s*(x+.246*r),y,z+.36*r,r*.779,r*.658,r*.574);
    g.oval(0x160f12,s*(x+.33*r),y,z+.663*r,r*.491,r*.524,r*.373);
    g.oval(0xfff8eb,s*(x+.39*r)-.12*r,y+.246*r,z+.97*r,.139*r,.139*r,.102*r,6);
  }
}

function cat({body,head,ear,mane,tail,thigh,arm,shin,foot}){
  body.loft(ochre,[
    [0,.752,-.803,.058,.093],[0,.756,-.758,.157,.208],[0,.764,-.662,.214,.267],
    [0,.773,-.537,.224,.284],[0,.783,-.409,.207,.251],[0,.763,-.224,.176,.223],
    [0,.734,-.088,.19,.242],[0,.72,.083,.226,.279],[0,.731,.234,.244,.308],
    [0,.759,.375,.241,.325],[0,.764,.477,.22,.322],[0,.796,.567,.193,.259],
    [0,.826,.647,.156,.211],[0,.856,.71,.098,.131]],20,"back",0xecd09d);
  body.loft(ochre,[[0,.786,.316,.221,.256],[0,.861,.483,.235,.246],
    [0,.925,.617,.206,.224],[0,.956,.729,.181,.195],
    [0,.986,.836,.13,.148]],16,"back",cream);
  head.loft(0xc79050,[[0,0,-.205,.071,.089],[0,.006,-.133,.184,.179],
    [0,-.003,-.059,.218,.207],[0,-.006,.025,.227,.213],[0,-.022,.094,.211,.186],
    [0,-.027,.133,.183,.169],[0,-.033,.162,.159,.153],[0,-.04,.206,.113,.115],
    [0,-.047,.25,.083,.087],[0,-.059,.306,.073,.051]],24,"back",0xe1bc82);
  head.loft(cream,[[0,-.128,.091,.087,.054],[0,-.157,.173,.112,.064],
    [0,-.173,.242,.103,.051],[0,-.171,.301,.071,.029]],12,"back");
  head.oval(ink,0,-.151,.217,.129,.018,.109);
  for(const s of sides){
    // The lower lid runs into a pale cheek. Follow the inside corner
    // of the eye down to the whisker pad with the dark tear line.
    head.loft(0x604432,[[s*.078,.024,.209,.012],[s*.084,-.013,.232,.009],
      [s*.104,-.041,.222,.008],[s*.122,-.068,.204,.003]],6);
    head.loft(0xad7746,[[s*.025,.059,.178,.009],[s*.072,.061,.173,.028],
      [s*.117,.061,.147,.029],[s*.161,.047,.108,.012]],8);
    head.loft(cream,[[s*.085,-.08,.159,.067,.059,0xc99c65],
      [s*.074,-.103,.224,.077,.063],[s*.063,-.114,.279,.071,.052],
      [s*.052,-.112,.312,.054,.043],[s*.044,-.112,.326,.028,.022]],12,"back");
    for(let i=0;i<3;i++)head.oval(0x664332,s*(.067+i*.022),-.11+i*.009,
      .321-.007*i*i,.004,.004,.005,6);
  }
  eyes(head,.107,.024,.18,.032);
  head.loft(ink,[[0,-.033,.289,.047,.028],[0,-.047,.303,.074,.031,0x49322c],
    [0,-.062,.317,.067,.026],[0,-.096,.324,.022,.013],[0,-.143,.322,.006,.004]],12,"down");
  ear.loft(0x49322a,[[0,-.019,0,.044,.036],[0,.03,-.008,.084,.04],
    [0,.079,-.011,.08,.037],[0,.118,-.018,.048,.024],[0,.129,-.022,.013,.012]]);
  ear.oval(0xd1a36c,0,.046,.009,.074,.074,.037,10);
  ear.oval(0x77513e,0,.051,.04,.055,.049,.015);
  ear.oval(0xc59a66,0,.072,-.05,.034,.023,.007);

  // A dark ruff swept down the shoulders, with a brighter broken fringe
  // around the face. The longer locks under the chin form the bib.
  if(mane){
    mane.loft(0x573526,[[0,-.138,-.641,.105,.16],[0,-.114,-.501,.234,.261],
      [0,-.104,-.331,.306,.339],[0,-.085,-.174,.344,.389],
      [0,-.083,-.026,.327,.369,0x674029],[0,-.056,.077,.258,.295,0x89502a],
      [0,-.056,.116,.165,.158,0xa16c3a]],18,"back",0x392520);
    for(let i=0;i<29;i++){
      const a=(i+.39*hash(i+26))*tau/29,x=sin(a),y=cos(a),h=hash(i);
      const bib=max(0,-y),top=max(0,y),fall=.064+.112*h+.037*bib;
      const c=bib>.41?0x462d20:h<.43?0x6f4327:0x82502d;
      const length=.321+.084*hash(i+22)-.057*bib,fringe=.028*hash(i+12);
      mane.loft(c,[[x*.185,y*.191-.021,.052+fringe,.037,.042,bib>.3?0x6d4027:0xa46c39],
        [x*.247,y*.251-.039,.035+fringe,.062,.052],[x*.316,y*.33-.07,-.037,.057,.056],
        [x*length,y*length-.064-fall*.38,-.135-.087*h,.032,.049],
        [x*(length-.029),y*length-.061-fall,-.231-.195*top-.121*h,.004,.007,0x38241d]],6);
    }
    for(let j=-3;j<=3;j++)mane.loft(0x503024,[[j*.047,-.185,.032,.061],
      [j*.064,-.306,.029,.063],[j*.049,-.423,-.071,.043],
      [j*.056,-.485-.062*hash(j),-.122,.004]],6);
  }
  tail.loft(ochre,[[0,0,0,.048],[0,-.054,-.127,.042],[0,-.141,-.219,.036],
    [0,-.32,-.303,.03],[0,-.494,-.37,.027],[0,-.578,-.425,.026],
    [0,-.617,-.506,.025],[0,-.625,-.577,.024],[0,-.61,-.675,.023]]);
  tail.loft(0x51302a,[[0,-.618,-.639,.029],[0,-.592,-.714,.054],
    [0,-.546,-.783,.044],[0,-.504,-.864,.003]]);
  thigh.loft(ochre,[[0,.222,0,.066,.087],[0,.126,-.011,.122,.164],
    [0,.033,-.019,.139,.201],[0,-.083,.008,.134,.202],[0,-.195,.031,.108,.159],
    [0,-.283,.033,.091,.121],[0,-.361,0,.069,.082],[0,-.413,0,.032,.049]],14,"down");
  arm.loft(ochre,[[0,.262,-.024,.045,.061],[0,.171,-.017,.092,.134],
    [0,.074,.012,.118,.164],[0,-.04,.026,.115,.141],[0,-.142,.014,.09,.108],
    [0,-.267,-.013,.078,.084],[0,-.35,0,.061,.076],[0,-.406,0,.041,.039]],14,"down");
  shin.loft(ochre,[[0,.043,0,.044],[0,-.019,.004,.073,.084],[0,-.109,-.009,.068,.075],
    [0,-.238,-.02,.052,.067],[0,-.305,-.012,.053,.059,0xd2a66c],
    [0,-.37,0,.061,.063,0xdcb779]],10,"down");
  foot.oval(0xd3a66f,0,-.024,.025,.084,.075,.103,10);
  for(let i=-1.5;i<=1.5;i++){
    const x=.04*i,z=.106-.021*abs(i);
    foot.loft(0xe0bc88,[[x,-.012,z,.012,.026],[x,-.037,z,.029,.052],
      [x,-.071,z,.031,.06],[x,-.101,z,.023,.039,0xb08861]],7,"down");
  }
}

function elephant({body,head,left,right,tusks,trunk,tip,arm,shin,foot,tail}){
  body.loft(hide,[
    [0,1.96,-1.74,.138,.28],[0,1.925,-1.658,.446,.59],[0,1.94,-1.513,.624,.819],
    [0,1.949,-1.285,.794,.979],[0,1.947,-1.037,.866,1.038],
    [0,1.918,-.801,.902,1.039],[0,1.88,-.48,.943,1.02],[0,1.833,.038,.973,1.028],
    [0,1.852,.301,.957,1.058],[0,1.899,.534,.918,1.087],[0,1.966,.861,.855,1.113],
    [0,2.023,1.134,.751,1.018],[0,2.045,1.232,.717,.956],
    [0,2.076,1.494,.584,.728],[0,2.129,1.708,.368,.435]],24,"back",crease);
  head.loft(hide,[[0,0,-.589,.326,.443],[0,-.021,-.391,.536,.662],
    [0,0,-.152,.622,.765],[0,.013,.027,.637,.786],[0,.037,.209,.57,.754],
    [0,.039,.361,.483,.661],[0,.016,.49,.384,.543],
    [0,-.025,.594,.316,.405],[0,-.122,.711,.217,.271]],20,"back",crease);
  // A single broad bridge continues the forehead into the flexible trunk.
  head.loft(hide,[[0,.502,.324,.187,.135],[0,.381,.447,.239,.151],
    [0,.221,.523,.272,.197],[0,.078,.581,.266,.237],
    [0,-.059,.612,.252,.238],[0,-.188,.597,.213,.189]],14,"down");
  head.oval(crease,0,-.482,.288,.261,.217,.293,14);
  for(const s of sides){
    // Slightly cupped, scalloped ear fans. The raised leading ridge
    // folds over a warm, thinner inner surface.
    const fan=s===1?right:left;
    fan.loft(hide,[[.101,.461,.012,.096,.043],[.364,.441,-.017,.411,.109],
      [.489,.363,-.048,.568,.117],[.526,.247,-.076,.659,.111],[.582,.091,-.102,.671,.095],
      [.585,-.11,-.117,.682,.082],[.563,-.218,-.123,.61,.078],[.547,-.281,-.117,.639,.074],
      [.491,-.357,-.13,.563,.072],[.484,-.404,-.115,.575,.066],[.419,-.625,-.103,.457,.065],
      [.391,-.782,-.099,.339,.058],[.311,-.936,-.103,.191,.047],[.253,-1.019,-.106,.068,.026]]
      .map(([x,y,z,w,d])=>[x*s,y,z,w,d,y<-.79?crease:hide]),12,"down");
    fan.loft(0x9b8379,[[.151,.316,.062,.091,.042],[.446,.23,.029,.414,.067],
      [.522,.042,-.018,.522,.054],[.551,-.155,-.044,.509,.032],
      [.454,-.332,-.066,.406,.033],[.378,-.603,-.051,.244,.023],
      [.304,-.824,-.059,.068,.022]].map(([x,y,z,w,d])=>[x*s,y,z,w,d]),12,"down");
    fan.loft(dust,[[0,.331,.077,.066],[.235*s,.407,.079,.072],[.483*s,.402,.061,.068],
      [.789*s,.34,.041,.05],[1.031*s,.231,-.023,.032],[1.207*s,.081,-.085,.01]],8);
    for(let i=0;i<3;i++){
      const lift=.179-.235*i;
      fan.loft(0x937a70,[[s*.071,.078,.056,.015],[s*.289,lift*.45,.048,.019],
        [s*.543,lift,.036-i*.025,.012],[s*(.989-.143*i),lift*1.75,-.031-i*.013,.002]],6);
    }
    head.oval(crease,s*.424,.013,.391,.122,.091,.109,10);
    head.loft(0xa1978c,[[s*.318,.083,.518,.036],[s*.398,.112,.459,.062],
      [s*.48,.091,.376,.051],[s*.538,.059,.287,.035],[s*.563,.026,.23,.016]]);
    head.loft(hide,[[s*.214,.067,.339,.167,.187],[s*.278,-.129,.392,.208,.211],
      [s*.295,-.331,.437,.194,.223],[s*.319,-.457,.514,.149,.165],
      [s*.329,-.519,.581,.098,.103,crease]],12,"down");
    if(tusks)tusks.loft(cream,[[s*.299,-.364,.498,.114,.114,0x968579],
      [s*.332,-.487,.634,.103,.103,0xd4bd96],[s*.376,-.586,.763,.096],
      [s*.412,-.662,.916,.086],[s*.45,-.704,1.092,.075],[s*.473,-.702,1.259,.06],
      [s*.477,-.672,1.386,.049],[s*.464,-.615,1.523,.036],[s*.433,-.536,1.644,.021],
      [s*.39,-.429,1.746+s*.027,.004]],12);
  }
  eyes(head,.459,.014,.458,.047);
  // Overlapping cuffs keep the transverse folds continuous as the trunk
  // curls. The two prehensile lips wrap around the nostrils at the tip.
  trunk.loft(hide,[[0,.068,0,.207],[0,.018,0,.231],[0,-.046,0,.232],
    [0,-.079,0,.222,.222,0x827973],[0,-.103,0,.228],[0,-.194,0,.214],
    [0,-.218,0,.208,.208,0x817770],[0,-.27,0,.19]],12,"down");
  tip.loft(hide,[[0,.056,0,.081],[0,0,0,.096],[0,-.069,0,.091],
    [0,-.118,0,.086,.086,crease],[0,-.148,0,.088],[0,-.237,0,.079],
    [0,-.272,0,.068]],14,"down");
  for(const s of sides){
    tip.oval(0x55494a,s*.031,-.272,0,.022,.009,.031);
    tip.oval(dust,0,-.267,s*.053,.051,s===1?.076:.05,.022);
  }
  tail.loft(crease,[[0,0,0,.084],[0,-.27,-.161,.051],[0,-.81,-.248,.039],
    [0,-1.322,-.298,.027]]);
  for(let i=-2;i<=2;i++)tail.loft(0x4c4140,[[0,-1.25,-.297,.031],
    [i*.018,-1.445,-.325,.041],[i*.046,-1.713+hash(i)*.127,-.393,.005]],6);
  arm.loft(hide,[[0,.693,0,.113,.183],[0,.52,0,.254,.407],[0,.295,.012,.351,.519],
    [0,.052,.016,.398,.561],[0,-.289,.013,.379,.486],[0,-.549,0,.334,.384],
    [0,-.715,0,.301,.341],[0,-.864,0,.274,.305],[0,-.987,0,.198,.196]],14,"down");
  shin.loft(hide,[[0,.117,0,.232,.263],[0,-.022,0,.278,.315],
    [0,-.073,0,.274,.298,0x827770],[0,-.132,0,.27,.291],
    [0,-.343,0,.24,.259],[0,-.629,0,.231,.237],[0,-.746,0,.244,.256,0x83756b],
    [0,-.91,0,.241,.257,0x89776a]],12,"down");
  foot.loft(0x89786b,[[0,.106,0,.221,.24],[0,.018,0,.25,.272],[0,-.029,0,.257,.278,0x837264],
    [0,-.091,.016,.271,.301],[0,-.23,.032,.294,.331],[0,-.29,.032,.284,.313,0x67584f]],14,"down");
  for(let i=-1;i<=1;i++)foot.oval(0xb4a18a,i*.143,-.217,.331-.042*abs(i),.079,.068,.044,7);
}

const young=scale=>scale<.78;
function rig(scene,sites,big,compact){
  const n=sites.length,shapes={},parts={},material=coat(compact,big);
  const counts={body:n,head:n,tail:n,arm:big?4*n:2*n,shin:4*n,foot:4*n};
  if(big)Object.assign(counts,{left:n,right:n,trunk:9*n,tip:n,tusks:sites.filter(s=>!young(s.scale)).length});
  else Object.assign(counts,{thigh:n*2,ear:n*2,mane:sites.filter(s=>s.kind==="lion"&&!young(s.scale)).length});
  for(const [name,count] of Object.entries(counts))if(count)shapes[name]=sculpt(compact,big,name);
  if(big)elephant(shapes);
  else cat(shapes);
  for(const [name,shape] of Object.entries(shapes)){
    const mesh=new Instances(shape.finish(),material,counts[name]);
    mesh.name="Safari "+(big?"elephant":"lion")+" "+name;
    mesh.receiveShadow=mesh.castShadow=true;
    mesh.visible=mesh.frustumCulled=false;
    mesh.count=0;
    scene.add(mesh);
    parts[name]=mesh;
  }
  return parts;
}

const radius=1.245;
function travel(t){
  return floor(t)+ease((t-floor(t))/.32);
}

export function createPride(scene,sites,compact){
  const batches=[],animals=[],reach=compact?82:132;
  for(const big of [true,false]){
    const group=sites.filter(s=>big?s.kind==="elephant":s.kind==="lion"||s.kind==="lioness");
    if(!group.length)continue;
    const parts=rig(scene,group,big,compact);
    batches.push(...Object.values(parts));
    for(const {x,z,kind,y=.089,scale=1} of group){
      const seed=x*3.173+z*7.931;
      animals.push({x,y,z,kind,scale,big,parts,heading:tau*hash(seed),stance:2*hash(seed+13)-1,
        offset:hash(seed+5),phase:tau*hash(seed+17),rate:1/((big?16:18)+6*hash(seed+7))});
    }
  }
  const root=new Transform(),head=new Transform(),joint=new Transform();
  function put(mesh,parent,x,y,z,pitch=0,yaw=0,roll=0,node=joint,s=1,stretch=1,order="YXZ"){
    node.position.set(x,y,z);
    node.scale.set(s,s*stretch,s);
    node.rotation.set(pitch,yaw,roll,order);
    node.updateMatrix();
    node.matrixWorld.multiplyMatrices(parent.matrixWorld,node.matrix);
    mesh.setMatrixAt(mesh.count++,node.matrixWorld);
  }
  function pose(animal,time,dog){
    const {x,y,z,kind,scale,big,parts,heading,offset,rate,phase,stance}=animal;
    const cycle=time*rate+offset,u=cycle-floor(cycle),idle=time+phase;
    const turn=(travel(cycle)-travel(offset))*PI/2,a=heading+turn;
    const px=x+radius*(cos(heading)-cos(a)),pz=z+radius*(sin(a)-sin(heading));
    const stride=ease(u/.046)*ease((.32-u)/.046);
    const rest=big?0:ease((u-.383)/.108)*ease((.946-u)/.106);
    const dx=dog?dog.x-px:0,dz=dog?dog.z-pz:0;
    const alert=dog?ease((10-hypot(dx,dz))/7):0;
    const look=alert*max(-1,min(1,atan2(dx*cos(a)-dz*sin(a),dx*sin(a)+dz*cos(a))));
    const stepLength=big?1.16:.655,pace=turn*radius/(stepLength*scale);
    const bob=(big?.015:.008)*(sin(idle*1.55)+stride*sin(2*tau*pace));
    const shift=bob-.421*rest;
    root.position.set(px,y,pz);
    root.rotation.y=a;
    root.scale.setScalar(scale);
    root.updateMatrixWorld();
    put(parts.body,root,0,shift,0);
    const swish=sin(idle*1.52)*.173+sin(idle*4.15)*.37*max(0,cos(idle*.83))**6;
    const nod=.034*sin(idle*1.4)-.101*alert+.028*stride*sin(2*tau*pace-.63);
    const scan=sin(idle*.69)*.216+(1-alert)*.19*stance;
    if(big){
      const calf=young(scale);
      put(parts.tail,root,0,2.336+shift,-1.625,.09,0,swish);
      put(parts.head,root,0,2.414+shift,1.524,nod,.61*look+scan*.65,
        .034*sin(idle*.78)+.021*stride*sin(tau*pace),head,calf?1.05:1);
      if(!calf)parts.tusks.setMatrixAt(parts.tusks.count++,head.matrixWorld);
      for(const s of sides){
        const beat=max(0,cos(idle*1.83+s*.21))**6;
        put(s===1?parts.right:parts.left,head,s*.409,.232,.024,
          .051*sin(idle+s*.36),s*(.624-.496*beat-.18*alert+.077*stance),s*(.108*beat-.117));
      }
      const sniff=.5+.5*sin(idle*.76),lift=sniff**3*.9+.33*alert;
      // Taper one repeated section along a continuous bend. The calf's
      // shorter trunk compensates for its relatively larger head.
      let tx=0,ty=-.046,tz=.591;
      const length=calf?.94:1;
      for(let i=0;i<=9;i++){
        const t=i/9,r=i===9?1:.9**i;
        const pitch=-.063+(.15-.83*lift)*sin(t*PI)-(.51+2.23*lift)*t**2.3;
        const roll=.214*sin(idle*1.14-1.47*t);
        put(i===9?parts.tip:parts.trunk,head,tx,ty,tz,pitch,0,roll,joint,r,length/r,"ZXY");
        tx+=.219*length*cos(pitch)*sin(roll);
        ty-=.219*length*cos(pitch)*cos(roll);
        tz-=.219*length*sin(pitch);
      }
    }else{
      const male=kind==="lion"&&!young(scale);
      const doze=rest*(1-alert)*(.5+.5*cos(idle*.63));
      put(parts.tail,root,0,.85+shift,-.712,.056+.39*rest+.043*sin(idle*1.7),swish*(1+rest),.11);
      put(parts.head,root,0,.981+shift+(male?.033*rest-.061*doze:-.139*doze),.784+.034*doze,
        nod+.059+.295*doze,.78*look+scan,.046*sin(idle*.83)+.079*doze*stance,
        head,young(scale)?1.14:1);
      if(male)parts.mane.setMatrixAt(parts.mane.count++,head.matrixWorld);
      for(const s of sides){
        const flick=max(0,cos(idle*1.72+s*1.2))**32;
        put(parts.ear,head,s*(male?.184:.153),male?.183:.139,male?.062:.006,-.119-.26*flick,
          s*(.328+.74*flick),-s*(.612+.246*flick-.24*alert+.07*stance));
      }
    }

    // Stance follows the ground in the rotating body frame. Bend in
    // opposite directions for elbows and knees. During a cat's descent
    // the elbows tuck down and the forepaws slide out ahead of them.
    const hip=(big?1.991:.76)+shift,ankle=big?.29:.101,bone=big?.865:.36;
    for(const s of sides)for(let end=-1;end<=1;end+=2){
      const front=end>0,x=s*(big?.535:.157),z=front?(big?.996:.419):(big?-1.048:-.514);
      const step=pace+(s>0?.5:0)+(front?.25:0),f=step-floor(step),swing=unit((f-.6)/.4);
      const arc=(.3-f+ease(swing))*stepLength*scale*stride/radius;
      const turnX=1-cos(arc),turnZ=sin(arc);
      const lateral=(radius/scale-x)*turnX+z*turnZ;
      const planted=s*stance*(1-stride)*(front?1:-1);
      const along=(radius/scale-x)*turnZ-z*turnX+rest*(front?.344:-.072)+
        planted*(big?.145:.067);
      const rise=sin(PI*swing)*stride*(big?.166:.104),height=ankle+rise;
      const dropY=hip-height,roll=atan2(lateral,dropY),down=Math.sqrt(lateral*lateral+dropY*dropY);
      const half=Math.sqrt(down*down+along*along)/2,segment=max(bone,half);
      const flex=end*Math.acos(half/segment);
      const thigh=flex-atan2(along,down);
      const drop=(1-rest)*cos(thigh)*segment+rest*(hip-(front?.105:.191));
      const ahead=-(1-rest)*sin(thigh)*segment+rest*(front?-.071:.226);
      const upper=big||front?parts.arm:parts.thigh;
      put(upper,root,x,hip,z,-atan2(ahead,drop),0,roll,joint,1,hypot(drop,ahead)/bone,"ZXY");
      put(parts.shin,root,x+drop*sin(roll),hip-drop*cos(roll),z+ahead,
        -atan2(along-ahead,down-drop),0,roll,joint,1,hypot(down-drop,along-ahead)/bone,"ZXY");
      put(parts.foot,root,x+lateral,height,z+along,0,arc);
    }
  }
  return (eye,time,reduced,dog)=>{
    for(const mesh of batches)mesh.count=0;
    for(const animal of animals){
      if((eye.x-animal.x)**2+(eye.z-animal.z)**2<=reach*reach)pose(animal,reduced?0:time,dog);
    }
    for(const mesh of batches){
      mesh.visible=mesh.count>0;
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;
    }
  };
}
