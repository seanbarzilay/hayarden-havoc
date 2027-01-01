import { Le as Geometry, se as Attribute } from "./three.js";

// A slightly flattened evergreen crown. The seam wraps around the back and
// the foliage is darker near the soil and inside each pocket of leaves.
export function hedgeGeometry(random) {
  const {sin,cos,PI,pow,abs,sign} = Math;
  const round = x => sign(x)*pow(abs(x),.68);
  const vertices=[], normals=[], colors=[], tex=[], indices=[];
  function surface(a,t,offset=0){
    const r=(1.01+.078*sin(5*a+2*t)+.054*cos(9*a-t*3)+.053*cos(4*t-a))*round(cos(t));
    const x=round(cos(a)),z=round(sin(a)),y=round(sin(t));
    return [(r+offset)*x,.40+(.53+offset)*y+.059*sin(a*6+2*t)*r,(r+offset)*z];
  }
  function push(pt,a,t,c,u,v){
    vertices.push(...pt);
    normals.push(cos(a)*cos(t),sin(t)+.32,sin(a)*cos(t));
    colors.push(c,c,c);tex.push(u,v);
  }
  function finish(){
    const g=new Geometry();
    for(const [name,values,n] of [["position",vertices,3],["color",colors,3],["normal",normals,3],["uv",tex,2]])
      g.setAttribute(name,new Attribute(values,n));
    g.setIndex(indices);
    for(const list of [vertices,colors,normals,tex,indices])list.length=0;
    return g;
  }
  for(let i=0;i<=9;i++)for(let j=0;j<=18;j++){
    const t=(i/9-.5)*PI,a=j/9*PI,pt=surface(a,t);
    const n=i*19+j;
    push(pt,a,t,.39+pt[1]*.58+.08*cos(6*a+t*3),j/9*2,i/7);
    if(i*j)indices.push(n-20,n-1,n,n-20,n,n-19);
  }
  const mass=finish();
  // Small curled leaves follow the changing surface normal. Only the nearest
  // hedge sections need these silhouettes. No intersecting panels at the ends.
  for(let i=0;i<167;i++){
    const a=i*2.39996,t=Math.asin(random()*1.58-.61),base=surface(a,t,-.025);
    const light=(.48+base[1]*.68)*(.55+random()*.92);
    const shoot=.03+random()**2*.115;
    const dx=cos(a)*cos(t)*shoot,dy=(.45+.64*sin(t))*shoot,dz=sin(a)*cos(t)*shoot;
    // Opposing pairs of leaves grow from the same woody shoot.
    for(let k=0;k<5;k++){
      const az=a+(k%2?1:-1)*(.56+random()*.92),angle=t*.65+random()*.94;
      const length=.043+random()*.058;
      const start=vertices.length/3;
      for(const [u,v] of [[0,0],[.28,-.28],[.28,.28],[.7,-.24],[.7,.24],[1,0]]){
        const d=length*u*cos(angle),y=length*(sin(angle)*u+.16*Math.sin(u*PI));
        const grow=k*.18;
        push([base[0]+grow*dx+d*cos(az)-length*v*sin(az),
          base[1]+grow*dy+y+length*v*.42,
          base[2]+grow*dz+d*sin(az)+length*v*cos(az)],
          az,angle,light*(.41+u*.75+k*.094),u,v+.5);
      }
      indices.push(start,start+1,start+2,start+1,start+3,start+2,start+2,start+3,start+4,start+3,start+5,start+4);
    }
    const start=vertices.length/3;
    for(const [taper,v] of [[0,-.006],[0,.006],[1,0]])
      push([base[0]+dx*taper-v*sin(a),base[1]+dy*taper,base[2]+dz*taper+v*cos(a)],a,t,.24,0,0);
    indices.push(start,start+1,start+2);
  }
  return {mass,tips:finish()};
}

export function hedgeTexture(ctx,w,h,random){
  ctx.fillStyle="#182316";ctx.fillRect(0,0,w,h);
  const hues=["#344023","#4b5e30","#546431","#678044","#8b9755","#a3ae67"];
  for(let i=0;i<1600;i++){
    const x=random()*w,y=random()*h,a=random()*6.28;
    const light=random()*3.25;
    for(let j=0;j<9;j++){
      const b=a+j*2.4,px=x+Math.cos(b)*j*2.8,py=y+Math.sin(b)*j*2.8;
      const length=11+random()*18,tone=hues[Math.min(5,Math.floor(light+random()*2.1+j*.11))];
      ctx.save();ctx.translate(px,py);ctx.rotate(b);
      ctx.fillStyle=tone;
      ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-length*.58,length*.57,0,length);
      ctx.quadraticCurveTo(length*.53,length*.64,0,0);ctx.fill();
      ctx.fillStyle="#e7ffbd2b";ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-length*.52,length*.57,0,length);ctx.fill();
      ctx.restore();
    }
  }
}
