// Render the same street outlines at three scales. The compass keeps a small
// overscan, so a moving dog only needs a sub-pixel crop until the next block.
// The much larger city sheet is allocated on first use of the paused atlas.
export function streetLayers({roads, parks, reserve, park, bosses, buildings, foot, size, width, height, ox, oz}) {
  const scale = Math.min(1.25, 3200/Math.max(width,height));
  const half = 52, pixels = size/(2*half), margin = 32;
  const local = document.createElement("canvas");
  local.width = local.height = Math.ceil(2*(half+margin)*pixels);
  const pen = local.getContext("2d", {alpha:false});
  let sheet, cx = Infinity, cz = Infinity;

  function outline(points, pad = 0) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x,z] of points) {
      x0 = Math.min(x0,x); z0 = Math.min(z0,z);
      x1 = Math.max(x1,x); z1 = Math.max(z1,z);
    }
    return {points, x0:x0-pad,z0:z0-pad,x1:x1+pad,z1:z1+pad};
  }
  const ground = [];
  const area = (points,color) => ground.push({...outline(points), color});
  for (const polygon of parks) area(polygon,"#34684d");
  area(reserve.boundary,"#787440");
  for (const e of reserve.exhibits) area(e.points,e.sand?"#a88757":"#516842");
  for (const lake of reserve.lakes) area(lake,"#367f98");
  area(park.lake,"#367f98");
  for (const island of park.islands) area(island,"#34684d");
  const roofs = buildings.map(({points,levels,floors})=>({...outline(points,1.5), tall:(levels??floors)>=6}));
  const streets = roads.map(way=>{
    const path = foot(way), major = ["tertiary","secondary","primary"].includes(way.kind);
    const width = path?2.1:Math.max(4, Math.min(16, way.width||(major?7.1:5.8)));
    return {...outline(way.points,width*.5+2), width, path, major};
  });
  function paint(ctx,left,top,w,h,detail) {
    const visible = a => a.x1>=left && a.z1>=top && a.x0<=left+w && a.z0<=top+h;
    function line(points,closed=false) {
      ctx.beginPath();
      for (const [x,z] of points) ctx.lineTo(x,z);
      if (closed) ctx.closePath();
    }
    ctx.save();
    ctx.fillStyle="#203536";ctx.fillRect(left,top,w,h);
    ctx.lineJoin=ctx.lineCap="round";
    for (const a of ground) if (visible(a)) {
      line(a.points,true);ctx.fillStyle=a.color;ctx.fill();
      if (detail) {
        ctx.lineWidth=.72;ctx.strokeStyle="#142c3155";ctx.stroke();
        if (a.color==="#367f98") {
          ctx.save();ctx.clip();ctx.lineWidth=5;ctx.strokeStyle="#6eb8c577";ctx.stroke();ctx.restore();
        }
      }
    }
    for (const {x,z,r,street} of bosses) {
      if (street) {
        line([[x,z],street]);ctx.strokeStyle="#92ac8f";ctx.lineWidth=3.7;ctx.stroke();
      }
      ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);
      ctx.fillStyle="#674b33";ctx.fill();ctx.strokeStyle="#ffcb81";ctx.lineWidth=detail?.95:2;ctx.stroke();
    }
    if (detail) {
      ctx.beginPath();ctx.lineWidth=.24;ctx.strokeStyle="#f7ffe913";
      for(let x=Math.ceil(left/20)*20;x<=left+w;x+=20){ctx.moveTo(x,top);ctx.lineTo(x,top+h);}
      for(let z=Math.ceil(top/20)*20;z<=top+h;z+=20){ctx.moveTo(left,z);ctx.lineTo(left+w,z);}
      ctx.stroke();
    }
    for (const a of roofs) if (visible(a)) {
      if (detail) {
        const d=a.tall?1.36:.76;
        ctx.save();ctx.translate(d,d);line(a.points,true);ctx.fillStyle="#081d23";ctx.fill();ctx.restore();
      }
      line(a.points,true);ctx.fillStyle=a.tall?"#59716e":"#425b58";ctx.fill();
      ctx.strokeStyle=detail?"#78908a":"#152d2e";ctx.lineWidth=detail?.36:.95;ctx.stroke();
    }
    const nearby = streets.filter(visible);
    for(const edge of [true,false]) for (const road of nearby) {
      line(road.points);
      ctx.strokeStyle=edge?"#142a2c":road.path?"#91b296":road.major?"#e1cda1":"#a6bbb2";
      ctx.lineWidth=road.width+(edge?(detail?1.38:2.25):0);
      ctx.stroke();
    }
    if (detail) {
      ctx.setLineDash([2.5,2]);ctx.lineWidth=.4;ctx.strokeStyle="#5f726888";
      for (const road of nearby) if (road.width>=6) {line(road.points);ctx.stroke();}
      ctx.setLineDash([]);
    }
    ctx.fillStyle="#73998a";
    line([[-124,-277],[-104.5,-275],[-108.5,-240.5],[-127.7,-242.8]],true);ctx.fill();
    ctx.strokeStyle="#d7e6cb";ctx.lineWidth=.8;ctx.stroke();
    ctx.beginPath();ctx.arc(-116,-259,3,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }

  return {
    compass(ctx,x,z) {
      if (Math.abs(cx-x)>margin || Math.abs(cz-z)>margin) {
        cx=x;cz=z;
        const left=cx-half-margin,top=cz-half-margin;
        pen.setTransform(pixels,0,0,pixels,-left*pixels,-top*pixels);
        paint(pen,left,top,local.width/pixels,local.height/pixels,true);
      }
      ctx.drawImage(local,(x-cx+margin)*pixels,(z-cz+margin)*pixels,size,size,0,0,size,size);
    },
    atlas(ctx,left,top,level,w,h) {
      // Trace streets at the display resolution when zooming past the full sheet.
      if (w*level*ctx.getTransform().a>width*scale) {
        ctx.save();
        ctx.scale(w*level/width,h*level/height);ctx.translate(-left,-top);
        paint(ctx,left,top,width/level,height/level,true);
        ctx.restore();
        return;
      }
      if (!sheet) {
        sheet=document.createElement("canvas");
        sheet.width=Math.ceil(width*scale);sheet.height=Math.ceil(height*scale);
        const brush=sheet.getContext("2d",{alpha:false});
        brush.scale(scale,scale);brush.translate(ox,oz);
        paint(brush,-ox,-oz,width,height,false);
      }
      ctx.imageSmoothingQuality="high";
      ctx.drawImage(sheet,(left+ox)*scale,(top+oz)*scale,width*scale/level,height*scale/level,0,0,w,h);
    }
  };
}

