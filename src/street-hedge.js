import {Le as Geometry,se as Attribute,P as Vector,Ar as Standard,de as Mesh,
  en as DoubleSide,os as RepeatWrapping} from "./three.js";
import {hedgeTexture} from "./hedge.js";

// This one leaf in the seamless ground of the texture doubles as the UV
// island for the little folded leaves growing beyond the sheared surface.
function paintLeaves(ctx,w,h,rand){
  hedgeTexture(ctx,w,h,rand);
  ctx.save();
  ctx.translate(w/2,h/2);
  ctx.fillStyle="#96ae5d";
  ctx.beginPath();ctx.moveTo(-17,0);
  ctx.bezierCurveTo(-9,-10,6,-9,17,0);
  ctx.bezierCurveTo(7,10,-9,10,-17,0);ctx.fill();
  ctx.fillStyle="#acc06e";
  ctx.beginPath();ctx.moveTo(-17,0);
  ctx.bezierCurveTo(-9,-10,6,-9,17,0);ctx.fill();
  ctx.fillStyle="#cfe296";ctx.fillRect(-14,-.5,26,1);
  ctx.restore();
}

function foliageShape(){
  const positions=[],colors=[],uv=[],index=[];
  function point(x,y,z,r,g,b,u,v){
    positions.push(x,y,z);colors.push(r,g,b);uv.push(u,v);
    return positions.length/3-1;
  }
  function blade(p,axis,n,length,shade,rand){
    const wing=new Vector().crossVectors(n,axis).normalize().applyAxisAngle(axis,rand()*1.8-.9);
    const ridge=new Vector().crossVectors(axis,wing);
    const first=positions.length/3;
    for(const [f,s,h,exposure] of [[0,0,0,.46],[.44,-1,.025,.76],[.51,0,.154,1.21],[.47,1,.046,.95],[1,0,-.056,1.13]]){
      const q=p.clone().addScaledVector(axis,f*length).addScaledVector(wing,s*length*.24).addScaledVector(ridge,h*length);
      const light=shade*exposure;
      point(q.x,q.y,q.z,light*.81,light,light*1.09,.5+(f-.5)*.049,.5+s*.009);
    }
    for(const k of [0,1,2,1,4,2,4,3,2,3,0,2])index.push(first+k);
  }
  function finish(){
    const g=new Geometry();
    for(const [name,data,n] of [["position",positions,3],["color",colors,3],["uv",uv,2]])
      g.setAttribute(name,new Attribute(data,n));
    g.setIndex(index);g.computeVertexNormals();g.computeBoundingBox();
    // The demolition baker joins the stonework and planting by their centres.
    // Include the farthest leaf on both sides so a shoot can't shift that key.
    const {min,max}=g.boundingBox;
    for(const axis of ["x","z"]){
      max[axis]=Math.max(-min[axis],max[axis]);min[axis]=-max[axis];
    }
    return g;
  }
  return {point,positions,index,blade,finish};
}

// Sweep a tapered crown along the wall. The lower edge narrows into the
// limestone, with darker growth curling down over both sides of the coping.
function clippedRun(width,height,depth,rand){
  const {sin,cos}=Math;
  const {point,positions,index,blade,finish}=foliageShape();
  const section=[[0,0],[.6,.034],[.93,.115],[1,.36],[.96,.68],[.94,.86],[.67,.974],[0,1],
    [-.67,.974],[-.94,.86],[-.96,.68],[-1,.36],[-.93,.115],[-.6,.034],[0,0]];
  const stride=section.length,last=Math.ceil(width*2.32)+2;
  const phase=rand()*6.28,sage=rand(),tile=1.48;
  for(let i=0;i<=last;i++){
    const end=!i||i===last;
    const x=!i?-width/2:i===last?width/2:(width-.31)*((i-1)/(last-2)-.5);
    const wave=sin(x*3.4+phase),growth=wave*.032+.027*cos(x*7.74+phase);
    let v=0;
    for(let j=0;j<stride;j++){
      const [side,level]=section[j];
      const bud=side?(rand()-.5):0;
      const radius=.44+wave*.018+.019*sin(1.71*j+x*3)+.066*bud;
      const z=side*depth*radius*(end?.84:1);
      const y=level*height+(level-.5)*2*(growth*level+.056*bud-(end?.021+.04*level:0));
      const light=(.31+.69*level+.31*bud+.13*wave)*(.86+.14*sin(5*x+j*2));
      // Use the nominal section to keep UV density steady across dents.
      if(j)v+=Math.hypot((side-section[j-1][0])*depth*.44,(level-section[j-1][1])*height);
      const k=point(x,y,z,light*(.66+sage*.29),light,light*(1.4-sage*.31),
        x/tile+.017*sin(j+phase),v/tile+phase+.011*wave);
      if(i&&j)index.push(k-stride-1,k-1,k,k-stride-1,k,k-stride);
    }
  }
  // Each cut end uses its own planar UVs, so the grain runs at the same
  // scale as on the long faces instead of pinching to a single point.
  for(const i of [0,last]){
    const x=i?width/2:-width/2,center=point(x,height*.5,0,.76,.82,.77,.5,.5);
    for(let j=0;j<stride;j++){
      const a=(i*stride+j)*3,y=positions[a+1],z=positions[a+2],light=.38+.68*y/height;
      const k=point(x,y,z,light*.78,light,light*1.16,.5+z/tile,.5+(y-height*.5)/tile);
      if(j)i?index.push(center,k,k-1):index.push(center,k-1,k);
    }
  }

  // Root each spray on a real triangle. Leaves share a base but turn
  // independently, with a paler midrib and a rolled, drooping tip.
  const faces=[];
  for(let i=0;i<index.length;i+=3)if(positions[index[i]*3+1]>height*.12)faces.push(i);
  const read=i=>new Vector().fromArray(positions,3*index[i]);
  for(let j=0;j<Math.round((width<4?6.5:3.3)*width);j++){
    const i=faces[Math.floor(rand()*faces.length)];
    const p=read(i),a=read(i+1).sub(p),b=read(i+2).sub(p);
    const n=new Vector().crossVectors(a,b).normalize();
    const u=Math.sqrt(rand()),v=rand();
    p.addScaledVector(a,u*(1-v)).addScaledVector(b,u*v).addScaledVector(n,-.004);
    const across=new Vector().crossVectors(n,Math.abs(n.y)>.75?new Vector(1,0,0):new Vector(0,1,0)).normalize();
    const shade=(.32+.5*p.y/height)*(.68+.61*rand());
    const spin=rand()*6.28,leaves=2+Math.floor(rand()*3);
    for(let leaf=0;leaf<leaves;leaf++){
      const length=.049+.089*rand();
      const axis=across.clone().applyAxisAngle(n,spin+leaf*2.4).addScaledVector(n,.44+rand()*.51);
      axis.y+=.27+rand()*.8;
      axis.normalize();
      blade(p,axis,n,length,shade,rand);
    }
  }
  return finish();
}

