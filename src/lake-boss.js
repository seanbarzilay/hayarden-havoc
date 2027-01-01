import {
  on as Group, de as Mesh, Ar as Standard, On as Basic, Zt as Color,
  Le as Geometry, se as Attribute, P as Vector, Pi as Sphere
} from "./three.js";

const {PI,cos,sin,max,min}=Math, turn=PI*2;
function pivot(parent,x=0,y=0,z=0){
  const node=new Group();
  node.position.set(x,y,z);parent.add(node);
  return node;
}

// Build one indexed surface per moving joint. The skin, fin membranes and
// whiskers use the same vertex palette, so no texture fetch is needed.
function sculpture(){
  const smooth=new Sphere(1,20,12),bead=new Sphere(1,7,5),transform=new Group(), col=new Color(), p=new Vector();
  const skin=new Standard({vertexColors:true,roughness:.31,metalness:.09,side:2});
  let xyz=[],rgb=[],index=[];
  function vertex(x,y,z,color,shade=1){
    col.setHex(color);xyz.push(x,y,z);rgb.push(col.r*shade,col.g*shade,col.b*shade);
  }
  function oval(color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const sphere=max(w,h,d)<.147?bead:smooth;
    transform.position.set(x,y,z);transform.scale.set(w,h,d);
    transform.rotation.set(rx,ry,rz);transform.updateMatrix();
    const start=xyz.length/3;
    for(let i=0;i<sphere.attributes.position.count;i++){
      p.fromBufferAttribute(sphere.attributes.position,i).applyMatrix4(transform.matrix);
      vertex(p.x,p.y,p.z,color);
    }
    for(const i of sphere.index.array)index.push(i+start);
  }
  // The first ring of a run is always at the tail, the last at the nose.
  function strip(rows,sides,point,closed=true){
    const base=xyz.length/3;
    for(let j=0;j<rows;j++)for(let k=0;k<sides;k++){
      point(j,k);
      if(!j||(!closed&&k===sides-1))continue;
      const a=base+(j-1)*sides+k,b=a+(k+1===sides?1-sides:1);
      index.push(a,b,b+sides,a,b+sides,a+sides);
    }
  }
  // Parallel transport prevents twists along tapered barbels and fin rays.
  function tube(points,color,n=7){
    const tangent=new Vector(),axis=new Vector(0,1,0),side=new Vector();
    strip(points.length,n,(j,k)=>{
      if(!k){
        const a=points[max(0,j-1)],b=points[min(points.length-1,j+1)];
        tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
        if(Math.abs(tangent.dot(axis))>.999)axis.set(1,0,0);
        side.crossVectors(tangent,axis).normalize();
        axis.crossVectors(side,tangent).normalize();
      }
      const [x,y,z,r]=points[j],a=turn*k/n;
      p.copy(axis).multiplyScalar(cos(a)*r).addScaledVector(side,sin(a)*r);
      vertex(x+p.x,y+p.y,z+p.z,color);
    });
  }
  function mount(node,material=skin){
    const g=new Geometry();
    g.setAttribute("position",new Attribute(xyz,3));
    g.setAttribute("color",new Attribute(rgb,3));
    g.setIndex(index);g.computeVertexNormals();
    const mesh=new Mesh(g,material);
    mesh.castShadow=mesh.receiveShadow=material.isMeshStandardMaterial;
    node.add(mesh);
    xyz=[];rgb=[];index=[];
    return mesh;
  }
  return {oval,tube,strip,vertex,mount};
}

