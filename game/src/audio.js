// Night Bus 03:00 — sound. Everything is synthesized with WebAudio, so the
// game ships no audio files and loads nothing over the network.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let engineOsc = null;
  let engineGain = null;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure();
    if (!c || muted) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    pickup(combo) {
      const base = 520 + Math.min(combo, 8) * 40;
      tone(base, 0.09, 'sine', 0.12);
      setTimeout(() => tone(base * 1.5, 0.12, 'sine', 0.1), 70);
    },
    powerup() {
      tone(660, 0.1, 'triangle', 0.12);
      setTimeout(() => tone(880, 0.14, 'triangle', 0.12), 90);
    },
    hit() {
      tone(160, 0.25, 'sawtooth', 0.14, 60);
      tone(90, 0.3, 'square', 0.1, 40);
    },
    honk() {
      tone(370, 0.16, 'square', 0.09);
      tone(466, 0.16, 'square', 0.07);
    },
    stopClear() {
      [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'triangle', 0.11), i * 90));
    },
    gameOver() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.11), i * 130));
    },
    startEngine() {
      const c = ensure();
      if (!c || muted || engineOsc) return;
      engineOsc = c.createOscillator();
      engineGain = c.createGain();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 55;
      engineGain.gain.value = 0.015;
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 220;
      engineOsc.connect(filter);
      filter.connect(engineGain);
      engineGain.connect(c.destination);
      engineOsc.start();
    },
    stopEngine() {
      if (engineOsc) { try { engineOsc.stop(); } catch { /* already stopped */ } engineOsc = null; }
    },
    setEngineSpeed(ratio) {
      if (engineOsc) engineOsc.frequency.value = 55 + ratio * 45;
    },
  };
}
