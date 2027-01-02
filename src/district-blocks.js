import { treeAtlas } from "./district-trees.js";
import { glassAtlas } from "./district-glass.js";
import { Le as Geometry, se as FloatAttribute, Qe as Attribute, de as Mesh,
  Ar as Standard, en as DoubleSide, On as Basic, Ms as Shape, br as ShapeGeometry, dt as Point, Zt as Color,
  tn as Texture, Je as SRGB } from "./three.js";

const ground = .08, storey = 3.1;
const plaster = [0xdacdb8, 0xe8dfcf, 0xe3bf9f, 0xbdb8ae, 0xd8c29f, 0xf2e8d7, 0xceaaa0];
const awnings = [0x416c69, 0x87503e, 0x385568, 0x997849];
const stone = 0xe4dac7, steel = 0x50616a;

// Look up potential shopfronts by the midpoint of a wall. Include side
// streets and neighbouring footprints as blockers, even on the next block.
function streetFrontage(roads,buildings){
  const bins=new Map(), key=(x,z)=>Math.floor(x/40)*65536+Math.floor(z/40);
  function insert(item,x,z,u,v){
    for(let a=Math.floor((x-24)/40);a<=Math.floor((u+24)/40);a++)
      for(let b=Math.floor((z-24)/40);b<=Math.floor((v+24)/40);b++){
        const k=a*65536+b;
        if(!bins.has(k)) bins.set(k,{lanes:[],walls:[]});
        bins.get(k)[item.points?"walls":"lanes"].push(item);
      }
  }
  for(const {name,kind,width,points} of roads){
    if(width<4) continue;
    const main=/^(HaRoe|HaYarden|Dereh Negba|Ben Gurion|Sderot Jerusalem|Uziel|Katznelson|Weizmann|Jabotinsky)$/i.test(name);
    const retail=(main && kind==="residential") || ["primary","secondary","tertiary"].includes(kind);
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1], [u,v]=points[i];
      const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
      if(len<.01) continue;
      insert({x,z,dx,dz,len,r:width/2,retail,main},Math.min(x,u),Math.min(z,v),Math.max(x,u),Math.max(z,v));
    }
  }
  for(const building of buildings){
    const xs=building.points.map(p=>p[0]), zs=building.points.map(p=>p[1]);
    insert(building,Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));
  }
  return (x,z,dx,dz,length,id,retail)=>{
    const half=length/2, nearby=bins.get(key(x,z));
    if(!nearby) return Infinity;
    let gap=Infinity;
    for(const s of nearby.lanes){
      if(retail && (!s.retail || (!s.main && id>.56))) continue;
      // Intersect the outward normal with the finite road centreline.
      const along=s.dx*dx+s.dz*dz;
      if(Math.abs(along)<s.len*.94) continue;
      const t=((x-s.x)*dx+(z-s.z)*dz)/along;
      if(t<0 || t>1) continue;
      const curb=(s.z+t*s.dz-z)*dx-(s.x+t*s.dx-x)*dz-s.r;
      if(curb>1.65 && curb<(retail?10:23)) gap=Math.min(gap,curb);
    }
    if(!isFinite(gap)) return Infinity;
    // Test segments against the rectangle swept out from the wall. Clip
    // along the frontage first so bends outside it don't block a shop.
    function crosses(a,b,u,v,pad,depth){
      const l=(a-x)*dx+(b-z)*dz, w=(u-x)*dx+(v-z)*dz, limit=half+pad;
      if(Math.min(l,w)>limit || Math.max(l,w)<-limit) return false;
      const d=(b-z)*dx-(a-x)*dz, e=(v-z)*dx-(u-x)*dz;
      const slope=(e-d)/(w-l||1);
      const start=d+slope*(Math.max(-limit,Math.min(limit,l))-l);
      const end=e+slope*(Math.max(-limit,Math.min(limit,w))-w);
      return Math.max(start,end)>.02-pad && Math.min(start,end)<depth+pad;
    }
    for(const s of nearby.lanes){
      // Leave the whole awning clear of traffic. A service lane between
      // the wall and the shopping street also disqualifies this frontage.
      const depth=s.retail || !retail ? 1.45 : gap;
      if(crosses(s.x,s.z,s.x+s.dx,s.z+s.dz,s.r,depth)) return Infinity;
    }
    for(const {points} of nearby.walls){
      for(let i=0,j=points.length-1;i<points.length;j=i++){
        if(crosses(points[j][0],points[j][1],points[i][0],points[i][1],0,gap)) return Infinity;
      }
    }
    return gap;
  };
}

