"use client";

import { useEffect, useImperativeHandle, useRef, type PointerEventHandler, type Ref } from "react";
import { motion } from "motion/react";
import { TONE_INFO, type CrystalAnswer } from "@/lib/crystal/data";
import { SIGNS } from "@/lib/horoscope/data";
import { createOrb, type OrbRenderer, type OrbState } from "./orbShader";

export interface StageHandle {
  /** what is on stage right now, for the share image */
  capture(): { orb: HTMLCanvasElement | HTMLImageElement | null; ring: SVGSVGElement; stand: SVGSVGElement };
}

type Rgb = [number, number, number];
const hex = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as Rgb;
const VIOLET = hex("#a982ff");

interface Mote {
  kind: 0 | 1 | 2; // drifting, pulled in, thrown out
  a: number;
  r: number;
  va: number;
  vr: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  tint: number;
}

/** pre-drawn glow dot, so particles never need shadowBlur */
function glowSprite(color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 48;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(24, 24, 0, 24, 24, 24);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.14, color);
  g.addColorStop(0.42, color + "40");
  g.addColorStop(1, color + "00");
  x.fillStyle = g;
  x.fillRect(0, 0, 48, 48);
  return c;
}

/**
 * The whole scene. One animation loop drives the WebGL ball, the particles, the turning
 * circles and the shake, reading its goals from a ref so React never re-renders per frame.
 */
