// The lake has two separate loops. The other scores each have a through-composed
// loop with a dramatic entry point for the boss's second phase.
const themes = {
  goose: { file: "court-of-thorns", split: 24 },
  scorpion: { file: "scorpion", accent: 31.4 },
  jackal: { file: "jackal", accent: 23.5 },
  queen: { file: "queen", accent: 19.5 },
  ibex: { file: "ibex", accent: 17.1 },
  hoopoe: { file: "hoopoe", accent: 13.8 },
  catfish: { file: "catfish", accent: 13.95 },
  cobra: { file: "cobra", accent: 15.98 },
  stag: { file: "stag", accent: 11.98 },
  crab: { file: "crab", accent: 19.97 },
  owl: { file: "owl", accent: 11.97 },
  boar: { file: "boar", accent: 15.97 },
  moth: { file: "moth", accent: 11.97 },
  rhino: { file: "rhino", accent: 19.97 },
  ray: { file: "ray", accent: 15.97 },
  crane: { file: "crane", accent: 19.97 },
  lynx: { file: "lynx", accent: 15.97 },
  peacock: { file: "peacock", accent: 19.97 },
  mantis: { file: "mantis", accent: 15.97 },
  lion: { file: "lion", accent: 19.97 },
  elephant: { file: "elephant", accent: 15.97 },
  giraffe: { file: "giraffe", accent: 23.93 },
  zebra: { file: "zebra", accent: 25.51 }
};
export function createBattleScore(context, output) {
  let theme = themes.goose, clip, loading, voice, phase = 0, elapsed = 0, muted = false;
  const key = "hayarden.score.enabled";
  const toggle = document.getElementById("score-toggle");
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== "off"; } catch {}

  function stop(fade) {
    if (!voice) return;
    const { source, gain, started } = voice;
    voice = null;
    const now = context().currentTime;
    const period = source.loopEnd - source.loopStart;
    elapsed = (elapsed + (now - started) * source.playbackRate.value) % period;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(0, now, fade / 5);
    source.stop(now + fade);
  }

  function sync() {
    const ctx = context();
    if (!ctx || !enabled || !phase || muted || document.hidden) {
      stop(.04);
      return;
    }
    if (voice || loading) return;
    if (!clip) {
      const request = loading = new AbortController();
      fetch("music/" + theme.file + ".mp3", { signal: request.signal })
        .then(response => {
          if (!response.ok) throw Error(response.status);
          return response.arrayBuffer();
        })
        // Callback form also supports WebKit versions without a decode promise.
        .then(data => new Promise((resolve,reject)=>ctx.decodeAudioData(data,resolve,reject)))
        .then(buffer => {
          // A gauntlet transition can happen while the previous track decodes.
          if (loading !== request) return;
          if (theme.split) for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
            const samples = buffer.getChannelData(ch);
            for (const end of [theme.split * buffer.sampleRate, buffer.length]) {
              for (let j = 0; j < 256; j++) samples[end - j - 1] *= j / 256;
            }
          }
          clip = buffer;
          loading = null;
          sync();
        })
        .catch(() => { if (loading === request) loading = null; });
      return;
    }
    const source = ctx.createBufferSource(), volume = ctx.createGain();
    source.buffer = clip;
    source.loop = true;
    source.loopStart = theme.split && phase === 2 ? theme.split : 0;
    source.loopEnd = theme.split && phase === 1 ? theme.split : clip.duration;
    if (phase === 2 && !theme.split) source.playbackRate.value = 1.05;
    const started = ctx.currentTime, gain = volume.gain;
    gain.value = 0;
    gain.linearRampToValueAtTime(phase === 2 ? .71 : .59, started + .08);
    source.connect(volume).connect(output());
    source.onended = () => { source.disconnect(); volume.disconnect(); };
    source.start(started, source.loopStart + elapsed);
    voice = { source, gain, started };
  }
  function label() {
    toggle.setAttribute("aria-pressed", String(enabled));
    toggle.querySelector("span").textContent = enabled ? "On" : "Off";
  }
  toggle.onclick = () => {
    enabled = !enabled;
    try { localStorage.setItem(key, enabled ? "on" : "off"); } catch {}
    label();
    sync();
  };
  label();
  document.addEventListener("visibilitychange", sync);
  return {
    mute(value) { muted = value; sync(); },
    set(value, boss) {
      const next = themes[boss] || theme;
      if (value === phase && next === theme) return;
      stop(value ? .29 : .68);
      if (next !== theme) {
        loading?.abort();
        clip = loading = null;
        theme = next;
      }
      phase = value;
      elapsed = value === 2 ? theme.accent || 0 : 0;
      sync();
    }
  };
}
