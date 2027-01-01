// Sun-bleached timber in a repeating four-metre square. Joints follow
// joists, while the grain diverts around each knot independently.
export function weatheredDeck(c,n,random) {
  const h=n/24;
  c.fillStyle="#392b21";c.fillRect(0,0,n,n);
  for(let j=0;j<24;j++){
    const y=j*h;
    const joint=Math.floor(random()*8)*n/8;
    const knotX=n*(.08+random()*.84),knotY=y+h*(.25+.5*random());
    const root=136+Math.round(39*random());
    c.save();
    c.beginPath();c.rect(0,y+1,n,h-2);c.clip();
    c.fillStyle="rgb("+root+","+(root-29)+","+(root-54)+")";
    c.fillRect(0,y,n,h);
    for(let i=0;i<75;i++){
      const v=y+random()*h,tone=random(),phase=random()*6;
      c.strokeStyle=tone>.62?"#ffefd333":tone>.15?"#43231331":"#3a1a0c55";
      c.lineWidth=.35+random()**4*2.3;
      const start=random()*n;
      c.beginPath();
      const finish=start+random()*n*.75;
      for(let k=start;k<finish;k+=5){
        const x=k%n,bend=Math.exp(-(((x-knotX)/45)**2+((v-knotY)/12)**2));
        const z=v+Math.sin(x*.021+phase)*1.7+Math.sign(v-knotY)*bend*6+random()*.65;
        if(k===start||x<5)c.moveTo(x,z);else c.lineTo(x,z);
      }
      c.stroke();
    }
    for(let r=4;r>0;r--){
      c.fillStyle=r%2?"#32180870":"#f6d9b645";
      c.beginPath();c.ellipse(knotX,knotY,r*3,r*1.45,0,0,Math.PI*2);c.fill();
    }
    c.fillStyle="#fff1d044";c.fillRect(0,y+1,n,1.5);
    c.fillStyle="#291e16b3";c.fillRect(joint,y,2,h);
    c.fillStyle="#22120639";c.fillRect(0,y+h-3,n,2);
    for(let x=0;x<n;x+=n/8)for(const inset of [.21,.79]){
      const z=y+h*inset;
      c.fillStyle="#311f189e";c.beginPath();c.arc(x+8,z,2.15,0,Math.PI*2);c.fill();
      c.fillStyle="#d1c6ac";c.fillRect(x+7,z,2,1);
    }
    c.restore();
  }
}

export function wetDeck(wood,rain) {
  wood.onBeforeCompile=shader=>{
    shader.uniforms.wetDeck=rain;
    shader.fragmentShader="uniform bool wetDeck;\n"+shader.fragmentShader.replace("#include <roughnessmap_fragment>",`
      #include <roughnessmap_fragment>
      if(wetDeck){
        roughnessFactor=.28+diffuseColor.r*.47;
        diffuseColor.rgb*=vec3(.44,.49,.53);
      }`).replace("#include <opaque_fragment>",`
      #include <opaque_fragment>
      if(wetDeck)gl_FragColor.a+=.49;`);
  };
}
