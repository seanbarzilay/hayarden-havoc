import {Ar as Standard,Le as Geometry,se as Attribute,lr as Instances,
  Be as Transform,Zt as Color,P as Vector} from "./three.js";
import {safariMap} from "./safari-map.js";

const {PI,sin,cos,min,max,abs,atan2,hypot,floor}=Math;
const sides=[-1,1],tau=2*PI;
const clamp=t=>max(0,min(1,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t));
const cream=0xffe7bd,dark=0x382723,black=0x171213,ochre=0xc07c4f;
const exhibits={kangaroo:"Little Australia",goat:"Petting Zoo",monkey:"Monkeys"};

// Each five-metre disc faces a nearby walkway. Keep +Z towards visitors
// so the little ones are in front and the higher perches are at the back.
const colonies=[
  ["kangaroo",-580,1726,-.95],["kangaroo",-559,1728,2.64],["kangaroo",-522,1738,2.94],
  ["goat",-394,1658,-.60],["goat",-371,1663,.20],
  ["monkey",-630,1760,2.27],["monkey",-600,1803,2.20],
  ["monkey",-565,1835,-1.55],["monkey",-528,1854,2.59]
];
export const zooSites=colonies.map(([kind,x,z])=>({kind,x,z}));

// Join elliptical sections into a coloured surface, merging all the
// details rigidly attached to one joint. Rows are [x,y,z,radius,depth,tint].
function sculpture(compact){
  const positions=[],colors=[],indices=[],color=new Color();
  const tangent=new Vector(),right=new Vector(),up=new Vector();
  function loft(tint,rows,sides=10,axis){
    const n=compact?max(5,sides-4):sides,base=positions.length/3;
    for(let i=0;i<rows.length;i++){
      const [x,y,z,w,h=w,c=tint]=rows[i];
      const a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)];
      if(axis==="y"||axis==="rock")tangent.set(0,1,0);
      else if(axis==="z")tangent.set(0,0,1);
      else tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      if(!i)right.set(abs(tangent.x)>.92?0:1,abs(tangent.x)>.92?1:0,0);
      up.crossVectors(tangent,right).normalize();
      right.crossVectors(up,tangent);
      color.setHex(c);
      for(let j=0;j<n;j++){
        const rock=axis==="rock",a=tau*j/n,seed=rows[0][0]*18+rows[0][2]*9;
        const r=rock?1+.105*sin(3*a+seed)+.06*sin(5*a+i):1;
        const u=cos(a)*w*r,v=sin(a)*h*r;
        const chip=rock&&i>0&&i<rows.length-2?.071*cos(2*a+seed+i):0;
        const tone=rock?.92+.08*sin(seed+4*a+i):1;
        positions.push(x+u*right.x+v*up.x,y+u*right.y+v*up.y+chip,z+u*right.z+v*up.z);
        colors.push(color.r*tone,color.g*tone,color.b*tone);
        const p=base+i*n+j,q=base+i*n+(j+1)%n;
        if(i)indices.push(p-n,q-n,p,p,q-n,q);
        if(j>0&&j<n-1){
          if(!i)indices.push(base,q,p);
          if(i===rows.length-1)indices.push(base+i*n,p,q);
        }
      }
    }
  }
  function oval(tint,x,y,z,w,h,d,n=8){
    const rows=[];
    for(let j=-3;j<=3;j++){
      const a=j*PI/6;
      rows.push([x,y,z+d*sin(a),w*cos(a),h*cos(a)]);
    }
    loft(tint,rows,n,"z");
  }
  function eye(s,x,y,z,r,forward=false){
    oval(dark,s*x,y,z,r*1.32,r*1.26,r*1.25);
    oval(black,s*(x+(forward?0:r*.45)),y,z+r*(forward?.57:.26),r,r,r);
    oval(0xfffbdf,s*(x+(forward?.18:1.13)*r),y+r*.39,z+r*(forward?1.38:.82),r*.24,r*.23,r*.24,6);
  }
  function finish(){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(positions,3));
    g.setAttribute("color",new Attribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();
    return g;
  }
  return {loft,oval,eye,finish};
}

