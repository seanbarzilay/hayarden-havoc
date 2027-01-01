// Downloads street packs and expands placements into merged vertex buffers.
import { paintSky } from "../sky.js";
import { download, flags, openPack } from "./pack.js";

// Packs unpack to many times their download, so only the latest stay. The browser cache holds the rest.
const packs = new Map(), kept = 10;
function load(name) {
  const loading = packs.get(name) ?? openPack(name).then(pack => {
    const streams = {}, { library, runs, ...placement } = pack.head, cursor = {};
    for (const source of [library, placement]) for (const key in source) streams[key] = pack.view(source[key]);
    const take = (key, count) => streams[key].subarray(cursor[key] ?? 0, cursor[key] = (cursor[key] ?? 0) + count);
    const { info } = streams, shapes = [];
    for (let j = 0; j < info.length; j += 4) {
      const n = info[j], has = Object.fromEntries(flags.map((key, bit) => [key, info[j + 3] >> bit & 1]));
      shapes.push({
        n, step: 2 ** -info[j + 2], sphere: has.sphere && take("spheres", 4),
        position: take("position", n * 3), normal: take("normal", n * 3), index: take("index", info[j + 1]),
        uv: has.uv && take("uv", n * 2), color: has.color && take("color", n * 3), palette: has.palette && take("palette", n),
        joint: has.sphere && take("joint", n * 4), weight: has.sphere && take("weight", n * 4)
      });
    }
    return { runs, shapes, ...placement.shape && { ...streams, ...locate(streams.kind) } };
  });
  packs.delete(name);
  packs.set(name, loading);
  for (const old of packs.keys()) { if (packs.size <= kept) break; packs.delete(old); }
  return loading;
}
// Where each part's pose and crown start in their streams.
function locate(kind) {
  const poseAt = new Uint32Array(kind.length), crownAt = new Uint32Array(kind.length);
  let rigid = 0, full = 0, crowns = 0;
  kind.forEach((bits, j) => {
    poseAt[j] = bits & 4 ? full++ : rigid++;
    crownAt[j] = bits & 8 ? crowns++ : 0;
  });
  return { poseAt, crownAt };
}
const indices = (source, vertices) => new (vertices > 65535 ? Uint32Array : Uint16Array)(source);

function single({ n, step, position, normal, index, uv, color, palette, joint, weight, sphere }) {
  const out = { position: Float32Array.from(position, value => value * step), normal: new Int8Array(n * 4), index: indices(index, n) };
  for (let j = 0; j < n * 3; j++) out.normal[4 * Math.floor(j / 3) + j % 3] = normal[j];
  if (uv) out.uv = Float32Array.from(uv, value => value / 2048);
  if (color) out.color = Float32Array.from(color, value => (value / 1024) ** 2);
  if (palette) out.palette = Uint16Array.from(palette);
  if (joint) Object.assign(out, { joint: Uint8Array.from(joint), weight: Uint8Array.from(weight), sphere: sphere.slice() });
  return out;
}

const bits = new Int32Array(1), float = new Float32Array(bits.buffer);
const grow = value => { bits[0] = value * 2048; return float[0]; };
// Writes a part's turn and size as the three columns of a matrix.
function pose({ kind, poseAt, turn, size, full }, j, m) {
  const at = poseAt[j];
  if (kind[j] & 4) { for (let k = 0; k < 9; k++) m[k] = grow(full[9 * at + k]); return; }
  const q = [0, 0, 0, 0], largest = kind[j] & 3;
  let rest = 1;
  for (let k = 0, next = 3 * at; k < 4; k++) if (k !== largest) { q[k] = turn[next++] / 32767; rest -= q[k] * q[k]; }
  q[largest] = Math.sqrt(Math.max(0, rest));
  const [x, y, z, w] = q, a = grow(size[3 * at]), b = grow(size[3 * at + 1]), c = grow(size[3 * at + 2]);
  m[0] = (1 - 2 * (y * y + z * z)) * a; m[1] = 2 * (x * y + z * w) * a; m[2] = 2 * (x * z - y * w) * a;
  m[3] = 2 * (x * y - z * w) * b; m[4] = (1 - 2 * (x * x + z * z)) * b; m[5] = 2 * (y * z + x * w) * b;
  m[6] = 2 * (x * z + y * w) * c; m[7] = 2 * (y * z - x * w) * c; m[8] = (1 - 2 * (x * x + y * y)) * c;
}

