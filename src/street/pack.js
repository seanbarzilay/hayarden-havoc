const arrays = { Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array };

// Phones drop requests. Retry for a few seconds before giving up.
export async function download(url) {
  for (let pause = 500; ; pause *= 2) {
    try {
      // Match the head preload in index.html. Keep streamed cells and texture
      // sheets on the same revision as their geometry and atlas layouts.
      const response = await fetch(url + (url.endsWith("/street.pack") ? "?v=6" : "?v=5"));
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
  return { head, view: ([type, at, count]) => new arrays[type](buffer, start + at, count) };
}

// Components per vertex in each geometry stream.
export const strides = { wide: 3, position: 3, normal: 3, uv: 2, color: 3, palette: 1, joint: 4, weight: 4, index: 1, index32: 1 };
// Bits of the third number stored per shape.
export const flags = ["wide", "p", "uv", "c", "palette", "sphere", "long"];
