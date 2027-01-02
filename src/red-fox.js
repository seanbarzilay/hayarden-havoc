import { Le as Geometry, se as FloatAttribute, Zt as Color } from "./three.js";

// Each row describes an elliptical cross section: distance along the spine
// (or height of a joint), half width, centre, half depth, lateral offset.
// A single surface carries the colour breaks from guard hair to undercoat.
function pelt(batch,axis,n,rows,paint,{pose=[],nap}={}){
  const points=[],rgb=[],indices=[],g=new Geometry(),ink=new Color();
  for(let i=0;i<rows.length;i++){
    const [d,w,c,h,lateral=0]=rows[i];
    for(let j=0;j<n;j++){
      const a=2*Math.PI*j/n,u=Math.sin(a),v=Math.cos(a);
      if(axis==="up")points.push(lateral+w*u,d,c+h*v);
      else if(axis==="back")points.push(lateral+w*u,c+h*v,-d);
      else points.push(lateral-w*u,c+h*v,d);
      ink.set(paint(d,v,u,i));
      rgb.push(ink.r,ink.g,ink.b);
      if(i){
        const k=i*n+j,l=i*n+(j+1)%n;
        indices.push(k-n,l-n,k,l-n,l,k);
      }
    }
  }
  const end=points.length/3-n;
  for(let j=1;j<n-1;j++)indices.push(0,j+1,j,end,end+j,end+j+1);
  g.setIndex(indices);
  g.setAttribute("position",new FloatAttribute(points,3));
  g.computeVertexNormals();
  // Sweep small locks toward the next section. Copying the underlying
  // normals keeps the fringe soft even where it catches the sun.
  if(nap){
    const step=axis==="back"?n:-n,normal=Array.from(g.attributes.normal.array);
    for(let i=1;i<rows.length-1;i++)for(let j=0;j<n;j++){
      const a=(j+.5)*2*Math.PI/n,fluff=nap(rows[i][0],Math.cos(a));
      if(!fluff)continue;
      const k=i*n+j,l=i*n+(j+1)%n,tip=points.length/3;
      const r=.5+.5*Math.sin(17*i+11*j),s=.22+.56*r,t=.57+.42*r;
      for(let d=0;d<3;d++){
        const p=3*k+d,q=3*l+d;
        const base=points[p]*(1-s)+points[q]*s;
        const next=points[p+step*3]*(1-s)+points[q+step*3]*s;
        const outward=normal[p]*(1-s)+normal[q]*s;
        points.push(base+(next-base)*t+outward*fluff*(1.45-.69*r));
        normal.push(outward);
        const root=rgb[p]*(1-s)+rgb[q]*s;
        const end=rgb[p+step*3]*(1-s)+rgb[q+step*3]*s;
        rgb.push(root+(end-root)*.24);
      }
      if(step>0)indices.push(k,l,tip);
      else indices.push(l,k,tip);
    }
    g.setIndex(indices);
    g.setAttribute("position",new FloatAttribute(points,3));
    g.setAttribute("normal",new FloatAttribute(normal,3));
  }
  g.setAttribute("uv",new FloatAttribute(points.length/3*2,2));
  const [x=0,y=0,z=0,pitch=0]=pose;
  batch.part(g,0xffffff,x,y,z,1,1,1,pitch).attributes.color.array.set(rgb);
  g.dispose();
}

function legs(batch,hind){
  // The stifle points forwards while the hock and elbow point back. Keep
  // the narrow pastern and the pad in the same mesh all the way to the toes.
  pelt(batch,"up",10,[
    [-.363,.029,.022,.042],[-.353,.036,.024,.053],[-.338,.034,.025,.052],
    [-.324,.029,.014,.04],[-.309,.023,0,.025],[-.283,.022,hind?-.021:0,.025],
    ...(hind?[
      [-.219,.026,-.065,.034],[-.199,.032,-.057,.039],[-.166,.039,-.027,.053],
      [-.133,.045,.003,.064],[-.088,.055,.019,.088],[-.022,.063,0,.115],
      [.029,.057,-.005,.107],[.073,.037,-.009,.069],[.096,.005,-.012,.006]
    ]:[
      [-.227,.025,-.004,.028],[-.169,.031,-.011,.037],[-.126,.036,-.021,.047],
      [-.076,.042,-.018,.054],[-.008,.052,.002,.071],[.045,.047,.005,.066],
      [.082,.026,.004,.037],[.098,.004,0,.006]
    ])
  ],(y,v,u)=>y<-.318?(v>.4&&Math.abs(u)>.4?0x352922:0x201d1e):
    y<-.19?0x292223:y<-.15?0x382724:y<-.105?0x75432c:
      y<-.02?0xa65428:v<-.4?0x864323:0x9c4c25);
}

