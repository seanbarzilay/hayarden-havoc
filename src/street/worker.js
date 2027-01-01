// Downloads street packs and expands placements into merged vertex buffers.
import { paintSky } from "../sky.js";
import { flags, openPack, strides } from "./pack.js";

const packs = new Map();
function load(name) {
  if (!packs.has(name)) packs.set(name, openPack(name + ".pack").then(pack => {
    const { library } = pack.head, streams = {};
    for (const key in library) streams[key] = pack.view(library[key]);
    const cursor = Object.fromEntries(Object.keys(strides).map(key => [key, 0]));
    const take = (key, count) => {
      const array = streams[key].subarray(cursor[key], cursor[key] += count), stride = strides[key];
      if (key !== "wide") for (let j = stride; j < count; j++) array[j] += array[j - stride];
      return array;
    };
    const { info, bounds } = streams, shapes = [];
    let bound = 0;
    for (let j = 0; j < info.length; j += 3) {
      const n = info[j], has = Object.fromEntries(flags.map((key, bit) => [key, info[j + 2] >> bit & 1]));
      const range = count => bounds.subarray(bound, bound += count);
      shapes.push({
        n, p: has.p && range(6), uvRange: has.uv && range(3), sphere: has.sphere && range(4),
        position: take(has.wide ? "wide" : "position", n * 3), normal: take("normal", n * 3),
        uv: has.uv && take("uv", n * 2), color: has.c && take("color", n * 3), palette: has.palette && take("palette", n),
        joint: has.sphere && take("joint", n * 4), weight: has.sphere && take("weight", n * 4),
        index: take(has.long ? "index32" : "index", info[j + 1])
      });
    }
    return { ...pack, shapes };
  }));
  return packs.get(name);
}
function point(shape, j, out) {
  const { position, p } = shape;
  for (let k = 0; k < 3; k++) out[k] = p ? p[k] + position[3 * j + k] * p[3 + k] : position[3 * j + k];
}

function single(shape) {
  const { n } = shape, v = [0, 0, 0], out = { position: new Float32Array(n * 3), normal: new Int8Array(n * 4), index: shape.index.slice() };
  for (let j = 0; j < n; j++) {
    point(shape, j, v);
    out.position.set(v, j * 3);
    for (let k = 0; k < 3; k++) out.normal[4 * j + k] = shape.normal[3 * j + k];
  }
  if (shape.uv) out.uv = Float32Array.from(shape.uv, (value, j) => shape.uvRange[j & 1] + value * shape.uvRange[2]);
  if (shape.color) out.color = Float32Array.from(shape.color, value => value / 32768);
  for (const key of ["palette", "joint", "weight"]) if (shape[key]) out[key] = shape[key].slice();
  return out;
}