// One tile of artwork per business, with a sign over the interior. Draw it
// once, when the first shopping street enters the detail radius.
const shops=[
  ["קפה הירדן","קפה ומאפה",0x245650],
  ["מכולת השכונה","פתוח כל יום",0x27558a],
  ["מאפיית נגה","לחם טרי",0x963f2c],
  ["בית מרקחת גנים","בריאות וטבע",0x087465],
  ["פרחי רמת גן","זרים ומתנות",0x873656],
  ["ספרי העיר","חדש ומשומש",0x34415d],
  ["פיצה בפינה","מהטאבון",0xb43828],
  ["השוק של אבי","פירות וירקות",0x46672c]
];
function shopAtlas(){
  if(typeof document==="undefined") return null;
  const canvas=document.createElement("canvas");
  canvas.width=1024;canvas.height=1152;
  const c=canvas.getContext("2d");
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function oval(color,x,y,w,h,angle=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,2*Math.PI);c.fill();
  }
  function fade(y,height,top,bottom){
    const g=c.createLinearGradient(0,y,0,y+height);
    g.addColorStop(0,top);g.addColorStop(1,bottom);return g;
  }
  let seed=314;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const cream="#fff3cf", gold="#efb653", dark="#231e20";
  const goods=["#bd432c","#2f6869","#e1aa49","#ded4b7","#71984b","#803447","#526a86"];
  const choose=()=>goods[Math.floor(rand()*goods.length)];
  for(const [i,[title,subtitle,tint]] of shops.entries()){
    c.save();
    c.translate(i%2*512,Math.floor(i/2)*256);
    c.beginPath();c.rect(0,0,512,256);c.clip();
    const paint="#"+tint.toString(16).padStart(6,"0");
    const light=i===3 || i===5 || i===2;
    const ink=light?paint:cream;
    rect(light?cream:paint,0,0,512,64);
    rect(ink,8,56,496,2);
    rect(ink,145,12,2,35);
    c.direction="rtl";c.textAlign="center";c.fillStyle=ink;
    c.font="bold 47px Arial, sans-serif";c.fillText(title,i===3?299:325,44,i===3?278:336);
    c.font="bold 21px Arial, sans-serif";c.fillText(subtitle,76,37,122);
    if(i===3){rect(ink,453,25,37,10);rect(ink,467,11,10,38);}
    rect(fade(0,64,"#fff5cb36","#110c181f"),0,0,512,64);

    // A dim rear doorway breaks the shelves at the shop entrance. Leave
    // room for a glimpse of the stockroom behind the nearer goods.
    const door=i%2?334:178, cafe=i===0 || i===6, cool=i===3;
    rect(dark,0,64,512,192);
    rect(fade(75,157,cool?"#c8d5d9":"#89674e",dark),5,75,502,181);
    for(let x=11;x<507;x+=23)rect("#180f1842",x,78,2,155);
    rect("#17171a",door-46,107,92,140);
    rect(fade(112,124,"#d1b079","#202326"),door-39,112,78,123);
    rect("#1d181c",door-27,143,41,70);
    rect(cream,door-21,121,42,3);
    rect("#e3cca958",door-22,214,41,21);
    for(const [left,right] of [[12,door-54],[door+54,500]]){
      const span=right-left;
      c.save();
      c.beginPath();c.rect(left,94,span,162);c.clip();
      rect("#160f10b5",left,102,span,138);
      for(let row=cafe?2:0;row<3;row++){
        const y=149+row*36;
        rect(fade(y-34,34,"#100d1599",cool?"#b4d0d3":"#745138"),left,y-34,span,34);
        rect(cool?"#b4c5cc":"#37251e",left,y,span,6);
        rect("#f4d59b",left,y,span,1.5);
        if(i===4 || i===7){
          // Loose bouquets and produce in slatted crates.
          for(let x=left+14;x<right+9;x+=34){
            const color=choose(),flower=i===4;
            rect(flower?"#874b33":"#986038",x-14,y-11,30,11);
            rect("#2c130cb8",x-14,y-7,30,2);
            for(let j=0;j<24;j++){
              const u=x+rand()*28-14,v=y-10-rand()*15;
              if(flower)oval(j%2?"#668444":"#325634",u,v,2,9,rand()*2-1);
              const top=v-(flower?5:0);
              oval("#100f1677",u+1,top+1,4,4);
              oval(j%6?color:choose(),u,top,3.6,3.2);
              oval("#fff6c268",u-1,top-1,1.6,.9);
            }
          }
        }else if(i===6){
          for(let x=left+18;x<right;x+=37){
            oval(gold,x,y-8,18,9);oval("#a43925",x,y-9,15,7);
            for(let n=0;n<14;n++)oval(n%3?cream:"#513b2a",x+rand()*23-11,y-13+rand()*8,1.7,1);
          }
        }else if(i===2 || cafe){
          for(let x=left+6;x<right;x+=12){
            if(i===0){
              oval(cream,x+5,y-6,3,4);rect(cream,x-4,y-11,9,11);
              rect(paint,x-4,y-9,9,2);rect("#231a2355",x+2,y-11,3,11);
            }else{
              const h=8+rand()*7;
              oval("#72351e",x,y-h+2,6,h,-.45);oval(rand()<.5?gold:"#cc7a38",x,y-h,5,h,-.45);
              for(let n=0;n<3;n++)oval("#ffdaa2",x-3+n*3,y-h-4+n*4,2.4,.9,-.46);
            }
          }
        }else{
          for(let x=left+3;x<right;){
            const w=3+Math.floor(rand()*(i===5?5:11)),h=11+Math.floor(rand()*18);
            const color=choose();
            if(i===1 && w<10){
              rect(color,x+1,y-h+4,w,h-4);
              rect(color,x+w*.32,y-h,w*.48,5);
              rect(gold,x+w*.32,y-h,w*.48,1);
            }else rect(cool?cream:color,x,y-h,w,h);
            rect(cool?color:cream,x,y-h*.66,w,i===5?1:4);
            rect("#21171362",x+w-2,y-h+2,2,h-2);
            rect("#fffbdd5b",x+1,y-h+4,1,h-4);
            if(rand()>.58)rect(cream,x,y+1,7,3);
            x+=w+1+Math.floor(rand()*2);
          }
        }
        rect(fade(y-13,13,"#22111500","#21131880"),left,y-13,span,13);
      }
      if(cafe){
        rect("#896441",left,112,span,66);
        rect("#192a27",left+3,115,span-6,60);
        for(let k=0;k<6;k++)for(let x=left+9;x<right-30;x+=85){
          rect(cream,x,121+k*9,21+rand()*33,1.6);
          rect(gold,x+60,121+k*9,10,1.6);
        }
      }
      for(let x=left;x<right;x+=83){
        rect("#281e1b",x,104,3,123);rect("#fff3c452",x+3,104,1,123);
      }
      rect("#46352a",left,226,span,30);
      for(let x=left;x<right;x+=9)rect("#674732",x,226,7,30);
      c.restore();
    }
    for(const x of [89,255,427]){
      const glow=c.createRadialGradient(x,118,1,x,118,64);
      glow.addColorStop(0,"#fff5b9d0");glow.addColorStop(1,"#ffc15e00");
      rect(glow,x-64,69,128,120);
      rect(dark,x-1,67,2,37);
      oval(cream,x,111,11,4);oval(cool?"#b2c3c9":dark,x,105,14,6);
    }
    rect(fade(67,36,"#130f18db","#15111a00"),0,67,512,36);
    rect(fade(199,57,"#0e121a00","#100d18d1"),0,199,512,57);
    c.restore();

    // Reserve the last strip for two-sided signs read along the pavement.
    c.save();
    c.translate(i*128,1024);
    rect(paint,0,0,128,128);
    c.lineWidth=3;c.strokeStyle=cream;c.strokeRect(9,9,110,110);
    if(i===0){
      oval(cream,87,64,15,14);oval(paint,87,64,9,8);
      oval(cream,58,62,27,25);rect(cream,31,47,54,16);rect(cream,27,90,65,5);
      for(const x of [44,57,70])oval(cream,x,34,2,9,.24);
    }else if(i===2){
      oval(cream,64,64,23,46,.8);
      for(const x of [48,64,80])oval(paint,x,128-x,4,13,-.48);
    }else if(i===3){
      rect(cream,50,25,28,78);rect(cream,25,50,78,28);
    }else if(i===4){
      for(let j=0;j<6;j++){
        const angle=j*Math.PI/3;
        oval(cream,64+23*Math.sin(angle),64-23*Math.cos(angle),10,16,angle);
      }
      oval(gold,64,64,9,9);
    }else if(i===5){
      for(const x of [25,66]){
        rect(cream,x,37,37,55);
        for(let j=0;j<4;j++)rect(paint,x+6,47+9*j,24,2);
      }
    }else if(i===6){
      c.fillStyle=cream;c.beginPath();c.moveTo(64,102);c.lineTo(26,41);
      c.quadraticCurveTo(64,17,102,41);c.fill();
      for(const [x,y] of [[51,48],[75,52],[62,72]])oval(paint,x,y,6,6);
    }else{
      oval(cream,51,69,24,30,-.2);oval(cream,77,69,24,30,.2);
      oval(cream,75,29,15,7,-.41);rect(cream,60,22,5,25);
    }
    c.restore();
  }
  const map=new Texture(canvas);
  map.colorSpace=SRGB;map.anisotropy=4;map.needsUpdate=true;
  return map;
}

