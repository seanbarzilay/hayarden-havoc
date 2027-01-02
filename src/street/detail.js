// Geometry needs only a preview. Full-size images must never block the
// mesh queue, even when the player jumps into a new neighbourhood.
export function textureDetail(preview, fetchFull, install, report, parallel = 4) {
  const previews = new Map(), upgrades = new Map(), pending = [];
  let started = false, active = 0;

  function drain() {
    while (pending.length && active < parallel) {
      const { id, blob, resolve, reject } = pending.shift();
      active++;
      install(id, blob).then(resolve, reject).finally(() => {
        active--;
        drain();
      });
    }
  }

  function upgrade(id) {
    if (!upgrades.has(id)) {
      // Fetch full sheets concurrently. Bound only the bitmap decodes, and
      // wait for each preview swap so it can never replace a sharp image.
      upgrades.set(id, Promise.all([previews.get(id), fetchFull(id)])
        .then(([, blob]) => new Promise((resolve, reject) => {
          pending.push({ id, blob, resolve, reject });
          drain();
        })).catch(report));
    }
    return upgrades.get(id);
  }

  function request(id) {
    if (!previews.has(id)) previews.set(id, preview(id));
    if (started) upgrade(id);
    return previews.get(id);
  }

  function start(shared) {
    for (const id of shared) request(id);
    started = true;
    return Promise.all(Array.from(previews.keys(), upgrade));
  }
  return { request, start };
}
