import {Le as Geometry,se as Attribute,Ar as Standard,lr as Instances,
  Be as Transform,Zt as Color,en as DoubleSide} from "./three.js";

const {sin,cos,PI}=Math;
const palettes=[
  [0xe64348,0xff7051,0xff9e6d,0xffe6bb],
  [0xb42657,0xe13a70,0xff8eab,0xffeadf],
  [0xf18732,0xfebd3e,0xffdb74,0xfff3d1],
  [0x803591,0xb662c6,0xd594e4,0xffecd7]
];

// Two flowers grow from a common fork. The second opens sideways so the
// petals remain visible even when the camera is down at the dog's height.
function floweringSpray(random){
  const position=[],rgb=[],uv=[],index=[],color=new Color();
  function point(x,y,z,shade,light=1,across=0,along=0){
    position.push(x,y,z);
    color.setHex(shade).multiplyScalar(light);
    rgb.push(color.r,color.g,color.b);
    // Length is negative on a blade and positive on a petal.
    uv.push(across,along);
    return position.length/3-1;
  }
  const fork=[.018,.124,.023],tall=[.071,.307,.039],short=[-.084,.243,-.054];
  function stem(start,end,radius){
    for(let i=0;i<3;i++){
      const a=i*2*PI/3,dx=radius*sin(a),dz=radius*cos(a);
      const k=point(start[0]+dx,start[1],start[2]+dz,0x304422);
      point(end[0]+dx*.61,end[1],end[2]+dz*.61,0x778535);
      const n=i===2?k-4:k+2;
      index.push(k,n,k+1,n,n+1,k+1);
    }
  }
  stem([0,-.006,0],fork,.006);stem(fork,tall,.004);stem(fork,short,.004);

  // Low overlapping whorls shade the soil. Young, smaller leaves turn
  // upwards along the two flowering branches, exposing their paler edges.
  for(let j=0;j<13;j++){
    const low=j<8,branch=j%2?tall:short;
    const base=low?[0,0,0]:fork,end=low?fork:branch;
    const t=low?.12+.68*j/8:.12+.35*(j-8)/5;
    const x=base[0]+(end[0]-base[0])*t,y=base[1]+(end[1]-base[1])*t,z=base[2]+(end[2]-base[2])*t;
    // Fan the last two leaves to the sides of the open flowers.
    const angle=(j===12?2.46:j===11?-.53:j*2.4)+random()*.32,s=sin(angle),c=cos(angle);
    const reach=low?.18+.063*random():.099+.056*random();
    const width=reach*(.21+.09*random()),twist=random()-.5;
    const lift=low?.017+.061*random():.024+.04*random();
    const tint=[0x466824,0x557c38,0x356032,0x64843a,0x6c943a][j%5];
    const first=position.length/3;
    for(const [f,side] of [[0,0],[.37,-1],[.37,1],[.73,-.78],[.73,.78],[1,0]]){
      const d=f*reach,w=width*side;
      const h=lift*f+reach*.34*sin(PI*f)+w*twist*(f-.31)*2;
      const light=(low?.74:1.13)*(.41+.72*f+.18*side);
      point(x+d*s+w*c,y+h,z+d*c-w*s,tint,light,side,-1-f);
    }
    for(const n of [0,1,2,1,3,2,2,3,4,3,5,4])index.push(first+n);
  }
  function flower([x,y,z],radius,yaw,tilt){
    const s=sin(yaw),c=cos(yaw),pitch=sin(tilt),up=cos(tilt);
    // Work in a tilted disk. The pinched throat widens into five
    // overlapping, cupped petals with slightly different rolled lips.
    function radial(a,r,w,h,shade,side=0,petal=0){
      const u=r*sin(a)+w*cos(a),v=r*cos(a)-w*sin(a);
      const out=u*up+h*pitch;
      return point(x+radius*(out*c-v*s),y+radius*(h*up-u*pitch),z+radius*(out*s+v*c),
        shade,1,side,petal*(1+r));
    }
    const center=radial(0,0,0,.24,0xffd139);
    for(let i=0;i<5;i++){
      const a=i*2*PI/5,k=radial(a,.235,0,.085,i%2?0xf18a19:0xffbf21);
      index.push(center,k,center+1+(i+1)%5);
    }
    for(let i=0;i<5;i++){
      const a=(i+.5)*2*PI/5,r=.88+.15*random(),lip=.14+random()*.17;
      const k=radial(a,.055,0,0,0x892d31,0,1);
      radial(a,.53,-.407,.155,0xffc9b5,-1,1);
      radial(a,.85*r,-.315,lip,0xfff8e5,-.8,1);
      radial(a,r,.038,lip-.08,0xfffdf7,0,1);
      radial(a,.85*r,.32,lip+.04,0xffebeb,.8,1);
      radial(a,.53,.43,.107,0xffafaf,1,1);
      for(const n of [0,1,5,1,2,5,2,4,5,2,3,4])index.push(k+n);
    }
  }
  flower(tall,.061,.6,.38);flower(short,.052,3.7,.84);
  const g=new Geometry();
  g.setAttribute("position",new Attribute(position,3));
  g.setAttribute("color",new Attribute(rgb,3));
  g.setAttribute("uv",new Attribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();
  return g;
}

export function parkFlowers(parent,damage,random,shadeLeaves){
  const material=new Standard({vertexColors:true,roughness:.81,side:DoubleSide});
  material.defines.CLUSTERED_LEAVES=1;
  shadeLeaves(material);
  const shade=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    shade(shader);
    shader.vertexShader="varying vec2 gardenLeaf;\n"+shader.vertexShader
      .replace("#include <color_vertex>",`
        gardenLeaf=uv;
        float growth=sin(dot(instanceMatrix[3].xz,vec2(2.48,3.75)));
        vec3 foliageTint=vec3(1.)+growth*vec3(.27,.14,-.08);
        vColor=vec4(color*mix(foliageTint,instanceColor,step(.5,uv.y)),1.);
      `);
    shader.fragmentShader="varying vec2 gardenLeaf;\n"+shader.fragmentShader
      .replace("#include <color_fragment>",`
        #include <color_fragment>
        float widthAtPoint=abs(gardenLeaf.x), lengthAtPoint=abs(gardenLeaf.y)-1.;
        float fine=1.-smoothstep(.05,.21,fwidth(gardenLeaf.x)+fwidth(gardenLeaf.y));
        float rib=1.-smoothstep(.008,.074,widthAtPoint);
        float veins=abs(fract(6.*lengthAtPoint-1.16*widthAtPoint)-.5);
        float blade=.34*rib+.13*(1.-smoothstep(.01,.12,veins));
        float petal=.17*widthAtPoint+.13*smoothstep(.78,.95,lengthAtPoint)
                   -.11*pow(abs(cos(14.*widthAtPoint)),6.);
        diffuseColor.rgb*=1.+fine*(step(.5,-gardenLeaf.y)*blade+step(.5,gardenLeaf.y)*petal);
      `);
  };
  const sprays=[],pose=new Transform(),color=new Color();
  function plant(owner,x,y,z,hue,height){
    pose.position.set(x,y,z);
    pose.rotation.y=random()*2*PI;
    pose.scale.set(.88+.28*random(),height,.86+.29*random());
    pose.updateMatrix();
    sprays.push([owner,pose.matrix.clone(),hue]);
  }
  function trough(owner,pos,length,pink){
    const palette=palettes[pink?1:0];
    let patch=0;
    for(let i=0;i<length*3;i++){
      if(i%3===0)patch=Math.floor(random()*3);
      for(let j=-1;j<=1;j++){
        const u=(i+.5)/3-length/2+(random()-.5)*.12;
        const [x,z]=pos(u,j*.29+(random()-.5)*.097);
        const hue=palette[random()<.66?patch:Math.floor(random()*4)];
        plant(owner,x,.53,z,hue,.79+random()*.34+(j===0?.14:0));
      }
    }
  }
  function mound(owner,x,z,variant){
    const angle=random()*2*PI,palette=palettes[variant+1];
    for(let j=0;j<20;j++){
      const a=angle+j*2.4,r=.13*Math.sqrt(j)+random()*.033;
      const hue=palette[random()<.21?3:Math.floor(random()*3)];
      plant(owner,x+r*sin(a),.082,z+r*cos(a),hue,1.31-.88*r+.24*random());
    }
  }
  function finish(){
    const batch=new Instances(floweringSpray(random),material,sprays.length);
    batch.name="Park bedding flowers";
    batch.castShadow=batch.receiveShadow=true;
    sprays.forEach(([owner,matrix,hue],i)=>{
      batch.setMatrixAt(i,matrix);
      batch.setColorAt(i,color.setHex(hue));
      damage.instance(owner,batch,i);
    });
    sprays.length=0;
    parent.add(batch);
    return batch;
  }
  return {trough,mound,finish};
}
