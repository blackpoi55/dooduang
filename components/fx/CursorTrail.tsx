"use client";

import { useEffect, useRef } from "react";

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  hue: number;
}

export default function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let w = 0,
      h = 0,
      raf = 0,
      running = false;
    const ps: P[] = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const spawn = (x: number, y: number, n: number, burst = false) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = burst ? Math.random() * 4 + 1 : Math.random() * 0.8;
        ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (burst ? 0 : 0.3), life: 1, size: Math.random() * 2.4 + 0.8, hue: Math.random() < 0.6 ? 45 : 275 });
      }
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    const onMove = (e: PointerEvent) => spawn(e.clientX, e.clientY, 2);
    const onDown = (e: PointerEvent) => spawn(e.clientX, e.clientY, 22, true);

    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.02;
        p.vx *= 0.97;
        p.life -= 0.022;
        if (p.life <= 0) {
          ps.splice(i, 1);
          continue;
        }
        const r = p.size * p.life;
        ctx.fillStyle = `hsla(${p.hue},95%,75%,${p.life})`;
        ctx.beginPath();
        // 4-point sparkle
        ctx.moveTo(p.x, p.y - r * 2.4);
        ctx.quadraticCurveTo(p.x, p.y, p.x + r * 2.4, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + r * 2.4);
        ctx.quadraticCurveTo(p.x, p.y, p.x - r * 2.4, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - r * 2.4);
        ctx.fill();
      }
      if (ps.length) raf = requestAnimationFrame(loop);
      else {
        running = false;
        ctx.clearRect(0, 0, w, h);
      }
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[60] h-full w-full" />;
}
