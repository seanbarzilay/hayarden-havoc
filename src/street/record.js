// Build-time half of restore.js: turns the generated street into binary packs.
import { P, Zt, ne, on, de, or, tn, Le, Qe, Ar, On, _s, dt } from "../three.js";
import { flags, strides } from "./pack.js";

const cellSize = 96, reach = 24;
// Pieces this close to the first view arrive before play starts.
const opening = 8;
// Small pieces stop drawing at these distances. Haze hides everything past the last.
const classes = [[.65, 92], [2.25, 144], [4.5, 235], [Infinity, 400]];
const textureFields = ["wrapS", "wrapT", "magFilter", "minFilter", "anisotropy", "colorSpace", "generateMipmaps", "mapping"];
const defaults = { MeshStandardMaterial: new Ar(), MeshBasicMaterial: new On(), SpriteMaterial: new _s() };

export class Packer {
  constructor() { this.parts = []; this.length = 0; }
  add(array, stride) {
    const { length } = array, { name, BYTES_PER_ELEMENT: size } = array.constructor;
    if (stride) {
      const planes = new Uint8Array(length * size);
      for (let j = 0; j < length; j++) {
        const gap = array[j] - (j < stride ? 0 : array[j - stride]) << 32 - 8 * size >> 32 - 8 * size, value = gap << 1 ^ gap >> 31;
        for (let plane = 0; plane < size; plane++) planes[plane * length + j] = value >> 8 * plane;
      }
      array = planes;
    }
    const pad = -this.length & 7;
    if (pad) this.parts.push(new Uint8Array(pad));
    const at = this.length + pad;
    this.parts.push(new Uint8Array(array.buffer, array.byteOffset, array.byteLength));
    this.length = at + array.byteLength;
    return [name, at, length, stride];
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

// Identical shapes are stored once per pack.
class GeometryLibrary {
  constructor(scales) { this.scales = scales; this.keys = new Map(); this.list = []; this.seen = new Map(); }
  add(geometry) {
    let id = this.seen.get(geometry);
    if (id !== undefined) return id;
    const shape = quantize(geometry, this.scales.get(geometry) ?? 1), key = shape.key;
    id = this.keys.get(key);
    if (id === undefined) { id = this.list.length; this.keys.set(key, id); this.list.push(shape); }
    this.seen.set(geometry, id);
    return id;
  }
  pack(packer) {
    const streams = {}, info = [], spheres = [];
    for (const { meta, data } of this.list) {
      info.push(meta.n, meta.i, meta.fine, flags.reduce((sum, key, bit) => sum + (data[key] || meta[key] ? 1 << bit : 0), 0));
      spheres.push(...meta.sphere ?? []);
      for (const name in data) (streams[name] ??= []).push(data[name]);
    }
    const out = { info: packer.add(Int32Array.from(info), 4), spheres: packer.add(Float32Array.from(spheres)) };
    for (const name in streams) out[name] = packer.add(concat(streams[name]), strides[name]);
    return out;
  }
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
// Snaps a shape to a grid of 1/1024 of its size, and never coarser than a millimetre in the street.
function quantize(geometry, scale) {
  const { position, normal, uv, color, palette, skinIndex, skinWeight } = geometry.attributes, n = position.count;
  const index = geometry.index?.array ?? Uint32Array.from({ length: n }, (_, j) => j);
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox, span = Math.max(max.x - min.x, max.y - min.y, max.z - min.z);
  const fine = Math.min(18, Math.max(10 + Math.ceil(Math.log2(scale)), Math.floor(Math.log2(1023 / span))));
  const read = (attribute, size, map) => Array.from({ length: n * size }, (_, j) => Math.round(map(attribute.getComponent(j / size | 0, j % size))));
  const meta = { n, i: index.length, fine }, data = {
    position: Int32Array.from(read(position, 3, v => v * 2 ** fine)), normal: Int8Array.from(read(normal, 3, v => v * 127)), index: Int32Array.from(index)
  };
  if (uv) data.uv = Int32Array.from(read(uv, 2, v => v * 2048));
  if (color) data.color = Int16Array.from(read(color, 3, v => Math.sqrt(v) * 1024));
  if (palette) data.palette = Int16Array.from(palette.array);
  if (skinIndex) {
    // Poses reach past the rest shape, so keep the sphere the generator chose.
    meta.sphere = [...geometry.boundingSphere.center.toArray(), geometry.boundingSphere.radius];
    data.joint = Int8Array.from(skinIndex.array);
    data.weight = Int16Array.from(skinWeight.array, v => Math.round(v * 255));
  }
  let h = 2166136261, g = 5381;
  for (const name in data) {
    const bytes = new Uint8Array(data[name].buffer);
    h = hash(bytes, h); g = hash(bytes, g);
  }
  return { meta, data, key: JSON.stringify(meta) + h + ":" + g };
}

// Floats with 13 significant bits, as integers that compress well.
const trim = value => Math.round(new Int32Array(Float32Array.of(value).buffer)[0] / 2048);
const turner = new on().quaternion;
// Most parts are only moved, turned and resized: three parts of a quaternion and a size per axis say it all.
// Leaves are sheared by their tree, and there are too many to keep more than 9 bits of each.
function pose(m, leaf) {
  const axes = [0, 4, 8].map(k => new P(m[k], m[k + 1], m[k + 2])), size = axes.map(axis => axis.length());
  if (new ne().fromArray(m).determinant() < 0) size[0] = -size[0];
  const turn = axes.map((axis, k) => axis.divideScalar(size[k] || 1));
  const [a, b, c] = turn;
  if (!size.every(Boolean) || Math.max(Math.abs(a.dot(b)), Math.abs(b.dot(c)), Math.abs(c.dot(a))) > 1e-3) return { kind: 4, full: [0, 1, 2, 4, 5, 6, 8, 9, 10].map(k => leaf ? Math.round(trim(m[k]) / 16) * 16 : trim(m[k])) };
  const q = turner.setFromRotationMatrix(new ne().makeBasis(a, b, c)).toArray();
  const kind = q.reduce((best, v, k) => Math.abs(v) > Math.abs(q[best]) ? k : best, 0), sign = Math.sign(q[kind]);
  return { kind, turn: q.filter((_, k) => k !== kind).map(v => Math.round(v * sign * 32767)), size: size.map(trim) };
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
  const scales = new Map();
  for (const { mesh } of statics) scales.set(mesh.geometry, Math.max(scales.get(mesh.geometry) ?? 0, mesh.matrixWorld.getMaxScaleOnAxis()));
  const models = new GeometryLibrary(scales), modelUse = [], placed = [];
  const fromStart = (x, z) => Math.hypot(x - root.start.x, z - root.start.z);
  const cellOf = (x, z) => Math.floor((x + 48) / cellSize) + "_" + Math.floor((z + 48) / cellSize);

  function image(texture, x, z) {
    const source = texture.source;
    if (!imageIds.has(source)) { imageIds.set(source, images.length); images.push({ source, flipY: texture.flipY, near: Infinity, cells: new Set() }); }
    const entry = images[imageIds.get(source)];
    if (x !== undefined) { entry.near = Math.min(entry.near, fromStart(x, z)); entry.cells.add(cellOf(x, z)); }
    return imageIds.get(source);
  }
  const painted = material => Object.values(material).filter(value => value?.isTexture && value.source.data?.data);
  const near = (material, x, z) => painted(material).forEach(texture => image(texture, x, z));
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
  function contacts(value, at) {
    const n = value.length / 3, columns = Int16Array.from(value, (_, j) => Math.round(value[j % n * 3 + Math.floor(j / n)] * 1e3));
    const key = hash(new Uint8Array(columns.buffer), 2166136261) + ":" + n;
    if (!clouds.has(key)) { clouds.set(key, { id: nodes.length, columns, near: Infinity }); nodes.push({}); }
    const cloud = clouds.get(key);
    cloud.near = Math.min(cloud.near, fromStart(at.x, at.z));
    return [cloud.id];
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
    } else if (ArrayBuffer.isView(value)) node.b = value instanceof Int32Array ? main.add(value, 1) : main.add(value);
    else if (Array.isArray(value)) {
      const keys = value.length > 20 && value[0] && Object.getPrototypeOf(value[0]) === Object.prototype ? Object.keys(value[0]) : null;
      if (keys && value.every(row => { const own = Object.keys(row); return own.length === keys.length && keys.every(k => typeof row[k] === "number"); })) {
        node.keys = keys;
        const numbers = value.flatMap(row => keys.map(k => row[k]));
        // Places need a millimetre. Other tables hold ratios.
        if (keys.join() === "x,z,radius") node.rows = main.add(Int32Array.from(numbers, v => Math.round(v * 1e3)), 3);
        else node.rows = main.add(Float32Array.from(numbers));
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
        node.d[key] = key === "contacts" || key === "contactPoints" ? contacts(value[key], owner ?? new P().setFromMatrixPosition(value.object.matrixWorld)) : encode(value[key]);
    } else throw Error("cannot record " + (value.constructor?.name ?? value) + " " + String(value).slice(0, 80));
    return [id];
  }

  // Ribbons and planting that run the length of the map are cut where cells meet.
  function cut({ mesh, crown }) {
    const { geometry } = mesh;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    if (geometry.boundingSphere.radius < 110 || geometry.attributes.position.count < 600) return [{ mesh, crown }];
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
      part.castShadow = mesh.castShadow;
      part.receiveShadow = mesh.receiveShadow;
      return { mesh: part, crown, always: true };
    });
  }

  const groups = [], batches = new Map(), at = new P();
  for (const { mesh, crown, always } of statics.flatMap(cut)) {
    const m = mesh.matrixWorld.elements, geometry = mesh.geometry;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    const extent = geometry.boundingSphere.radius * mesh.matrixWorld.getMaxScaleOnAxis();
    const range = always ? classes.length - 1 : classes.findIndex(([limit]) => extent < limit);
    at.copy(geometry.boundingSphere.center).applyMatrix4(mesh.matrixWorld);
    near(mesh.material, at.x, at.z);
    const blended = geometry.attributes.color ? null : plain(mesh.material, root);
    const needsUV = !blended && Object.values(mesh.material).some(v => v?.isTexture && v !== root.environment);
    const key = [blended ? "palette" + blended.side : mesh.material.id, +mesh.castShadow, +mesh.receiveShadow, +!!geometry.attributes.color, +!!crown, range].join();
    if (!batches.has(key)) {
      batches.set(key, { group: groups.length, material: mesh.material, range, items: [] });
      groups.push({ material: encode(blended ?? mesh.material), cast: +mesh.castShadow, receive: +mesh.receiveShadow, blended: +!!blended, uv: +needsUV });
    }
    batches.get(key).items.push({ geometry, m, crown, extent, x: at.x, y: at.y, z: at.z, tint: blended ? swatch(mesh.material) : 0 });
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
  for (const { group, material, range, items } of batches.values()) for (const part of split(items, range < 2 ? cellSize : cellSize * 4)) {
    const chunk = { group, range, near: Infinity, items: part, min: new P(1e9, 1e9, 1e9), max: new P(-1e9, -1e9, -1e9) };
    for (const { x, y, z, extent } of part) {
      chunk.near = Math.min(chunk.near, fromStart(x, z) - extent);
      chunk.min.min(at.set(x - extent, y - extent, z - extent));
      chunk.max.max(at.set(x + extent, y + extent, z + extent));
    }
    const center = chunk.center = chunk.min.clone().add(chunk.max).multiplyScalar(.5);
    const cell = chunk.near < opening ? "start" : cellOf(center.x, center.z) + (range < 2 ? "f" : "c");
    if (!cells.has(cell)) cells.set(cell, { library: new GeometryLibrary(scales), list: [] });
    for (const item of part) item.shape = cells.get(cell).library.add(item.geometry);
    cells.get(cell).list.push(chunk);
    if (chunk.near < opening) for (const texture of painted(material)) images[image(texture)].near = 0;
  }
  const chunks = [];
  for (const [name, { library, list }] of cells) {
    const packer = new Packer(), runs = [], items = [];
    for (const chunk of list) {
      const { center } = chunk, radius = chunk.max.distanceTo(chunk.min) / 2;
      const limit = classes[chunk.range][1];
      chunks.push([name, runs.length, chunk.group, ...[center.x, center.y, center.z, radius].map(v => +v.toFixed(2)), limit, +(chunk.near < opening)]);
      runs.push([items.length, chunk.items.length]);
      // Alike pieces sit together, and leaves with the crown they grow from.
      chunk.items.sort((a, b) => a.shape - b.shape || (a.crown && b.crown ? a.crown.x - b.crown.x || a.crown.z - b.crown.z || a.crown.y - b.crown.y : 0) || a.m[13] - b.m[13] || a.m[12] - b.m[12] || a.m[14] - b.m[14]);
      items.push(...chunk.items);
    }
    const grid = (x, y, z) => [x, y, z].map(v => Math.round(v * 1024)), poses = items.map(({ m, crown }) => pose(m, crown));
    const add = (type, values, stride) => packer.add(type.from(values), stride);
    files[name] = packer.finish({
      library: library.pack(packer), runs,
      shape: add(Int32Array, items.map(item => item.shape), 1), tint: add(Int16Array, items.map(item => item.tint), 1),
      place: add(Int32Array, items.flatMap(({ m }) => grid(m[12], m[13], m[14])), 3),
      crown: add(Int32Array, items.flatMap(({ crown }) => crown ? grid(...crown) : []), 3),
      kind: add(Int8Array, poses.map(({ kind }, j) => kind + (items[j].crown ? 8 : 0)), 1),
      turn: add(Int16Array, poses.flatMap(({ turn }) => turn ?? []), 3),
      size: add(Int32Array, poses.flatMap(({ size }) => size ?? []), 3), full: add(Int32Array, poses.flatMap(({ full }) => full ?? []), 9)
    });
  }
  const graph = encode(root.graph);
  // A model seen in one cell ships with that cell. Shared ones ship with the prop that used them first.
  const packs = new Map(), slots = [], weight = new Map();
  for (const [model, { owner }] of modelUse.entries()) weight.set(owner, (weight.get(owner) ?? 0) + models.list[model].meta.n);
  for (const [model, { cells, owner, near }] of modelUse.entries()) {
    const name = cells.size === 1 ? "p" + [...cells][0] : owner === null || weight.get(owner) < 2000 ? "common" : "m" + owner;
    if (!packs.has(name)) packs.set(name, new GeometryLibrary(scales));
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
  // The dog cannot reach the far ones before they arrive.
  const contactPacks = [new Packer(), new Packer()];
  for (const { id, columns, near } of clouds.values()) {
    const far = +(near > reach);
    nodes[id] = { mm: contactPacks[far].add(columns, 1), far };
  }
  const soon = chunks.filter(chunk => chunk.at(-1));
  files.contacts = contactPacks[0].finish({});
  files.later = contactPacks[1].finish({ chunks: chunks.filter(chunk => !chunk.at(-1)), surfaces: contactPacks[1].add(root.farSurfaces, 1) });
  const { data, width, height } = root.groundField.image;
  files.ground = data;
  const index = { ground: { width, height }, nodes, graph, groups, chunks: soon, props: propIndex, packs: packNames.map(name => [name, +(packs.get(name).near < opening)]), palette: main.add(Float32Array.from([...palette.colors.map(entry => entry.slice(0, 4)), ...palette.colors.map(entry => entry.slice(4))].flat())) };
  return { files, images, index, main, paths: usedPaths };
}
