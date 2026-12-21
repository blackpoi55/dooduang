"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { CardBack } from "./CardArt";
import type { DeckEntry } from "@/lib/tarot";
import { useElementWidth } from "@/lib/useElementWidth";
import { playChime, playSwish } from "@/lib/sound";
import type { SpreadPosition } from "@/lib/tarot/spreads";

export default function PickStage({
  deck,
  positions,
  onDone,
}: {
  deck: DeckEntry[];
  positions: SpreadPosition[];
  onDone: (indices: number[]) => void;
}) {
  const need = positions.length;
  const [picked, setPicked] = useState<number[]>([]);
  const [hover, setHover] = useState<number | null>(null);
  const [ref, width] = useElementWidth<HTMLDivElement>();

  const pick = (i: number) => {
    if (picked.includes(i) || picked.length >= need) return;
    const next = [...picked, i];
    setPicked(next);
    playSwish(0.35);
    if (next.length === need) {
      playChime(659.25);
      setTimeout(() => onDone(next), 1100);
    }
  };

  const N = deck.length;
  const arc = width >= 640 && typeof window !== 'undefined' && !window.matchMedia("(pointer: coarse)").matches;
  // arc geometry
  const cw = Math.max(46, Math.min(86, width / 13));
  const ch = (cw * 5) / 3;
  const span = 38; // degrees each side
  const R = (width - cw) / (2 * Math.sin((span * Math.PI) / 180));
  const depth = R * (1 - Math.cos((span * Math.PI) / 180));
  // mobile wrap geometry
  const mw = 46;
  const step = 44;
  const perRow = Math.max(1, Math.floor((width - mw) / step) + 1);
  const rows = Math.ceil(N / perRow);
  const rowH = 58;

  return (
    <div className="flex flex-col items-center">
      <h2 className="text-center font-charm text-4xl text-gold sm:text-5xl">เลือกไพ่ {need} ใบ</h2>
      <p className="mt-3 max-w-lg text-center text-violet-200/70">
        ปล่อยใจให้ว่าง แล้วเลือกไพ่ที่รู้สึกดึงดูดที่สุด ไม่ต้องคิด ให้สัญชาตญาณนำทาง
      </p>

      {/* tray */}
      <div className="mt-6 flex min-h-[110px] flex-wrap items-end justify-center gap-3">
        {positions.map((p, k) => (
          <div key={k} className="flex flex-col items-center gap-1.5">
            <div className="relative grid h-[84px] w-[50px] place-items-center rounded-md border border-dashed border-gold-300/30">
              <AnimatePresence>
                {picked[k] !== undefined && (
                  <motion.div
                    initial={{ y: 160, opacity: 0, rotate: -20, scale: 1.4 }}
                    animate={{ y: 0, opacity: 1, rotate: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 180, damping: 16 }}
                    className="card-shadow absolute inset-0"
                  >
                    <CardBack className="h-full w-full" />
                  </motion.div>
                )}
              </AnimatePresence>
              {picked[k] === undefined && <span className="font-cinzel text-xs text-gold-300/50">{k + 1}</span>}
            </div>
            <span className="max-w-[72px] truncate text-[11px] text-violet-200/60">{p.label.replace(/^\d+ · /, "")}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 font-cinzel text-sm tracking-widest text-gold-300/80">
        {picked.length} / {need}
      </div>

      {/* the fan */}
      <div ref={ref} className="relative mt-6 w-full">
        {width > 0 && arc && (
          <div className="relative w-full" style={{ height: depth + ch + 60 }}>
            {deck.map((_, i) => {
              const t = N === 1 ? 0 : i / (N - 1);
              const ang = -span + t * span * 2;
              const rad = (ang * Math.PI) / 180;
              const x = width / 2 + R * Math.sin(rad) - cw / 2;
              const y = 40 + R * (1 - Math.cos(rad));
              const taken = picked.includes(i);
              const isHover = hover === i;
              return (
                <motion.button
                  type="button"
                  key={i}
                  onClick={() => pick(i)}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover((h) => (h === i ? null : h))}
                  className="absolute left-0 top-0 origin-bottom"
                  style={{ width: cw, height: ch, zIndex: i }}
                  initial={{ x: width / 2 - cw / 2, y: 40 + depth / 2, rotate: 0, opacity: 0 }}
                  animate={{
                    x,
                    y: taken ? y - 220 : isHover ? y - 26 : y,
                    rotate: ang,
                    opacity: taken ? 0 : 1,
                    scale: taken ? 0.6 : isHover ? 1.06 : 1,
                  }}
                  transition={{ type: "spring", stiffness: 160, damping: 20, delay: picked.length === 0 && hover === null ? i * 0.008 : 0 }}
                  aria-label={`ไพ่ใบที่ ${i + 1}`}
                  disabled={taken}
                >
                  <div className="card-shadow relative h-full w-full">
                    <CardBack className="h-full w-full" />
                    {isHover && <div className="pointer-events-none absolute -inset-1 rounded-md shadow-[0_0_24px_6px_rgba(250,220,140,.55)]" />}
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}

        {width > 0 && !arc && (
          <div className="relative mx-auto" style={{ height: rows * rowH + 50, width: Math.min(width, (perRow - 1) * step + mw) }}>
            {deck.map((_, i) => {
              const r = Math.floor(i / perRow);
              const c = i % perRow;
              const taken = picked.includes(i);
              return (
                <motion.button
                  type="button"
                  key={i}
                  onClick={() => pick(i)}
                  className="absolute left-0 top-0 disabled:pointer-events-none"
                  style={{ width: mw, height: (mw * 5) / 3, zIndex: i }}
                  initial={{ opacity: 0, y: 0, x: 0 }}
                  animate={{
                    x: c * step,
                    y: r * rowH + (taken ? -60 : 0),
                    rotate: ((i * 37) % 7) - 3,
                    opacity: taken ? 0 : 1,
                  }}
                  transition={{ type: "spring", stiffness: 170, damping: 20, delay: picked.length === 0 ? i * 0.006 : 0 }}
                  aria-label={`ไพ่ใบที่ ${i + 1}`}
                  disabled={taken}
                >
                  <div className="card-shadow h-full w-full active:brightness-150">
                    <CardBack className="h-full w-full" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
