import { Le as Geometry, se as Attribute, Ar as Standard, P as Vector } from "./three.js";

const rows=24,span=4.2;

// A strip of sawn timber per atlas row, with fasteners every 52.5 cm.
// Use different stain and sun bleaching on each length of wood.
export function weatheredDeck(c,n,random) {
  const h=n/rows;
  c.fillStyle="#392b21";c.fillRect(0,0,n,n);
  for(let j=0;j<rows;j++){
    const y=j*h;
    const knotX=n*(.08+random()*.84),knotY=y+h*(.25+.5*random());
    const root=116+Math.round(47*random()),age=random();
    c.save();
    c.beginPath();c.rect(0,y+1,n,h-2);c.clip();
    c.fillStyle="rgb("+root+","+Math.round(root-38+age*23)+","+Math.round(root-62+age*36)+")";
    c.fillRect(0,y,n,h);
    const stain=c.createLinearGradient(0,y,0,y+h);
    stain.addColorStop(0,"#321908a1");
    stain.addColorStop(.09,"#d9b67925");
    stain.addColorStop(.33+random()*.35,"#eadfc449");
    stain.addColorStop(.89,"#8167521a");
    stain.addColorStop(1,"#2a180eab");
    c.fillStyle=stain;
    c.fillRect(0,y,n,h);
    for(let i=0;i<98;i++){
      const v=y+random()*h,tone=random(),phase=random()*6;
      c.strokeStyle=tone>.61?"#ffeac744":tone>.15?"#361f1241":"#3a1a0c75";
      c.lineWidth=.32+random()**5*2.2;
      const start=random()*n;
      c.beginPath();
      const finish=start+random()*n*.75;
      for(let k=start;k<finish;k+=5){
        const x=k%n,bend=Math.exp(-(((x-knotX)/45)**2+((v-knotY)/12)**2));
        const z=v+Math.sin(x*.0184+phase)*1.7+Math.sign(v-knotY)*bend*6+random()*.8;
        if(k===start||x<5)c.moveTo(x,z);else c.lineTo(x,z);
      }
      c.stroke();
    }
    for(let r=4;r>0;r--){
      c.fillStyle=r%2?"#32180870":"#f6d9b645";
      c.beginPath();c.ellipse(knotX,knotY,r*3,r*1.45,0,0,Math.PI*2);c.fill();
    }
    // Fine checks split along the grain and fade back into the sapwood.
    for(let i=0;i<10;i++){
      const x=random()*n,z=y+random()*h,length=12+random()**2*112;
      c.fillStyle="#321a1278";c.beginPath();c.moveTo(x,z);
      c.lineTo(x+length*.39,z-.7);c.lineTo(x+length,z+random()*1.6);
      c.lineTo(x+length*.52,z+.75);c.fill();
    }
    c.fillStyle="#fff1d077";c.fillRect(0,y+1,n,1.5);
    c.fillStyle="#22120639";c.fillRect(0,y+h-3,n,2);
    for(let x=0;x<n;x+=n/8)for(const inset of [.21,.79]){
      const z=y+h*inset+(random()-.5)*1.5;
      c.fillStyle="#68331561";c.beginPath();c.ellipse(x+8,z,5,3.4,0,0,Math.PI*2);c.fill();
      c.fillStyle="#241910cb";c.beginPath();c.arc(x+8,z,2.18,0,Math.PI*2);c.fill();
      c.fillStyle="#d1c6ac";c.fillRect(x+7,z-.9,2.1,1);
    }
    c.restore();
  }
}