function kangaroo(part){
  const body=part("body");
  body.loft(ochre,[[0,-.21,0,.09,.11],[0,-.12,-.02,.223,.24],
    [0,.03,0,.249,.29],[0,.23,.103,.207,.24],[0,.46,.21,.171,.176],
    [0,.55,.24,.135,.143],[0,.72,.29,.092,.11],[0,.82,.315,.08,.09]],16,"y");
  body.loft(cream,[[0,-.09,.168,.084,.06],[0,.11,.262,.169,.086],
    [0,.39,.334,.116,.06],[0,.56,.357,.087,.034],[0,.81,.377,.067,.04]],12,"y");
  for(const s of sides){
    body.loft(ochre,[[s*.135,.49,.23,.047],[s*.176,.41,.26,.069],
      [s*.2,.255,.238,.045],[s*.151,.205,.4,.036],[s*.127,.145,.445,.031,.05,dark],
      [s*.12,.076,.451,.014,.023,dark]]);
  }
  const head=part("head");
  head.loft(ochre,[[0,.01,-.112,.034,.041],[0,.017,-.065,.103,.122],
    [0,.02,.018,.116,.131],[0,0,.106,.091,.093],[0,-.035,.214,.069,.055],
    [0,-.042,.251,.043,.042,dark]],14,"z");
  head.oval(cream,0,-.077,.127,.072,.04,.111);
  head.oval(dark,0,-.032,.24,.06,.039,.038);
  for(const s of sides){
    head.eye(s,.097,.034,.068,.023);
    head.oval(black,s*.033,-.024,.266,.013,.011,.011);
    head.loft(cream,[[s*.102,-.014,.018,.016],[s*.095,-.015,.095,.018],[s*.065,-.04,.19,.007]],6);
  }
  const ear=part("ear",2);
  ear.loft(ochre,[[0,0,0,.028,.025],[0,.1,-.02,.056,.035],
    [0,.206,-.036,.036,.02],[0,.257,-.047,.005,.004,dark]],10,"y");
  ear.loft(0xe3ac8c,[[0,.045,.014,.009],[0,.11,.011,.04,.009],[0,.226,-.027,.004]],8,"y");
  const leg=part("leg",2);
  leg.oval(ochre,0,-.078,.119,.136,.218,.222,14);
  leg.loft(ochre,[[0,-.147,.25,.104],[0,-.242,.259,.097],[0,-.38,.125,.074],
    [0,-.51,-.062,.038],[0,-.565,-.12,.041]]);
  const foot=part("foot",2);
  foot.loft(0x875036,[[0,-.003,-.037,.019,.023],[0,-.011,.012,.047,.054],
    [0,-.023,.23,.048,.042],[0,-.029,.341,.048,.036,dark],[0,-.04,.413,.014,.022,dark]],10,"z");
  const tail=part("tail");
  tail.loft(ochre,[[0,.01,0,.178],[0,-.127,-.232,.155],[0,-.384,-.48,.11],
    [0,-.53,-.764,.078],[0,-.574,-1.07,.052],[0,-.59,-1.35,.031],
    [0,-.57,-1.53,.009,.009,0x694337]],14);
}