export function createCatfish(scene){
  const root=pivot(scene),body=pivot(root),jaw=pivot(body,0,.055,.45);
  const {oval,tube,strip,vertex,mount}=sculpture();
  const ink=0x071724,teal=0x175566,lagoon=0x318788,pale=0x9cb8a2;
  const gold=0xeaa43d,bronze=0xa55622,pearl=0xffe3ac,blue=0x247e93;
  const mouth=0x32162a,rose=0xb24839;
  root.name="The Lake Leviathan";

  // Wels profile: long naked tail, broad flattened head, pale soft belly.
  // Rows are longitudinal coordinate, centre height, half width and height.
  const sections=[
    [-3.42,-.13,.012,.03],[-3.18,-.13,.13,.275],[-2.87,-.12,.205,.32],
    [-2.51,-.1,.26,.39],[-2.1,-.075,.32,.46],[-1.78,-.055,.405,.53],
    [-1.35,-.03,.504,.606],[-.94,0,.644,.695],[-.48,0,.803,.768],
    [-.15,.026,.938,.808],[.16,.071,1.017,.786],[.49,.109,1.084,.676],
    [.76,.185,1.12,.508],[.97,.22,1.07,.356],[1.19,.238,.986,.227],
    [1.41,.199,.78,.154],[1.535,.158,.43,.091],[1.585,.15,.025,.025]
  ];
  const hues=[0xb9bc94,0x72a19a,0x348486,0x256377,0x194459,0x17364d,0x122c3e];
  strip(sections.length,40,(j,k)=>{
    const [z,y,w,h]=sections[j],a=turn*k/40,b=sin(a);
    const shade=.85+.21*sin(3*k+j*2)+.12*cos(2*k-j*3);
    vertex(w*cos(a),y+b*h,z,hues[Math.round((b+1)*3)],shade);
  });
  // A discontinuous ochre lateral line follows the narrowing tail.
  for(const s of [-1,1])for(let j=2;j<=11;j++){
    const [z,y,w,h]=sections[j];
    for(let k=0;k<3;k++){
      const a=.22+.24*k+.06*sin(7*j+k);
      oval(k?lagoon:gold,s*w*cos(a),y+h*sin(a),z,.024,.022+.009*k,.052+.02*sin(j),0,0,s*a);
    }
  }

  // Thin membranes interpolate between bowed rays. Contrasting edges keep
  // the fins readable in silhouette against the reflective lake.
  function fin(count,sample,edge){
    strip(count*2+1,6,(j,k)=>{
      const a=j/(count*2),u=k/5;
      const [x,y,z]=sample(a,u*(j%2?.932:1));
      vertex(x,y,z,k===5?edge:k<2?ink:k===4?blue:teal,.84+.17*(j%2));
    },false);
    for(let j=0;j<=count;j++){
      const points=[];
      for(let k=0;k<=5;k++)points.push([...sample(j/count,k/5),.033-.0048*k]);
      tube(points,j===0?edge:lagoon,5);
    }
  }
  fin(10,(a,t)=>[.055*sin(PI*a)*t,-.12+(a-.5)*(.43+1.06*t),
    -3.03-t*(.98+.27*cos((a-.5)*turn))-.1*sin(PI*t)],gold);
  fin(7,(a,t)=>[0,.593+t*(.77-.54*a+.12*sin(a*PI)),-.19-a*.9-t*(.28+.36*a)],gold);
  fin(9,(a,t)=>[0,-.59+.26*a-t*(.24+.1*sin(a*PI)),-.98-1.87*a-.26*t],teal);
  const trunk=mount(body);

  // Bend both the trunk and all attached rays as a continuous travelling
  // wave. Only the tail vertices move, with the head rigid at the jaw hinge.
  const pos=trunk.geometry.attributes.position,normal=trunk.geometry.attributes.normal;
  const rest=pos.array.slice(),baseNormal=normal.array.slice(),tail=[];
  for(let i=0;i<pos.count;i++)if(rest[i*3+2]<-.3)tail.push(i*3);
  trunk.frustumCulled=false;
  function undulate(clock,amplitude){
    for(const i of tail){
      const z=rest[i+2],u=(-z-.3)/4,phase=clock+z*1.18;
      const sway=amplitude*u*u*sin(phase);
      const slope=amplitude*u*(1.18*u*cos(phase)-.5*sin(phase));
      const c=1/Math.sqrt(1+slope*slope),s=c*slope;
      pos.array[i]=sway+rest[i]*c;
      pos.array[i+2]=z-rest[i]*s;
      normal.array[i]=baseNormal[i]*c+baseNormal[i+2]*s;
      normal.array[i+2]=baseNormal[i+2]*c-baseNormal[i]*s;
    }
    pos.needsUpdate=normal.needsUpdate=true;
  }

  // Lips and inner palate share a U-shaped rim. The dark throat stretches
  // between the hinged jaw and palate when the fish gulps.
  const rim=(a,r,y)=>[r*sin(a),y,.23+.844*cos(a),.065];
  const arch=Array.from({length:23},(_,i)=>PI*(i/22-.5));
  tube(arch.map(a=>rim(a,1.045,.005)),pale,10);
  oval(pale,0,-.088,.57,1.046,.187,.709);
  oval(mouth,0,.012,.575,.964,.113,.641);
  oval(rose,0,.066,.706,.66,.084,.427);
  for(let i=1;i<22;i++){
    const [x,,z]=rim(arch[i],.971,0);
    tube([[x,.035,z-.035,.029],[x*.955,.14+.034*(i%2),z-.064,.002]],pearl,5);
  }
  mount(jaw);
  const throat=pivot(body,0,.047,.96);
  oval(mouth,0,-.5,0,1.014,.67,.348);
  oval(0x160e1a,0,-.49,.15,.797,.498,.259);
  for(const s of [-1,1]){
    // Fold of skin joining the two lips at the hinge.
    oval(teal,s*.965,-.27,-.132,.126,.408,.245,0,-s*.21);
    oval(mouth,s*.891,-.39,.012,.105,.391,.193,0,-s*.49);
  }
  mount(throat,new Standard({vertexColors:true,roughness:.95}));
  tube(arch.map(a=>[1.033*sin(a),.105+.045*cos(a),.725+.879*cos(a),.068]),lagoon,10);
  for(let i=1;i<22;i++){
    const [x,,z]=rim(arch[i],.94,0);
    tube([[x,.135,z+.4,.031],[x*.97,.019-.021*(i%2),z+.39,.002]],pearl,5);
  }
  for(const s of [-1,1]){
    oval(ink,.426*s,.355,1.35,.087,.032,.048,.31);
    oval(ink,.766*s,.447,.948,.262,.217,.249,0,.4*s);
    oval(teal,.74*s,.573,.892,.334,.105,.269,-.27,.22*s,.32*s);
    for(let i=0;i<3;i++){
      const z=.26-i*.154;
      tube([[s*.687,.514,z+.07,.034],[s*.99,.237,z,.039],[s*1.04,-.042,z-.07,.024],
        [s*.875,-.292,z-.14,.007]],i===0?gold:lagoon);
    }
  }
  mount(body);
  const eyes=new Basic({vertexColors:true,toneMapped:false});
  for(const s of [-1,1]){
    oval(0xffb427,.816*s,.454,1.064,.159,.144,.155);
    oval(0xffef74,.853*s,.443,1.138,.116,.104,.096);
    oval(ink,.873*s,.458,1.179,.069,.082,.068);
    oval(0xffffff,.863*s,.502,1.231,.023,.024,.023);
  }
  mount(body,eyes);

  // A tarnished openwork circlet set with lake glass.
  for(let j=0;j<10;j++){
    const a=turn*j/10;
    const at=(a,y,r,w)=>[sin(a)*r,y,.284+r*cos(a),w];
    const h=j%2?1.217:1.384;
    tube([at(a,.793,.446,.085),at(a+turn/10,.793,.446,.085)],bronze);
    tube([at(a,.895,.462,.038),at(a+turn/10,.895,.462,.038)],gold);
    tube([at(a-.25,.853,.447,.045),at(a,1.05,.495,.067),at(a+.25,.853,.447,.045)],gold);
    tube([at(a,1.018,.49,.065),at(a,h,.568,.01)],gold);
    oval(j%2?gold:0x3cdac5,sin(a)*.563,h-.013,.284+cos(a)*.563,.052,.071,.052);
  }
  mount(body,new Standard({vertexColors:true,metalness:.44,roughness:.28}));
  const sides=[];
  for(const s of [-1,1]){
    const whisker=pivot(body,s*.933,.148,1.077),wing=pivot(body,s*.808,-.107,.22);
    const arc=[];
    for(let i=0;i<=18;i++){
      const t=i/18;
      arc.push([s*(1.63*t+.115*sin(t*PI)),.41*sin(t*PI)-.47*t*t,.51*sin(PI*t)-.67*t*t,.061-.055*t]);
    }
    tube(arc,0xc1995c,8);
    mount(whisker);
    for(let j=0;j<2;j++){
      const x=.36+j*.33;
      tube([[s*x,-.163,1.005,.037],[s*(x+.15),-.246,1.2,.032],[s*(x+.37),-.489,1.298,.022],
        [s*(x+.457),-.651+.074*j,1.272,.016],[s*(x+.545),-.815+.119*j,1.14,.009],
        [s*(x+.66),-.896+.126*j,.955,.002]],pale);
    }
    mount(jaw);
    fin(8,(a,t)=>[s*(.93-.18*a+.45*sin(PI*a))*t,
      (.348-.533*a)*t+.08*sin(t*PI),-.55*a-t*(.16+1.18*a)],gold);
    mount(wing);
    sides.push({s,wing,whisker});
  }

  // Two banks of white water roll out from the cheeks on a breach.
  const spray=pivot(root);
  for(const s of [-1,1])for(let j=0;j<25;j++){
    const t=j/24,x=s*(.91+.54*t+.135*cos(j*4.2)),z=.93-2.4*t;
    oval(0xc0e8ef,x,.08+.29*sin(t*PI)+.13*sin(j*2),z,.048,.074+.05*sin(j),.071,-.47,0,-s*.63);
    oval(0xf2fbff,x,.043,z,.094,.041,.134);
  }
  mount(spray,new Basic({vertexColors:true,transparent:true,opacity:.66,depthWrite:false}));
  return {root,pose(time,state,u,rage,hit,reduced,next){
    const wind=state==="windup",charge=state==="charge",slam=state==="slam",snap=state==="peck";
    const sweep=state==="sweep",down=state==="defeat"?u:0,stun=state==="stagger";
    const pulse=sin(time*(rage?4:2.65)),motion=reduced?.23:1;
    const gulp=wind?u:snap?max(0,1-u/.35):charge?1-u:slam?1-min(1,u/.6):0;
    const jump=slam?sin(PI*min(1,u/.6)):0;
    const plunge=slam&&u>.6?sin(PI*(u-.6)/.4):0;
    const depth=charge?.38*sin(PI*u):wind&&next==="charge"?.41*u:0;
    const pitch=wind?-.258*u:snap?.194*sin(PI*u):slam?-.4*jump+.2*plunge:0;
    body.position.y=.68+.061*pulse*motion+motion*(jump*1.03-.66*plunge-depth)-.35*stun-2.6*down;
    body.position.z=snap?.509*sin(PI*min(1,u/.72)):0;
    body.rotation.x=pitch*motion;
    body.rotation.z=(hit*.2+.036*pulse)*motion+down*1.89;
    body.rotation.y=sweep?turn*u:0;
    const opening=.178+.055*pulse*motion+gulp*.54+(stun?.267:0);
    jaw.rotation.x=opening;
    throat.scale.y=.15+.89*sin(opening);
    eyes.color.setHex(rage?0xff843c:0xffffff);
    undulate(time*(charge?10:rage?5.46:3.64),motion*(charge?1.26:sweep?1.89:.93));
    for(const {s,wing,whisker} of sides){
      whisker.rotation.y=s*(.127*pulse*motion+(charge?.56:0));
      whisker.rotation.z=s*(.082*sin(time*4+s)*motion+.23*gulp);
      wing.rotation.z=s*(.18*pulse*motion+.46*gulp);
      wing.rotation.y=s*(charge?.67:wind?-.28*u:0);
    }
    const force=charge?sin(PI*u):plunge;
    spray.visible=!reduced&&force>.02;
    spray.scale.set(.84+.39*force,force*1.5,1);
  }};
}
