import {Le as Geometry,se as Attribute,Ar as Standard,en as DoubleSide,
  lr as Instances,Be as Transform,Zt as Color} from "./three.js";

// Short daisies among the mown turf, with curled leaves and a raised disc.
function daisy(){
  const pos=[],rgb=[],index=[],tint=new Color();
  function point(x,y,z,c){
    pos.push(x,y,z);tint.setHex(c);rgb.push(tint.r,tint.g,tint.b);
    return pos.length/3-1;
  }
  for(let j=0;j<3;j++){
    const a=j*Math.PI*2/3,s=Math.sin(a),c=Math.cos(a);
    const k=point(s*.002,0,c*.002,0x435624);
    point(.015+s*.002,.129,.002*c,0x89a338);
    const n=(j+1)%3*2;
    index.push(k,k+1,n,n,k+1,n+1);
  }
  for(let j=0;j<4;j++){
    const a=j*2.4,s=Math.sin(a),c=Math.cos(a);
    const k=point(.005,.04,0,0x384f17);
    point(.04*s+.012*c,.07,.04*c-.012*s,0x729737);
    point(.08*s,.059+.011*j,.08*c,0xa2b445);
    point(.04*s-.012*c,.066,.04*c+.012*s,0x587b34);
    index.push(k,k+1,k+2,k,k+2,k+3);
  }
  const center=point(.015,.137,0,0xffad1e);
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5,s=Math.sin(a),c=Math.cos(a);
    const k=point(.015+.009*s,.129,.009*c,0xffbd29);
    point(.015+.026*s+.008*c,.133,.026*c-.008*s,0xfff4ce);
    point(.015+.035*s,.137+.005*c,.035*c,0xfffcf8);
    point(.015+.026*s-.008*c,.134,.026*c+.008*s,0xfff8e8);
    index.push(k,k+1,k+2,k,k+2,k+3,center,k,j===9?center+1:k+4);
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(pos,3));
  g.setAttribute("color",new Attribute(rgb,3));
  g.setIndex(index);g.computeVertexNormals();
  return g;
}

// Reuse the lawn's surveyed ground samples. No second map raster or path
// checks; only refresh the batch as grass tiles enter and leave the pool.
export function meadow(scene,wind,dog,range,compact){
  const material=new Standard({vertexColors:true,side:DoubleSide,roughness:.86});
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{breeze:wind,paws:{value:dog},limit:{value:range}});
    shader.vertexShader="uniform float breeze,limit;uniform vec3 paws;\n"+shader.vertexShader
      .replace("#include <project_vertex>",`
        vec3 foot=instanceMatrix[3].xyz;
        float weight=smoothstep(.03,.14,transformed.y);
        transformed.x+=.015*weight*sin(breeze*2.1+dot(foot.xz,vec2(1.2,.4)));
        float fade=1.-smoothstep(.63*limit,limit,distance(foot.xz,cameraPosition.xz));
        float crush=1.-smoothstep(.11,.42,distance(paws,foot));
        transformed*=fade;
        transformed.y*=1.-.8*crush;
        #include <project_vertex>`);
  };
  const capacity=compact?360:740;
  const field=new Instances(daisy(),material,capacity),pose=new Transform(),color=new Color();
  field.name="Meadow daisies";
  field.frustumCulled=field.visible=false;field.receiveShadow=true;
  scene.add(field);
  return tiles=>{
    let n=0;
    for(const tile of tiles){
      if(!tile?.visible)continue;
      const a=tile.instanceMatrix.array;
      for(let i=0;i<tile.bands[0] && n<capacity;i++){
        const k=i*16,x=a[k+12],z=a[k+14],h=a[k+5];
        if(h<.65)continue;
        const patch=Math.cos(.95*x+Math.sin(z*1.2))+Math.sin(1.86*z+x*.65);
        const seed=tile.instanceColor.array[i*3+1];
        if(seed>.02+.34*Math.max(0,patch-.87))continue;
        pose.position.set(x,a[k+13],z);
        pose.rotation.set(.19*Math.cos(x*31),x*75+z,.23*Math.sin(z*9));
        pose.scale.setScalar(Math.min(1.27,h)*(.9+.17*Math.cos(z*71)));
        pose.updateMatrix();
        field.setMatrixAt(n,pose.matrix);
        field.setColorAt(n++,color.setHex(Math.cos(.94*z+x)>.36?0xffce43:0xfff7eb));
      }
    }
    field.visible=n>0;field.count=n;
    if(n)field.instanceColor.needsUpdate=field.instanceMatrix.needsUpdate=true;
  };
}