function goat(part){
  const body=part("body"),rust=0x9a5734;
  body.loft(cream,[[0,.595,-.52,.075,.109,rust],[0,.57,-.414,.183,.213,rust],
    [0,.558,-.26,.213,.231,rust],[0,.538,-.209,.212,.235],
    [0,.534,.065,.224,.265],[0,.57,.28,.197,.24],[0,.603,.38,.162,.2,rust],
    [0,.596,.446,.083,.119,rust]],16,"z");
  for(const s of sides){
    for(const front of [true,false]){
      const x=s*.128,z=front?.301:-.341,knee=z+(front?.022:-.095);
      body.loft(front?cream:rust,[[x,.679,z,.072,.118],[x,.529,z,.089,front?.095:.15],
        [x,.386,z+(front?0:.046),.061,.074],[x,.237,knee,.044,.048],
        [x,.18,knee,.032,.032,cream],[x,.072,z,.034,.038,cream]].reverse(),10,"y");
      for(const u of [-.019,.019])body.loft(dark,[[x+u,0,z+.021,.024,.064],[x+u,.039,z+.017,.026,.058],
        [x+u,.088,z,.019,.031]],8,"y");
    }
  }
  const neck=part("neck");
  neck.loft(rust,[[0,0,-.12,.159,.177],[0,0,.04,.151,.165],[0,0,.29,.093,.115],
    [0,0,.408,.082,.092]],12,"z");
  const head=part("head");
  head.loft(rust,[[0,.007,-.094,.062,.055],[0,.015,.005,.119,.137],
    [0,.008,.105,.112,.118],[0,-.023,.203,.08,.083],[0,-.047,.303,.064,.056,cream]],14,"z");
  head.oval(dark,0,-.035,.3,.056,.034,.03);
  head.loft(cream,[[0,.144,.018,.021],[0,.115,.117,.037,.021],
    [0,.052,.205,.019],[0,-.005,.302,.029,.012]],8,"z");
  for(const s of sides){
    head.eye(s,.104,.028,.092,.018);
    head.oval(black,s*.032,-.03,.322,.009,.007,.009);
    head.loft(0xb19b7c,[[s*.059,.086,0,.045],[s*.068,.165,-.029,.039],
      [s*.082,.242,-.094,.028],[s*.094,.284,-.176,.018],[s*.093,.299,-.26,.003,.003,dark]]);
    head.loft(rust,[[s*.075,.058,0,.04],[s*.187,.066,-.025,.053,.035],
      [s*.254,.018,-.004,.008]]);
    for(let j=0;j<3;j++)head.loft(0x653e2e,[[s*j*.016,-.076,.212,.026],
      [s*j*.02,-.149,.203,.018],[s*j*.019,-.234+.024*j,.138,.002]],6);
  }
  part("tail").loft(cream,[[0,0,0,.035],[0,.078,-.082,.061],[0,.155,-.118,.046],[0,.183,-.16,.009]]);
}

function monkey(part){
  // Pale cheek ruff, black cap and darker extremities.
  const body=part("body"),fur=0x855235,cap=0x422b22,skin=0xd39470;
  body.loft(fur,[[0,.01,-.03,.093,.077],[0,.105,-.034,.156,.153],
    [0,.251,.008,.134,.128],[0,.366,.04,.159,.121],[0,.453,.057,.082,.083]],14,"y");
  body.oval(0xd8ae79,0,.257,.106,.109,.163,.05,12);
  for(const s of sides){
    body.loft(fur,[[s*.09,.082,-.048,.079],[s*.151,.135,.12,.078],
      [s*.131,.055,.176,.042],[s*.123,.035,.24,.032,.03,cap]]);
    body.oval(cap,s*.123,.031,.253,.043,.031,.073);
  }
  const head=part("head");
  head.oval(cream,0,0,0,.152,.141,.136,14);
  head.loft(cap,[[0,.045,-.036,.128,.119],[0,.084,-.009,.146,.127],
    [0,.147,-.031,.091,.091],[0,.175,-.052,.006,.01]],12,"y");
  head.oval(skin,0,0,.108,.104,.095,.051,12);
  head.oval(0xb37a5a,0,-.051,.14,.067,.047,.048,10);
  head.oval(dark,0,-.064,.181,.038,.004,.006);
  for(const s of sides){
    head.oval(cap,s*.145,.013,-.01,.043,.057,.027);
    head.oval(skin,s*.151,.013,.006,.031,.037,.018);
    head.oval(black,s*.015,-.031,.182,.009,.007,.006);
    head.eye(s,.049,.019,.148,.022,true);
    head.loft(cap,[[s*.007,.05,.153,.008],[s*.047,.066,.143,.014],[s*.091,.05,.12,.006]],6);
  }
  const arm=part("arm",2);
  arm.loft(fur,[[0,.03,0,.034],[0,-.047,0,.056],[0,-.19,-.047,.04],
    [0,-.25,-.026,.046,.046,cap],[0,-.365,0,.025,.027,cap],[0,-.389,0,.033,.043,cap]],10);
  arm.oval(cap,0,-.399,.01,.039,.047,.047);
  const tail=part("tail");
  tail.loft(fur,[[0,0,0,.041],[0,.041,-.16,.039],[0,.174,-.362,.034],
    [0,.391,-.405,.029],[0,.518,-.342,.027,.027,cap],[0,.556,-.241,.026,.026,cap],
    [0,.494,-.188,.024,.024,cap],[0,.437,-.224,.015,.015,cap]]);
  const swing=part("swing");
  for(const s of sides)swing.loft(0xc5a36e,[[s*.34,0,0,.021],[s*.34,-1.78,0,.021]],8);
  swing.loft(0xb67942,[[-.415,-1.75,0,.035],[.415,-1.75,0,.035]]);
}

