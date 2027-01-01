// Build-time half of restore.js: turns the generated street into binary packs.
import { P, Zt, ne, on, de, or, tn, Le, Qe, Ar, On, _s, dt } from "../three.js";
import { flags, strides } from "./pack.js";

const cellSize = 96;
// Pieces this close to the first view arrive before play starts.
const opening = 8;
// Small pieces stop drawing at these distances.
const classes = [[.65, 92], [2.25, 144], [4.5, 235], [Infinity, Infinity]];
const textureFields = ["wrapS", "wrapT", "magFilter", "minFilter", "anisotropy", "colorSpace", "generateMipmaps", "mapping"];
const defaults = { MeshStandardMaterial: new Ar(), MeshBasicMaterial: new On(), SpriteMaterial: new _s() };

export class Packer {
  constructor() { this.parts = []; this.length = 0; }
  add(array) {
    const pad = -this.length & 7;
    if (pad) this.parts.push(new Uint8Array(pad));
    const at = this.length + pad;
    this.parts.push(new Uint8Array(array.buffer, array.byteOffset, array.byteLength));
    this.length = at + array.byteLength;
    return [array.constructor.name, at, array.length];
  }
  finish(head) {
    const json = new TextEncoder().encode(JSON.stringify(head));
    const start = 8 + json.length + (-json.length & 7), out = new Uint8Array(start + this.length);
    new DataView(out.buffer).setUint32(0, json.length, true);
    out.set(json, 8);
    let at = start;
    for (const part of this.parts) { out.set(part, at); at += part.length; }
    return out;
  }
}

// Identical shapes are stored once per pack, quantized against their bounds.
class GeometryLibrary {
  constructor() { this.keys = new Map(); this.list = []; this.seen = new Map(); }
  add(geometry) {
    let id = this.seen.get(geometry);
    if (id !== undefined) return id;
    const shape = quantize(geometry), key = shape.key;
    id = this.keys.get(key);
    if (id === undefined) { id = this.list.length; this.keys.set(key, id); this.list.push(shape); }
    this.seen.set(geometry, id);
    return id;
  }
  pack(packer) {
    const streams = { wide: [], position: [], normal: [], uv: [], color: [], palette: [], joint: [], weight: [], index: [], index32: [] };
    const info = [], bounds = [];
    for (const { meta, data } of this.list) {
      info.push(meta.n, meta.i, flags.reduce((sum, key, bit) => sum + (meta[key] ? 1 << bit : 0), 0));
      bounds.push(...meta.p ?? [], ...meta.uv ?? [], ...meta.sphere ?? []);
      for (const name in data) streams[name].push(name === "wide" ? data[name] : differences(data[name], strides[name]));
    }
    const out = { info: packer.add(Uint32Array.from(info)), bounds: packer.add(Float32Array.from(bounds)) };
    for (const name in streams) if (streams[name].length) out[name] = packer.add(concat(streams[name]));
    return out;
  }
}
// Neighbouring values are close, so their differences compress far better.
function differences(array, stride) {
  return array.map((value, j) => j < stride ? value : value - array[j - stride]);
}
function concat(arrays) {
  const out = new arrays[0].constructor(arrays.reduce((sum, a) => sum + a.length, 0));
  let at = 0;
  for (const a of arrays) { out.set(a, at); at += a.length; }
  return out;
}
function hash(bytes, seed) {
  let h = seed;
  for (let i = 0; i < bytes.length; i++) h = Math.imul(h ^ bytes[i], 16777619);
  return h >>> 0;
}
const fixed = v => +v.toPrecision(7);
function quantize(geometry) {
  const { position, normal, uv, color, palette, skinIndex, skinWeight } = geometry.attributes, n = position.count;
  const meta = { n, i: geometry.index?.count ?? n }, data = {};
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  const low = min.toArray(), step = max.clone().sub(min).toArray().map(span => fixed(span / 65535) || .001);
  const points = new Float32Array(n * 3);
  for (let j = 0; j < n; j++) points.set([position.getX(j), position.getY(j), position.getZ(j)], j * 3);
  if (Math.max(...step) > .002) { meta.wide = 1; data.wide = points; } else {
    meta.p = [...low.map(fixed), ...step];
    data.position = Uint16Array.from(points, (v, j) => Math.min(65535, Math.round((v - low[j % 3]) / step[j % 3])));
  }
  const normals = data.normal = new Int8Array(n * 3);
  for (let j = 0; j < n; j++) normals.set([normal.getX(j), normal.getY(j), normal.getZ(j)].map(v => Math.round(v * 127)), j * 3);
  if (uv) {
    let low = [Infinity, Infinity], high = [-Infinity, -Infinity];
    for (let j = 0; j < n; j++) [uv.getX(j), uv.getY(j)].forEach((v, k) => { low[k] = Math.min(low[k], v); high[k] = Math.max(high[k], v); });
    const range = Math.max(high[0] - low[0], high[1] - low[1]) || 1;
    meta.uv = [...low, range / 65535].map(fixed);
    data.uv = new Uint16Array(n * 2);
    for (let j = 0; j < n; j++) data.uv.set([uv.getX(j) - low[0], uv.getY(j) - low[1]].map(v => Math.round(v / range * 65535)), j * 2);
  }
  if (color) {
    meta.c = 1;
    data.color = new Uint16Array(n * 3);
    for (let j = 0; j < n; j++) data.color.set([color.getX(j), color.getY(j), color.getZ(j)].map(v => Math.round(v * 32768)), j * 3);
  }
  if (palette) { meta.palette = 1; data.palette = palette.array; }
  if (skinIndex) {
    // Poses reach past the rest shape, so keep the sphere the generator chose.
    meta.sphere = [...geometry.boundingSphere.center.toArray(), geometry.boundingSphere.radius].map(fixed);
    data.joint = Uint8Array.from(skinIndex.array);
    data.weight = Uint8Array.from(skinWeight.array, v => Math.round(v * 255));
  }
  const index = geometry.index ? geometry.index.array : Uint32Array.from({ length: n }, (_, j) => j);
  if (n > 65535) { meta.long = 1; data.index32 = Uint32Array.from(index); } else data.index = Uint16Array.from(index);
  let h = 2166136261, g = 5381;
  for (const name in data) {
    const bytes = new Uint8Array(data[name].buffer, data[name].byteOffset, data[name].byteLength);
    h = hash(bytes, h); g = hash(bytes, g);
  }
  return { meta, data, key: JSON.stringify(meta) + h + ":" + g };
}