export default function CrystalStage({
  ref,
  progress,
  answer,
  holdable,
  onHold,
  onRelease,
}: {
  ref?: Ref<StageHandle>;
  progress: number;
  answer: CrystalAnswer | null;
  holdable: boolean;
  onHold: () => void;
  onRelease: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const orb = useRef<HTMLCanvasElement>(null);
  const motes = useRef<HTMLCanvasElement>(null);
  const outer = useRef<SVGSVGElement>(null);
  const inner = useRef<SVGSVGElement>(null);
  const rays = useRef<HTMLDivElement>(null);
  const aura = useRef<HTMLDivElement>(null);
  const stand = useRef<SVGSVGElement>(null);
  const goal = useRef<{ energy: number; answer: CrystalAnswer | null }>({ energy: 0, answer: null });
  const renderer = useRef<OrbRenderer | null>(null);
  /** picture of the ball, used while WebGL is unavailable */
  const still = useRef<HTMLImageElement | null>(null);
  const live = useRef<OrbState>({ t: 0, phase: 0, energy: 0, reveal: 0, flash: 0, color: VIOLET, mouse: [0, 0] });

  useEffect(() => {
    goal.current = { energy: progress / 100, answer };
  }, [progress, answer]);

  useImperativeHandle(ref, () => ({
    capture() {
      if (!renderer.current) return { orb: still.current?.naturalWidth ? still.current : null, ring: outer.current!, stand: stand.current! };
      let copy: HTMLCanvasElement | null = null;
      const src = orb.current;
      if (src) {
        // the drawing buffer is only readable right after a draw
        renderer.current.draw(720, { ...live.current, flash: 0, energy: 0, reveal: 1 });
        copy = document.createElement("canvas");
        copy.width = copy.height = 720;
        copy.getContext("2d")!.drawImage(src, 0, 0);
      }
      return { orb: copy, ring: outer.current!, stand: stand.current! };
    },
  }));

  useEffect(() => {
    const root = stage.current!;
    const canvas = orb.current!;
    const fx = motes.current!;
    const ctx = fx.getContext("2d")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = window.matchMedia("(pointer: coarse)").matches;
    let quality = phone ? 0.8 : 1;
    let crashes = 0;
    const fallBack = () => {
      renderer.current = null;
      root.dataset.gl = "off";
      if (!still.current) {
        still.current = new Image();
        still.current.src = "/crystal-orb.webp";
      }
    };
    const build = () => {
      renderer.current = createOrb(canvas, phone ? 10 : 14);
      if (renderer.current) root.dataset.gl = "on";
      else fallBack();
    };
    // Phones may take the graphics context away at any time. The browser then paints the canvas
    // white, so data-gl="off" hides it and shows the CSS ball until the context comes back.
    const lost = (e: Event) => {
      fallBack();
      if (document.visibilityState === "visible") {
        crashes++;
        quality = Math.max(0.5, quality * 0.6);
      }
      if (crashes < 3) e.preventDefault(); // asks the browser to restore it
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", build);
    build();

    const sprites = ["#ffd27a", "#b48cff", "#ff8fd0", "#8fd0ff"].map(glowSprite);
    const toneSprite = { yes: glowSprite("#ffd98a"), wait: glowSprite("#c9b6ff"), no: glowSprite("#ff9fb8") };
    const s = live.current;
    const list: Mote[] = [];
    let R = 150;
    let cx = 0;
    let cy = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let slow = 0;
    let frames = 0;
    let shown: CrystalAnswer | null = null;
    let turn = 0;
    let last = 0;
    let raf = 0;
    let visible = true;
    let odd = false;
    const aim = [0, 0];

    const measure = () => {
      const a = fx.getBoundingClientRect();
      w = a.width;
      h = a.height;
      R = canvas.offsetWidth / 2;
      const b = canvas.getBoundingClientRect();
      cx = b.left - a.left + b.width / 2;
      cy = b.top - a.top + b.height / 2;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      fx.width = Math.round(w * dpr);
      fx.height = Math.round(h * dpr);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);

    const add = (kind: Mote["kind"]) => {
      const a = Math.random() * Math.PI * 2;
      const r = kind === 1 ? R * (1.35 + Math.random() * 0.75) : R * (1.04 + Math.random() * 0.4);
      const speed = R * (0.9 + Math.random() * 2.6);
      list.push({
        kind,
        a,
        r,
        va: (kind === 1 ? 1.1 : 0.1) * (0.6 + Math.random() * 0.8),
        vr: -R * (0.35 + Math.random() * 0.4),
        x: Math.cos(a) * R * 0.95,
        y: Math.sin(a) * R * 0.95,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        life: 0,
        max: kind === 0 ? 3 + Math.random() * 4 : kind === 1 ? 2.4 : 1.1 + Math.random() * 1.3,
        size: (kind === 2 ? 5 : 3) + Math.random() * (kind === 2 ? 13 : 8),
        tint: Math.floor(Math.random() * sprites.length),
      });
    };

    const drawMotes = (dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const drifting = phone ? 16 : 30;
      if (list.length < drifting && Math.random() < 0.3) add(0);
      if (s.energy > 0.03 && goal.current.energy > 0 && list.length < (phone ? 80 : 150)) {
        const n = s.energy * (phone ? 1.6 : 2.8);
        for (let i = 0; i < Math.floor(n + Math.random()); i++) add(1);
      }
      for (let i = list.length - 1; i >= 0; i--) {
        const m = list[i];
        m.life += dt;
        let x: number;
        let y: number;
        if (m.kind === 2) {
          const drag = Math.exp(-dt * 2.1);
          m.vx *= drag;
          m.vy = m.vy * drag + R * 0.55 * dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          x = m.x;
          y = m.y;
        } else {
          m.a += m.va * dt * (m.kind === 1 ? 1 + s.energy * 2.2 : 1);
          if (m.kind === 1) m.r += m.vr * dt * (0.7 + s.energy * 1.6);
          x = Math.cos(m.a) * m.r;
          y = Math.sin(m.a) * m.r - (m.kind === 0 ? m.life * 5 : 0);
        }
        if (m.life > m.max || (m.kind === 1 && m.r < R * 0.9)) {
          list.splice(i, 1);
          continue;
        }
        const k = m.life / m.max;
        const alpha = m.kind === 2 ? (1 - k) * (1 - k) : Math.min(1, m.life * 3) * Math.min(1, (1 - k) * 3) * (m.kind === 0 ? 0.55 : 0.95);
        const size = m.size * (m.kind === 1 ? 0.6 + 0.8 * s.energy : 1) * 2;
        ctx.globalAlpha = alpha;
        ctx.drawImage(m.kind === 2 && shown && m.tint < 3 ? toneSprite[shown.tone] : sprites[m.tint], cx + x - size, cy + y - size, size * 2, size * 2);
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const raw = now - last;
      if (!visible) {
        last = now;
        return;
      }
      const g = goal.current;
      const busy = g.energy > 0 || s.energy > 0.02 || s.flash > 0.01 || (g.answer && s.reveal < 0.97);
      // resting: half rate is plenty and saves battery
      odd = !odd;
      if (!busy && odd) return;
      last = now;
      const dt = Math.min(raw / 1000, 0.05);

      if (g.answer && g.answer !== shown) {
        s.flash = 1;
        s.color = hex(TONE_INFO[g.answer.tone].color);
        if (!calm) for (let i = 0; i < (phone ? 70 : 130); i++) add(2);
      }
      shown = g.answer;

      s.energy += (g.energy - s.energy) * (1 - Math.exp(-dt * (g.energy > s.energy ? 7 : 3.2)));
      s.reveal += ((g.answer ? 1 : 0) - s.reveal) * (1 - Math.exp(-dt * 2.4));
      s.flash *= Math.exp(-dt * 2.7);
      s.t = (s.t + dt) % 600;
      s.phase += dt * (calm ? 0.08 : 0.26 + s.energy * s.energy * 4.6);
      s.mouse = [s.mouse[0] + (aim[0] - s.mouse[0]) * 0.07, s.mouse[1] + (aim[1] - s.mouse[1]) * 0.07];

      // keep it smooth on slow phones: lower the ball's resolution before dropping frames
      if (raw < 1000) {
        slow += busy ? raw : raw / 2;
        if (++frames === 20) {
          const mean = slow / 20;
          if (mean > 45) quality = Math.max(0.35, quality * 0.6);
          else if (mean > 21 && quality > 0.4) quality *= 0.8;
          slow = 0;
          frames = 0;
        }
      }
      const px = Math.round((Math.min(R * 2 * (window.devicePixelRatio || 1), phone ? 460 : 620) * quality) / 8) * 8;
      if (renderer.current) renderer.current.draw(Math.max(160, px), s);
      if (!calm) drawMotes(dt);

      if (!calm) turn += dt * (5 + s.energy * s.energy * 130 + s.flash * 90);
      outer.current!.style.transform = `rotate(${turn}deg)`;
      inner.current!.style.transform = `rotate(${-turn * 1.5}deg)`;
      const glow = Math.min(1, 0.42 + s.energy * 0.58 + s.reveal * 0.3);
      outer.current!.style.opacity = String(glow);
      inner.current!.style.opacity = String(glow * 0.9);
      rays.current!.style.opacity = String(Math.min(1, s.flash * 0.8 + s.reveal * 0.42 + s.energy * s.energy * 0.35));
      rays.current!.style.transform = `rotate(${turn * 0.4}deg)`;
      aura.current!.style.opacity = String(Math.min(1, 0.4 + s.energy * 0.6 + s.reveal * 0.25));
      const quake = calm ? 0 : Math.max(0, s.energy - 0.45) * 5 + s.flash * s.flash * 5;
      body.current!.style.transform = quake > 0.05 ? `translate(${(Math.random() - 0.5) * quake}px,${(Math.random() - 0.5) * quake}px)` : "";
    };
    raf = requestAnimationFrame((n) => {
      last = n;
      frame(n);
    });

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root);
    const move = (e: PointerEvent) => {
      const b = fx.getBoundingClientRect();
      aim[0] = Math.max(-1, Math.min(1, (e.clientX - b.left - cx) / (R * 2.2)));
      aim[1] = Math.max(-1, Math.min(1, (e.clientY - b.top - cy) / (R * 2.2)));
    };
    window.addEventListener("pointermove", move, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", build);
      renderer.current?.dispose();
      renderer.current = null;
    };
  }, []);

  const color = answer ? TONE_INFO[answer.tone].color : "#a982ff";
  const hold: PointerEventHandler<HTMLDivElement> = (e) => {
    if (!holdable) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    onHold();
  };

  return (
    <div ref={stage} className="crystal" style={{ "--tone": color } as React.CSSProperties}>
      <div ref={aura} className="crystal-aura" aria-hidden />
      <div ref={rays} className="crystal-rays" aria-hidden />
      <MagicCircle ref={outer} />
      <InnerCircle ref={inner} />
      <div ref={body} className="crystal-body">
        <div className="crystal-floor" aria-hidden />
        <div
          className={`crystal-orb ${holdable ? "holdable" : ""}`}
          onPointerDown={hold}
          onPointerUp={onRelease}
          onPointerCancel={onRelease}
          onContextMenu={(e) => holdable && e.preventDefault()}
        >
          <div className="crystal-mist" aria-hidden>
            <i />
            <i />
            <i />
          </div>
          <canvas ref={orb} aria-hidden />
          <div className="crystal-answer" aria-live="polite">
            {answer && (
              <motion.p
                key={answer.lines[0]}
                initial={{ opacity: 0, scale: 0.3, y: 30 }}
                animate={{ opacity: 1, scale: [0.3, 1.08, 1], y: 0 }}
                transition={{ delay: 0.35, duration: 1.7, ease: [0.16, 0.8, 0.24, 1] }}
                className="font-charm"
              >
                {answer.lines.map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </motion.p>
            )}
          </div>
        </div>
        <Stand ref={stand} />
      </div>
      {answer && (
        <div key={answer.lines[0]} aria-hidden>
          <i className="crystal-wave" />
          <i className="crystal-wave late" />
          <i className="crystal-flash" />
        </div>
      )}
      <canvas ref={motes} className="crystal-motes" aria-hidden />
    </div>
  );
}

/* ---------- turning circles ---------- */

const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [+(300 + r * Math.cos(a)).toFixed(2), +(300 + r * Math.sin(a)).toFixed(2)];
};
const poly = (r: number, n: number, step: number, from = 0) =>
  Array.from({ length: n }, (_, i) => polar(r, from + (i * step * 360) / n).join(",")).join(" ");

/** Zodiac wheel; colours are attributes, not CSS, so the share image can copy it as is. */
function MagicCircle({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} viewBox="0 0 600 600" className="crystal-ring" fill="none" stroke="#f3c877" aria-hidden>
      <circle cx="300" cy="300" r="296" strokeWidth="2" />
      <circle cx="300" cy="300" r="289" strokeWidth=".8" />
      <circle cx="300" cy="300" r="250" strokeWidth="1.4" />
      {Array.from({ length: 72 }, (_, i) => {
        const [x1, y1] = polar(289, i * 5);
        const [x2, y2] = polar(i % 6 === 3 ? 251 : 283, i * 5);
        return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} strokeWidth={i % 6 === 3 ? 1.2 : 0.9} />;
      })}
      {SIGNS.map((s, i) => {
        const [x, y] = polar(268, i * 30);
        return (
          <text
            key={s.key}
            x={x}
            y={y}
            transform={`rotate(${i * 30} ${x} ${y})`}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="25"
            fontFamily='"Segoe UI Symbol","Noto Sans Symbols 2","Apple Symbols",serif'
            fill="#ffe2a0"
            stroke="none"
          >
            {s.symbol + "\uFE0E"}
          </text>
        );
      })}
    </svg>
  );
}

