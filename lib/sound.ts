"use client";

let ctx: AudioContext | null = null;
let muted: boolean | null = null;
const listeners = new Set<() => void>();

export function setMuted(m: boolean) {
  muted = m;
  try {
    localStorage.setItem("dd-muted", m ? "1" : "0");
  } catch {}
  listeners.forEach((l) => l());
}
export function getMuted() {
  if (muted === null) {
    try {
      muted = localStorage.getItem("dd-muted") === "1";
    } catch {
      muted = false;
    }
  }
  return muted;
}
export function subscribeMuted(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function ac() {
  if (getMuted()) return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

/** soft paper swish for card movement */
export function playSwish(volume = 0.25) {
  const c = ac();
  if (!c) return;
  const len = 0.18;
  const buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 2200;
  f.Q.value = 0.8;
  const g = c.createGain();
  g.gain.value = volume;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

/** mystical chime for reveals */
export function playChime(base = 523.25) {
  const c = ac();
  if (!c) return;
  const now = c.currentTime;
  [1, 1.5, 2, 2.997].forEach((m, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = base * m;
    g.gain.setValueAtTime(0, now + i * 0.06);
    g.gain.linearRampToValueAtTime(0.08 / (i + 1), now + i * 0.06 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 1.8);
    o.connect(g).connect(c.destination);
    o.start(now + i * 0.06);
    o.stop(now + i * 0.06 + 2);
  });
}

/** low ambient hum while concentrating */
export function playDrone(duration = 3) {
  const c = ac();
  if (!c) return;
  const now = c.currentTime;
  [110, 164.8, 220.5].forEach((f) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "triangle";
    o.frequency.value = f;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.035, now + 0.8);
    g.gain.linearRampToValueAtTime(0, now + duration);
    o.connect(g).connect(c.destination);
    o.start(now);
    o.stop(now + duration + 0.1);
  });
}

/** dry wooden click: sticks rattling in a เซียมซี cylinder, or a ไม้ปัวะ block landing */
export function playClack(volume = 0.3, pitch = 1) {
  const c = ac();
  if (!c) return;
  const now = c.currentTime;
  const len = 0.05;
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * len), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = (900 + Math.random() * 700) * pitch;
  f.Q.value = 4;
  const g = c.createGain();
  g.gain.setValueAtTime(volume, now);
  src.connect(f).connect(g).connect(c.destination);
  src.start(now);
}
