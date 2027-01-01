const arrays = { Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array };

// ASSETS maps each file to the hash in its name. The build fills it in.
export const assetUrl = name => new URL("assets/" + name.replace(".", `.${ASSETS[name]}.`), document.baseURI).href;

// Phones drop requests. Retry for a few seconds before giving up.
export async function download(url) {
  for (let pause = 500; ; pause *= 2) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw Error(`${url}: ${response.status}`);
      return response;
    } catch (error) {
      if (pause > 4000) throw error;
    }
    await new Promise(resolve => setTimeout(resolve, pause));
  }
}

// Packs are stored gzipped because GitHub Pages does not compress binary files.
export async function openPack(url) {
  const response = await download(url);
  const buffer = await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const length = new DataView(buffer).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, length)));
  const start = 8 + length + (-length & 7);
  return { head, view: ([type, at, count, stride]) => stride ? restore(new Uint8Array(buffer, start + at), new arrays[type](count), stride) : new arrays[type](buffer, start + at, count) };
}
// Neighbouring values are close, so recorded arrays hold zigzag differences, one byte plane after another.
function restore(bytes, out, stride) {
  const { length, BYTES_PER_ELEMENT: size } = out;
  for (let j = 0; j < length; j++) {
    let value = 0;
    for (let plane = 0; plane < size; plane++) value |= bytes[plane * length + j] << 8 * plane;
    out[j] = (value >>> 1 ^ -(value & 1)) + (j < stride ? 0 : out[j - stride]);
  }
  return out;
}

export const strides = { position: 3, normal: 3, uv: 2, color: 3, palette: 1, joint: 4, weight: 4, index: 1 };
export const flags = ["uv", "color", "palette", "sphere"];
