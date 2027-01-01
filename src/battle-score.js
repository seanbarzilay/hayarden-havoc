// Court of Thorns is two 12-bar loops at 120 BPM. Keep combat independent of
// the download, and keep the playhead still while the game is paused.
export function createBattleScore(context, output) {
  const period = 24;
  let clip, loading, voice, phase = 0, elapsed = 0, muted = false;
  const key = "hayarden.score.enabled";
  const toggle = document.getElementById("score-toggle");
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== "off"; } catch {}

  function stop(fade) {
    if (!voice) return;
    const { source, gain, started } = voice;
    voice = null;
    const now = context().currentTime;
    elapsed = (elapsed + now - started) % period;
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
      loading = fetch("music/court-of-thorns.mp3")
        .then(response => {
          if (!response.ok) throw Error(response.status);
          return response.arrayBuffer();
        })
        .then(data => ctx.decodeAudioData(data))
        .then(buffer => {
          // Taper only the last few milliseconds at each loop seam.
          for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
            const samples = buffer.getChannelData(ch);
            for (const end of [period * buffer.sampleRate, buffer.length]) {
              for (let j = 0; j < 256; j++) samples[end - j - 1] *= j / 256;
            }
          }
          clip = buffer;
          loading = null;
          sync();
        })
        .catch(() => { loading = null; });
      return;
    }
    const source = ctx.createBufferSource(), volume = ctx.createGain();
    source.buffer = clip;
    source.loop = true;
    source.loopStart = (phase - 1) * period;
    source.loopEnd = Math.min(phase * period, clip.duration);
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
    set(value) {
      if (value === phase) return;
      stop(value ? .29 : .68);
      phase = value;
      elapsed = 0;
      sync();
    }
  };
}