function habitat(g,kind){
  function rock(x,z,h,w,d,tint){
    g.loft(tint,[[x,-.02,z,w*.88,d*.96,0x766350],[x-.04,h*.32,z,w,d],
      [x+.045,h*.68,z-.04,w*.89,d*.91],[x,h,z,w*.76,d*.79,0xd9b690],
      [x,h,z,w*.63,d*.66,0xd9b690]],11,"rock");
  }
  function log(a,b,r,c=0x855233){
    const [x,y,z]=a,[u,v,w]=b;
    const row=(t,d,color)=>[x+t*(u-x),y+t*(v-y),z+t*(w-z),d,d,color];
    g.loft(c,[row(0,.86*r,0xd8ad74),row(.012,r,c),row(.988,r,c),row(1,.86*r,0xd8ad74)],12);
  }
  if(kind==="goat"){
    for(const s of sides){
      rock(s*2.1,-1.3,s===1?.85:1.13,1.26,1.06,0xa08569);
      rock(s*1.15,-1.65,.5,.91,.93,0xaf8e71);
      rock(s*3.14,-.88,.36,.55,.64,0x95775c);
    }
    rock(0,1.1,.4,.81,.81,0xaa8866);
  }else if(kind==="kangaroo"){
    rock(0,-2.93,.77,1.16,.76,0xbc7850);
    rock(-.87,-2.66,.41,.67,.61,0xae724c);
    rock(.94,-2.83,.29,.61,.49,0xcd8f60);
    log([-2.76,.13,-3.27],[-.43,.46,-3.22],.151);
    log([-2.15,.23,-3.26],[-2.44,.71,-3.19],.063);
  }else{
    // The top beam doubles as a balance run above a rope swing.
    for(const s of sides){
      const x=s*2.58,h=s===1?1.83:2.52;
      log([x,0,-.6],[x,3.85,-.6],.146);
      log([x*.61,0,-1.12],[x,1.53,-.6],.098);
      log([x,h-.22,-.6],[x,h-.22,.55],.111);
      for(let i=-2;i<=2;i++)log([x-.71,h-.107,.15+i*.198],[x+.71,h-.107,.15+i*.198],.107);
      for(const y of [h-.18,3.59])for(let j=0;j<4;j++)
        log([x,y+j*.036,-.6],[x,y+j*.036+.035,-.6],.16,0xd1aa70);
    }
    log([-3,3.8,-.6],[3,3.8,-.6],.138);
    for(const x of [2.34,2.82])log([x,.03,2.11],[x,1.8,.55],.047);
    for(let j=1;j<=6;j++)log([2.27,j*.25,2.11-j*.22],[2.9,j*.25,2.11-j*.22],.035);
    rock(-2.01,1.75,.73,.88,.77,0x987660);
    rock(-2.63,2.06,.32,.53,.45,0xa48c74);
  }
}