export function createRedFox(coloredParts,small){
  const torso=coloredParts(),face=coloredParts(),brush=coloredParts();
  const fore=coloredParts(),hind=coloredParts();
  pelt(torso,"front",18,[
    [-.37,.015,.006,.025],[-.349,.076,.006,.083],[-.29,.115,.013,.116],
    [-.22,.134,.018,.131],[-.145,.122,.025,.122],[-.07,.108,.018,.108],
    [.01,.111,.006,.12],[.098,.122,.002,.134],[.169,.134,.009,.143],
    [.221,.131,.022,.154],[.263,.123,.044,.163],[.302,.114,.067,.161],
    [.335,.089,.076,.126],[.358,.062,.088,.089],[.373,.018,.11,.023]
  ],(z,v)=>v<-.8||z>.25&&v<-.25||z>.33&&v<.22?0xd9c8aa:
    v<-.61||z>.24&&v<-.16?0xc48a54:v<.35?0xad572b:v<.8?0x9c4923:0x834329,
    {nap:(z,v)=>v<-.5?.008:z<.18&&v>.5?.006:0});
  // The original red collar and brass tag sit on the rising neck.
  pelt(torso,"front",20,[
    [-.023,.11,0,.124],[-.019,.132,0,.145],[-.012,.134,0,.148],
    [.012,.134,0,.148],[.019,.132,0,.145],[.023,.109,0,.121]
  ],z=>Math.abs(z)<.018?0x9a2130:0x601d24,{pose:[0,.061,.267,-.58]});
  torso.part(small,0xffc74c,0,-.079,.357,.024,.028,.009,-.34);

  // The forehead falls into a long narrow bridge. Cream runs from the
  // throat along the lower jaw and wraps over the cheekbones.
  pelt(face,"front",20,[
    [-.128,.018,.04,.023],[-.102,.081,.037,.074],[-.066,.109,.034,.103],
    [-.007,.132,.027,.121],[.044,.134,.019,.114],[.082,.117,.014,.099],
    [.111,.09,.009,.084],[.132,.071,.002,.067],[.152,.057,-.008,.053],
    [.183,.047,-.015,.045],[.212,.041,-.018,.041],[.236,.036,-.018,.037],
    [.255,.021,-.014,.023],[.261,.004,-.011,.006]
  ],(z,v)=>v<(z<.095?.04:z<.15?.18:.32)?0xe4d6b8:
    z>.08&&z<.15&&v<.6?0x713b24:v>.81?0x9c4822:0xb95b27,
    {nap:(z,v)=>z>=-.06&&z<.1&&v<.34?.008:0});
  face.part(small,0x261821,0,-.002,.256,.032,.021,.023,.22);
  for(const side of [-1,1]){
    // Soft, cupped ear with a dark outer rim and fur inside the pinna.
    pelt(face,"up",14,[
      [.068,.044,-.024,.032,side*.065],[.103,.055,-.02,.04,side*.078],
      [.125,.056,-.018,.036,side*.082],[.167,.043,-.023,.027,side*.091],
      [.217,.024,-.031,.015,side*.103],[.241,.011,-.037,.008,side*.109],
      [.25,.003,-.041,.003,side*.11]
    ],(y,v)=>v<-.14||y>.227?0x302320:
      v<.5||y<.121?0x9e4825:v<.86?0xd7ad81:y>.2?0x754938:0x976353);
    const yaw=side*.74;
    face.part(small,0x281b18,side*.076,.049,.107,.03,.016,.012,0,yaw,side*.24);
    face.part(small,0xffbb42,side*.076,.049,.112,.016,.012,.01,0,yaw);
    face.part(small,0x180f1b,side*.078,.049,.115,.007,.011,.008,0,yaw);
    face.part(small,0xfff4da,side*.081,.054,.121,.003,.003,.003);
    pelt(face,"front",6,[
      [.144,.002,-.027,.001,side*.056],[.164,.004,-.032,.003,side*.05],
      [.199,.004,-.036,.003,side*.038],[.233,.004,-.036,.003,side*.032],
      [.253,.003,-.031,.002,side*.02],[.258,.002,-.026,.001,0]
    ],()=>0x30201c);
    face.part(small,0x180f1b,side*.017,.001,.27,.008,.005,.005,0,side*.44);
  }

  pelt(brush,"back",18,[
    [-.072,.014,.045,.022],[-.034,.051,.033,.062],[.031,.067,.009,.076],
    [.09,.074,-.031,.088],[.158,.081,-.079,.097,.006],[.219,.09,-.126,.104,.012],
    [.291,.096,-.167,.107,.023],[.356,.097,-.192,.106,.036],
    [.418,.09,-.209,.096,.053],[.467,.081,-.213,.087,.067],
    [.497,.073,-.211,.078,.079],[.545,.058,-.2,.063,.099],
    [.588,.04,-.186,.042,.12],[.634,.009,-.155,.012,.146]
  ],(d,v,u)=>d>.475+.029*u+.017*v?0xeadbc3:d>.425?0x77422a:
    v<-.56?0xb68151:v<.33?0xa2522b:d>.22?0x83412b:0x9a4924,
    {nap:d=>d>.04?.01:0});
  legs(fore,false);
  legs(hind,true);
  return {height:.39,neck:.127,snout:.321,leg:.363,width:.08,hip:.213,pool:[],
    shapes:[torso.finish(),face.finish(),brush.finish(),fore.finish(),hind.finish()]};
}