// Clip each course to the convex surveyed landing. The boards, chamfers,
// shadow gap and perimeter fascia all share one material and one draw.
export function landingGeometry(outline,random) {
  const [[x,z],[u,v]]=outline,len=Math.hypot(u-x,v-z),a=(u-x)/len,b=(v-z)/len;
  const loop=outline.slice(0,-1).map(([px,pz])=>[(px-x)*a+(pz-z)*b,(px-x)*b-(pz-z)*a]);
  const along=loop.map(p=>p[0]),across=loop.map(p=>p[1]);
  const left=Math.min(...along),right=Math.max(...along);
  const start=Math.min(...across),end=Math.max(...across);
  const count=Math.round((end-start)*rows/span),width=(end-start)/count;
  const pos=[],uv=[],rgb=[],index=[];
  function point(s,t,y,texX,texY,tint){
    pos.push(x+a*s+b*t,y,z+b*s-a*t);
    uv.push(texX,1-texY);
    rgb.push(tint,tint,tint);
  }
  function clip(poly,axis,bound,sign) {
    const out=[];
    let last=poly.at(-1);
    for(const pt of poly){
      const d=(pt[axis]-bound)*sign,p=(last[axis]-bound)*sign;
      if(d*p<0){
        const f=p/(p-d);
        out.push([last[0]+(pt[0]-last[0])*f,last[1]+(pt[1]-last[1])*f]);
      }
      if(d>=0)out.push(pt);
      last=pt;
    }
    return out;
  }
  function face(poly,emit){
    if(poly.length<3)return;
    const base=pos.length/3;
    for(const [s,t] of poly)emit(s,t);
    for(let i=2;i<poly.length;i++)index.push(base,base+i-1,base+i);
  }
  face(loop,(s,t)=>point(s,t,.098,s/span,t/span,.10));
  for(let i=0;i<loop.length;i++){
    const [s,t]=loop[i],[q,r]=loop[(i+1)%loop.length],k=pos.length/3;
    const length=Math.hypot(q-s,r-t);
    for(const [l,h,texX] of [[s,t,0],[q,r,length/span]]){
      point(l,h,.103,texX,.06/rows,.77);
      point(l,h,.009,texX,.89/rows,.21);
    }
    index.push(k,k+1,k+2,k+2,k+1,k+3);
  }
  for(let j=0;j<count;j++){
    const t=start+j*width;
    const strip=clip(clip(loop,1,t+.0025,1),1,t+width-.0025,-1);
    // Stagger the end joints over the joists. The atlas row changes at
    // every joint, keeping long boards from repeating the same knots.
    for(let s=Math.floor(left/span)*span-Math.floor(random()*8)*span/8;s<right;s+=span){
      const plank=clip(clip(strip,0,s+.003,1),0,s+span-.003,-1);
      if(plank.length<3)continue;
      const row=Math.floor(random()*rows),tint=.78+.33*random(),y=.105+random()*.0016;
      const profile=[[.0025,.099,.46],[.007,y,.97],[width-.007,y,1],[width-.0025,.099,.46]];
      for(let k=1;k<profile.length;k++){
        const [p,yp,cp]=profile[k-1],[q,yq,cq]=profile[k];
        const band=clip(clip(plank,1,t+p,1),1,t+q,-1);
        face(band,(l,h)=>{
          const f=(h-t-p)/(q-p);
          point(l,h,yp+(yq-yp)*f,(l-s)/span,(row+(h-t)/width)/rows,tint*(cp+(cq-cp)*f));
        });
      }
    }
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(pos,3));g.setAttribute("color",new Attribute(rgb,3));
  g.setAttribute("uv",new Attribute(uv,2));g.setIndex(index);g.computeVertexNormals();
  return g;
}

export function wetDeck(wood,rain,noise) {
  wood.onBeforeCompile=shader=>{
    shader.uniforms.wetDeck=rain;
    shader.uniforms.deckNoise={value:noise};
    shader.vertexShader="varying vec2 deckPoint;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      deckPoint=position.xz;`);
    shader.fragmentShader="uniform bool wetDeck; uniform sampler2D deckNoise; varying vec2 deckPoint;\n"+
      shader.fragmentShader.replace("#include <roughnessmap_fragment>",`
      #include <roughnessmap_fragment>
      vec2 wear=texture2D(deckNoise,deckPoint*1.23/256.).rg;
      float fibre=texture2D(deckNoise,vMapUv*vec2(.29,4.6)).b-.5;
      float weather=smoothstep(.16,.83,wear.x+.21*fibre);
      float grey=dot(diffuseColor.rgb,vec3(.27,.64,.09));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(grey)*vec3(1.07,1.,.94),.49*weather);
      diffuseColor.rgb*=.82+.25*wear.y+.24*fibre;
      roughnessFactor=.68+.17*weather+.13*fibre;
      if(wetDeck){
        roughnessFactor=.27+.20*weather+.12*fibre;
        diffuseColor.rgb*=vec3(.47,.52,.56);
      }`).replace("#include <opaque_fragment>",`
      #include <opaque_fragment>
      if(wetDeck)gl_FragColor.a+=.35+.21*wear.y;`);
  };
}