// A shoot can survive the stonework. Its woody fork continues to soil
// level so the surviving leaves still have a supporting stem.
const rootDepth=1.67;
function newGrowth(rand){
  const {point,index,blade,finish}=foliageShape();
  function twig(bottom,top,radius){
    for(let j=0;j<3;j++){
      const a=j*2*Math.PI/3,x=radius*Math.sin(a),z=radius*Math.cos(a);
      const k=point(x,bottom,z,.32,.135,.19,.5,.5);
      point(top.x+x*.38,top.y,top.z+z*.38,.44,.27,.24,.5,.5);
      const next=j===2?k-4:k+2;
      index.push(k,next,k+1,next,next+1,k+1);
    }
  }
  twig(-rootDepth,new Vector(),.014);
  for(let i=0;i<3;i++){
    const angle=i*2.4,r=i?.178:.064;
    const tip=new Vector(r*Math.cos(angle),.39-.056*i,r*Math.sin(angle));
    twig(0,tip,.005);
    const stem=tip.clone().normalize();
    for(let j=0;j<5;j++){
      const f=.53+j*.115,a=j*2.4+angle;
      const axis=new Vector(Math.cos(a),.22+rand()*.9,Math.sin(a)).normalize();
      blade(tip.clone().multiplyScalar(f),axis,stem,.078+.07*rand(),.52+.44*rand(),rand);
    }
  }
  return finish();
}

// The street worker shares these few shapes within each streamed cell.
export function streetHedges(paint,seededRandom){
  const shapes=new Map();
  let material,growth;
  return (parent,x,foot,z,length,height,depth,yaw=0,layout)=>{
    if(!material){
      const map=paint(512,512,(ctx,w,h)=>paintLeaves(ctx,w,h,seededRandom(419112)));
      map.wrapS=map.wrapT=RepeatWrapping;map.anisotropy=8;
      material=new Standard({map,bumpMap:map,bumpScale:.044,roughness:.87,vertexColors:true,side:DoubleSide});
    }
    const w=length<4?3.2:length<9?6.85:10,h=height<.92?.77:height<1.42?1.12:1.65;
    const location=Math.round(x*17+z*47+parent.position.x*31+parent.position.z*23);
    const variant=w<4?Math.abs(location)%3:0,key=[w,h,depth,variant].join();
    if(!shapes.has(key))shapes.set(key,clippedRun(w,h,depth,seededRandom(44173+variant*313+w*110+h*100)));
    const mesh=new Mesh(shapes.get(key),material);
    mesh.position.set(x,foot,z);
    mesh.scale.set((location&2?-length:length)/w,height/h,1);
    mesh.rotation.y=yaw+(location&1?Math.PI:0);
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
    if(layout){
      growth??=newGrowth(seededRandom(969043));
      // Retain ten original shrub centres and five layout draws per centre.
      for(let i=0;i<10;i++){
        const shoot=new Mesh(growth,material);
        shoot.userData.hedgeShoot=true;
        shoot.position.set(x+(layout()-.5)*length,.865*(foot+height)+.107*(layout()-.5),z+.13);
        shoot.rotation.y=layout()*2*Math.PI;
        shoot.scale.set(.76+.38*layout(),(shoot.position.y+.01)/rootDepth,.76+.38*layout());
        shoot.castShadow=shoot.receiveShadow=true;
        parent.add(shoot);
      }
    }
    return mesh;
  };
}