export function poseRedFox(e,beat,motion,progress,jump,walking){
  const {body,head,arms,feet}=e.rig,t=e.type;
  const wind=e.state==="wind",dash=e.state==="attack",recover=e.state==="recover";
  const spring=jump/.83,rest=Math.sin(beat*.14)*motion;
  const load=wind?progress:dash?(1-progress)**5:0;
  const land=dash?progress**5:recover?(1-progress)**3:0;
  body.position.y=t.height+jump+.1*spring-.066*load-.04*land+
    (walking?.014*Math.cos(beat*2)*motion:.004*rest);
  body.rotation.x=.11*load+.12*land-(dash?.27*Math.sin(2*Math.PI*progress):
    e.state==="hit"?.16:0);
  head.rotation.x=(dash?.08*spring:head.rotation.x)-.13*load-.55*body.rotation.x;
  const tail=arms[0],pitch=body.rotation.x;
  tail.rotation.y=.21*Math.sin(beat*.11)*motion;
  tail.rotation.x=-pitch+.039*rest+.23*load+.16*spring+(walking?.13:.023);
  // Legs have independent pivots so the pads can stay on the ground as
  // the shoulders dip. Diagonal pairs alternate between stance and swing.
  const s=Math.sin(pitch),c=Math.cos(pitch),y=t.leg-t.height;
  const stride=walking?(e.state==="return"?.37:.46)*Math.sin(beat)*motion:0;
  const swing=walking?-.064*Math.cos(beat)*motion:0;
  for(let i=0;i<4;i++){
    const f=feet[i],hind=i%2===0,z=hind?-t.hip:t.hip,sign=i<2?1:-1;
    const turn=sign*stride+(hind?.85:-1.02)*spring+(hind?-.24:.12)*load;
    const lift=Math.max(0,sign*swing);
    f.position.set(f.position.x,body.position.y+y*c-z*s,y*s+z*c);
    f.rotation.x=turn;
    const toe=Math.sin(turn)*(turn>0?.064:-.02);
    const reach=(f.position.y-jump-.1*spring-lift-toe)/(t.leg*Math.cos(turn));
    f.scale.y=reach+(1-reach)*spring;
  }
}
