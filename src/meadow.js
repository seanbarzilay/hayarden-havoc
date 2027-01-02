import {Le as Geometry,se as Attribute,Ar as Standard,en as DoubleSide,
  lr as Instances,Be as Transform,Zt as Color} from "./three.js";

// A curved stem, folded basal leaves and a cushion of florets surrounded
// by slightly cupped rays. Only the petals take the patch's flower colour.
function daisy(){
  const pos=[],rgb=[],petal=[],index=[],tint=new Color();
  function point(x,y,z,c,ray=0){
    pos.push(x,y,z);tint.setHex(c);rgb.push(tint.r,tint.g,tint.b);
    petal.push(ray);
    return pos.length/3-1;
  }
  for(let i=0;i<3;i++){
    const x=[0,.005,.016][i],y=[0,.066,.136][i],radius=.0021-i*.00038;
    for(let j=0;j<3;j++){
      const a=j*Math.PI*2/3;
      const k=point(x+Math.sin(a)*radius,y,Math.cos(a)*radius,[0x394f24,0x728a33,0x95ac45][i]);
      const n=i*3+(j+1)%3;
      if(i) index.push(k-3,n-3,k,k,n-3,n);
    }
  }
  for(let j=0;j<4;j++){
    const a=j*2.4,s=Math.sin(a),c=Math.cos(a);
    const y=.026+j*.012,x=y*.076,length=.071-j*.006;
    const k=point(x,y,0,0x32481a);
    point(x+.033*s-.009*c,y+.026,.033*c+.009*s,0x53722b);
    point(x+.036*s,y+.031,.036*c,0x849b44);
    point(x+.033*s+.009*c,y+.024,.033*c-.009*s,0x648239);
    point(x+s*length,y+.014+j*.006,c*length,0x94a84d);
    index.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+3);
  }
  const center=point(.016,.145,0,0xffdb59),rays=11;
  for(let j=0;j<rays;j++){
    const a=j*Math.PI*2/rays,s=Math.sin(a),c=Math.cos(a);
    const k=point(.016+.011*s,.136,.011*c,j%2?0xec9218:0xe48218);
    index.push(center,k,center+1+(j+1)%rays);
  }
  for(let j=0;j<rays;j++){
    const a=(j+.5)*Math.PI*2/rays,s=Math.sin(a),c=Math.cos(a);
    const lip=.036+.003*Math.cos(j*2.87),rise=.14+.005*s+.002*Math.sin(j*4);
    const ray=(r,w,y,col)=>point(.016+s*r+c*w,y,c*r-s*w,col,1);
    const k=ray(.006,0,.135,0xe7a639);
    ray(.026,-.0074,.139,0xfaf0dc);
    ray(lip,-.004,rise,0xfffffa);
    ray(lip+.002,.0038,rise+.002,0xfffcf8);
    ray(.025,.0076,.137,0xede1cb);
    index.push(k,k+1,k+4,k+1,k+2,k+4,k+2,k+3,k+4);
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(pos,3));
  g.setAttribute("color",new Attribute(rgb,3));
  g.setAttribute("petal",new Attribute(petal,1));
  g.setIndex(index);g.computeVertexNormals();
  return g;
}

// Reuse the lawn's surveyed ground samples. No second map raster or path
// checks; only refresh the batch as grass tiles enter and leave the pool.
export function meadow(scene,wind,dog,range,compact){
  const material=new Standard({vertexColors:true,side:DoubleSide,roughness:.86});
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{breeze:wind,paws:{value:dog},limit:{value:range}});
    shader.vertexShader="uniform float breeze,limit;uniform vec3 paws;attribute float petal;\n"+shader.vertexShader
      .replace("#include <color_vertex>",`
        vColor=vec4(color*mix(vec3(1.),instanceColor,petal),1.);
      `)
      .replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vec3 foot=instanceMatrix[3].xyz;
        float weight=smoothstep(.018,.14,transformed.y);
        float gust=sin(.83*breeze+dot(foot.xz,vec2(.47,.26)))+
          .33*sin(3.2*breeze-dot(foot.xz,vec2(2.71,-1.52)));
        // Match the direction of the surrounding blades in world space.
        mat3 axes=mat3(instanceMatrix);
        transformed+=weight*gust*(vec3(.021,0.,.009)*axes)/max(.01,dot(axes[0],axes[0]));
        float fade=1.-smoothstep(.63*limit,limit,distance(foot.xz,cameraPosition.xz));
        float crush=1.-smoothstep(.11,.42,distance(paws,foot));
        transformed*=fade;
        transformed.y*=1.-.8*crush;
      `);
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
        const hue=Math.cos(.94*z+x)+.24*Math.sin(84*x);
        field.setColorAt(n++,color.setHex(hue>.53?0xffcd49:hue<-.86?0xffdbe0:0xfffdf7));
      }
    }
    field.visible=n>0;field.count=n;
    if(n)field.instanceColor.needsUpdate=field.instanceMatrix.needsUpdate=true;
  };
}
