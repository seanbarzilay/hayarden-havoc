import { Le as Geometry, se as Attribute, P as Vector } from "./three.js";

// A slightly flattened evergreen crown. The seam wraps around the back and
// the foliage is darker near the soil and inside each pocket of leaves.
export function hedgeGeometry(random) {
  const {sin,cos,PI,pow,abs,sign} = Math;
  const round = x => sign(x)*pow(abs(x),.68);
  const vertices=[], normals=[], colors=[], tex=[], indices=[];
  function surface(a,t){
    const r=(1.01+.078*sin(5*a+2*t)+.054*cos(9*a-t*3)+.053*cos(4*t-a))*round(cos(t));
    const x=round(cos(a)),z=round(sin(a)),y=round(sin(t));
    return [r*x,.40+.53*y+.059*sin(a*6+2*t)*r,r*z];
  }
  function push(pt,a,t,c,u,v,red=1,blue=1){
    vertices.push(...pt);
    normals.push(cos(a)*cos(t),sin(t)+.32,sin(a)*cos(t));
    colors.push(c*red,c,c*blue);tex.push(u,v);
  }
  function finish(){
    const g=new Geometry();
    for(const [name,values,n] of [["position",vertices,3],["color",colors,3],["normal",normals,3],["uv",tex,2]])
      g.setAttribute(name,new Attribute(values,n));
    g.setIndex(indices);
    for(const list of [vertices,colors,normals,tex,indices])list.length=0;
    return g;
  }
  const rows=10,columns=20,stride=columns+1;
  for(let i=0;i<=rows;i++)for(let j=0;j<=columns;j++){
    const t=(i/rows-.5)*PI,a=j/columns*2*PI,pt=surface(a,t);
    const n=i*stride+j;
    const exposure=.41+pt[1]*.67+.09*cos(6*a+t*3)+.06*sin(11*a-5*t);
    push(pt,a,t,exposure,j/columns*5+.05*sin(3*a+2*t),i/rows*1.6+.04*sin(3*a+t));
    if(i*j){
      if(i<rows)indices.push(n-stride-1,n-1,n);
      if(i>1)indices.push(n-stride-1,n,n-stride);
    }
  }
  const mass=finish();
  // Scatter directly on the triangulated surface. Weight by area so the
  // clipped top gets as much growth as the sides without crowding the poles.
  const faces=[],point=i=>new Vector().fromBufferAttribute(mass.attributes.position,mass.index.getX(i));
  let area=0;
  for(let i=0;i<mass.index.count;i+=3){
    const origin=point(i),ab=point(i+1).sub(origin),ac=point(i+2).sub(origin);
    if(origin.y+(ab.y+ac.y)/3<.04)continue;
    const normal=new Vector().crossVectors(ab,ac);
    area+=normal.length()*.5;
    faces.push({origin,ab,ac,normal:normal.normalize(),area});
  }
  const shoots=184;
  const blade=[[0,0,0,.42],[.28,-.87,.045,.66],[.63,-1,.055,.83],[.5,0,.13,1.2],
    [.29,.88,.058,.84],[.65,.94,.044,.96],[1,0,-.026,1.06]];
  let face=0;
  for(let i=0;i<shoots;i++){
    const sample=area*(i+random())/shoots;
    while(faces[face].area<sample)face++;
    const {origin,ab,ac,normal}=faces[face],u=Math.sqrt(random()),v=random();
    const base=origin.clone().addScaledVector(ab,u*(1-v)).addScaledVector(ac,u*v)
      .addScaledVector(normal,-.007);
    const a=Math.atan2(normal.z,normal.x),t=Math.asin(normal.y);
    const light=(.33+base.y*.36)*(.72+random()*.59);
    const shoot=.028+random()**2*.069;
    const dx=normal.x*shoot,dy=(.32+.74*normal.y)*shoot,dz=normal.z*shoot;
    // Each blade has a raised midrib, asymmetric shoulders and a rolled tip.
    const spin=random()*PI*2;
    for(let k=0;k<3;k++){
      const az=a+sin(spin+2.4*k)*(1.3+abs(t)),angle=t*.29+.11+random()*.57;
      const length=.064+random()*.058,width=.17+random()*.095;
      const grow=.26+k*.36,roll=(random()-.5)*.88;
      const start=vertices.length/3;
      for(const [along,side,lift,shade] of blade){
        const d=length*along*cos(angle),w=width*side*length;
        const y=length*(sin(angle)*along+lift)+w*roll;
        push([base.x+grow*dx+d*cos(az)-w*sin(az),base.y+grow*dy+y,
          base.z+grow*dz+d*sin(az)+w*cos(az)],
          a*.55+az*.45+side*.39,.53*angle+.45*t+side*roll,light*(shade+k*.055),
          along,.5+.5*side,.69+.21*along,.78+.12*side);
      }
      for(const n of [0,1,3,1,2,3,2,6,3,6,5,3,5,4,3,4,0,3])indices.push(start+n);
    }
    const start=vertices.length/3;
    for(const [taper,w] of [[0,-.003],[0,.003],[1,0]])
      push([base.x+dx*taper-w*sin(a),base.y+dy*taper,base.z+dz*taper+w*cos(a)],a,t,.17,0,0,1.75,.64);
    indices.push(start,start+1,start+2);
  }
  return {mass,tips:finish()};
}

export function hedgeTexture(ctx,w,h,random){
  const leaf=new Path2D(),fold=new Path2D(),vein=new Path2D();
  leaf.moveTo(0,0);leaf.bezierCurveTo(-.43,.34,-.24,.8,.09,1);
  leaf.bezierCurveTo(.36,.57,.31,.25,0,0);
  fold.moveTo(0,0);fold.bezierCurveTo(-.43,.34,-.24,.8,.09,1);
  fold.quadraticCurveTo(-.04,.57,0,0);
  vein.moveTo(0,.01);vein.quadraticCurveTo(-.036,.47,.061,.89);
  const hues=["#22331e","#344422","#425b2e","#556b34","#6b833d","#85934e","#a4ab68"];
  ctx.save();
  ctx.fillStyle="#182316";ctx.fillRect(0,0,w,h);
  ctx.lineWidth=.033;ctx.strokeStyle="#fff3a858";
  for(let i=0;i<1250;i++){
    const x=random()*w,y=random()*h,a=random()*6.28,light=random()*3.8;
    for(let j=0;j<8;j++){
      const b=a+j*2.4,dx=Math.cos(b),dy=Math.sin(b);
      const px=(x+dx*j*2.8+w)%w,py=(y+dy*j*2.8+h)%h;
      const length=13+random()*19;
      const tone=hues[Math.min(6,Math.floor(light+random()*2.1+j*.15))];
      // Wrap individual leaves, including their veins, across both seams.
      const margin=length*1.06;
      const offX=px<margin?w:px>w-margin?-w:0,offY=py<margin?h:py>h-margin?-h:0;
      for(let wrap=0;wrap<4;wrap++){
        if((wrap&1)&&!offX || (wrap&2)&&!offY)continue;
        ctx.setTransform(dx*length,dy*length,-dy*length,dx*length,
          px+(wrap&1?offX:0),py+(wrap&2?offY:0));
        ctx.fillStyle=tone;ctx.fill(leaf);
        ctx.fillStyle="#cde79b2c";ctx.fill(fold);
        if(length>20)ctx.stroke(vein);
      }
    }
  }
  ctx.restore();
}