// Work in screen coordinates so short segments never get type squeezed
// along them. Street names give way to destinations, pins and the player.
export function streetNames(ctx, roads, px, py, w, h, labels, markers, font) {
  const taken=labels.map(([x,y,r])=>[x,y-font*.37,r,font*.69]);
  for (const [x,y,r] of markers) taken.push([x,y,r+3,r+3]);
  const runs=[], seen=new Set();
  for(const road of roads) {
    if(px(road.right)<0 || px(road.left)>w || py(road.bottom)<0 || py(road.top)>h) continue;
    for (let j=1;j<road.points.length;j++) {
      const [x,z]=road.points[j-1], [u,v]=road.points[j];
      const a=px(x), b=py(z), dx=px(u)-a, dy=py(v)-b;
      const length=Math.hypot(dx,dy);
      if (length<38) continue;
      // Clip to what is actually visible when panning along a long road.
      let lo=0,hi=1;
      for (const [p,d,max] of [[a,dx,w],[b,dy,h]]) {
        if (!d) {
          if (p<0 || p>max) hi=0;
        } else {
          lo=Math.max(lo,((d>0?0:max)-p)/d);
          hi=Math.min(hi,((d>0?max:0)-p)/d);
        }
      }
      if ((hi-lo)*length<38)continue;
      const sign=dx<0||(!dx && dy>0)?-1:1;
      runs.push({name:road.name, x:a+dx*lo,y:b+dy*lo,dx:dx*(hi-lo),dy:dy*(hi-lo),
        angle:Math.atan2(sign*dy,sign*dx),width:(hi-lo)*length});
    }
  }
  ctx.save();
  ctx.lineJoin="round";ctx.lineWidth=2.5;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.font="600 "+(font-1)+"px system-ui";
  ctx.strokeStyle="#edf3dddf";ctx.fillStyle="#253d40";
  for (const run of runs.sort((a,b)=>b.width-a.width)) {
    const {name,angle,width}=run;
    if(seen.has(name))continue;
    const half=ctx.measureText(name).width*.5+6;
    if(half*2>width)continue;
    const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
    const rx=half*c+font*.62*s,ry=half*s+font*.62*c;
    for (const t of [.5,.25,.75]) {
      if (Math.min(t,1-t)*width<half) continue;
      const x=run.x+run.dx*t, y=run.y+run.dy*t;
      if (x<rx+4 || x>w-rx-4 || y<ry+4 || y>h-ry-4) continue;
      if (taken.some(([u,v,r,q])=>Math.abs(x-u)<rx+r+3 && Math.abs(y-v)<ry+q+3)) continue;
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      ctx.strokeText(name,0,0);ctx.fillText(name,0,0);
      ctx.restore();
      taken.push([x,y,rx,ry]);seen.add(name);
      break;
    }
  }
  ctx.restore();
}
