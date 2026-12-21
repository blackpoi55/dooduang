"use client";

import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  z: number;
  r: number;
  tw: number;
  sp: number;
  color: string;
}
interface Shooting {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let w = 0,
      h = 0,
      dpr = 1,
      raf = 0;
    let stars: Star[] = [];
    const shooting: Shooting[] = [];
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const COLORS = ["hsl(45,90%,85%)", "hsl(260,90%,85%)", "hsl(200,90%,85%)", "#fff"];
    let lastDraw = -1000;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(Math.floor((w * h) / (finePointer ? 3200 : 4200)), finePointer ? 420 : 220);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random() * 0.9 + 0.1,
        r: Math.random() * 1.3 + 0.2,
        tw: Math.random() * Math.PI * 2,
        sp: Math.random() * 0.02 + 0.005,
        color: COLORS[Math.floor(Math.random() * 4)],
      }));
    };
    resize();
    window.addEventListener("resize", resize);
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / w - 0.5) * 2;
      mouse.ty = (e.clientY / h - 0.5) * 2;
    };
    if (finePointer) window.addEventListener("pointermove", onMove);

    const loop = (now = 0) => {
      // twinkling is slow, so ~30 fps is indistinguishable and halves the work
      if (now - lastDraw < 30) {
        raf = requestAnimationFrame(loop);
        return;
      }
      lastDraw = now;
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.tw += s.sp * 2;
        const a = 0.35 + Math.sin(s.tw) * 0.35 + s.z * 0.3;
        const px = s.x - mouse.x * 18 * s.z;
        const py = s.y - mouse.y * 18 * s.z;
        const r = s.r * s.z + 0.2;
        ctx.globalAlpha = a > 1 ? 1 : a;
        ctx.fillStyle = s.color;
        if (r < 0.9) {
          ctx.fillRect(px - r, py - r, r * 2, r * 2);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
        if (s.r > 1.3 && a > 0.75) {
          ctx.globalAlpha = Math.min(1, (a - 0.75) * 1.6);
          ctx.fillStyle = "rgb(255,240,200)";
          ctx.fillRect(px - 5, py - 0.3, 10, 0.6);
          ctx.fillRect(px - 0.3, py - 5, 0.6, 10);
        }
      }
      ctx.globalAlpha = 1;
      if (!reduce && Math.random() < 0.006 && shooting.length < 2) {
        shooting.push({ x: Math.random() * w * 0.8 + w * 0.2, y: Math.random() * h * 0.4, vx: -(6 + Math.random() * 5), vy: 2.5 + Math.random() * 2, life: 1 });
      }
      for (let i = shooting.length - 1; i >= 0; i--) {
        const s = shooting[i];
        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 14, s.y - s.vy * 14);
        grad.addColorStop(0, `rgba(255,245,220,${s.life})`);
        grad.addColorStop(1, "rgba(255,245,220,0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 14, s.y - s.vy * 14);
        ctx.stroke();
        s.x += s.vx * 2;
        s.y += s.vy * 2;
        s.life -= 0.024;
        if (s.life <= 0) shooting.splice(i, 1);
      }
      if (!reduce) raf = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-20 bg-[#05020f]">
        <div className="nebula nebula-a" />
        <div className="nebula nebula-b" />
        <div className="nebula nebula-c" />
      </div>
      <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />
    </>
  );
}