function merge({ head, view, shapes }, run, { uv: needsUV, blended }) {
  const [first, length] = head.runs[run], total = head.count;
  const shape = view(head.shape), tint = view(head.tint), place = view(head.place), scale = view(head.scale), basis = view(head.basis);
  const leaves = view(head.leaves), outward = new Map();
  for (let j = 0; j < leaves.length; j += 4) if (leaves[j] >= first && leaves[j] < first + length) outward.set(leaves[j], leaves.subarray(j + 1, j + 4));
  let vertices = 0, indices = 0, colored = false;
  for (let j = first; j < first + length; j++) {
    const s = shapes[shape[j]];
    vertices += s.n; indices += s.index.length; colored ||= !!s.color;
  }
  const out = { position: new Float32Array(vertices * 3), normal: new Int8Array(vertices * 4),
    index: new (vertices > 65535 ? Uint32Array : Uint16Array)(indices) };
  if (needsUV) out.uv = new Float32Array(vertices * 2);
  if (colored) out.color = new Float32Array(vertices * 3);
  if (blended) out.palette = new Uint16Array(vertices);
  const v = [0, 0, 0], m = new Float64Array(9), c = new Float64Array(9);
  // Placements are sorted by owner. Retain each object's contiguous
  // triangle range without an extra draw call or per-vertex attribute.
  const owners = head.owners && view(head.owners), spans = [];
  let at = 0, next = 0;
  for (let j = first; j < first + length; j++) {
    const s = shapes[shape[j]], size = scale[j] / 32767;
    if (owners?.[j]) {
      if (j === first || owners[j-1] !== owners[j]) spans.push(owners[j],next,0);
      spans[spans.length-1] += s.index.length;
    }
    for (let k = 0; k < 9; k++) m[k] = basis[k * total + j] * size;
    const x = place[j], y = place[total + j], z = place[2 * total + j], leaf = outward.get(j);
    // Cofactors give the normal matrix without an inverse. Mirrored parts flip the winding.
    c[0] = m[4]*m[8]-m[5]*m[7]; c[1] = m[5]*m[6]-m[3]*m[8]; c[2] = m[3]*m[7]-m[4]*m[6];
    c[3] = m[7]*m[2]-m[8]*m[1]; c[4] = m[8]*m[0]-m[6]*m[2]; c[5] = m[6]*m[1]-m[7]*m[0];
    c[6] = m[1]*m[5]-m[2]*m[4]; c[7] = m[2]*m[3]-m[0]*m[5]; c[8] = m[0]*m[4]-m[1]*m[3];
    const flip = m[0]*c[0]+m[1]*c[1]+m[2]*c[2] < 0, sign = flip ? -1 : 1;
    for (let i = 0; i < s.n; i++) {
      point(s, i, v);
      const a = at + i;
      const px = m[0]*v[0]+m[3]*v[1]+m[6]*v[2], py = m[1]*v[0]+m[4]*v[1]+m[7]*v[2], pz = m[2]*v[0]+m[5]*v[1]+m[8]*v[2];
      out.position[3*a] = px + x; out.position[3*a+1] = py + y; out.position[3*a+2] = pz + z;
      let nx, ny, nz;
      if (leaf) { nx = px*1.55+leaf[0]; ny = py*1.55+leaf[1]; nz = pz*1.55+leaf[2]; } else {
        const a = s.normal[3*i], b = s.normal[3*i+1], d = s.normal[3*i+2];
        nx = sign*(c[0]*a+c[3]*b+c[6]*d); ny = sign*(c[1]*a+c[4]*b+c[7]*d); nz = sign*(c[2]*a+c[5]*b+c[8]*d);
      }
      const norm = 127 / (Math.sqrt(nx*nx+ny*ny+nz*nz) || 1);
      out.normal[4*a] = nx*norm; out.normal[4*a+1] = ny*norm; out.normal[4*a+2] = nz*norm;
      if (needsUV && s.uv) for (let k = 0; k < 2; k++) out.uv[2*a+k] = s.uvRange[k] + s.uv[2*i+k] * s.uvRange[2];
      if (colored) for (let k = 0; k < 3; k++) out.color[3*a+k] = s.color ? s.color[3*i+k] / 32768 : 1;
    }
    if (blended) out.palette.fill(tint[j], at, at + s.n);
    for (let i = 0; i < s.index.length; i += 3) {
      out.index[next++] = at + s.index[i];
      out.index[next++] = at + s.index[i + (flip ? 2 : 1)];
      out.index[next++] = at + s.index[i + (flip ? 1 : 2)];
    }
    at += s.n;
  }
  out.spans = Uint32Array.from(spans);
  return out;
}

async function answer({ sky, pack, run, group }) {
  if (sky) {
    const result = paintSky(sky);
    return { result, buffers: [result.visible.buffer, result.radiance.buffer] };
  }
  const loaded = await load(pack);
  const result = group ? [merge(loaded, run, group)] : loaded.shapes.map(single);
  const buffers = result.flatMap(shape => Object.values(shape).map(array => array.buffer));
  if (!group) {
    packs.delete(pack);
    loaded.shapes.forEach(({ sphere }, j) => { result[j].sphere = sphere; });
  }
  return { result, buffers };
}
onmessage = async ({ data: { id, ...request } }) => {
  try {
    const { result, buffers } = await answer(request);
    postMessage({ id, result }, buffers);
  } catch (error) {
    postMessage({ id, error });
  }
};