function InnerCircle({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} viewBox="0 0 600 600" className="crystal-ring" fill="none" stroke="#c9a4ff" aria-hidden>
      <polygon points={poly(247, 12, 5)} strokeWidth="1" opacity=".75" />
      <polygon points={poly(247, 3, 1)} strokeWidth="1.5" />
      <polygon points={poly(247, 3, 1, 60)} strokeWidth="1.5" />
      {Array.from({ length: 6 }, (_, i) => {
        const [x, y] = polar(247, i * 60);
        return <circle key={i} cx={x} cy={y} r="6" fill="#f0dcff" stroke="#ffe2a0" strokeWidth="1.5" />;
      })}
    </svg>
  );
}

/* ---------- gold stand ---------- */

const CLAW = "M96 60C54 44 18 6 2 -46C-4 -66 8 -74 15 -58C27 -20 58 14 108 36Z";
const LIP = "M60 28Q200 112 340 28L328 58Q200 146 72 58Z";
const BEADS = Array.from({ length: 13 }, (_, i) => {
  const t = 0.05 + (i * 0.9) / 12;
  // along the middle of the lip
  return [(1 - t) ** 2 * 66 + 2 * t * (1 - t) * 200 + t * t * 334, (1 - t) ** 2 * 43 + 2 * t * (1 - t) * 129 + t * t * 43];
});