// Four broken courses describe the base, shoulder and chipped upper face.
// Blend the face and vertex normals to retain worn edges between fractures.
export function shoreRock(random){
  const pos=[],rgb=[],idx=[],sides=8;
  const squash=t=>Math.sign(t)*Math.abs(t)**.67;
  const profile=[[-.77,.71,.42],[-.11,1,.61],[.49,.93,.89],[.83,.69,1.05]];
  const tilt=random()*.29-.145;
  for(let i=0;i<sides;i++){
    const a=(i+.38*random())*2*Math.PI/sides;
    const x=squash(Math.cos(a)),z=squash(Math.sin(a)),size=.82+.28*random();
    for(const [h,r,light] of profile){
      const w=r*size*(.84+.23*random());
      pos.push(x*w+h*.09,h+.19*(random()-.5)+x*tilt,z*w);
      const l=light*(.83+random()*.29);
      rgb.push(l,l,l*.95);
    }
  }
  const bottom=pos.length/3,top=bottom+1;
  pos.push(0,-.92,0,.06,.92,.03);rgb.push(.4,.4,.4,1.06,1.06,1.03);
  for(let i=0;i<sides;i++){
    const a=i*4,b=(i+1)%sides*4;
    for(let j=0;j<3;j++){
      const l=a+j,r=b+j;
      idx.push(l,l+1,r,r,l+1,r+1);
    }
    idx.push(bottom,a,b,top,b+3,a+3);
  }
  const g=new Geometry();
  g.setAttribute("position",new Attribute(pos,3));g.setAttribute("color",new Attribute(rgb,3));
  g.setIndex(idx);g.computeVertexNormals();
  const rock=g.toNonIndexed(),normals=rock.attributes.normal;
  const smooth=normals.clone(),face=new Vector(),vertex=new Vector();
  rock.computeVertexNormals();
  for(let i=0;i<normals.count;i++){
    face.fromBufferAttribute(normals,i).lerp(vertex.fromBufferAttribute(smooth,i),.72).normalize();
    normals.setXYZ(i,face.x,face.y,face.z);
  }
  return rock;
}

// World-space bedding and a common high-water mark tie the loose stones,
// coping and retaining wall together. Reuse the street's existing scans.
export function shoreMaterial(noise,plaster,rain,kind){
  const color=kind==="cap"?0xc3b59c:kind==="wall"?0x968975:0xffffff;
  const mat=new Standard({color,roughness:.89,vertexColors:kind==="rock"});
  if(kind==="cap")mat.defines.LAKE_COPING=1;
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{bankNoise:{value:noise},bankGrain:{value:plaster},bankRain:rain});
    const varyings="varying vec3 vBank; varying vec2 vCourse;\n";
    shader.vertexShader=varyings+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec4 bankPoint=vec4(position,1.);
      #ifdef USE_INSTANCING
        bankPoint=instanceMatrix*bankPoint;
      #endif
      vBank=(modelMatrix*bankPoint).xyz;
      vCourse=uv;`);
    shader.fragmentShader=varyings+`
      uniform sampler2D bankNoise,bankGrain;
      uniform bool bankRain;
    `+shader.fragmentShader.replace("#include <roughnessmap_fragment>",`
      #include <roughnessmap_fragment>
      vec2 slab=vBank.xz+vBank.y*vec2(.88,-.56);
      vec3 weathering=texture2D(bankNoise,slab*8.3/256.).rgb-.5;
      vec3 grit=texture2D(bankNoise,(slab*119.+weathering.xy)/256.).rgb-.5;
      // Cross the projections to break up streaks on steep faces.
      vec2 flank=vec2(vBank.x-.56*vBank.z,vBank.y*1.35+.47*vBank.z);
      float grain=.57*texture2D(bankGrain,slab*1.3).g+
                  .43*texture2D(bankGrain,flank*2.36).g-.226;
      float stratum=dot(vBank,vec3(.22,1.,.15))+.028*weathering.x+.006*grit.g;
      float seam=texture2D(bankNoise,vec2(slab.x*3.1,stratum*77.)/256.).r;
      float height=vBank.y+.052*weathering.z+.018*grit.r+.046*grain;
      // The lake is at y=.035. The damp fringe extends above still water.
      float wet=1.-smoothstep(.071,.151,height);
      float algae=(1.-smoothstep(.088,.177,height))*smoothstep(-.14,.36,weathering.g+.21*grit.r);
      float fleck=clamp(.96+2.14*grain+.46*weathering.r+.49*grit.b+.38*(seam-.5),.34,1.49);
      #ifdef LAKE_COPING
        // Joints run across the bank even where the shore turns a corner.
        float t=vCourse.x+.004*grit.g;
        float joint=abs(fract(t+.5)-.5);
        float footprint=fwidth(t);
        float cut=(1.-smoothstep(.003,.014+footprint,joint))*(1.-smoothstep(.012,.098,footprint));
        float block=textureLod(bankNoise,vec2((floor(t)+.5)/256.,.53),0.).b;
        fleck*=mix(.82,1.15,block)*(1.-.74*cut);
        wet*=1.-smoothstep(.07,.55,vCourse.y);
        algae*=wet;
      #endif
      diffuseColor.rgb*=fleck*mix(vec3(1.),vec3(.47,.49,.36),algae);
      wet=max(wet,bankRain?.72:0.);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.38,.46,.49),wet);
      roughnessFactor=mix(.92,.38,wet)+.11*grit.b;
    `).replace("#include <normal_fragment_maps>",`
      #include <normal_fragment_maps>
      normal=normalize(normal+mat3(viewMatrix)*(.23*grit+.13*weathering));
    `);
  };
  return mat;
}