// Keep a whole facade on one quad. xy count bays and floors, z carries
// building height, style and seed, w is the front width or a negative side id.
function apartments({night,sunset,overcast,compact,glassMap,finish}, retail=false) {
  // Standard binds the existing sun's shadow map and computes the biased
  // coordinates. The facade has its own diffuse/glass/interior lighting.
  const material = compact ? new Basic({vertexColors:true}) : new Standard({vertexColors:true});
  material.defines ??= {};
  if(!compact) material.defines.CLOSE_MASONRY=1;
  if(finish && !compact) material.defines.SCANNED_PLASTER=1;
  if(retail) material.defines.STOREFRONTS=1;
  const atlas=retail && shopAtlas();
  material.onBeforeCompile = shader => {
    // The original neighbourhood can start without ever drawing a district.
    // Defer the two views through the glass until the first visible batch.
    glassMap.value ??= glassAtlas(compact);
    Object.assign(shader.uniforms, {districtNight:night, sunset, overcast, glassMap});
    if(retail) shader.uniforms.shopSheet={value:atlas};
    if(!compact) shader.uniforms.finishMap={value:finish};
    const common = `
      uniform bool districtNight, sunset, overcast;
      varying vec4 bay;
      varying vec3 viewLocal;
      varying vec2 wallPoint;
      varying vec3 skyFill, direct;
    `;
    shader.vertexShader = common + `
      attribute vec4 facade;
    ` + shader.vertexShader.replace("#include <color_vertex>", `
      #include <color_vertex>
      bay = facade;
      vec3 eye = cameraPosition - position;
      vec2 along = normal.zx * vec2(1.,-1.);
      viewLocal = vec3(dot(eye.xz,along), eye.y, dot(eye,normal));
      wallPoint = vec2(dot(position.xz,along),position.y);
      vec3 sun = sunset ? vec3(.30,.23,-.92) : vec3(.46,.51,-.73);
      if(districtNight) sun=vec3(.31,.38,-.88);
      float key = max(0.,dot(sun,normal));
      skyFill = vec3(.29,.333,.407) + normal.y*.14;
      direct = key * (sunset ? vec3(1.5,.63,.24) : vec3(1.28,1.01,.77));
      if(overcast){ skyFill+=.16; direct*=.15; }
      if(districtNight){
        skyFill=(vec3(.37,.40,.44)+normal.y*.14)*vec3(.09,.13,.23);
        direct=key*vec3(.026,.038,.067);
      }
    `);
    shader.fragmentShader = common + `
      uniform sampler2D glassMap;
      uniform sampler2D finishMap, shopSheet;
      #include <common>
      #include <color_pars_fragment>
      #include <fog_pars_fragment>
      #if defined(CLOSE_MASONRY) && defined(USE_SHADOWMAP)
        uniform bool receiveShadow;
        #include <shadowmap_pars_fragment>
        #include <shadowmask_pars_fragment>
      #endif
      vec3 reflectedBlock(vec3 ray){
        vec2 projected=wallPoint-ray.xy*(13./max(.15,ray.z));
        vec2 uv=vec2(projected.x/64.,clamp(projected.y/64.+.625,.52,.985));
        vec3 street=texture2D(glassMap,uv).rgb;
        if(districtNight)return street*vec3(.028,.049,.097);
        if(sunset)street*=vec3(1.37,.76,.51);
        if(overcast)street=mix(street,vec3(.32,.36,.41),.36);
        return street*vec3(.83,.99,1.08);
      }
      // Intersect a shallow room with the ray through the recessed sash.
      // At an oblique angle the viewer sees a side wall or the ceiling.
      vec3 interior(vec2 glass,vec2 sight,float room,bool lobby){
        vec2 halfRoom=vec2(.51,.44);
        vec2 hit=(halfRoom+sign(sight)*glass)/max(abs(sight),.001);
        float depth=lobby?.58:.38;
        float travel=min(depth,min(hit.x,hit.y));
        vec2 wall=glass-travel*sight;
        if(travel==hit.x)wall.x=(travel/depth-.5)*sign(sight.x);
        vec2 uv=clamp(.5+.48*wall/halfRoom,.025,.975);
        float index=lobby?6.:floor(fract(room*17.)*6.);
        if(lobby && room>.5)uv.x=1.-uv.x;
        vec2 tile=vec2(mod(index,4.),1.-floor(index*.25));
        vec3 inside=texture2D(glassMap,(tile+uv)*.25).rgb;
        if(travel==hit.x)inside*=.49;
        if(travel==hit.y){
          vec2 delta=vec2(wall.x,travel-depth*.66);
          float glow=1./(1.+32.*dot(delta,delta));
          inside=vec3(.82,.73,.59)*(.26+.8*glow)*(wall.y>0.?1.:.22);
        }
        return inside;
      }
      void main(){
      float visibility=1.;
      #if defined(CLOSE_MASONRY) && defined(USE_SHADOWMAP)
        if(direct.r>.001)visibility=getShadowMask();
      #endif
      vec4 diffuseColor=vec4(vColor.rgb*(skyFill+direct*visibility),1.);
      if(bay.z<-.5 && bay.z> -1.5){
        float fitting=floor(bay.w+.5);
        #ifdef SCANNED_PLASTER
          if(fitting==2.)diffuseColor.rgb*=.76+texture2D(finishMap,wallPoint*.21).g;
        #endif
        if(fitting==1.){
          vec3 ray=normalize(viewLocal);
          float rim=1.-clamp(ray.z,0.,1.);
          vec3 tinted=diffuseColor.rgb*vec3(.25,.45,.52);
          diffuseColor.rgb=mix(tinted,reflectedBlock(ray),.37+.48*rim*rim);
        }
        #ifdef STOREFRONTS
          if(fitting>=3. && fitting<11.){
            vec2 pixel=vec2((fitting-3.)*128.,0.)+2.+124.*bay.xy;
            vec3 enamel=texture2D(shopSheet,pixel/vec2(1024.,1152.)).rgb;
            diffuseColor.rgb=enamel*(districtNight?vec3(1.38,1.22,1.04):
              vec3(.36)+.68*(skyFill+direct*visibility));
          }
        #endif
        if(fitting==11. && districtNight)diffuseColor.rgb=vec3(3.1,1.68,.68);
        if(fitting==12.)diffuseColor.rgb*=texture2D(glassMap,vec2(.75,0.)+.006+.238*bay.xy).rgb;
      }
      ` + (retail ? `
      if(bay.z < -1.5){
        vec2 uv=bay.xy;
        if(bay.z < -3.5){
          float seam=abs(fract(uv.x)-.5);
          float stripe=1.-smoothstep(.12,.17+fwidth(uv.x),seam);
          vec3 weave=vec3(.88,.78,.6)*(skyFill+direct*visibility);
          diffuseColor.rgb=mix(diffuseColor.rgb,weave,stripe);
          // Sun bleaches the exposed edge. A darker seam runs down each gore.
          float fold=.85+.15*cos(6.283*seam);
          diffuseColor.rgb*=fold*(.68+.32*smoothstep(.0,.24,1.-uv.y));
          if(districtNight)diffuseColor.rgb+=vec3(.046,.023,.009)*uv.y;
        }else{
          bool glass=bay.z > -2.5;
          float id=floor(bay.w+.5);
          vec2 tile=vec2(mod(id,2.)*512.,floor(id*.5)*256.);
          vec2 sight=clamp(viewLocal.xy/max(.01,viewLocal.z),-2.,2.);
          if(glass) uv=clamp(.096+.808*uv-sight*vec2(.079,.15),.01,.99);
          vec2 pixel=tile+vec2(4.+504.*uv.x,glass?251.-182.*uv.y:60.-56.*uv.y);
          vec3 art=texture2D(shopSheet,vec2(pixel.x,1152.-pixel.y)/vec2(1024.,1152.)).rgb;
          if(glass){
            vec3 ray=normalize(viewLocal);
            float edge=1.-max(0.,ray.z);
            float shade=smoothstep(.0,.047,min(bay.x,1.-bay.x));
            float canopy=1.-smoothstep(.71,.97,bay.y);
            art*=mix(.29,1.,shade)*(districtNight?1.42:.52);
            art=mix(art,reflectedBlock(ray),(.20+.68*edge*edge)*(.29+.71*canopy));
          }else{
            float lip=1.-smoothstep(.87,1.,bay.y);
            art*=districtNight?vec3(1.42,1.26,1.08):vec3(.38)+.64*(skyFill+direct*visibility);
            art*=.65+.35*lip;
          }
          diffuseColor.rgb=art;
        }
      }
    ` : `
      vec2 aa = clamp(fwidth(bay.xy)*.55,.002,.46);
      if(bay.z >= 0.){
        vec2 cell = floor(bay.xy);
        vec2 p = fract(bay.xy)-.5;
        float kind=floor(fract(bay.z)*8.);
        float seed=fract(bay.z*8.);
        float width=floor(bay.w+.5);
        float column=fract(seed*13.17+width*.271+cell.x*.618);
        float room=fract(52.982*fract(column+cell.y*.00584));
        bool front=width>0., base=cell.y==0.;
        bool modern=kind==4. || kind==5., gallery=front && kind==3., retailBlock=kind==6.;
        bool lobby=base && front && cell.x==floor(width*.5);
        bool service=!front && !retailBlock && column<.44;
        bool vent=base && service && column<.28;

        // Ambient occlusion under the slab complements its cast shadow.
        float drop=.5-p.y, shade=1.;
        if(front){
          float spread=.06+.23*drop+aa.x;
          float end=100.;
          bool roof=cell.y+1.>=floor(bay.z);
          if(kind==4. && width>=2.){
            float edge=width>=3. ? min(bay.x,width-bay.x) : bay.x;
            end=edge-(width>=5.?1.72:.9);
          }else if(kind==5.){
            float edge=mod(cell.y,2.)==0. ? bay.x : width-bay.x;
            if(!roof) end=edge-width/3.;
            shade*=.62+.38*smoothstep(.08,.45,drop);
          }else if((kind==1. || kind==2.) && !roof && width>=2.){
            end=(kind==1.?bay.x:width-bay.x)-floor(.6*width);
          }
          float cover=1.-smoothstep(-spread,spread,end);
          shade*=1.-cover*.56*(1.-smoothstep(.03,.58,drop));
          if(base){
            float offset=abs(bay.x-floor(width*.5)-.5);
            float canopy=1.-smoothstep(.47-spread,.47+spread,offset);
            shade*=1.-canopy*.55*smoothstep(.11,.18,drop)*(1.-smoothstep(.22,.73,drop));
          }
          if(gallery || retailBlock) shade*=.68+.32*smoothstep(.0,.16,drop);
        }
        shade*=.66+.34*smoothstep(.0,1.5,bay.y);
        vec2 size = modern ? vec2(.363,.34) : gallery ? vec2(.479,.29) :
          kind==0. || kind==7. ? vec2(.219,.236) : vec2(.311,.25);
        if(!front) size=service ? vec2(.105,.157) : vec2(.20+.066*column,.212);
        if(service) p.y-=.084;
        if(vent){size=vec2(.187,.245);p.y+=.18;}
        if(retailBlock)size=vec2(.494,.265);
        if(lobby){size=vec2(.323,.394);p.y+=.106;}

        vec2 reveal=1.-smoothstep(size-aa,size+aa,abs(p));
        float opening=reveal.x*reveal.y;
        vec3 wall=diffuseColor.rgb;
        float drip=1.-smoothstep(.0,.071,abs(abs(p.x)-size.x));
        float runoff=drip*smoothstep(.0,.05,-size.y-p.y)*(1.-smoothstep(.08,.32,-size.y-p.y));
        wall*=1.-.14*runoff-.12*(1.-smoothstep(.0,.18,bay.y));
        float detail=1.-smoothstep(.006,.024,max(aa.x,aa.y));
        #ifdef SCANNED_PLASTER
          // Keep the scale in metres even on wide surveyed bays. Mix a
          // second, stretched sample for splashback and rain-washed corners.
          vec2 uv=wallPoint*.224+vec2(seed,bay.w*.23);
          float wear=texture2D(finishMap,uv).g-.224;
          float streak=0.;
          if(detail>0.)streak=detail*(texture2D(finishMap,uv*vec2(1.74,.19)+.37).g-.224);
          wall*=clamp(1.+wear*(modern?.72:1.21)+streak*.58,.58,1.49);
          float splash=1.-smoothstep(.06,.48+clamp(1.3*streak,-.3,.4),wallPoint.y);
          wall*=1.-vec3(.31,.36,.43)*splash;
          wall*=1.-(.24+streak)*runoff;
        #endif
        #ifdef CLOSE_MASONRY
          if(detail>0. && (modern || gallery || seed>.66)){
            vec2 stone=wallPoint*vec2(1.28,2.58);
            stone.x+=.5*mod(floor(stone.y),2.);
            vec2 gap=abs(fract(stone)-.5);
            float grout=smoothstep(.46,.5,max(gap.x,gap.y));
            float grain=fract(52.982*fract(dot(floor(stone),vec2(.06711,.00584))));
            wall*=1.+detail*(.13*(grain-.5)-.17*grout);
          }
        #endif
        if(retailBlock) wall*=.83+.09*cos(94.*bay.y);
        float sill=1.-smoothstep(.008,.016+aa.y,abs(p.y+size.y+.015));
        float under=1.-smoothstep(.0,.044+aa.y,abs(p.y+size.y+.042));
        float joint=smoothstep(.475-aa.y,.49+aa.y,abs(fract(bay.y)-.5));
        vec3 finish=wall*(1.+(sill*.46-under*.30)*reveal.x-.10*joint);
        if(districtNight && front && base){
          vec2 lamp=(bay.xy-vec2(floor(width*.5)+.905,.637))*vec2(7.4,4.8);
          float dist=dot(lamp,lamp);
          finish+=vec3(.72,.37,.124)*(1.-smoothstep(1.,2.8,dist))/(1.+dist*3.8);
        }
        diffuseColor.rgb=finish*shade;
        if(opening>0.){
          // Three planes: plaster reveal, aluminium sash, then the room.
          vec2 sight=clamp(viewLocal.xy/max(.05,viewLocal.z),-3.,3.);
          vec2 glass=p-(lobby?.081:.047)*sight;
          vec2 pane=1.-smoothstep(size-.018-aa,size-.018+aa,abs(glass));
          vec2 rabbet=1.-smoothstep(size-.03-aa,size-.026+aa,abs(glass));
          float frame=max(1.-rabbet.x*rabbet.y,1.-smoothstep(.006,.011+aa.x,abs(glass.x)));
          if(gallery) frame=max(frame,1.-smoothstep(.006,.011+aa.x,abs(abs(glass.x)-.25)));
          if(lobby || modern) frame=max(frame,1.-smoothstep(.006,.011+aa.y,abs(glass.y-size.y*.6)));
          float section=floor(4.*(glass.x+.5));
          float pullDown=.58*fract(room*7.+section*(gallery?.12:0.));
          float lip=glass.y-size.y+pullDown;
          float shutter=lobby || retailBlock ? 0. : step(gallery?.12:.41,room)*smoothstep(-aa.y,aa.y,lip);
          float slats=cos(297.*glass.y)*.12*(1.-smoothstep(.001,.011,aa.y));

          vec3 roomColor=mix(vec3(.069,.079,.094),vec3(.23,.21,.19),room);
          if(districtNight)roomColor=room>.68 || lobby ?
            (room>.94 ? vec3(.98,1.44,2.16) : vec3(2.24,1.41,.69)) : vec3(.019,.033,.073);
          vec3 windowColor=roomColor*interior(glass,sight,room,lobby);
          #ifdef CLOSE_MASONRY
            // Curtains close to the glass move less than the back wall.
            float gather=fract(room*12.3);
            if(!lobby && gather<.75){
              float fabric=glass.x-sight.x*.055;
              float hem=smoothstep(size.x*(.23+gather),size.x*(.23+gather)+aa.x,abs(fabric));
              float folds=cos(129.*fabric+glass.y*1.2)*(1.-smoothstep(.004,.024,aa.x));
              windowColor=mix(windowColor,roomColor*(.45+.16*folds),hem*.82);
            }
          #endif
          vec3 ray=normalize(viewLocal);
          float edge=1.-abs(ray.z);
          windowColor=mix(windowColor,reflectedBlock(ray),(.19+.58*edge*edge)*(districtNight?.34:1.));
          vec3 blind=mix(wall,vec3(dot(wall,vec3(.33))),.6);
          float weight=.43+.57*smoothstep(.004,.022+aa.y,lip);
          windowColor=mix(windowColor,blind*(.74+slats)*weight,shutter);
          vec3 metal=mix(wall,skyFill+direct*visibility,.61)*(modern || lobby?.086:.25);
          windowColor=mix(windowColor,metal,frame);
          if(lobby){
            // Twin pulls and brushed kick plates stay on the recessed sash.
            vec2 pull=1.-smoothstep(vec2(.005,.088),vec2(.01,.094)+aa,
              abs(vec2(abs(glass.x)-.044,glass.y+.048)));
            float plate=1.-smoothstep(-.318-aa.y,-.318+aa.y,glass.y);
            windowColor=mix(windowColor,blind*.39,plate);
            windowColor=mix(windowColor,blind*1.32,pull.x*pull.y);
          }
          if(vent){
            float seam=smoothstep(.004,.011+aa.x,abs(glass.x));
            windowColor=blind*(.21+seam*(.32+slats*2.7));
          }
          windowColor*=.48+.52*smoothstep(.0,.11,size.y-glass.y);
          if(retailBlock){
            float fin=smoothstep(.42,.49,abs(fract(bay.x*5.)-.5));
            windowColor=mix(windowColor,wall*.54,fin);
            if(cell.y==2.)windowColor*=.48+.16*cos(144.*bay.y);
          }
          // Horizontal sill catches sky light, head and jambs stay shaded.
          vec3 jamb=wall*mix(.32,.79,smoothstep(size.y-.02,size.y+.02,-glass.y));
          vec3 recess=mix(jamb*shade,windowColor*(districtNight?1.:shade),pane.x*pane.y);
          diffuseColor.rgb=mix(diffuseColor.rgb,recess,opening);
        }
      }
    `) + `
      gl_FragColor=diffuseColor;
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`;
  };
  return material;
}