// A short flurry of bounds, a pause to look around, then turn through
// the front of the enclosure. The whole family follows one clock.
function bounds(time,period,range,steps,duration,rest){
  const cycle=floor(time/period),t=time-cycle*period,sign=cycle%2?-1:1;
  const progress=clamp(t/duration)*steps,step=floor(progress),f=progress-step;
  const u=rest?0:clamp((f-.14)/.79);
  const x=sign*range*(2*(step+u)/steps-1);
  return {x,yaw:sign*PI*(.5-smooth((t-period+1.65)/1.45)),lift:4*u*(1-u),u,step};
}

export function createSafariZoo(scene,compact){
  const batches=[],groups=[],material=new Standard({vertexColors:true,roughness:.89});
  const tint=new Color();
  for(const [kind,model,count] of [["kangaroo",kangaroo,4],["goat",goat,5],["monkey",monkey,5]]){
    const sites=colonies.filter(c=>c[0]===kind),parts={};
    function part(name,copies=1){
      const g=sculpture(compact);
      parts[name]={g,node:new Transform(),capacity:sites.length*count*copies};
      return g;
    }
    model(part);
    habitat(part("habitat"),kind);
    const exhibit=safariMap.exhibits.find(e=>e.name===exhibits[kind]);
    for(const [name,p] of Object.entries(parts)){
      const mesh=p.mesh=new Instances(p.g.finish(),material,p.capacity);
      mesh.name="Zoo "+kind+" "+name;
      mesh.count=0;
      mesh.visible=mesh.frustumCulled=false;
      mesh.castShadow=mesh.receiveShadow=true;
      scene.add(mesh);batches.push(mesh);
      delete p.g;
    }
    for(const [,x,z,yaw] of sites){
      const root=new Transform();
      root.position.set(x,exhibit.sand?.088:.082,z);root.rotation.y=yaw;root.updateMatrixWorld();
      groups.push({x,z,root,parts,count,kind,phase:abs(x*.39+z*.71)%9});
    }
  }
  const animal=new Transform();
  function move(node,parent,x,y,z,pitch=0,yaw=0,roll=0){
    node.position.set(x,y,z);node.rotation.set(pitch,yaw,roll,"YXZ");node.updateMatrix();
    node.matrixWorld.multiplyMatrices(parent.matrixWorld,node.matrix);
    return node;
  }
  function put({mesh,node},...args){
    move(node,...args);
    mesh.setMatrixAt(mesh.count,node.matrixWorld);
    mesh.setColorAt(mesh.count++,tint);
    return node;
  }
  let look,alert;
  function start(root,x,y,z,yaw,scale,color,dog,pitch=0){
    tint.setHex(color);
    animal.scale.setScalar(scale);
    move(animal,root,x,y,z,pitch,yaw);
    const m=animal.matrixWorld.elements,dx=dog?dog.x-m[12]:0,dz=dog?dog.z-m[14]:0;
    alert=dog?smooth((16-hypot(dx,dz))/9):0;
    look=alert*max(-1,min(1,atan2(dx*m[0]+dz*m[2],dx*m[8]+dz*m[10])));
  }
  function roos({root,parts:p},i,time,t,dog,still){
    const moving=i<2,scale=[1.04,.74,.91,1.1][i];
    const run=bounds(time-i*.36,6.4,i===1?.85:1.66,i===1?2:3,2.31,still);
    const hop=moving?run.lift:0;
    start(root,moving?run.x:i===2?-2.64:2.58,hop*.46,moving?1.61-i*1.89:-1.3,
      moving?run.yaw:i===2?.91:-.76,scale,[0xfff2dd,0xd7c6be,0xd4d9e1,0xffdec1][i],dog);
    const lean=.11+.08*sin(t*.9)+hop*.56-.15*alert;
    const body=put(p.body,animal,0,.63,0,lean);
    const head=put(p.head,body,0,.804,.319,.17-lean*.6+.13*sin(t*1.23)-.18*alert,
      .29*sin(t*.97)+look*.91);
    for(const s of sides){
      const flick=max(0,sin(t*2.1+s))**18;
      put(p.ear,head,s*.061,.109,-.022,-.27*hop-.47*flick,s*.33,-s*(.36+.4*flick-.21*alert));
      const leg=put(p.leg,animal,s*.173,0.63,0,-.51*hop);
      put(p.foot,leg,0,-.565,-.12,hop*.76);
    }
    put(p.tail,animal,0,.63,-.15,.37*hop,.085*sin(t*1.3));
  }
  function goats({root,parts:p},i,time,t,dog,still){
    const s=i%2?1:-1;
    if(i===4){
      const jump=bounds(time,6,1.64,2,2.84,still);
      const rise=jump.step===0?jump.u:jump.step===1?1-jump.u:0;
      start(root,jump.x,.4*rise+.49*jump.lift,1.1,jump.yaw,.69,0xfff8ed,dog,
        -.29*jump.lift*(1-2*jump.u));
    }else{
      const high=i<2;
      start(root,s*(high?2.1:2.86),high?(s===1?.85:1.13):0,high?-1.3:2.02,
        -s*(high?.69:.96),[1.05,.86,.78,.98][i],[0xfff5dd,0xae9482,0xf0d6a5,0xffffff][i],dog);
    }
    put(p.body,animal,0,0,0);
    const graze=(i===4?0:1-alert)*smooth((sin(t*.8)-.08)*1.7);
    const pitch=-1.03+1.97*graze+.036*sin(2*t)-.12*alert;
    const neck=put(p.neck,animal,0,.677,.316,pitch,.38*look+.1*sin(t));
    put(p.head,neck,0,0,.397,.51+.62*graze-pitch+.057*sin(t*3.1),.53*look+.19*sin(t*.81),.09*sin(t*1.3));
    put(p.tail,animal,0,.676,-.445,0,.23*sin(t*2)+.63*sin(t*13)*max(0,cos(t))**6);
  }
  function monkeys({root,parts:p},i,time,t,dog,still){
    const scale=[1,.88,.91,.77,1.05][i];
    if(i===0){
      tint.setHex(0xffffff);
      const swing=put(p.swing,root,0,3.8,-.6,.69*sin(time*2.28));
      start(swing,0,-1.75-.77,-.04,0,scale,0xe6d3bb,dog);
    }else if(i===1){
      const run=bounds(time,5,2.02,4,2.56,still);
      start(root,run.x,3.938+.27*run.lift,-.6,run.yaw,scale,0xffebc9,dog);
    }else if(i===2)start(root,-2.01,.73,1.75,.44,scale,0xffdab6,dog);
    else start(root,i===3?2.58:-2.58,i===3?1.83:2.52,.15,i===3?-.79:.61,scale,i===3?0xfff5ed:0xd5c6b7,dog);
    const bob=i===0?0:.055*sin(t*2.3);
    const body=put(p.body,animal,0,0,0,bob);
    put(p.head,body,0,.496,.082,.19*sin(t*2.3)-.14*alert,.58*sin(t*1.51)+look,.15*sin(t));
    for(const s of sides){
      const groom=s===1?smooth((cos(t*1.22)-.25)*2):0;
      put(p.arm,body,s*.137,.37,.04,i===0?PI:-.59-.34*sin(t*2.3+s)-groom*(1.51+.21*sin(t*12)));
    }
    put(p.tail,body,0,.089,-.122,.18*sin(t*2),.58*sin(t*1.75));
  }
  const poses={kangaroo:roos,monkey:monkeys,goat:goats},reach=compact?84:140;
  return (eye,time,reduced,dog)=>{
    for(const mesh of batches)mesh.count=0;
    for(const group of groups){
      if((eye.x-group.x)**2+(eye.z-group.z)**2>reach*reach)continue;
      tint.setHex(0xffffff);
      put(group.parts.habitat,group.root,0,0,0);
      const clock=reduced?0:time+group.phase;
      for(let i=0;i<group.count;i++){
        const t=clock+group.phase+i*2.1;
        poses[group.kind](group,i,clock,t,reduced?null:dog,reduced);
      }
    }
    for(const mesh of batches){
      mesh.visible=mesh.count>0;
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
    }
  };
}
