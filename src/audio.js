let audioContext = null;
let muted = false;
let pendingTimeouts = [];
let activeOscillators = [];

function ensureContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
}

export function setMuted(value) {
  muted = value;
  if (muted) {
    stopAllAudio();
  }
}

export function isMuted() {
  return muted;
}

export function stopAllAudio() {
  pendingTimeouts.forEach(id => clearTimeout(id));
  pendingTimeouts = [];
  activeOscillators.forEach(osc => {
    try { osc.stop(); } catch (e) { /* already stopped */ }
  });
  activeOscillators = [];
}

function blip(freqStart, freqEnd, duration, type = 'triangle', volume = 0.08) {
  if (muted) return;
  const ctx = ensureContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + duration);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.onended = () => {
    activeOscillators = activeOscillators.filter(o => o !== osc);
  };
  activeOscillators.push(osc);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playNudge() {
  blip(240, 180, 0.1, 'triangle', 0.06);
}

export function playIncident() {
  if (muted) return;
  const ctx = ensureContext();
  blip(587.33, 587.33, 0.12, 'sine', 0.08);
  const timeoutId = setTimeout(() => {
    blip(880, 880, 0.18, 'sine', 0.08);
  }, 120);
  pendingTimeouts.push(timeoutId);
}

export function playDawnCallout() {
  if (muted) return;
  const ctx = ensureContext();
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  notes.forEach((freq, i) => {
    const timeoutId = setTimeout(() => blip(freq, freq, 0.35, 'sine', 0.1), i * 220);
    pendingTimeouts.push(timeoutId);
  });
}