// Static, world-space faces. Never create a Mesh per building or balcony.
class Batch {
  positions = [];
  colors = [];
  profiles = [];
  indices = [];
  color = new Color();

  vertex(x,y,z,tint,u=0,v=0,id=-1,door=-1) {
    this.positions.push(x,y,z);
    this.profiles.push(u,v,id,door);
    const c = this.color.setHex(tint);
    this.colors.push(Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255));
  }
  quad() {
    const i = this.positions.length/3;
    this.indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  mesh(material) {
    const g = new Geometry();
    g.setAttribute("position",new FloatAttribute(this.positions,3));
    g.setAttribute("color",new Attribute(new Uint8Array(this.colors),3,true));
    g.setAttribute("facade",new FloatAttribute(this.profiles,4));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const mesh = new Mesh(g,material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    return mesh;
  }
}

function shell(batch, building, street) {
  const {points, seed} = building;
  const floors = Math.max(1,Math.round(building.floors));
  const height = ground + floors*storey;
  const id = (Math.imul(seed,2654435761)>>>0)/4294967296;
  const tint = building.color ?? plaster[Math.floor(id*plaster.length)];
  const style = building.style ?? (floors>=10 ? "tower" : floors<=2 ? "plain" :
    id<.38 ? "shutter" : id<.74 ? "slab" : "glass");
  const bearing = building.front*Math.PI/180;
  const modern = ["tower","frame","glass"].includes(style);
  // ShapeGeometry normalizes either winding to clockwise and triangulates
  // concave footprints. Reverse its triangle order when mapping XY to XZ.
  const roof = new ShapeGeometry(new Shape(points.map(([x,z])=>new Point(x,z))));
  const p = roof.attributes.position, index = roof.index.array;
  const base = batch.positions.length/3;
  let front=0, score=-Infinity, area=0, anchor, shop=-1, closest=Infinity;
  for(let i=0;i<p.count;i++){
    const j=(i+1)%p.count, x=p.getX(i), z=p.getY(i);
    const u=p.getX(j), v=p.getY(j), length=Math.hypot(u-x,v-z);
    if(length>3){
      const dx=(u-x)/length, dz=(v-z)/length;
      let rank=Math.min(28,length);
      if(Number.isFinite(bearing)){
        // Clockwise footprint in map space, +Z south. Prefer a broad
        // parallel facade over a sliver at the corner of a building.
        rank+=120*(-dz*Math.sin(bearing)-dx*Math.cos(bearing));
      }else if(street){
        const gap=street((x+u)/2,(z+v)/2,dx,dz,length,id,false);
        if(isFinite(gap)) rank+=60-gap*1.6;
        if(building.shop==null && length>=5.6 && length<=28 && floors<=9){
          const curb=street((x+u)/2,(z+v)/2,dx,dz,length,id,true);
          if(curb<closest){closest=curb; shop=i;}
        }
      }
      if(rank>score){score=rank; front=i;}
    }
    batch.vertex(p.getX(i),height,p.getY(i),0xc0b6a6);
  }
  for(let i=0;i<index.length;i+=3){
    const a=index[i], b=index[i+1], c=index[i+2];
    batch.indices.push(base+a,base+c,base+b);
    // The mean of all vertices can fall outside an L-shaped apartment.
    // Place equipment inside the largest roof triangle instead.
    const x=p.getX(a), z=p.getY(a);
    const size = (p.getX(b)-x)*(p.getY(c)-z)-(p.getX(c)-x)*(p.getY(b)-z);
    if(size>area){
      area = size;
      anchor = [(x+p.getX(b)+p.getX(c))/3,(z+p.getY(b)+p.getY(c))/3];
    }
  }
  if(style==="house" && area>2){
    // A hip roof, pitched towards the long axis. Restrict the ridge to
    // convex quadrilaterals so valleys never bridge a courtyard.
    const corners=Array.from({length:p.count},(_,i)=>[p.getX(i),p.getY(i)]);
    if(corners.length===4 && corners.every(([x,z],i)=>{
      const [u,v]=corners[(i+1)%4], [r,s]=corners[(i+2)%4];
      return (u-x)*(s-z)-(v-z)*(r-x)<0;
    })){
      const dist=([x,z],[u,v])=>Math.hypot(u-x,v-z);
      if(dist(corners[0],corners[1])>dist(corners[1],corners[2]))corners.push(corners.shift());
      const mid=([x,z],[u,v])=>[(x+u)/2,(z+v)/2];
      const left=mid(corners[0],corners[1]), right=mid(corners[2],corners[3]);
      const peak=height+Math.min(2.1,dist(...corners)*.17);
      const ridge=[mid(left,mid(left,right)),mid(right,mid(left,right))];
      for(let j=0;j<4;j++){
        const [x,z]=corners[j], [u,v]=corners[(j+1)%4];
        const k=batch.positions.length/3;
        batch.vertex(x,height+.04,z,0x984a30);
        batch.vertex(u,height+.04,v,0xb76040);
        for(const t of [(j+1)%4,j]){
          const [a,b]=ridge[t>>1];
          batch.vertex(a,peak,b,0xcc794d);
        }
        batch.indices.push(k,k+1,k+2);
        if(j%2)batch.indices.push(k,k+2,k+3);
      }
    }
  }
  if(shop>=0) front=shop;
  // Match the footprint of the projections in dress(), including which
  // end of an older block has the stack of projecting concrete balconies.
  const pattern=style==="slab" ? (id>.5?1:2) : style==="shutter" ? 3 :
    style==="frame" ? 5 : modern ? 4 : style==="shops" ? 6 : style==="house" ? 7 : 0;
  const profile=floors+(pattern+.05+.9*id)/8;
  let details;
  for(let i=0;i<p.count;i++){
    const j = (i+1)%p.count;
    const x=p.getX(i), z=p.getY(i), endX=p.getX(j), endZ=p.getY(j);
    const length = Math.hypot(endX-x,endZ-z);
    if(length<.01) continue;
    const bays = Math.max(1,Math.round(length/(building.bay || (modern?3.65:3.25))));
    const door = i===front && length>3 ? Math.floor(bays/2) : -1;
    const face=door>=0 ? bays : -1-i;
    const finish=length<2.2 ? -1 : profile;
    batch.quad();
    batch.vertex(x,ground,z,tint,0,0,finish,face);
    batch.vertex(endX,ground,endZ,tint,bays,0,finish,face);
    batch.vertex(endX,height,endZ,tint,bays,floors,finish,face);
    batch.vertex(x,height,z,tint,0,floors,finish,face);
    if(door>=0) details = {x,z,dx:(endX-x)/length,dz:(endZ-z)/length,
      length,bays,door,floors,height,anchor:area>14 && anchor,id,style, garden:Number.isFinite(bearing) || (score>28 && (floors<3 || id>.42)),trim:building.trim,commercial:(building.shop ?? (shop>=0)) && length>4.5};
  }
  roof.dispose();
  return details;
}

// Detail faces use z = -2 for shop windows, -3 for the main sign and -4
// for canvas. At z = -1, w selects plain trim, glass (1), stone (2),
// a projecting sign (3–10), an entrance light (11) or an AC grille (12).
function storefronts(length,id,point,ledge,quad,light){
  const count=Math.min(4,Math.max(1,Math.round(length/6.3)));
  const width=(length-.32)/count, metal=0x38444a;
  for(let i=0;i<count;i++){
    const tile=(Math.floor(id*shops.length)+i*3)%shops.length;
    const a=.16+i*width, b=a+width, mid=(a+b)/2;
    function panel(part,left,right,y,top,d,back=d,repeat=1,paint=0xffffff){
      quad();
      point(left,y,d,paint,0,0,part,tile);
      point(right,y,d,paint,repeat,0,part,tile);
      point(right,top,back,paint,repeat,1,part,tile);
      point(left,top,back,paint,0,1,part,tile);
    }
    const door=mid+(tile%2?1:-1)*width*.18;
    panel(-2,a,b,ground,2.46,.053);
    light(mid,width,tile);
    // Aluminium jambs, transom, kick plates and brass pull.
    for(const u of [a+.05,b-.05,door-.55,door+.55])
      ledge(u,ground,.1,2.34,.125,metal);
    ledge(mid,2.08,width,.065,.135,steel);
    ledge(mid,ground,width,.18,.14,metal);
    ledge(door,ground+.18,1,.12,.115,0x99a5a9);
    ledge(door+.37,.93,.042,.47,.19,0xe1b568,.054);
    for(const [left,right] of [[a,door-.55],[door+.55,b]]){
      const center=(left+right)/2;
      if(right-left>2.3) ledge(center,.26,.055,1.82,.105,metal);
      ledge(center,.26,right-left,.16,.15,stone);
    }
    ledge(mid,2.39,width-.02,.545,.23,metal);
    panel(-3,a+.04,b-.04,2.415,2.91,.243);
    // A narrow square lightbox projects over the canvas on selected shops.
    // Keep both faces readable and within the original clear approach.
    if(tile===3 || (i+Math.floor(id*17))%2===0){
      const u=a+.19;
      ledge(u,2.45,.074,.56,.96,metal,.23);
      for(const side of [-1,1]){
        const s=u+.041*side, near=side>0?.94:.42, far=side>0?.42:.94;
        quad();
        point(s,2.47,near,metal,0,0,-1,3+tile);
        point(s,2.47,far,metal,1,0,-1,3+tile);
        point(s,2.99,far,metal,1,1,-1,3+tile);
        point(s,2.99,near,metal,0,1,-1,3+tile);
      }
    }
    if(tile===3 || tile===5) continue;
    // Short projections keep clear of the street lamps and tree trunks
    // placed along the outside of the pavement by the district importer.
    const depth=.74+.08*(tile%3), stripes=Math.round(width/.44);
    // Sloped canvas with a hanging valance and a shaded underside.
    const paint=shops[tile][2], left=a+.075,right=b-.075;
    for(const [l,r] of [[left,right],[right,left]]){
      panel(-4,l,r,2.24,2.39,depth,.14,stripes,paint);
      panel(-4,l,r,2.113,2.24,depth,depth,stripes,paint);
    }
    for(const u of [left+.045,right-.045])ledge(u,2.196,.042,.041,depth-.012,metal,.11);
  }
}

// Cluster the shrubs along the walls, leaving the lobby and gate open.
// Reuse the tree sprays and a single alpha-tested draw per nearby cell.
function gardenBed(plants,front,ledge,plate,compact){
  const {x,z,dx,dz,length,bays,door,id,floors,style}=front;
  const width=length/bays, entrance=width*(door+.5);
  let seed=Math.floor(id*4294967296);
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const home=floors<3, stone=home?0xd2c5aa:0xc3b398;
  for(const [a,b] of [[.18,entrance-1.3],[entrance+1.3,length-.18]]){
    if(b-a<1.15)continue;
    const center=(a+b)/2,h=home?.94:.56;
    ledge(center,ground,b-a,h,.74,stone,.55);
    ledge(center,ground+h,b-a+.08,.071,.79,0xeee7db,.49);
    for(const end of [a,b])ledge(end,ground,.16,h+.12,.77,stone);
    // Paired utility doors set into the street face of the garden wall.
    if(!compact && a>entrance && b-a>2.1){
      const u=b-.95;
      plate(u,ground+.04,1.47,h-.08,.754,0x5c5a51);
      for(const end of [u-.36,u+.36]){
        plate(end,ground+.06,.70,h-.12,.761,0xb6b1a0);
        for(let k=0;k<5;k++)plate(end,ground+.11+k*.054,.58,.023,.77,0x716d60);
        plate(end,ground+h-.17,.16,.074,.77,0xece9da);
      }
    }
    if(home && rand()<.46){
      for(let k=0;k<5;k++)ledge(center,h+.24+k*.1,b-a,.078,.7,0x535557,.64);
      continue;
    }
    const count=Math.min(18,Math.ceil((b-a)/1.11));
    for(let j=0;j<count;j++){
      const u=a+(j+.5)*(b-a)/count,r=.62+rand()*.41;
      const top=h+.28+rand()*.54+(home?.43:0)+(style==="frame"?.32:0);
      for(let layer=0;layer<(compact?2:4);layer++){
        const theta=(rand()-.5)*1.6, k=plants.p.length/3;
        for(const row of [0,1])for(const side of [-1,1]){
          const s=u+side*r*Math.cos(theta);
          const d=.36+row*.22+side*r*Math.sin(theta)*.52;
          plants.p.push(x+s*dx-d*dz,row?top+.4:h-.32,z+s*dz+d*dx);
          plants.uv.push(side>0?.436:.001,row);
          const tone=row?.84+.33*rand():.34;
          plants.c.push(tone,tone,tone*.87);
        }
        plants.i.push(k,k+1,k+2,k+1,k+3,k+2);
      }
    }
  }
  if(home){
    for(const u of [entrance-.92,entrance+.92])ledge(u,ground,.078,1.43,.61,steel,.54);
    for(let k=0;k<11;k++)ledge(entrance,.23+k*.116,1.81,.098,.63,0x444349,.56);
  }
}

// Local axes run along the entrance facade, up, and out towards the street.
function dress(batch,front,compact,plants,lights) {
  const {x,z,dx,dz,length,bays,door,floors,height,anchor,id,style,trim,commercial}=front;
  function point(u,y,d,color,s,t,part,tile){
    batch.vertex(x+u*dx-d*dz,y,z+u*dz+d*dx,color,s,t,part,tile);
  }
  function plate(center,y,width,h,d,color,fitting=-1){
    const a=center-width/2,b=center+width/2;
    batch.quad();
    point(a,y,d,color,0,0,-1,fitting);point(b,y,d,color,1,0,-1,fitting);
    point(b,y+h,d,color,1,1,-1,fitting);point(a,y+h,d,color,0,1,-1,fitting);
  }
  function ledge(center,y,width,h,depth,color,start=0){
    const a=center-width/2, b=center+width/2, top=y+h;
    const surface=width>.5 && h>.12 && depth>.15 ? 2 : -1;
    function face(u,v,d,s){
      batch.quad();
      point(u,y,d,color,0,0,-1,surface); point(v,y,s,color,0,0,-1,surface);
      point(v,top,s,color,0,0,-1,surface); point(u,top,d,color,0,0,-1,surface);
    }
    face(a,b,depth,depth);
    face(b,b,depth,start);
    face(a,a,start,depth);
    if(start>0) face(b,a,start,start);
    batch.quad();
    point(a,top,depth,color); point(b,top,depth,color); point(b,top,start,color); point(a,top,start,color);
    batch.quad();
    // Occluded inner edge of a projecting slab, interpolated to the lip.
    const inner=depth-start>.5 ? batch.color.setHex(color).multiplyScalar(.42).getHex() : color;
    point(b,y,depth,color); point(a,y,depth,color); point(a,y,start,inner); point(b,y,start,inner);
  }
  const width = length/bays, entrance = width*(door+.5);
  if(commercial) storefronts(length,id,point,ledge,()=>batch.quad(),(mid,width,tile)=>{
    lights.push({x:x+mid*dx,z:z+mid*dz,dx,dz,width,warm:tile%3===0});
  });
  else {
    if(front.garden)gardenBed(plants,front,ledge,plate,compact);
    const accent = trim ?? (floors>2 ? steel : awnings[Math.floor(id*awnings.length)]);
    ledge(entrance,ground+2.54,width*.94,.17,1.12,accent);
    ledge(entrance,ground+2.44,width*.94,.1,1.12,stone,1.04);
    ledge(entrance,ground,width*.88,.095,.48,0xa49d91);
    // Plinth, intercom and a short bank of letter boxes.
    const left = entrance-width*.4, right = length-entrance-width*.4;
    ledge(left/2,ground,left,.22,.065,0x968977);
    ledge(length-right/2,ground,right,.22,.065,0x968977);
    const bell=entrance-width*.404;
    ledge(bell,ground+1.32,.19,.37,.06,steel);
    const lamp=entrance+width*.405;
    ledge(lamp,ground+1.8,.17,.35,.105,steel);
    plate(lamp,ground+1.845,.145,.26,.112,0xffecd2,11);
    if(!compact){
      plate(bell,ground+1.54,.14,.108,.068,0x1c2729);
      for(let i=0;i<3;i++)plate(bell,ground+1.36+i*.051,.11,.028,.068,0xcbc8bb);
      for(const sign of [-1,1])ledge(entrance+sign*width*.343,ground,.088,2.54,.16,accent);
    }
    if(bays>1) for(let i=0;i<3;i++){
      const u=entrance-width*.55,y=ground+.96+i*.165;
      ledge(u,y,.63,.148,.13,0x8e8a82);
      if(!compact){
        plate(u,y+.084,.52,.033,.139,0x343431);
        plate(u-.14,y+.024,.16,.041,.139,0xe7e0cc);
      }
    }
  }
  const edge=trim ?? (style==="frame"?0xbcae98:style==="tower"?0xf4eee4:stone);
  ledge(length/2,height-.23,length,.23,.18,edge);
  const modern=style==="glass" || style==="tower";
  const gallery=style==="shutter";
  // Cast stone sills on the nearest rows of street-facing windows. Keep
  // the profile's height and width in sync with the opening in the shader.
  if(!compact && !gallery && style!=="shops" && style!=="frame"){
    const slab=style==="slab";
    const w=width*(modern?.764:slab?.664:.48);
    const bottom=storey*(modern?.16:slab?.25:.264);
    const covered=slab ? Math.floor(bays*.6) : modern && bays>=2 ? (bays>=5?2:1) : 0;
    for(let i=0;i<Math.min(4,floors);i++){
      for(let j=0;j<bays;j++){
        if(!i && (commercial || j===door))continue;
        if(i && (modern ? j<covered || bays>2 && j>=bays-covered :
          (id>.5?j:bays-1-j)<covered))continue;
        ledge((j+.5)*width,ground+storey*i+bottom-.076,w,.076,.154,edge);
      }
    }
  }
  // Balcony slabs and rails are separate so light shows between supports.
  function balcony(center,y,span,glazed){
    const a=center-span/2, b=center+span/2, d=1.12;
    ledge(center,y,span,.21,d,edge);
    ledge(center,y+.21,span,.13,d-.03,edge,d-.14);
    ledge(center,y+1.08,span,.055,d,steel,d-.09);
    function sheet(u,v,s,t){
      for(const flip of [false,true]){
        // Separate the inner and outer faces so the inner face casting a
        // shadow never stipples the street-facing glass.
        const inset=flip?(glazed?.024:.07):0;
        const side=u===v?(u===a?inset:-inset):0;
        const back=u===v?0:inset;
        const paint=glazed ? 0x596866 : 0xb3a88f;
        const rim=glazed ? 0x9fb1b3 : 0xcfc3ad;
        const surface=glazed?1:2;
        batch.quad();
        point((flip?v:u)+side,y+.32,(flip?t:s)-back,paint,0,0,-1,surface);
        point((flip?u:v)+side,y+.32,(flip?s:t)-back,paint,0,0,-1,surface);
        point((flip?u:v)+side,y+1.08,(flip?s:t)-back,rim,0,0,-1,surface);
        point((flip?v:u)+side,y+1.08,(flip?t:s)-back,rim,0,0,-1,surface);
      }
    }
    sheet(a,b,d-.06,d-.06);
    sheet(a,a,0,d-.06);
    sheet(b,b,d-.06,0);
    if(!compact){
      const count=Math.ceil(span/1.35);
      for(let j=0;j<=count;j++)ledge(a+.04+(span-.08)*j/count,y+.2,.044,.89,d,steel,d-.12);
      if(plants.i.length && (id+y*.61)%1<.44){
        const pos=center+span*((id+y*.17)%1-.5)*.51;
        ledge(pos,y+1.08,.95,.19,1.24,0x945240,.97);
        ledge(pos,y+1.24,.99,.055,1.26,0xc18159,.95);
        // Small, overlapping sprays share the garden's alpha-tested batch.
        for(let j=0;j<4;j++){
          const k=plants.p.length/3, size=.24+.06*Math.sin(j*4+y);
          for(const row of [0,1])for(const sign of [-1,1]){
            const u=pos+(j-1.5)*.22+sign*size;
            const d=1.09+row*.09+.095*sign*(j%2?1:-1);
            plants.p.push(x+u*dx-d*dz,y+1.19+row*size*1.8,z+u*dz+d*dx);
            plants.uv.push(sign>0?.436:.001,row);
            const tone=row?1.05:.31;
            plants.c.push(tone,tone,tone*.86);
          }
          plants.i.push(k,k+1,k+2,k+1,k+3,k+2);
        }
      }
    }
  }
  if(style==="shops"){
    for(let i=1;i<floors;i++)ledge(length/2,ground+storey*i-.09,length,.27,.46,0xbabfc1);
    if(floors>=4){
      ledge(length/2,height-.14,length,.7,.3,0xa3a4a0);
      for(let i=0;i<=bays;i++)ledge(i*width,storey,.15,height-storey,.43,steel);
    }
    return;
  }
  if(style==="frame"){
    // Tabenkin 22. Deep open squares around alternating side balconies.
    const unit=length/6;
    for(let j=0;j<=6;j++){
      const skip=Math.abs(j-3)===2;
      const u=.19+(length-.38)*j/6;
      const bottom=ground+(Math.abs(u-entrance)<width*.32+.19 ? storey : 0);
      const top=height-(skip?storey:0);
      if(top>bottom)ledge(u,bottom,.38,top-bottom,1.49,edge,1.04);
    }
    for(let k=1;k<=floors;k++){
      const y=ground+k*storey;
      ledge(length/2,y-.31,k===floors?2*unit:length,.31,1.49,edge,1.02);
      if(k<floors) balcony((k%2?1:5)*unit,y,2*unit,false);
    }
  }else if(bays>=2 && modern){
    const span=width*(bays>=5?1.72:.9);
    const centers=bays>=3 ? [span/2,length-span/2] : [span/2];
    for(const center of centers){
      for(let i=1;i<floors;i++) balcony(center,ground+storey*i,span,true);
      for(const u of [center-span/2+.105,center+span/2-.105])
        ledge(u,commercial?storey:ground,.21,height-(commercial?storey:ground),1.15,edge,.88);
      ledge(center,height-.23,span,.23,1.17,edge);
    }
    if(style==="tower")ledge(entrance,storey,width*.16,height-storey+.86,.2,steel);
  }else if(style==="slab" && bays>=2){
    const span=width*Math.max(1,Math.floor(bays*.6));
    for(let i=1;i<floors;i++){
      const y=ground+storey*i;
      ledge(length/2,y-.12,length,.22,.24,edge);
      balcony(id>.5?span/2:length-span/2,y,span,false);
    }
  }else if(gallery){
    // Long shuttered galleries, narrow metal uprights and a service pipe.
    const top=height-ground-storey;
    if(top>0){
      for(let j=0;j<=bays;j++)ledge(.05+(length-.1)*j/bays,ground+storey,.098,top,.19,edge);
      for(let i=1;i<floors;i++){
        const y=ground+i*storey;
        ledge(length/2,y+.48,length,.14,.25,edge);
        ledge(length/2,y+2.46,length,.16,.21,edge);
      }
      ledge(length-.24,ground,.084,height-ground,.28,0xa69f8c,.18);
    }
  }else if(trim){
    ledge(entrance,ground+storey-.12,width,.22,.38,trim);
    ledge(entrance+width*.46,ground,.22,height+.45,.29,trim);
  }
  // Split-system condensers below window sills, with inset grilles.
  if(!modern && !compact && bays>1 && style!=="frame"){
    for(let i=1;i<floors;i++){
      if((id*7+i*.38)%1>.52)continue;
      // Mount on the exposed end, clear of the stack of balconies.
      const u=width*(id>.5?bays-.64:.64),y=ground+storey*i+.07;
      ledge(u,y,.8,.42,.39,0xd5d0c3);
      plate(u,y+.02,.77,.38,.401,0xf3eee5,12);
    }
  }
  if(style==="house")return;
  if(!anchor || floors<2) return;
  // Horizontal white solar tank and a south-facing sloped collector.
  const [cx,cz] = anchor;
  const tank = (i,end)=>{
    const angle=i*Math.PI/4;
    batch.vertex(cx+end,height+1.16+.32*Math.cos(angle),cz-.55+.32*Math.sin(angle),0xf5f3e8);
  };
  for(let i=0;i<8;i++){
    batch.quad();
    tank(i,-.72); tank(i+1,-.72); tank(i+1,.72); tank(i,.72);
  }
  for(const side of [-1,1]){
    const base = batch.positions.length/3;
    for(let i=0;i<8;i++) tank(i*side,.72*side);
    for(let i=1;i<7;i++) batch.indices.push(base,base+i,base+i+1);
  }
  batch.quad();
  for(const [u,v] of [[-.6,1],[.6,1],[.6,0],[-.6,0]])
    batch.vertex(cx+u,height+.99-v*.93,cz-.39+v*1.42,0x263f52);
}

export function districtBlocks(scene,buildings,compact,roads=[],finish=null,storefrontLights) {
  const street=roads.length ? streetFrontage(roads,buildings) : null;
  const cells = new Map(), size = 76;
  const night={value:false}, sunset={value:false}, overcast={value:false};
  const lighting={night,sunset,overcast,compact,finish,glassMap:{value:null}};
  const material = apartments(lighting);
  let retail, leaves;
  for(const building of buildings){
    const {points} = building;
    if(points.length<3) continue;
    let x=0,z=0;
    for(const p of points){ x+=p[0]; z+=p[1]; }
    const key = Math.floor(x/points.length/size)+","+Math.floor(z/points.length/size);
    if(!cells.has(key)) cells.set(key,{items:[],left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity});
    const cell = cells.get(key);
    cell.items.push(building);
    for(const [u,v] of points){
      cell.left=Math.min(cell.left,u); cell.right=Math.max(cell.right,u);
      cell.top=Math.min(cell.top,v); cell.bottom=Math.max(cell.bottom,v);
    }
  }
  const range = compact ? 180 : 280, close = compact ? 42 : 85;
  let lastX=Infinity, lastZ=Infinity;
  function unload(cell,key){
    scene.remove(cell[key]);
    cell[key].geometry.dispose();
    cell[key]=null;
  }
  return function update({x,z},afterDark){
    night.value=!!afterDark;
    sunset.value=!!scene.userData.sunset;
    overcast.value=scene.fog?.density>.009;
    if((x-lastX)**2+(z-lastZ)**2<16) return;
    lastX=x; lastZ=z;
    for(const cell of cells.values()){
      const distance = Math.max(cell.left-x,0,x-cell.right)**2+Math.max(cell.top-z,0,z-cell.bottom)**2;
      if(!cell.block && distance<range*range){
        const batch = new Batch();
        cell.fronts = cell.items.map(item=>shell(batch,item,street)).filter(Boolean);
        cell.block = batch.mesh(material);
        cell.block.layers.enable(1);
        scene.add(cell.block);
      }
      if(!cell.detail && distance<close*close && cell.fronts.length){
        const batch = new Batch();
        const plants={p:[],uv:[],c:[],i:[]};
        cell.lights=[];
        for(const front of cell.fronts) dress(batch,front,compact,plants,cell.lights);
        for(const light of cell.lights)storefrontLights?.add(light);
        if(plants.i.length){
          leaves ??= new Standard({map:treeAtlas(),roughness:.91,alphaTest:.31,vertexColors:true,side:DoubleSide});
          const g=new Geometry();
          g.setAttribute("position",new FloatAttribute(plants.p,3));
          g.setAttribute("color",new FloatAttribute(plants.c,3));
          g.setAttribute("uv",new FloatAttribute(plants.uv,2));
          g.setIndex(plants.i);
          g.computeVertexNormals();
          cell.garden=new Mesh(g,leaves);
          cell.garden.receiveShadow=true;
          cell.garden.castShadow=!compact;
          scene.add(cell.garden);
        }
        const shopsHere=cell.fronts.some(front=>front.commercial);
        if(shopsHere && !retail) retail=apartments(lighting,true);
        cell.detail = batch.mesh(shopsHere?retail:material);
        scene.add(cell.detail);
      }
      // Keep a buffer so moving back and forth across a boundary is cheap.
      if(cell.detail && distance>(close+24)**2){
        for(const light of cell.lights)storefrontLights?.delete(light);
        cell.lights=null;
        unload(cell,"detail");
        if(cell.garden)unload(cell,"garden");
      }
      if(cell.block && distance>(range+40)**2){
        unload(cell,"block");
        cell.fronts=null;
      }
    }
  };
}
