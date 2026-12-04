// Gentle Bauhaus-inspired Web Audio chimes (works 100% offline, zero external files)

let audioCtx = null;

function getCtx() {
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  return audioCtx;
}

export function playChime(type = "tap", enabled = true) {
  if (!enabled) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();

    const now = ctx.currentTime;
    const presets = {
      tap: [{ freq: 523.25, dur: 0.08, delay: 0, gain: 0.05 }],
      xp: [
        { freq: 523.25, dur: 0.1, delay: 0, gain: 0.07 },
        { freq: 659.25, dur: 0.12, delay: 0.08, gain: 0.07 },
        { freq: 783.99, dur: 0.18, delay: 0.16, gain: 0.08 }
      ],
      complete: [
        { freq: 440, dur: 0.09, delay: 0, gain: 0.07 },
        { freq: 554.37, dur: 0.1, delay: 0.07, gain: 0.07 },
        { freq: 659.25, dur: 0.12, delay: 0.14, gain: 0.08 },
        { freq: 880, dur: 0.24, delay: 0.22, gain: 0.09 }
      ]
    };

    const notes = presets[type] || presets.tap;
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(n.freq, now + n.delay);
      gain.gain.setValueAtTime(0.001, now + n.delay);
      gain.gain.exponentialRampToValueAtTime(n.gain, now + n.delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.delay);
      osc.stop(now + n.delay + n.dur + 0.02);
    }
  } catch (_) {
    // Ignore audio errors on locked browsers
  }
}
