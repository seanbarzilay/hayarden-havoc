import { Le as Geometry, se as Attribute, Ar as Standard, Zt as Color } from "./three.js";

// Indexed strips keep the baked set small enough to share between all the
// breakable café tables. Measurements here are in local metres.
function surface(rows, sides, vertex) {
  const p=[],uv=[],colors=[],tri=[],g=new Geometry(),rgb=new Color();
  for(let r=0;r<=rows;r++) for(let s=0;s<=sides;s++) {
    const [x,y,z,u,v,hex,shade=1]=vertex(r,s/sides);
    p.push(x,y,z);
    uv.push(u,v);
    if(hex!==undefined){
      rgb.setHex(hex).multiplyScalar(shade);
      colors.push(rgb.r,rgb.g,rgb.b);
    }
    const i=r*(sides+1)+s;
    if(r && s) tri.push(i-sides-2,i-sides-1,i-1,i-1,i-sides-1,i);
  }
  g.setAttribute("position",new Attribute(p,3));
  g.setAttribute("uv",new Attribute(uv,2));
  if(colors.length)g.setAttribute("color",new Attribute(colors,3));
  g.setIndex(tri);
  g.computeVertexNormals();
  return g;
}

// The outside contour runs from foot to rim, then back down the inside.
export function turned(profile,segments=24,wrap=false) {
  const g=surface(profile.length-1,segments,(j,t)=>{
    const [r,y,color]=profile[j],x=r*Math.sin(2*Math.PI*t),z=r*Math.cos(2*Math.PI*t);
    return wrap ? [x,y,z,t,y/.42,color] : [x,y,z,.5+x*.91,.5+z*.91,color];
  });
  // Average the split UV seam. A centre vertex in a flat disc has only
  // one neighbour on some rows, so orient those explicitly too.
  const n=g.attributes.normal;
  for(let j=0;j<profile.length;j++) {
    const a=j*(segments+1),b=a+segments;
    if(!profile[j][0]) {
      for(let i=a;i<=b;i++)n.setXYZ(i,0,j?1:-1,0);
    } else {
      const y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),len=Math.hypot(y,z)||1;
      n.setXYZ(a,0,y/len,z/len);n.setXYZ(b,0,y/len,z/len);
    }
  }
  return g;
}

// Laminated rolls taper into the two pointed ends of a single crescent.
function croissant() {
  const folds=9;
  return surface(folds*4,12,(j,t)=>{
    const f=j/(folds*4),a=(f-.5)*2.47,b=-t*Math.PI*2;
    const light=[.50,1,.94,.78][j%4];
    const width=.005+.036*Math.pow(Math.sin(f*Math.PI),.82)*[.89,1.04,1,.96][j%4];
    const radius=.09+width*Math.cos(b);
    const height=Math.max(.012,.023+width*.68*Math.sin(b)+.008*Math.cos(a));
    const toasted=Math.sin(9*a+2*b)*.08+Math.cos(17*b-a)*.05;
    const pastry=Math.sin(b)>.62?0xc06525:Math.sin(b)<-.3?0x9d481b:0xf1b456;
    return [Math.sin(a)*radius,height,Math.cos(a)*radius-.059,f,t,pastry,light+toasted];
  });
}

// A shallow curve sweeps the slats around a sitter's back. The two close
// rows on either face catch thin highlights along the rolled edges.
function slat() {
  const outline=[[-1,.68],[-.85,1],[.85,1],[1,.68],[1,-.68],[.85,-1],[-.85,-1],[-1,-.68],[-1,.68]];
  return surface(8,8,(j,t)=>{
    const q=t*2-1,[y,d]=outline[j];
    return [q*.228,y*.036,d*.010+q*q*.037,t,(y+1)*.5];
  });
}

