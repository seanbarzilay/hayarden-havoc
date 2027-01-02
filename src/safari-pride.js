import {Ar as Standard,Le as Geometry,se as Attribute,lr as Instances,
  Be as Transform,Zt as Color,P as Vector} from "./three.js";

const {sin,cos,PI,floor,min,max,abs,hypot,atan2}=Math;
const tau=2*PI,sides=[-1,1],ink=0x291e20,cream=0xffedca,ochre=0xd99749,
  hide=0x948e8c,crease=0x756f71,dust=0xb1a39b;
const unit=x=>min(1,max(0,x)),ease=x=>unit(x)**2*(3-2*unit(x));
function hash(seed){
  const n=sin(13.371*seed+46.17)*43927.53;
  return n-floor(n);
}

// Each joint has one indexed mesh. Rings are [x,y,z,radius,depth,tint].
// Keep transverse slices level on the torso and legs, but follow the
// tangent on curved details such as the tusks and locks of the mane.
function sculpt(compact){
  const pos=[],rgb=[],index=[],color=new Color(),shade=new Color();
  const axis=new Vector(),right=new Vector(),up=new Vector();
  function loft(tint,rows,n=10,plane,belly){
    if(compact)n=max(5,n-4);
    const start=pos.length/3;
    for(let i=0;i<rows.length;i++){
      const [x,y,z,w,d=w,c=tint]=rows[i];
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
        color.setHex(c);
        if(belly)color.lerp(shade.setHex(belly),ease((-v-.36)*1.9));
        rgb.push(color.r,color.g,color.b);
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
    const rows=[],steps=compact?(n>=12?5:3):(n>=12?8:5);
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
    g.setIndex(index);g.computeVertexNormals();
    return g;
  }
  return {loft,oval,finish};
}

function eyes(g,x,y,z,r){
  for(const s of sides){
    g.oval(ink,s*x,y,z,r*1.21,r,r*.85,12);
    g.oval(0xbc702c,s*(x+.29*r),y,z+.39*r,r*.81,r*.78,r*.62);
    g.oval(0x160f12,s*(x+.42*r),y,z+.68*r,r*.51,r*.62,r*.41);
    g.oval(0xfff8eb,s*(x+.48*r)-.14*r,y+.28*r,z+1.03*r,.16*r,.16*r,.13*r,6);
  }
}

function cat({body,head,ear,mane,tail,thigh,arm,shin,foot}){
  body.loft(ochre,[
    [0,.76,-.784,.053,.085],[0,.763,-.73,.166,.206],[0,.762,-.56,.222,.275],
    [0,.766,-.38,.203,.242],[0,.755,-.17,.181,.222],[0,.73,.08,.212,.275],
    [0,.738,.29,.239,.306],[0,.775,.462,.218,.303],[0,.814,.594,.165,.244],
    [0,.85,.664,.076,.142]],20,"back",0xf9d79b);
  body.loft(ochre,[[0,.8,.32,.226,.245],[0,.896,.535,.207,.22],
    [0,.975,.702,.167,.192],[0,1,.821,.124,.136]],16,"back",cream);
  head.loft(0xe3a354,[[0,0,-.193,.059,.08],[0,.014,-.122,.185,.187],
    [0,0,-.021,.218,.213],[0,-.005,.084,.204,.19],[0,-.02,.163,.154,.141],
    [0,-.04,.22,.104,.091],[0,-.067,.273,.082,.051]],18,"back",cream);
  head.oval(cream,0,-.159,.199,.097,.068,.107,12);
  head.oval(ink,0,-.147,.226,.112,.022,.096);
  for(const s of sides){
    head.oval(0xffdfab,s*.11,.004,.158,.078,.063,.045,10);
    head.loft(0x633927,[[s*.081,.018,.205,.013],[s*.078,-.019,.212,.012],
      [s*.116,-.064,.202,.004]],6);
    head.loft(0xe8ae66,[[s*.047,.087,.168,.014],[s*.112,.089,.151,.024],
      [s*.177,.06,.097,.012]],8);
    head.oval(cream,s*.061,-.11,.24,.079,.062,.083,12);
    for(let i=0;i<3;i++)head.oval(0x714531,s*(.071+i*.021),-.105+i*.009,
      .322-.006*i*i,.005,.005,.005,6);
  }
  eyes(head,.109,.027,.179,.033);
  head.loft(ink,[[0,-.046,.298,.074,.032],[0,-.065,.31,.067,.032],
    [0,-.102,.315,.02,.015],[0,-.133,.317,.005,.005]],10,"down");
  ear.oval(0x513329,0,.048,-.009,.083,.091,.039,12);
  ear.oval(0xeebc77,0,.045,.008,.077,.079,.034,12);
  ear.oval(0x9e6249,0,.045,.029,.058,.058,.02);
  ear.oval(cream,0,.068,-.043,.038,.027,.007);

  // A dark ruff swept down the shoulders, with a brighter broken fringe
  // around the face. The longer locks under the chin form the bib.
  if(mane){
    mane.loft(0x71381f,[[0,-.112,-.532,.14,.153],[0,-.105,-.381,.285,.308],
      [0,-.062,-.18,.343,.371],[0,-.048,-.058,.336,.354],
      [0,-.039,.062,.263,.267,0x9e5024],[0,-.029,.106,.158,.169,0xbc692c]],18,"back",0x462623);
    for(let i=0;i<27;i++){
      const a=i*tau/27,x=sin(a),y=cos(a),h=hash(i),length=.339+.063*h-.035*y;
      const c=y<-.4?0x602e1d:h<.45?0x91401c:0xb45a25;
      mane.loft(c,[[x*.186,y*.183-.02,.044,.063],[x*.257,y*.247-.03,.038,.076],
        [x*.308,y*.292-.057,-.037,.061],[x*length,y*length-.082,-.156-h*.14,.005,.005,0x592b20]],8);
    }
  }
  tail.loft(ochre,[[0,0,0,.048],[0,-.054,-.127,.042],[0,-.141,-.219,.036],
    [0,-.32,-.303,.03],[0,-.494,-.37,.027],[0,-.578,-.425,.026],
    [0,-.617,-.506,.025],[0,-.625,-.577,.024],[0,-.61,-.675,.023]]);
  tail.loft(0x51302a,[[0,-.618,-.639,.029],[0,-.592,-.714,.054],
    [0,-.546,-.783,.044],[0,-.504,-.864,.003]]);
  thigh.loft(ochre,[[0,.212,0,.068,.099],[0,.096,-.02,.143,.212],
    [0,-.054,0,.141,.216],[0,-.225,.014,.116,.172],[0,-.361,0,.071,.09],
    [0,-.42,0,.038,.049]],12,"down");
  arm.loft(ochre,[[0,.237,0,.048,.067],[0,.118,0,.108,.152],
    [0,-.044,0,.105,.153],[0,-.2,0,.082,.11],[0,-.352,0,.064,.077],
    [0,-.409,0,.04,.041]],12,"down");
  shin.loft(ochre,[[0,.038,0,.048],[0,-.018,0,.074,.086],[0,-.129,0,.067,.078],
    [0,-.26,0,.051,.06],[0,-.367,0,.058,.059,0xf2bf78]],10,"down");
  foot.oval(0xf1be76,0,-.019,.028,.079,.081,.106,10);
  for(let i=-1;i<=1;i++){
    const x=.049*i,z=.103-.018*abs(i);
    foot.loft(0xf7ce8d,[[x,-.009,z,.013,.026],[x,-.033,z,.034,.052],
      [x,-.067,z,.038,.061],[x,-.101,z,.03,.041]],8,"down");
  }
}

function elephant({body,head,left,right,tusks,trunk,tip,arm,shin,foot,tail}){
  body.loft(hide,[
    [0,1.96,-1.74,.138,.28],[0,1.925,-1.61,.52,.732],[0,1.942,-1.28,.785,.962],
    [0,1.935,-.909,.869,1.02],[0,1.88,-.48,.93,1.02],[0,1.833,.038,.973,1.028],
    [0,1.899,.534,.918,1.037],[0,1.967,.935,.832,1.066],[0,2.045,1.232,.717,.956],
    [0,2.076,1.494,.584,.728],[0,2.129,1.708,.368,.435]],24,"back",crease);
  head.loft(hide,[[0,0,-.589,.326,.443],[0,-.021,-.391,.536,.662],
    [0,0,-.052,.624,.759],[0,.049,.209,.554,.718],[0,.044,.393,.447,.621],
    [0,.023,.531,.33,.449],[0,-.065,.661,.238,.304],[0,-.127,.716,.135,.208]],20,"back",crease);
  head.oval(crease,0,-.482,.288,.261,.217,.293,14);
  for(const s of sides){
    // Slightly cupped, scalloped ear fans. The raised leading ridge
    // folds over a warm, thinner inner surface.
    const fan=s===1?right:left;
    fan.loft(hide,[[.101,.461,.012,.096,.043],[.364,.423,-.017,.411,.109],
      [.504,.267,-.035,.591,.113],[.545,.047,-.099,.671,.095],
      [.545,-.225,-.123,.624,.078],[.491,-.33,-.13,.548,.072],
      [.476,-.379,-.132,.557,.066],[.419,-.62,-.138,.457,.065],
      [.351,-.814,-.12,.277,.049],[.329,-.959,-.137,.067,.028]]
      .map(([x,y,z,w,d])=>[x*s,y,z,w,d,y<-.8?crease:hide]),12,"down");
    fan.loft(0xac9088,[[.151,.294,.067,.091,.042],[.446,.189,.044,.414,.067],
      [.522,-.041,-.01,.498,.042],[.454,-.332,-.066,.379,.033],
      [.327,-.74,-.08,.068,.022]].map(([x,y,z,w,d])=>[x*s,y,z,w,d]),12,"down");
    fan.loft(dust,[[0,.331,.077,.077],[.32*s,.405,.061,.077],[.739*s,.347,.041,.063],
      [1.007*s,.233,-.005,.046],[1.171*s,.039,-.079,.012]],8);
    head.oval(crease,s*.426,.021,.387,.117,.101,.107,12);
    head.loft(dust,[[s*.32,.098,.494,.029],[s*.424,.136,.412,.056],
      [s*.519,.097,.303,.036],[s*.554,.051,.241,.014]]);
    head.oval(hide,s*.279,-.317,.47,.192,.256,.216,12);
    if(tusks)tusks.loft(cream,[[s*.299,-.364,.498,.114,.114,0x968579],
      [s*.332,-.487,.634,.103,.103,0xd4bd96],[s*.399,-.647,.851,.091],
      [s*.45,-.718,1.102,.075],[s*.477,-.697,1.354,.056],
      [s*.464,-.601,1.584,.034],[s*.409,-.438,1.798,.004]],12);
  }
  eyes(head,.457,.019,.453,.056);
  // Overlapping cuffs keep the transverse folds continuous as the trunk
  // curls. The two prehensile lips wrap around the nostrils at the tip.
  trunk.loft(hide,[[0,.081,0,.222],[0,.018,0,.241],[0,-.046,0,.237],
    [0,-.079,0,.229,.229,0x827c7c],[0,-.103,0,.231],[0,-.194,0,.221],
    [0,-.218,0,.216,.216,0x827c7c],[0,-.27,0,.191]],14,"down");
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
  arm.loft(hide,[[0,.577,0,.146,.233],[0,.349,0,.302,.484],[0,.052,0,.381,.576],
    [0,-.289,0,.362,.476],[0,-.643,0,.292,.336],[0,-.864,0,.261,.295],
    [0,-.987,0,.198,.196]],16,"down");
  shin.loft(hide,[[0,.107,0,.201,.223],[0,-.022,0,.264,.298],
    [0,-.078,0,.255,.285,crease],[0,-.134,0,.26,.293],
    [0,-.379,0,.237,.249],[0,-.672,0,.218,.234],[0,-.838,0,.239,.26]],14,"down");
  foot.loft(hide,[[0,.106,0,.207,.223],[0,.018,0,.247,.268],[0,-.029,0,.239,.257,crease],
    [0,-.091,.016,.271,.301],[0,-.23,.032,.296,.331],[0,-.29,.032,.284,.313,crease]],14,"down");
  for(let i=-1;i<=1;i++)foot.oval(0xd0ba9f,i*.14,-.222,.331-.042*abs(i),.079,.065,.043);
}

const young=scale=>scale<.78;
function rig(scene,sites,big,compact){
  const n=sites.length,shapes={},parts={},material=new Standard({roughness:.91,vertexColors:true});
  const counts={body:n,head:n,tail:n,arm:big?4*n:2*n,shin:4*n,foot:4*n};
  if(big)Object.assign(counts,{left:n,right:n,trunk:9*n,tip:n,tusks:sites.filter(s=>!young(s.scale)).length});
  else Object.assign(counts,{thigh:n*2,ear:n*2,mane:sites.filter(s=>s.kind==="lion"&&!young(s.scale)).length});
  for(const [name,count] of Object.entries(counts))if(count)shapes[name]=sculpt(compact);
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
      animals.push({x,y,z,kind,scale,big,parts,heading:tau*hash(seed),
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
    const {x,y,z,kind,scale,big,parts,heading,offset,rate,phase}=animal;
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
    const nod=.034*sin(idle*1.4)-.101*alert,scan=sin(idle*.69)*.216;
    if(big){
      const calf=young(scale);
      put(parts.tail,root,0,2.336+shift,-1.625,.09,0,swish);
      put(parts.head,root,0,2.414+shift,1.524,nod,.61*look+scan*.65,0,head,calf?1.05:1);
      if(!calf)parts.tusks.setMatrixAt(parts.tusks.count++,head.matrixWorld);
      for(const s of sides){
        const beat=max(0,cos(idle*1.83+s*.19))**6;
        put(s===1?parts.right:parts.left,head,s*.409,.232,.024,
          .077*sin(idle),s*(.73-.561*beat-.2*alert),s*(.093*beat-.091));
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
      const doze=rest*(1-alert)*(.5+.5*cos(idle*.92));
      put(parts.tail,root,0,.85+shift,-.712,.056+.39*rest+.043*sin(idle*1.7),swish*(1+rest),.11);
      put(parts.head,root,0,1.005+shift-.073*doze,.762,nod+.265*doze,
        .78*look+scan,.046*sin(idle*.83),head,young(scale)?1.14:1);
      if(kind==="lion"&&!young(scale))parts.mane.setMatrixAt(parts.mane.count++,head.matrixWorld);
      for(const s of sides){
        const flick=max(0,cos(idle*1.72+s*1.2))**32;
        put(parts.ear,head,s*.153,.139,.006,-.178-.26*flick,
          s*(.328+.74*flick),-s*(.655+.246*flick-.24*alert));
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
      const lateral=(radius/scale-x)*(1-cos(arc))+z*sin(arc);
      const along=(radius/scale-x)*sin(arc)+z*(cos(arc)-1)+rest*(front?.304:-.072);
      const rise=sin(PI*swing)*stride*(big?.166:.104),height=ankle+rise;
      const roll=atan2(lateral,hip-height),down=hypot(lateral,hip-height);
      const half=hypot(down,along)/2,segment=max(bone,half);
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
