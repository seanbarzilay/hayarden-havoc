// One early return per nearby facade. Project onto the wall rather than
// its centre so long shop fronts reflect the bark at the right distance.
export function barkReturns(blocks, position, right) {
  const returns=[];
  for(const building of blocks){
    if(building.razed)continue;
    const points=building.points;
    let d2=32**2,pan=0;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const dx=points[i][0]-position.x,dz=points[i][1]-position.z;
      const vx=points[j][0]-points[i][0],vz=points[j][1]-points[i][1];
      const t=Math.max(0,Math.min(1,-(vx*dx+vz*dz)/(vx*vx+vz*vz||1)));
      const x=dx+t*vx,z=dz+t*vz,dist=x*x+z*z;
      if(dist<d2){
        d2=dist;
        pan=(x*right.x+z*right.z)/Math.max(.1,Math.sqrt(dist));
      }
    }
    if(d2<1||d2>=32**2)continue;
    const d=Math.sqrt(d2);
    returns.push({delay:2*d/343,pan:pan*.86,level:.31*(1-d/32)/(1+d*.12)});
  }
  returns.sort((a,b)=>a.delay-b.delay);
  return returns.slice(0,3);
}

export function barkBus(ctx,master,walls,position,camera){
  const m=camera.matrixWorld.elements;
  const echoes=barkReturns(walls,position,{x:m[0],z:m[2]});
  if(!echoes.length)return master;
  const input=ctx.createGain();
  input.connect(master);
  for(const echo of echoes){
    const delay=ctx.createDelay(.2),filter=ctx.createBiquadFilter(),volume=ctx.createGain();
    delay.delayTime.value=echo.delay;
    filter.frequency.value=2450-echo.delay*7200;
    volume.gain.value=echo.level;
    input.connect(delay).connect(filter).connect(volume);
    if(ctx.createStereoPanner){
      const pan=ctx.createStereoPanner();
      pan.pan.value=echo.pan;
      volume.connect(pan).connect(master);
    }else volume.connect(master);
  }
  return input;
}
