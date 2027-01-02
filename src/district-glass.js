import { tn as Texture, Je as SRGB, os as RepeatWrapping } from "./three.js";
import { treeAtlas } from "./district-trees.js";

// Two views through the same window. The top half is a 64 m strip across
// the street, projected in wall space to keep reflections continuous across
// mullions and shops. The bottom half holds six flats, a lift lobby and
// a condenser grille. All streamed batches share the same texture.
export function glassAtlas(compact){
  if(typeof document==="undefined")return null;
  const canvas=document.createElement("canvas");
  canvas.width=compact?512:1024;
  canvas.height=canvas.width;
  const c=canvas.getContext("2d");
  c.scale(canvas.width/1024,canvas.width/1024);
  function rect(color,x,y,w,h){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function grad(y,h,from,to){
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,from);g.addColorStop(1,to);
    return g;
  }
  let seed=718;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  rect(grad(0,336,"#81b2e4","#edf4f8"),0,0,1024,384);
  rect(grad(384,128,"#9d9a92","#575c60"),0,384,1024,128);
  // Distant towers through the gaps, then the shaded pavement.
  for(let x=0;x<1024;x+=45){
    const y=144+rand()*111;
    rect("#b9c6ca",x,y,38,384-y);
    for(let j=y+7;j<371;j+=13)rect("#8b9ea7",x+3,j,32,6);
  }
  rect("#5b5d5e",0,384,1024,14);
  for(let x=0;x<1024;x+=32)rect(x%64?"#d1cfc4":"#425777",x,398,32,4);
  const coats=["#ebddcc","#c8b7a1","#f3efe7","#d9c1ab"];
  for(let i=0;i<4;i++){
    const x=i*256+10, floors=[4,6,3,5][i], y=384-floors*47;
    const coat=coats[i];
    rect("#927f70",x+215,y,23,384-y);
    rect(coat,x,y,215,384-y);
    rect("#faf3e6",x-2,y-3,218,4);
    rect("#665849",x+39,y-16,30,15);
    rect("#faf6e9",x+42,y-22,24,9);
    for(let j=0;j<floors;j++){
      const top=y+j*47;
      for(let k=0;k<4;k++){
        const u=x+k*53+8;
        rect("#554e47",u,top+6,40,32);
        rect("#344758",u+2,top+8,37,29);
        rect("#c2b8ab",u+19,top+7,2,30);
        rect("#ece0ca",u+1,top+6,38,Math.floor(rand()*24));
        if(k===0||k===3){
          rect("#566971",u-6,top+23,51,19);
          rect("#f4eee3",u-9,top+42,56,5);
          rect(grad(top+47,18,"#362a26aa","#362a2600"),u-4,top+47,47,18);
        }
      }
    }
    rect(grad(300,84,"#30282100","#262626a8"),x,300,238,84);
  }
  const leaves=treeAtlas().image;
  for(let x=56;x<1024;x+=132){
    const y=276+rand()*38;
    rect("#463934",x,y,7,389-y);
    for(let j=0;j<7;j++){
      const w=54+rand()*46;
      c.drawImage(leaves,0,0,448,512,x-w/2+rand()*53-26,y-w/2+rand()*40-20,w,w);
    }
  }
  // Back walls are viewed through recessed, moving frames. Keep the
  // fixtures on this plane and the curtains in front of them.
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,"#ffeda100");
    rect(g,x-r,y-r,r*2,r*2);
  }
  for(let room=0;room<7;room++){
    const lobby=room===6, study=room===2 || room===5;
    const white="#fffbdf", wood="#3d2c25";
    c.save();
    c.translate(room%4*256,512+Math.floor(room/4)*256);
    c.beginPath();c.rect(0,0,256,256);c.clip();
    if(room%2){c.translate(256,0);c.scale(-1,1);}
    rect(grad(0,226,"#e4d9c7","#9b8269"),0,0,256,256);
    rect(grad(215,41,"#594a3f","#a08e78"),0,215,256,41);
    rect("#594735",0,208,256,7);
    if(lobby){
      // Brushed lift doors, a floor indicator, a post box bank and a pot.
      for(let j=15;j<209;j+=35)rect("#4e422e47",0,j,256,2);
      rect("#463b32",82,41,95,174);
      for(const u of [88,130])rect(grad(44,172,"#dbcdbc","#776f68"),u,47,40,168);
      rect("#302524",118,30,22,9);rect("#ff9a45",127,32,3,5);
      rect("#373030",183,112,6,19);rect(white,184,115,4,3);
      rect("#573e31",3,73,69,72);
      for(let y=78;y<142;y+=13)for(const x of [7,38]){
        rect("#bdac96",x,y,29,11);rect(wood,x+3,y+3,22,2);
      }
      rect(wood,202,169,42,49);
      c.drawImage(leaves,0,0,448,512,181,79,80,108);
      glow(129,14,138,"#fff8d89e");
      rect(white,88,8,81,7);
    }else{
      // A doorway, a shelf of books or framed artwork and a reading lamp.
      rect(wood,13,42,71,172);rect("#514135",19,48,59,166);
      rect(grad(49,162,"#a59177","#47362e"),21,49,45,162);
      if(study){
        rect(wood,103,47,108,127);
        for(let y=80;y<=152;y+=36){
          for(let x=107;x<205;x+=6){
            const h=11+rand()*18;
            rect(["#806e55","#a49478","#6a4e3e","#b07654"][Math.floor(rand()*4)],x,y-h,5,h);
            rect("#dac799",x,y-h*.7,5,1.4);
          }
          rect("#987952",102,y,110,3);
        }
      }else if(room===1 || room===4){
        rect("#725849",88,41,149,57);
        for(let x=92;x<230;x+=36){
          rect("#c3ae8b",x,44,33,51);
          rect(wood,x+25,84,2,7);
          rect("#725849",x,150,33,58);
        }
        rect("#3f3833",85,144,157,7);
        rect("#51463d",133,123,24,21);
        rect("#dcc9a4",175,126,16,18);
      }else{
        rect(wood,108,52,89,61);rect("#e1d4ba",112,56,81,53);
        rect(grad(61,42,"#879598","#67674c"),118,61,69,43);
        rect("#484334",118,91,69,13);
        rect(room===0?"#716359":"#543b2c",87,152,122,58);
        rect("#39291e",81,147,131,7);
      }
      const x=study?93:212;
      glow(x,114,91,"#ffedbbb8");
      rect(wood,x-2,114,4,76);rect(wood,x-14,189,28,3);
      rect(white,x-18,102,36,23);rect("#d6b581",x-18,122,36,3);
      if(room===1 || room===4){
        rect(wood,57,0,2,43);glow(58,53,64,"#fff4bbc7");rect(white,39,42,38,15);
      }
    }
    rect(grad(0,42,"#34201993","#28161d00"),0,0,256,42);
    rect(grad(176,80,"#180e1400","#1a0c1aba"),0,176,256,80);
    c.restore();
  }
  // The fine rings and louvres would alias as separate slats. Filter them
  // together with the fan and its stamped enclosure in the final tile.
  c.save();
  c.translate(768,768);c.scale(2,4);
  rect(grad(0,64,"#faf7ec","#d4cdc0"),0,0,128,64);
  rect("#ada99f",83,8,1,48);
  for(let y=31;y<54;y+=3)rect("#6d6c66",92,y,27,1.35);
  rect("#53728b",91,11,28,7);rect("#d9e4df",93,13,18,3);
  c.translate(44,32);
  function ring(radius,color,fill=false){
    c.beginPath();c.arc(0,0,radius,0,Math.PI*2);
    if(fill){c.fillStyle=color;c.fill();}
    else{c.strokeStyle=color;c.lineWidth=.8;c.stroke();}
  }
  ring(26,"#312f2c",true);
  for(let j=0;j<4;j++){
    c.rotate(Math.PI/2);
    c.fillStyle="#72706a";c.beginPath();
    c.ellipse(13,2,11,5.5,.32,0,Math.PI*2);c.fill();
  }
  for(let r=6;r<=26;r+=2.5)ring(r,"#cfcec6");
  for(let j=0;j<4;j++){c.rotate(Math.PI/4);rect("#c6c6bd",-25,-.47,50,.94);}
  ring(5,"#a3a198",true);ring(25.8,"#716f66");
  c.restore();
  const map=new Texture(canvas);
  map.colorSpace=SRGB;
  map.wrapS=RepeatWrapping;
  map.needsUpdate=true;
  return map;
}