function merge(pack, run, { uv: needsUV, blended }) {
  const { runs, shapes, shape, tint, place, crown, kind, crownAt } = pack, [first, length] = runs[run];
  let vertices = 0, indexCount = 0, colored = false;
  for (let j = first; j < first + length; j++) {
    const s = shapes[shape[j]];
    vertices += s.n; indexCount += s.index.length; colored ||= !!s.color;
  }
  const out = { position: new Float32Array(vertices * 3), normal: new Int8Array(vertices * 4), index: indices(indexCount, vertices) };
  if (needsUV) out.uv = new Float32Array(vertices * 2);
  if (colored) out.color = new Float32Array(vertices * 3);
  if (blended) out.palette = new Uint16Array(vertices);
  const m = new Float64Array(9), c = new Float64Array(9);
  let at = 0, next = 0;
  for (let j = first; j < first + length; j++) {
    const s = shapes[shape[j]], { position, normal, step } = s;
    pose(pack, j, m);
    const x = place[3 * j] / 1024, y = place[3 * j + 1] / 1024, z = place[3 * j + 2] / 1024, leaf = kind[j] & 8, root = 3 * crownAt[j];
    // Leaves take normals that point away from their crown.
    const lx = x - crown[root] / 1024, ly = (y - crown[root + 1] / 1024) * 1.6, lz = z - crown[root + 2] / 1024;
    // Cofactors give the normal matrix without an inverse. Mirrored parts flip the winding.
    c[0] = m[4]*m[8]-m[5]*m[7]; c[1] = m[5]*m[6]-m[3]*m[8]; c[2] = m[3]*m[7]-m[4]*m[6];
    c[3] = m[7]*m[2]-m[8]*m[1]; c[4] = m[8]*m[0]-m[6]*m[2]; c[5] = m[6]*m[1]-m[7]*m[0];
    c[6] = m[1]*m[5]-m[2]*m[4]; c[7] = m[2]*m[3]-m[0]*m[5]; c[8] = m[0]*m[4]-m[1]*m[3];
    const flip = m[0]*c[0]+m[1]*c[1]+m[2]*c[2] < 0, sign = flip ? -1 : 1;
    for (let i = 0; i < s.n; i++) {
      const a = at + i, vx = position[3*i] * step, vy = position[3*i+1] * step, vz = position[3*i+2] * step;
      const px = m[0]*vx+m[3]*vy+m[6]*vz, py = m[1]*vx+m[4]*vy+m[7]*vz, pz = m[2]*vx+m[5]*vy+m[8]*vz;
      out.position[3*a] = px + x; out.position[3*a+1] = py + y; out.position[3*a+2] = pz + z;
      let nx, ny, nz;
      if (leaf) { nx = px*1.55+lx; ny = py*1.55+ly; nz = pz*1.55+lz; } else {
        const a = normal[3*i], b = normal[3*i+1], d = normal[3*i+2];
        nx = sign*(c[0]*a+c[3]*b+c[6]*d); ny = sign*(c[1]*a+c[4]*b+c[7]*d); nz = sign*(c[2]*a+c[5]*b+c[8]*d);
      }
      const norm = 127 / (Math.sqrt(nx*nx+ny*ny+nz*nz) || 1);
      out.normal[4*a] = nx*norm; out.normal[4*a+1] = ny*norm; out.normal[4*a+2] = nz*norm;
      if (needsUV && s.uv) for (let k = 0; k < 2; k++) out.uv[2*a+k] = s.uv[2*i+k] / 2048;
      if (colored) for (let k = 0; k < 3; k++) out.color[3*a+k] = s.color ? (s.color[3*i+k] / 1024) ** 2 : 1;
    }
    if (blended) out.palette.fill(tint[j], at, at + s.n);
    for (let i = 0; i < s.index.length; i += 3) {
      out.index[next++] = at + s.index[i];
      out.index[next++] = at + s.index[i + (flip ? 2 : 1)];
      out.index[next++] = at + s.index[i + (flip ? 1 : 2)];
    }
    at += s.n;
  }
  return out;
}

// Contact wear sits above sun shade in one grey picture.
async function readGround(url) {
  const picture = await createImageBitmap(await (await download(url)).blob(), { colorSpaceConversion: "none" });
  const { width, height } = picture, half = width * height / 2, out = new Uint8Array(half * 2);
  const context = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true });
  context.drawImage(picture, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);
  for (let j = 0; j < half; j++) { out[2 * j] = data[4 * j]; out[2 * j + 1] = data[4 * (j + half)]; }
  return out;
}
async function answer({ sky, ground, warm, pack, run, group }) {
  if (warm) {
    await load(warm);
    return { buffers: [] };
  }
  if (sky) {
    const result = paintSky(sky);
    return { result, buffers: [result.visible.buffer, result.radiance.buffer] };
  }
  if (ground) {
    const result = await readGround(ground);
    return { result, buffers: [result.buffer] };
  }
  const loaded = await load(pack), result = group ? [merge(loaded, run, group)] : loaded.shapes.map(single);
  // The page keeps whole packs for good.
  if (!group) packs.delete(pack);
  return { result, buffers: result.flatMap(shape => Object.values(shape).map(array => array.buffer)) };
}
onmessage = async ({ data: { id, ...request } }) => {
  try {
    const { result, buffers } = await answer(request);
    postMessage({ id, result }, buffers);
  } catch (error) {
    postMessage({ id, error });
  }
};