const palette = { colors: [], keys: new Map() };
function swatch(material) {
  const glow = material.emissive.clone().multiplyScalar(material.emissiveIntensity);
  const entry = [...material.color.toArray(), material.roughness, ...glow.toArray(), material.metalness], key = entry.join();
  if (!palette.keys.has(key)) { palette.keys.set(key, palette.colors.length); palette.colors.push(entry); }
  return palette.keys.get(key);
}
// Opaque materials that only differ in color, finish, glow and sidedness share one program and draw.
const tinted = ["uuid", "name", "color", "roughness", "metalness", "emissive", "emissiveIntensity", "version", "_listeners"];
function plain(material, root) {
  if (material.type !== "MeshStandardMaterial" || root.distinct.has(material) ||
    material.onBeforeCompile !== defaults.MeshStandardMaterial.onBeforeCompile) return null;
  const base = defaults.MeshStandardMaterial;
  const same = Object.keys(base).every(key => tinted.includes(key) || key === "side" ||
    (base[key]?.equals ? base[key].equals(material[key]) : typeof base[key] === "object" && base[key] ? true : base[key] === material[key]));
  return same ? root.paletteMaterials.find(({ side }) => side === material.side) : null;
}

// Returns files for the worker plus the index read by restore.js.
export function recordStreet(statics, root, shared) {
  const files = {}, images = [], imageIds = new Map(), nodes = [], ids = new Map(), main = new Packer();
  const sharedIds = new Map(shared.map(({ value, path }) => [value, path]));
  const usedPaths = [], pathIds = new Map();
  const models = new GeometryLibrary(), modelUse = [], placed = [];
  const fromStart = (x, z) => Math.hypot(x - root.start.x, z - root.start.z);
  const cellOf = (x, z) => Math.floor((x + 48) / cellSize) + "_" + Math.floor((z + 48) / cellSize);

  function image(texture, x, z) {
    const source = texture.source;
    if (!imageIds.has(source)) { imageIds.set(source, images.length); images.push({ source, flipY: texture.flipY, near: Infinity }); }
    const entry = images[imageIds.get(source)];
    if (x !== undefined) entry.near = Math.min(entry.near, fromStart(x, z));
    return imageIds.get(source);
  }
  function near(material, x, z) {
    for (const key in material) if (material[key]?.isTexture && material[key].source.data?.data) image(material[key], x, z);
  }
  // Objects referenced by gameplay fields keep their own mesh.
  const held = new Set();
  (function hold(value) {
    if (!value || typeof value !== "object" || held.has(value) || ArrayBuffer.isView(value)) return;
    if (value.isObject3D) return void held.add(value);
    if (value.isMaterial || value.isTexture || value.isBufferGeometry) return;
    held.add(value);
    for (const child of value instanceof Map ? value.values() : Object.values(value)) hold(child);
  })(root);
  function blend(object) {
    for (const child of [...object.children]) blend(child);
    const sets = new Map();
    for (const child of object.children) {
      if (!child.isMesh || child.children.length || held.has(child) || !child.visible || 
          child.geometry.attributes.color) continue;
      const material = plain(child.material, root);
      if (!material) continue;
      const key = [material.side, child.castShadow, child.receiveShadow].join();
      if (!sets.has(key)) sets.set(key, []);
      sets.get(key).push(child);
    }
    for (const meshes of sets.values()) {
      const total = { position: [], normal: [], palette: [], index: [] };
      const v = new P();
      for (const mesh of meshes) {
        mesh.updateMatrix();
        const { position, normal } = mesh.geometry.attributes, base = total.palette.length, tint = swatch(mesh.material);
        const turn = new ne().copy(mesh.matrix).invert().transpose();
        for (let j = 0; j < position.count; j++) {
          v.fromBufferAttribute(position, j).applyMatrix4(mesh.matrix); total.position.push(v.x, v.y, v.z);
          v.fromBufferAttribute(normal, j).transformDirection(turn); total.normal.push(v.x, v.y, v.z);
          total.palette.push(tint);
        }
        const count = mesh.geometry.index?.count ?? position.count, flip = mesh.matrix.determinant() < 0;
        for (let j = 0; j < count; j += 3) for (const k of flip ? [0, 2, 1] : [0, 1, 2])
          total.index.push(base + (mesh.geometry.index ? mesh.geometry.index.getX(j + k) : j + k));
      }
      const geometry = new Le();
      geometry.setAttribute("position", new Qe(new Float32Array(total.position), 3));
      geometry.setAttribute("normal", new Qe(new Float32Array(total.normal), 3));
      geometry.setAttribute("palette", new Qe(new Uint16Array(total.palette), 1));
      geometry.setIndex(new Qe(new Uint32Array(total.index), 1));
      const mesh = new de(geometry, plain(meshes[0].material, root));
      mesh.castShadow = meshes[0].castShadow;
      mesh.receiveShadow = meshes[0].receiveShadow;
      object.remove(...meshes);
      object.add(mesh);
    }
  }
  for (const { object } of [...root.street.props, ...Object.values(root.graph.state.carTemplates)]) blend(object);

  let owner = null, ownerId = null;
  function place(node, geometry, cell, near = Infinity) {
    const model = models.add(geometry);
    modelUse[model] ??= { cells: new Set(), owner: ownerId, near };
    modelUse[model].near = Math.min(modelUse[model].near, near);
    modelUse[model].cells.add(cell);
    placed.push({ node, cell, model });
  }
  const numbers = a => a.map(v => +v.toFixed(6));
  // Contact clouds repeat between props. The generator already rounds them to a millimetre.
  const clouds = new Map();
  clouds.pack = new Packer();
  function contacts(value) {
    const n = value.length / 3, columns = Int16Array.from(value, (_, j) => Math.round(value[j % n * 3 + Math.floor(j / n)] * 1e3));
    const key = hash(new Uint8Array(columns.buffer), 2166136261) + ":" + n;
    if (!clouds.has(key)) { clouds.set(key, nodes.length); nodes.push({ mm: clouds.pack.add(columns) }); }
    return [clouds.get(key)];
  }
  function encode(value) {
    if (value === undefined) return null;
    if (value === null || typeof value !== "object" && typeof value !== "function") return value;
    if (ids.has(value)) return [ids.get(value)];
    const id = nodes.length;
    ids.set(value, id);
    const node = {};
    nodes.push(node);
    if (sharedIds.has(value)) {
      const path = sharedIds.get(value);
      if (!pathIds.has(path)) { pathIds.set(path, usedPaths.length); usedPaths.push(path); }
      node.s = pathIds.get(path);
      if (value.isMaterial && owner) near(value, owner.x, owner.z);
    } else if (ArrayBuffer.isView(value)) node.b = main.add(value);
    else if (Array.isArray(value)) {
      const keys = value.length > 20 && value[0] && Object.getPrototypeOf(value[0]) === Object.prototype ? Object.keys(value[0]) : null;
      if (keys && value.every(row => { const own = Object.keys(row); return own.length === keys.length && keys.every(k => typeof row[k] === "number"); })) {
        node.keys = keys;
        node.rows = main.add(Float32Array.from(value.flatMap(row => keys.map(k => row[k]))));
      } else node.a = value.map(encode);
    } else if (value.isBufferGeometry) place(node, value, "cast");
    else if (value instanceof Map) node.m = [...value].map(([k, v]) => [encode(k), encode(v)]);
    else if (value instanceof P) node.v = value.toArray();
    else if (value instanceof Zt) node.c = value.toArray();
    else if (value.isTexture) {
      node.t = image(value, owner?.x, owner?.z);
      node.f = textureFields.map(key => value[key]);
      if (!value.repeat.equals({ x: 1, y: 1 }) || !value.offset.equals({ x: 0, y: 0 })) node.r = [...value.repeat.toArray(), ...value.offset.toArray()];
    } else if (value.isMaterial) {
      const base = defaults[value.type];
      if (!base) throw Error("material " + value.type);
      node.k = value.type;
      if (value.onBeforeCompile !== base.onBeforeCompile && !value.userData.weather) throw Error("unrecorded shader hook: " + value.onBeforeCompile);
      node.p = {};
      for (const key in base) {
        if (["uuid", "version", "type"].includes(key) || key[0] === "_" && key !== "_alphaTest") continue;
        const a = base[key], b = value[key];
        if (a === b || a?.equals?.(b) || key === "defines") continue;
        if (b === root.environment) { node.sky = 1; continue; }
        // Cloned materials keep userData but lose the shader hook it describes.
        if (key === "userData") {
          const { weather, ...data } = b;
          if (weather && value.onBeforeCompile !== base.onBeforeCompile) data.weather = weather;
          if (Object.keys(data).length) node.p.userData = encode(data);
          continue;
        }
        node.p[key] = b instanceof dt ? { xy: b.toArray() } : encode(b);
      }
      if (owner) near(value, owner.x, owner.z);
    } else if (value.isObject3D) {
      node.o = value.isSprite ? 2 : value.isMesh ? 1 : 0;
      if (value.isInstancedMesh || value.isLight) throw Error("object " + value.type);
      const q = value.quaternion;
      const world = new P().setFromMatrixPosition(value.matrixWorld);
      if (root.propObjects.has(value)) { owner = world; ownerId = id; }
      if (value.position.lengthSq()) node.p = numbers(value.position.toArray());
      if (Math.abs(q.w) < 1) node.q = [...numbers([value.rotation.x, value.rotation.y, value.rotation.z]), value.rotation.order];
      if (!value.scale.equals({ x: 1, y: 1, z: 1 })) node.z = numbers(value.scale.toArray());
      if (!value.visible) node.h = 1;
      if (value.castShadow) node.cs = 1;
      if (value.receiveShadow) node.rs = 1;
      if (value.renderOrder) node.ro = value.renderOrder;
      const data = { ...value.userData };
      delete data.leafCenter;
      if (Object.keys(data).length) node.u = encode(data);
      if (value.isMesh || value.isSprite) {
        near(value.material, world.x, world.z);
        node.mat = encode(value.material);
      }
      if (value.isMesh) {
        // Car templates sit at the origin and serve the whole map.
        const at = owner ?? world, cell = world.lengthSq() ? cellOf(at.x, at.z) : "always";
        place(node, value.geometry, cell, cell === "always" ? Infinity : fromStart(world.x, world.z));
      }
      if (value.children.length) node.ch = value.children.map(encode);
      if (root.propObjects.has(value)) owner = null;
    } else if (Object.getPrototypeOf(value) === Object.prototype) {
      node.d = {};
      for (const key in value) if (value[key] !== undefined)
        node.d[key] = key === "contacts" || key === "contactPoints" ? contacts(value[key]) : encode(value[key]);
    } else throw Error("cannot record " + (value.constructor?.name ?? value) + " " + String(value).slice(0, 80));
    return [id];
  }

  // Ribbons and planting that run the length of the map are cut where cells meet.
  function cut({ mesh, outward }) {
    const { geometry } = mesh;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    if (geometry.boundingSphere.radius < 110 || geometry.attributes.position.count < 600) return [{ mesh, outward }];
    const world = geometry.clone().applyMatrix4(mesh.matrixWorld), { position } = world.attributes, parts = new Map();
    const index = world.index?.array ?? Uint32Array.from({ length: position.count }, (_, j) => j);
    for (let j = 0; j < index.length; j += 3) {
      const corners = index.subarray(j, j + 3);
      const key = cellOf((position.getX(corners[0]) + position.getX(corners[1]) + position.getX(corners[2])) / 3,
        (position.getZ(corners[0]) + position.getZ(corners[1]) + position.getZ(corners[2])) / 3);
      if (!parts.has(key)) parts.set(key, new Map());
      const used = parts.get(key);
      used.order ??= [];
      for (const k of corners) { if (!used.has(k)) used.set(k, used.size); used.order.push(used.get(k)); }
    }
    return [...parts.values()].map(used => {
      const piece = new Le(), kept = [...used.keys()];
      for (const [name, attribute] of Object.entries(world.attributes)) {
        const size = attribute.itemSize;
        piece.setAttribute(name, new Qe(Float32Array.from({ length: kept.length * size }, (_, j) => attribute.array[kept[Math.floor(j / size)] * size + j % size]), size));
      }
      piece.setIndex(new Qe(Uint32Array.from(used.order), 1));
      const part = new de(piece, mesh.material);
      part.damageId = mesh.damageId;
      part.castShadow = mesh.castShadow;
      part.receiveShadow = mesh.receiveShadow;
      return { mesh: part, outward, always: true };
    });
  }

  const groups = [], batches = new Map(), at = new P();
  for (const { mesh, outward, always } of statics.flatMap(cut)) {
    const m = mesh.matrixWorld.elements, geometry = mesh.geometry;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    const extent = geometry.boundingSphere.radius * mesh.matrixWorld.getMaxScaleOnAxis();
    const range = always ? classes.length - 1 : classes.findIndex(([limit]) => extent < limit);
    at.copy(geometry.boundingSphere.center).applyMatrix4(mesh.matrixWorld);
    near(mesh.material, at.x, at.z);
    const blended = geometry.attributes.color ? null : plain(mesh.material, root);
    const needsUV = !blended && Object.values(mesh.material).some(v => v?.isTexture && v !== root.environment);
    const key = [blended ? "palette" + blended.side : mesh.material.id, +mesh.castShadow, +mesh.receiveShadow, +!!geometry.attributes.color, +!!outward, range].join();
    if (!batches.has(key)) {
      batches.set(key, { group: groups.length, range, items: [] });
      groups.push({ material: encode(blended ?? mesh.material), cast: +mesh.castShadow, receive: +mesh.receiveShadow, blended: +!!blended, uv: +needsUV });
    }
    batches.get(key).items.push({ owner:mesh.damageId || 0, geometry, m, outward, extent, x: at.x, y: at.y, z: at.z, tint: blended ? swatch(mesh.material) : 0 });
  }
  // Each chunk is one draw. Split a batch only while it is heavy or sprawling.
  function split(items, size) {
    const box = { min: new P(1e9, 1e9, 1e9), max: new P(-1e9, -1e9, -1e9) };
    for (const item of items) { at.set(item.x, item.y, item.z); box.min.min(at); box.max.max(at); }
    const light = items.reduce((sum, { geometry }) => sum + geometry.attributes.position.count, 0) < 24000;
    if (size === cellSize / 2 || light && box.max.distanceTo(box.min) < size * 1.2) return [items];
    const parts = new Map();
    for (const item of items) {
      const key = Math.floor((item.x + 48) / size) + "_" + Math.floor((item.z + 48) / size);
      if (!parts.has(key)) parts.set(key, []);
      parts.get(key).push(item);
    }
    return [...parts.values()].flatMap(part => split(part, size / 2));
  }
  const cells = new Map();
  for (const { group, range, items } of batches.values()) for (const part of split(items, range < 2 ? cellSize : cellSize * 4)) {
    const chunk = { group, range, near: Infinity, items: part, min: new P(1e9, 1e9, 1e9), max: new P(-1e9, -1e9, -1e9) };
    for (const { x, y, z, extent } of part) {
      chunk.near = Math.min(chunk.near, fromStart(x, z) - extent);
      chunk.min.min(at.set(x - extent, y - extent, z - extent));
      chunk.max.max(at.set(x + extent, y + extent, z + extent));
    }
    const center = chunk.center = chunk.min.clone().add(chunk.max).multiplyScalar(.5);
    const cell = cellOf(center.x, center.z) + (range < 2 ? "f" : "c");
    if (!cells.has(cell)) cells.set(cell, { library: new GeometryLibrary(), list: [] });
    for (const item of part) item.shape = cells.get(cell).library.add(item.geometry);
    cells.get(cell).list.push(chunk);
  }
  const chunks = [];
  for (const [name, { library, list }] of cells) {
    const packer = new Packer(), runs = [], items = [];
    for (const chunk of list) {
      const { center } = chunk, radius = chunk.max.distanceTo(chunk.min) / 2;
      const limit = classes[chunk.range][1];
      chunks.push([name, runs.length, chunk.group, ...[center.x, center.y, center.z, radius].map(v => +v.toFixed(2)), limit === Infinity ? 0 : limit, +(chunk.near < opening)]);
      runs.push([items.length, chunk.items.length]);
      chunk.items.sort((a, b) => a.owner - b.owner || a.shape - b.shape);
      items.push(...chunk.items);
    }
    const n = items.length, place = new Float32Array(n * 3), scale = new Float32Array(n), basis = new Int16Array(n * 9);
    const shape = new Uint32Array(n), tint = new Uint16Array(n), leaves = [];
    items.forEach(({ m, shape: id, tint: color, outward }, j) => {
      shape[j] = id; tint[j] = color;
      const axes = [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]], top = Math.max(...axes.map(Math.abs));
      scale[j] = top;
      for (let k = 0; k < 9; k++) basis[k * n + j] = Math.round(axes[k] / top * 32767);
      for (let k = 0; k < 3; k++) place[k * n + j] = m[12 + k];
      if (outward) leaves.push(j, outward.x, outward.y, outward.z);
    });
    files[name] = packer.finish({
      owners: packer.add(Uint32Array.from(items, item => item.owner)),
      library: library.pack(packer), runs, count: n, shape: packer.add(shape), tint: packer.add(tint), place: packer.add(place),
      scale: packer.add(scale), basis: packer.add(basis), leaves: packer.add(Float32Array.from(leaves))
    });
  }
  const graph = encode(root.graph);
  // A model seen in one cell ships with that cell. Shared ones ship with the prop that used them first.
  const packs = new Map(), slots = [], weight = new Map();
  for (const [model, { owner }] of modelUse.entries()) weight.set(owner, (weight.get(owner) ?? 0) + models.list[model].meta.n);
  for (const [model, { cells, owner, near }] of modelUse.entries()) {
    const name = cells.size === 1 ? "p" + [...cells][0] : owner === null || weight.get(owner) < 2000 ? "common" : "m" + owner;
    if (!packs.has(name)) packs.set(name, new GeometryLibrary());
    const library = packs.get(name), { list } = library;
    library.near = Math.min(library.near ?? Infinity, near);
    slots[model] = [name, list.length];
    list.push(models.list[model]);
  }
  const packNames = [...packs.keys()], propIndex = [...new Set(placed.map(({ cell }) => cell))];
  for (const { node, cell, model } of placed)
    node.g = [propIndex.indexOf(cell), packNames.indexOf(slots[model][0]), slots[model][1]];
  for (const [name, library] of packs) {
    const packer = new Packer();
    files[name] = packer.finish({ library: library.pack(packer) });
  }
  files.contacts = clouds.pack.finish({});
  const ground = new Packer();
  files.ground = ground.finish({ field: ground.add(root.groundField.image.data) });
  const index = { targets: main.add(root.targets), nodes, graph, groups, chunks, props: propIndex, packs: packNames.map(name => [name, +(packs.get(name).near < opening)]), palette: main.add(Float32Array.from([...palette.colors.map(entry => entry.slice(0, 4)), ...palette.colors.map(entry => entry.slice(4))].flat())) };
  return { files, images, index, main, paths: usedPaths };
}
