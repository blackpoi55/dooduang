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

/** rising hum while the crystal ball gathers energy; call level(0..1) as it grows, then stop() */
export function startHum() {
  const c = ac();
  if (!c) return null;
  const out = c.createGain();
  out.gain.value = 0;
  const low = c.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 260;
  out.connect(c.destination);
  low.connect(out);
  const oscs = [55, 82.5, 110.6].map((f) => {
    const o = c.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = f;
    o.connect(low);
    o.start();
    return { o, f };
  });
  return {
    level(v: number) {
      const t = c.currentTime;
      out.gain.setTargetAtTime(v > 0 ? 0.025 + v * 0.07 : 0, t, 0.12);
      low.frequency.setTargetAtTime(260 + v * v * 1900, t, 0.12);
      oscs.forEach(({ o, f }) => o.frequency.setTargetAtTime(f * (1 + v), t, 0.15));
    },
    stop() {
      out.gain.setTargetAtTime(0, c.currentTime, 0.08);
      oscs.forEach(({ o }) => o.stop(c.currentTime + 0.6));
    },
  };
}

/** the crystal ball's answer: a deep boom, a rush of air, then a shimmer of bells */
export function playReveal(base = 523.25) {
  const c = ac();
  if (!c) return;
  const now = c.currentTime;
  const boom = c.createOscillator();
  const bg = c.createGain();
  boom.frequency.setValueAtTime(130, now);
  boom.frequency.exponentialRampToValueAtTime(34, now + 0.8);
  bg.gain.setValueAtTime(0.4, now);
  bg.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
  boom.connect(bg).connect(c.destination);
  boom.start(now);
  boom.stop(now + 1.4);

  const buf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5);
  const air = c.createBufferSource();
  air.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 0.7;
  f.frequency.setValueAtTime(3200, now);
  f.frequency.exponentialRampToValueAtTime(300, now + 0.9);
  const ag = c.createGain();
  ag.gain.value = 0.16;
  air.connect(f).connect(ag).connect(c.destination);
  air.start(now);

  [1, 1.25, 1.5, 2, 2.5, 3, 4].forEach((m, i) => {
    const t = now + 0.18 + i * 0.085;
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = base * m;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.07 / (1 + i * 0.35), t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + 2.5);
  });
}
