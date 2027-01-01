// One target can cross stream cells, material batches and LODs. Keep damage
// on the owner and retain only the missing index data on loaded geometry.
const kinds = ["prop","post","tree","building","shrub"], health = [1,1,2,5,1];
const cell = x => Math.floor(x/8);
const clamp = (x,lo,hi) => Math.max(lo,Math.min(x,hi));

export function createDemolition(rows,{street,state},buildings,refreshShade) {
  const grid = new Map(), links = new Map(), loaded = new Map();
  const damaged = new Map(), gone = new Set();
  const offset = id => 5*(id-1);
  function link(id,object) {
    if (!links.has(id)) links.set(id,[]);
    links.get(id).push(object);
  }
  for (let k=0; k<rows.length; k+=5) {
    const x=rows[k], z=rows[k+1], dx=rows[k+2], dz=rows[k+3], id=1+k/5;
    for (let i=cell(x-dx); i<=cell(x+dx); i++) for (let j=cell(z-dz); j<=cell(z+dz); j++) {
      const key = i*4096+j;
      if (!grid.has(key)) grid.set(key,[]);
      grid.get(key).push(id);
    }
    if (rows[k+4]===3) {
      link(id,buildings[id-1].points);
      link(id,state.blockCasters[id-1]);
    }
  }
  for (const crown of state.crownCasters) if (crown.owner) link(crown.owner,crown);
  street.world.traverse(node => {
    if (node.userData.damageId) link(node.userData.damageId,node);
  });

  function nearby(x,z,radius,visit) {
    const seen = new Set();
    for (let i=cell(x-radius); i<=cell(x+radius); i++) for (let j=cell(z-radius); j<=cell(z+radius); j++) {
      const ids = grid.get(i*4096+j);
      if (!ids) continue;
      for (const id of ids) {
        if (seen.has(id) || gone.has(id)) continue;
        seen.add(id);
        const k=offset(id), dx=rows[k+2], dz=rows[k+3];
        const u=rows[k], v=rows[k+1];
        const gapX=Math.max(0,Math.abs(u-x)-dx), gapZ=Math.max(0,Math.abs(v-z)-dz);
        if (gapX*gapX+gapZ*gapZ<=radius*radius) visit(id,u,v,rows[k+4],gapX*gapX+gapZ*gapZ);
      }
    }
  }
  // Some shapes carry several circles (rails, benches). Link the exact
  // references that are also in the cached player and pedestrian grids.
  // Some dynamic props reserve a spot in both obstacle lists. The live prop
  // already owns damage and reset, so bind those circles to its hit flag.
  const positionKey = ({x,z}) => Math.round(x*100)+","+Math.round(z*100);
  const mobile = new Map(street.props.map(prop=>[positionKey(prop.object.position),prop]));
  function associate(post) {
    const prop=mobile.get(positionKey(post));
    if (prop) { post.mobile=prop; return; }
    let nearest, best=Infinity;
    nearby(post.x,post.z,Math.min(.7,post.radius+.15),(id,x,z,type,gap) => {
      if (type===3) return;
      const cost=gap*100 + (x-post.x)**2+(z-post.z)**2;
      if (cost<best) { best=cost; nearest=id; }
    });
    if (nearest) link(nearest,post);
  }
  state.roadsidePosts.forEach(associate);
  street.footObstacles.forEach(associate);

  function hide(index,saved,start,count) {
    saved.push([start,index.array.slice(start,start+count)]);
    index.array.fill(0,start,start+count);
    index.addUpdateRange(start,count);
    index.needsUpdate=true;
  }
  function attach(index,spans) {
    const saved=[];
    loaded.set(index,{spans,saved});
    if (gone.size) for (let i=0; i<spans.length; i+=3)
      if (gone.has(spans[i])) hide(index,saved,spans[i+1],spans[i+2]);
  }
  function mark(id,broken) {
    for (const object of links.get(id) || []) {
      if (object.isObject3D) object.visible=!broken;
      else object.razed=broken;
    }
  }
  function hit(x,z,radius,force=1,onBreak,onChip) {
    let count=0, shade=false;
    const newlyBroken=new Set();
    nearby(x,z,radius,(id,u,v,type) => {
      // Buildings have concave and diagonal outlines. Strike an actual wall,
      // and send debris from that contact rather than the middle of the lot.
      if (type===3) {
        const points=buildings[id-1].points;
        let best=Infinity;
        for (let i=0,j=points.length-1; i<points.length; j=i++) {
          const [a,b]=points[j], dx=points[i][0]-a, dz=points[i][1]-b;
          const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
          const px=a+t*dx, pz=b+t*dz, d=(x-px)**2+(z-pz)**2;
          if (d<best) { best=d; u=px; v=pz; }
        }
        if (best>radius*radius) return;
      }
      const value=(damaged.get(id)||0)+force;
      damaged.set(id,value);
      count++;
      if (value<health[type]) { onChip?.(u,v,kinds[type]); return; }
      gone.add(id);
      newlyBroken.add(id);
      mark(id,true);
      if (type===2 || type===3) shade=true;
      onBreak?.(u,v,kinds[type]);
    });
    if (newlyBroken.size) for (const [index,{spans,saved}] of loaded) {
      for (let i=0; i<spans.length; i+=3) {
        if (newlyBroken.has(spans[i])) hide(index,saved,spans[i+1],spans[i+2]);
      }
    }
    if (shade) refreshShade();
    return count;
  }
  function reset() {
    let shade=false;
    for (const id of gone) {
      mark(id,false);
      if (rows[offset(id)+4]===2 || rows[offset(id)+4]===3) shade=true;
    }
    for (const [index,{saved}] of loaded) {
      for (const [start,values] of saved) {
        index.array.set(values,start);
        index.addUpdateRange(start,values.length);
        index.needsUpdate=true;
      }
      saved.length=0;
    }
    damaged.clear();
    gone.clear();
    if (shade) refreshShade();
  }
  return { attach, detach:index=>loaded.delete(index), hit, reset, destroyed: id=>gone.has(id) };
}