function Stand({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} viewBox="-20 -80 440 270" className="crystal-stand" aria-hidden>
      <defs>
        <linearGradient id="cs-gold" x1="0" x2="1">
          <stop offset="0" stopColor="#4d2c0b" />
          <stop offset=".18" stopColor="#c98a32" />
          <stop offset=".34" stopColor="#ffe9ae" />
          <stop offset=".5" stopColor="#d79a3e" />
          <stop offset=".68" stopColor="#fff3c9" />
          <stop offset=".84" stopColor="#b57526" />
          <stop offset="1" stopColor="#43260a" />
        </linearGradient>
        <linearGradient id="cs-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1203" stopOpacity="0" />
          <stop offset="1" stopColor="#2a1203" stopOpacity=".72" />
        </linearGradient>
        <radialGradient id="cs-gem" cx=".38" cy=".3" r=".75">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".25" stopColor="#e7b8ff" />
          <stop offset=".6" stopColor="#8b2be0" />
          <stop offset="1" stopColor="#2c0560" />
        </radialGradient>
        <radialGradient id="cs-bead" cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset=".5" stopColor="#e2a847" />
          <stop offset="1" stopColor="#5a340c" />
        </radialGradient>
      </defs>
      {/* stem and stepped base */}
      <path d="M146 92C152 122 138 134 112 142H288C262 134 248 122 254 92Z" fill="url(#cs-gold)" />
      <path d="M146 92C152 122 138 134 112 142H288C262 134 248 122 254 92Z" fill="url(#cs-shade)" />
      <path d="M98 142H302Q314 152 324 160H76Q86 152 98 142Z" fill="url(#cs-gold)" />
      <path d="M70 160H330Q346 172 330 184H70Q54 172 70 160Z" fill="url(#cs-gold)" />
      <path d="M70 160H330Q346 172 330 184H70Q54 172 70 160Z" fill="url(#cs-shade)" />
      <path d="M98 142H302M76 160H324" stroke="#fff0bd" strokeWidth="1.4" opacity=".8" />
      <path d="M84 172q9-9 18 0t18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0" fill="none" stroke="#ffe7a8" strokeWidth="1.6" opacity=".75" />
      {/* claws holding the ball */}
      {[undefined, "matrix(-1 0 0 1 400 0)"].map((t, i) => (
        <g key={i} transform={t}>
          <path d={CLAW} fill="url(#cs-gold)" stroke="#4d2c0b" strokeWidth="1" />
          <path d="M8 -52C20 -10 54 26 96 46" fill="none" stroke="#fff3c9" strokeWidth="1.8" opacity=".85" />
          <path d="M72 50C44 62 34 88 54 104C46 84 62 72 88 70Z" fill="url(#cs-gold)" stroke="#4d2c0b" strokeWidth=".8" />
        </g>
      ))}
      {/* cup */}
      <path d={LIP} fill="url(#cs-gold)" stroke="#4d2c0b" strokeWidth="1" />
      <path d={LIP} fill="url(#cs-shade)" opacity=".8" />
      <path d="M61 30Q200 114 339 30" fill="none" stroke="#fff6d2" strokeWidth="2.2" />
      {BEADS.map(([x, y], i) => i !== 6 && <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={i % 3 === 0 ? 6 : 3.6} fill={i % 3 === 0 ? "url(#cs-gem)" : "url(#cs-bead)"} stroke="#5a340c" strokeWidth=".7" />)}
      <path d="M200 62L222 90L200 124L178 90Z" fill="url(#cs-gold)" stroke="#4d2c0b" />
      <path d="M200 70L215 90L200 115L185 90Z" fill="url(#cs-gem)" stroke="#fff0bd" strokeWidth="1.2" />
      <path d="M200 70L206 90L200 115M185 90H215" fill="none" stroke="#fff" strokeWidth=".8" opacity=".55" />
    </svg>
  );
}