export function cafePieces() {
  const cream=0xfff6e9,shadow=0xc6baa6,edge=0x364943;
  return {
    glaze:new Standard({vertexColors:true,roughness:.32}),
    crust:new Standard({vertexColors:true,roughness:.73}),
    pastry:croissant(),
    back:slat(),
    table:turned([[0,-.035],[.482,-.035],[.51,-.034],[.525,-.028],
      [.528,-.02],[.528,.023],[.526,.029],[.518,.035],[.49,.035],[0,.035]],40),
    platter:turned([[0,-.012,shadow],[.069,-.012,shadow],[.073,-.012,shadow],
      [.078,-.008,cream],[.091,-.005,cream],[.127,.007,cream],[.13,.012,cream],
      [.129,.015,cream],[.126,.016,edge],[.123,.015,edge],[.121,.014,cream],
      [.092,.002,cream],[.079,.001,cream],[0,.001,cream]],32),
    espresso:turned([[0,-.056,shadow],[.032,-.056,shadow],[.034,-.053,cream],
      [.037,-.043,cream],[.049,-.029,cream],[.054,.006,cream],[.056,.045,cream],
      [.056,.054,edge],[.056,.057,cream],[.054,.061,cream],[.051,.059,cream],
      [.05,.049,shadow],[.049,.043,0x613011],[.048,.044,0xd48f45],[.044,.044,0xbb6732],
      [.038,.044,0x894720],[.029,.044,0x5d260c],[0,.044,0x492211]]),
    saucer:turned([[0,-.067,shadow],[.05,-.067,shadow],[.084,-.052,cream],
      [.087,-.049,cream],[.086,-.046,cream],[.082,-.046,edge],
      [.08,-.046,cream],[.05,-.056,cream],[0,-.056,shadow]])
  };
}

// Slip a single white reflector around each shoulder of the moulded shell.
// Both are part of the profile so the stripes cannot clip into the taper.
export function coneShell() {
  const amber=0xf0692a, sleeve=0xf8f6e6, rim=0xbd4415, inside=0x69321c;
  const g=turned([
    [.252,.067,rim],[.255,.076,rim],[.252,.087,amber],[.241,.091,amber],
    [.229,.095,rim],[.222,.11,amber],[.181,.243,amber],[.18,.246,sleeve],
    [.158,.32,sleeve],[.157,.323,amber],[.122,.437,amber],[.121,.44,sleeve],
    [.096,.523,sleeve],[.095,.526,amber],[.066,.617,amber],[.065,.643,amber],
    [.068,.65,rim],[.066,.662,amber],[.062,.665,amber],[.049,.665,amber],
    [.046,.658,rim],[.045,.617,inside],[.164,.197,0x281a18],[0,.197,0x171212]
  ],20,true);
  const uv=g.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setY(j,g.attributes.position.getY(j)/.69);
  return g;
}

// Green enamel service door. The die-cut slots are drawn with a light lower
// edge so the relief survives at the distance of a typical street camera.
export function litterPanel(ctx,w,h) {
  const coat=ctx.createLinearGradient(0,0,0,h);
  coat.addColorStop(0,"#315b4d");coat.addColorStop(.5,"#416854");coat.addColorStop(1,"#224638");
  ctx.fillStyle=coat;ctx.fillRect(0,0,w,h);
  for(let row=0;row<4;row++)for(let col=0;col<6;col++) {
    const x=17+col*38,y=317+row*18;
    ctx.fillStyle="#72927e";ctx.fillRect(x,y+2,29,8);
    ctx.fillStyle="#132a22";ctx.fillRect(x,y,29,8);
    ctx.fillStyle="#0d1e18";ctx.fillRect(x,y,29,2);
  }
  ctx.strokeStyle=ctx.fillStyle="#e9e7cf";
  ctx.lineCap=ctx.lineJoin="round";
  ctx.lineWidth=4;
  ctx.beginPath();ctx.arc(128,135,82,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.arc(102,86,12,0,Math.PI*2);ctx.fill();
  ctx.lineWidth=11;
  ctx.beginPath();ctx.moveTo(79,187);ctx.lineTo(99,145);ctx.lineTo(118,187);
  ctx.moveTo(103,111);ctx.lineTo(126,127);ctx.lineTo(146,112);ctx.stroke();
  ctx.lineWidth=23;
  ctx.beginPath();ctx.moveTo(94,143);ctx.lineTo(101,113);ctx.stroke();
  ctx.lineWidth=5;
  ctx.beginPath();ctx.moveTo(133,145);ctx.lineTo(180,145);ctx.moveTo(138,146);
  ctx.lineTo(143,185);ctx.lineTo(171,185);ctx.lineTo(176,146);ctx.stroke();
  ctx.save();ctx.translate(159,126);ctx.rotate(.4);ctx.fillRect(-6,-6,12,12);ctx.restore();
  ctx.font="bold 40px Arial";ctx.textAlign="center";ctx.fillText("רמת גן",128,265);
  for(let j=0;j<740;j++){
    const x=127*(Math.sin(j*13.53)+1),y=h*(Math.cos(j*4.95)+1)*.5;
    ctx.fillStyle=j%2?"#e8e3d533":"#17251e42";
    ctx.fillRect(x,y,j%23===0?7:1.4,.85);
  }
}
