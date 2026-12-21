"use client";

import { useId, type ReactNode } from "react";
import type { Suit, TarotCard } from "@/lib/tarot/types";
import { ROMAN, COURT_TH } from "@/lib/tarot";

/* ---------- helpers ---------- */

/** round to 2dp so server and client render identical attribute strings */
const r2 = (n: number) => Math.round(n * 100) / 100;

function starPath(cx: number, cy: number, points: number, outer: number, inner: number, rot = -90) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = ((rot + (i * 180) / points) * Math.PI) / 180;
    d += `${i === 0 ? "M" : "L"}${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }
  return d + "Z";
}

function Rays({ cx, cy, r1, r2: rr, count, stroke, width = 2 }: { cx: number; cy: number; r1: number; r2: number; count: number; stroke: string; width?: number }) {
  return (
    <g stroke={stroke} strokeWidth={width} strokeLinecap="round">
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        return (
          <line
            key={i}
            x1={r2(cx + r1 * Math.cos(a))}
            y1={r2(cy + r1 * Math.sin(a))}
            x2={r2(cx + (i % 2 ? rr * 0.8 : rr) * Math.cos(a))}
            y2={r2(cy + (i % 2 ? rr * 0.8 : rr) * Math.sin(a))}
          />
        );
      })}
    </g>
  );
}

function Rose({ x, y, r, fill = "#fff8f0", stroke }: { x: number; y: number; r: number; fill?: string; stroke: string }) {
  return (
    <g>
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        return <circle key={i} cx={r2(x + r * 0.55 * Math.cos(a))} cy={r2(y + r * 0.55 * Math.sin(a))} r={r2(r * 0.55)} fill={fill} stroke={stroke} strokeWidth={1} />;
      })}
      <circle cx={x} cy={y} r={r * 0.3} fill="#e9c46a" />
    </g>
  );
}

/* ---------- suit symbols (centered at 0,0, ~48 tall) ---------- */

export function SuitSymbol({ suit, g, a }: { suit: Suit; g: string; a: string }) {
  switch (suit) {
    case "wands":
      return (
        <g>
          <line x1={0} y1={-24} x2={0} y2={24} stroke={g} strokeWidth={5} strokeLinecap="round" />
          <line x1={0} y1={-24} x2={0} y2={24} stroke="#5b3a1a" strokeWidth={2} strokeLinecap="round" opacity={0.6} />
          {[-16, -4, 8].map((y, i) => (
            <ellipse key={y} cx={i % 2 ? 5 : -5} cy={y} rx={5} ry={2.4} fill={a} transform={`rotate(${i % 2 ? 35 : -35} ${i % 2 ? 5 : -5} ${y})`} />
          ))}
        </g>
      );
    case "cups":
      return (
        <g stroke={g} strokeWidth={2} fill={a} fillOpacity={0.35}>
          <path d="M-14,-22 H14 Q15,-2 0,4 Q-15,-2 -14,-22 Z" />
          <path d="M0,4 V16" fill="none" strokeWidth={3} />
          <ellipse cx={0} cy={19} rx={10} ry={3.5} />
          <path d="M-14,-22 Q0,-17 14,-22" fill="none" />
        </g>
      );
    case "swords":
      return (
        <g stroke={g} strokeWidth={1.8} strokeLinejoin="round">
          <path d="M0,-28 L3.5,-21 L3.5,10 L-3.5,10 L-3.5,-21 Z" fill="#e5e7eb" fillOpacity={0.85} />
          <line x1={0} y1={-20} x2={0} y2={8} stroke="#94a3b8" strokeWidth={1} />
          <path d="M-12,10 H12" strokeWidth={3.5} strokeLinecap="round" />
          <line x1={0} y1={12} x2={0} y2={21} strokeWidth={3.5} />
          <circle cx={0} cy={24} r={3} fill={a} />
        </g>
      );
    case "pentacles":
      return (
        <g>
          <circle r={17} fill={a} fillOpacity={0.3} stroke={g} strokeWidth={2.2} />
          <circle r={13.5} fill="none" stroke={g} strokeWidth={0.8} />
          <path d={starPath(0, 0, 5, 12, 4.6)} fill="none" stroke={g} strokeWidth={1.6} strokeLinejoin="round" />
        </g>
      );
  }
}

const PIP_LAYOUT: Record<number, [number, number][]> = {
  2: [[0, -72], [0, 72]],
  3: [[0, -92], [0, 0], [0, 92]],
  4: [[-46, -62], [46, -62], [-46, 62], [46, 62]],
  5: [[-46, -72], [46, -72], [0, 0], [-46, 72], [46, 72]],
  6: [[-46, -88], [46, -88], [-46, 0], [46, 0], [-46, 88], [46, 88]],
  7: [[-46, -92], [46, -92], [0, -46], [-46, 0], [46, 0], [-46, 92], [46, 92]],
  8: [[-46, -96], [46, -96], [0, -48], [-46, 0], [46, 0], [0, 48], [-46, 96], [46, 96]],
  9: [[-46, -100], [46, -100], [-46, -34], [46, -34], [0, 0], [-46, 34], [46, 34], [-46, 100], [46, 100]],
  10: [[-46, -104], [46, -104], [0, -70], [-46, -36], [46, -36], [-46, 36], [46, 36], [0, 70], [-46, 104], [46, 104]],
};

function PipArt({ card, g, a }: { card: TarotCard; g: string; a: string }) {
  const suit = card.suit!;
  const n = card.number;
  if (n === 1) {
    return (
      <g>
        <circle r={78} fill={a} opacity={0.08} />
        <Rays cx={0} cy={0} r1={58} r2={92} count={24} stroke={a} width={1.2} />
        <circle r={56} fill="none" stroke={g} strokeWidth={1} strokeDasharray="2 5" />
        <g transform="scale(2.6)">
          <SuitSymbol suit={suit} g={g} a={a} />
        </g>
        {/* the hand from the cloud */}
        <path d="M-70,-95 q20,-18 40,-4 q14,-14 30,2" fill="none" stroke={g} strokeWidth={1.4} opacity={0.6} />
        {[-60, 60].map((x) => (
          <path key={x} d={starPath(x, 100, 4, 8, 2)} fill={g} opacity={0.7} />
        ))}
      </g>
    );
  }
  const pts = PIP_LAYOUT[n] ?? [];
  const scale = n >= 9 ? 1.05 : n >= 6 ? 1.2 : 1.45;
  return (
    <g>
      {pts.map(([x, y], i) => (
        <g
          key={i}
          transform={`translate(${x} ${y}) scale(${scale}) rotate(${suit === "swords" ? (i % 2 ? 18 : -18) : suit === "wands" ? (i % 2 ? 10 : -10) : 0})`}
        >
          <SuitSymbol suit={suit} g={g} a={a} />
        </g>
      ))}
    </g>
  );
}

function Crown({ kind, g, a }: { kind: number; g: string; a: string }) {
  if (kind === 11)
    return (
      <g stroke={g} strokeWidth={2} fill={a} fillOpacity={0.25}>
        <path d="M-26,0 Q-26,-26 0,-28 Q26,-26 26,0 Z" />
        <path d="M14,-24 C30,-50 50,-40 44,-64" fill="none" strokeWidth={2.5} />
        <path d="M18,-22 C34,-42 46,-36 40,-54" fill="none" strokeWidth={1.2} />
      </g>
    );
  if (kind === 12)
    return (
      <g stroke={g} strokeWidth={2} fill={a} fillOpacity={0.25}>
        <path d="M-24,4 V-18 Q-24,-40 0,-42 Q24,-40 24,-18 V4 Z" />
        <line x1={-24} y1={-12} x2={24} y2={-12} />
        <line x1={0} y1={-42} x2={0} y2={4} strokeWidth={1} />
        <path d="M0,-42 C10,-62 28,-58 26,-76 C20,-62 6,-64 0,-42" fill={a} fillOpacity={0.6} />
      </g>
    );
  if (kind === 13)
    return (
      <g stroke={g} strokeWidth={2} fill={a} fillOpacity={0.25}>
        <path d="M-30,0 L-34,-30 L-17,-14 L0,-40 L17,-14 L34,-30 L30,0 Z" />
        {[-34, 0, 34].map((x, i) => (
          <circle key={x} cx={x} cy={i === 1 ? -44 : -34} r={4} fill={g} />
        ))}
        <path d="M-30,0 Q0,8 30,0" fill="none" />
      </g>
    );
  return (
    <g stroke={g} strokeWidth={2} fill={a} fillOpacity={0.25}>
      <path d="M-32,0 L-32,-26 L-16,-14 L0,-32 L16,-14 L32,-26 L32,0 Z" />
      <rect x={-32} y={-4} width={64} height={8} rx={2} />
      <path d="M0,-32 V-50 M-7,-44 H7" fill="none" strokeWidth={2.5} />
      {[-20, 0, 20].map((x) => (
        <circle key={x} cx={x} cy={0} r={2.5} fill={g} />
      ))}
    </g>
  );
}

function CourtArt({ card, g, a }: { card: TarotCard; g: string; a: string }) {
  return (
    <g>
      <path d="M-70,110 V-40 Q-70,-120 0,-122 Q70,-120 70,-40 V110 Z" fill={a} fillOpacity={0.07} stroke={g} strokeWidth={1.2} />
      <path d="M-60,104 V-36 Q-60,-110 0,-112 Q60,-110 60,-36 V104" fill="none" stroke={g} strokeWidth={0.6} strokeDasharray="3 4" />
      <g transform="translate(0 -62) scale(1.15)">
        <Crown kind={card.number} g={g} a={a} />
      </g>
      <g transform="translate(0 30) scale(2.2)">
        <SuitSymbol suit={card.suit!} g={g} a={a} />
      </g>
      {card.number === 12 && (
        <path d="M-44,98 q8,-26 26,-20 q6,-10 18,-6" fill="none" stroke={g} strokeWidth={1.6} opacity={0.7} />
      )}
      {[-1, 1].map((s) => (
        <path key={s} d={starPath(s * 46, -100, 4, 7, 2)} fill={g} />
      ))}
    </g>
  );
}

/* ---------- Major arcana emblems (local coords, center 0,0; ±90 × ±130) ---------- */

function MajorArt({ n, g, a }: { n: number; g: string; a: string }): ReactNode {
  const S = { stroke: g, strokeWidth: 2, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (n) {
    case 0:
      return (
        <g {...S}>
          <circle cx={52} cy={-92} r={16} fill={a} fillOpacity={0.3} />
          <Rays cx={52} cy={-92} r1={20} r2={32} count={16} stroke={g} width={1.2} />
          <path d="M-90,130 V56 H30 L48,78 L40,130 Z" fill={a} fillOpacity={0.15} />
          <circle cx={-2} cy={-30} r={11} />
          <path d="M-2,-19 L-2,24 M-2,24 L-14,54 M-2,24 L16,46 M-2,-8 L-34,-44 M-2,-6 L22,-14" />
          <circle cx={-38} cy={-50} r={8} fill={a} fillOpacity={0.4} />
          <Rose x={26} y={-16} r={6} stroke={g} />
          <ellipse cx={-44} cy={44} rx={11} ry={6} />
          <circle cx={-33} cy={36} r={5} />
          <path d="M-60,-110 q10,-8 20,0 q10,-8 20,0" strokeWidth={1} opacity={0.6} />
        </g>
      );
    case 1:
      return (
        <g {...S}>
          <path d="M-22,-104 C-22,-120 -2,-120 0,-104 C2,-88 22,-88 22,-104 C22,-120 2,-120 0,-104 C-2,-88 -22,-88 -22,-104 Z" strokeWidth={2.4} />
          <line x1={0} y1={-84} x2={0} y2={-20} strokeWidth={4} />
          <circle cx={0} cy={-84} r={4} fill={g} />
          <circle cx={0} cy={-20} r={4} fill={g} />
          <path d="M0,-10 L0,30 M0,-4 L36,24 M36,24 L36,36" />
          <circle cx={0} cy={-2} r={0} />
          <rect x={-84} y={46} width={168} height={10} rx={2} fill={a} fillOpacity={0.25} />
          {(["wands", "cups", "swords", "pentacles"] as Suit[]).map((s, i) => (
            <g key={s} transform={`translate(${-60 + i * 40} 72) scale(0.55)`}>
              <SuitSymbol suit={s} g={g} a={a} />
            </g>
          ))}
          {[-70, -40, 40, 70].map((x) => (
            <Rose key={x} x={x} y={112} r={7} stroke={g} fill={x < 0 ? "#fecaca" : "#fff8f0"} />
          ))}
        </g>
      );
    case 2:
      return (
        <g {...S}>
          <rect x={-78} y={-120} width={24} height={240} fill="#0b0b12" />
          <rect x={54} y={-120} width={24} height={240} fill="#f5f0e1" fillOpacity={0.85} />
          <text x={-66} y={-80} fill={g} stroke="none" fontSize={16} textAnchor="middle" fontFamily="serif">B</text>
          <text x={66} y={-80} fill="#1a1038" stroke="none" fontSize={16} textAnchor="middle" fontFamily="serif">J</text>
          <path d="M-54,-110 Q0,-70 54,-110 V100 H-54 Z" fill={a} fillOpacity={0.1} strokeWidth={1} />
          {[-36, -12, 12, 36].map((x) => (
            <circle key={x} cx={x} cy={-60} r={5} fill="#be123c" fillOpacity={0.7} stroke="none" />
          ))}
          <circle cx={0} cy={-30} r={14} fill={a} fillOpacity={0.3} />
          <path d="M-30,-30 a12,12 0 1,0 8,-12 a9,9 0 1,1 -8,12" fill={g} stroke="none" />
          <path d="M30,-30 a12,12 0 1,1 -8,-12 a9,9 0 1,0 8,12" fill={g} stroke="none" />
          <rect x={-18} y={0} width={36} height={46} rx={3} fill="#f5f0e1" fillOpacity={0.2} />
          <text x={0} y={30} fill={g} stroke="none" fontSize={12} textAnchor="middle" fontFamily="serif">TORA</text>
          <path d="M-36,100 a30,30 0 1,0 72,0 a26,26 0 1,1 -72,0" fill={g} stroke="none" opacity={0.9} />
        </g>
      );
    case 3:
      return (
        <g {...S}>
          {Array.from({ length: 12 }, (_, i) => {
            const ang = ((200 + (i * 140) / 11) * Math.PI) / 180;
            return <path key={i} d={starPath(72 * Math.cos(ang), -40 + 72 * Math.sin(ang), 6, 6, 2.4)} fill={g} stroke="none" />;
          })}
          <circle cx={0} cy={-26} r={30} strokeWidth={3} fill={a} fillOpacity={0.15} />
          <line x1={0} y1={4} x2={0} y2={70} strokeWidth={3} />
          <line x1={-24} y1={40} x2={24} y2={40} strokeWidth={3} />
          {[-70, -55, 55, 70].map((x, k) => (
            <g key={x}>
              <path d={`M${x},128 Q${x + (k < 2 ? -4 : 4)},80 ${x},40`} strokeWidth={1.4} />
              {[50, 62, 74, 86].map((y) => (
                <ellipse key={y} cx={x + (y % 24 ? 4 : -4)} cy={y} rx={3} ry={6} fill="#e9c46a" stroke="none" transform={`rotate(${y % 24 ? 30 : -30} ${x} ${y})`} />
              ))}
            </g>
          ))}
          <path d="M-34,110 Q0,92 34,110" strokeWidth={1} />
        </g>
      );
    case 4:
      return (
        <g {...S}>
          <rect x={-66} y={-92} width={132} height={186} rx={6} fill={a} fillOpacity={0.12} />
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${sd * 66} -92)`}>
              <ellipse cx={0} cy={8} rx={8} ry={11} fill={a} fillOpacity={0.3} />
              <path d={`M0,0 c${sd * 18},-8 ${sd * 28},8 ${sd * 18},22 c${-sd * 8},9 ${-sd * 19},1 ${-sd * 13},-8 c${sd * 4},-5 ${sd * 10},-2 ${sd * 8},4`} strokeWidth={2.4} />
            </g>
          ))}
          <path d="M-22,-48 L-26,-74 L-12,-60 L0,-82 L12,-60 L26,-74 L22,-48 Z" fill={g} fillOpacity={0.35} />
          <circle cx={0} cy={-32} r={13} />
          <path d="M-12,-26 Q-8,2 0,6 Q8,2 12,-26" fill="#f5f0e1" fillOpacity={0.75} />
          <path d="M-38,64 L-30,0 Q0,-10 30,0 L38,64 Z" fill="#b91c1c" fillOpacity={0.55} />
          <path d="M-30,0 L-46,24 M30,0 L46,10" strokeWidth={3} />
          <g transform="translate(48 -14)">
            <ellipse cy={-14} rx={7} ry={9} />
            <line x1={0} y1={-5} x2={0} y2={52} strokeWidth={3.2} />
            <line x1={-9} y1={2} x2={9} y2={2} strokeWidth={3.2} />
          </g>
          <circle cx={-48} cy={28} r={10} fill={g} fillOpacity={0.45} />
          <path d="M-48,18 V10 M-52,13 H-44" />
          <text x={0} y={88} fill={g} stroke="none" fontSize={22} textAnchor="middle">
            {"\u2648\uFE0E"}
          </text>
          <path d="M-90,130 L-60,104 L-30,120 L0,98 L30,118 L60,100 L90,130" fill={a} fillOpacity={0.15} />
        </g>
      );
    case 5:
      return (
        <g {...S}>
          <rect x={-80} y={-110} width={18} height={200} fill={a} fillOpacity={0.15} />
          <rect x={62} y={-110} width={18} height={200} fill={a} fillOpacity={0.15} />
          <line x1={0} y1={-118} x2={0} y2={50} strokeWidth={4} />
          <line x1={-12} y1={-96} x2={12} y2={-96} strokeWidth={4} />
          <line x1={-20} y1={-78} x2={20} y2={-78} strokeWidth={4} />
          <line x1={-28} y1={-60} x2={28} y2={-60} strokeWidth={4} />
          <circle cx={0} cy={-118} r={5} fill={g} />
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(0 92) rotate(${s * 35})`}>
              <circle cy={-36} r={9} fill={s < 0 ? "#cbd5e1" : "#e9c46a"} fillOpacity={0.6} />
              <line x1={0} y1={-27} x2={0} y2={30} strokeWidth={3} />
              <path d="M0,18 h9 M0,26 h12" strokeWidth={3} />
            </g>
          ))}
        </g>
      );
    case 6:
      return (
        <g {...S}>
          <circle cx={0} cy={-104} r={18} fill={a} fillOpacity={0.35} />
          <Rays cx={0} cy={-104} r1={22} r2={34} count={18} stroke={g} width={1.2} />
          <path d="M-8,-66 C-60,-90 -84,-50 -70,-20 C-56,-44 -30,-50 -8,-46" fill={a} fillOpacity={0.2} />
          <path d="M8,-66 C60,-90 84,-50 70,-20 C56,-44 30,-50 8,-46" fill={a} fillOpacity={0.2} />
          <circle cx={0} cy={-58} r={9} />
          <circle cx={-48} cy={18} r={10} />
          <path d="M-48,28 V80 M-48,80 L-58,118 M-48,80 L-38,118 M-48,42 L-28,58" />
          <circle cx={48} cy={18} r={10} />
          <path d="M48,28 V80 M48,80 L38,118 M48,80 L58,118 M48,42 L28,58" />
          <path d="M0,74 C-14,58 -26,70 0,92 C26,70 14,58 0,74 Z" fill="#be123c" fillOpacity={0.7} />
          <path d="M70,120 C80,90 60,80 76,60 C90,44 70,36 80,24" strokeWidth={1.4} />
        </g>
      );
    case 7:
      return (
        <g {...S}>
          <path d="M-70,-82 Q0,-104 70,-82" strokeWidth={1.4} />
          {[-50, -25, 0, 25, 50].map((x) => (
            <path key={x} d={starPath(x, -90 + Math.abs(x) / 5, 6, 5, 2)} fill={g} stroke="none" />
          ))}
          <line x1={-70} y1={-82} x2={-70} y2={-20} />
          <line x1={70} y1={-82} x2={70} y2={-20} />
          <circle cx={0} cy={-54} r={11} />
          <path d="M-10,-42 L-14,-20 H14 L10,-42" />
          <rect x={-62} y={-20} width={124} height={66} rx={4} fill={a} fillOpacity={0.18} />
          <path d="M-30,6 q30,-22 60,0" strokeWidth={1.6} />
          <circle cx={0} cy={8} r={5} fill={g} />
          <circle cx={-62} cy={58} r={16} />
          <circle cx={62} cy={58} r={16} />
          <path d="M-62,42 V74 M-78,58 H-46 M62,42 V74 M46,58 H78" strokeWidth={1} />
          <path d="M-60,118 Q-50,86 -24,96 Q-18,116 -28,124 Z" fill="#0b0b12" />
          <path d="M60,118 Q50,86 24,96 Q18,116 28,124 Z" fill="#f5f0e1" fillOpacity={0.85} />
        </g>
      );
    case 8:
      return (
        <g {...S}>
          <path d="M-22,-110 C-22,-126 -2,-126 0,-110 C2,-94 22,-94 22,-110 C22,-126 2,-126 0,-110 C-2,-94 -22,-94 -22,-110 Z" strokeWidth={2.4} />
          <circle cx={-30} cy={-58} r={12} />
          <path d="M-30,-46 L-26,10 M-28,-30 L4,14 M-28,-24 L-2,30" />
          <circle cx={20} cy={40} r={30} fill={a} fillOpacity={0.3} />
          <Rays cx={20} cy={40} r1={30} r2={48} count={22} stroke={g} width={2} />
          <circle cx={10} cy={32} r={3} fill={g} />
          <circle cx={30} cy={32} r={3} fill={g} />
          <path d="M8,52 Q20,62 32,52" />
          {Array.from({ length: 8 }, (_, i) => (
            <Rose key={i} x={-76 + i * 22} y={110 + (i % 2) * 6} r={5} stroke={g} fill={i % 2 ? "#fecaca" : "#fff8f0"} />
          ))}
        </g>
      );
    case 9:
      return (
        <g {...S}>
          <path d="M-90,130 L-30,40 L0,62 L40,10 L90,130" fill={a} fillOpacity={0.15} />
          <path d="M40,10 L28,30 L40,26 L52,32 Z" fill="#f8fafc" fillOpacity={0.7} stroke="none" />
          <circle cx={-14} cy={-70} r={13} />
          <path d="M-14,-57 L-48,90 H24 L-14,-57 Z" fill={a} fillOpacity={0.18} />
          <path d="M-60,-40 L-74,110" strokeWidth={3} />
          <line x1={10} y1={-40} x2={40} y2={-40} />
          <line x1={40} y1={-40} x2={40} y2={-26} />
          <rect x={28} y={-26} width={24} height={34} rx={4} fill={a} fillOpacity={0.4} />
          <circle cx={40} cy={-9} r={20} fill="#fde68a" opacity={0.18} stroke="none" />
          <path d={starPath(40, -9, 6, 9, 4.5)} fill="#fef3c7" stroke="none" />
        </g>
      );
    case 10:
      return (
        <g {...S}>
          <circle r={74} fill={a} fillOpacity={0.12} strokeWidth={2.6} />
          <circle r={54} />
          <circle r={18} fill={a} fillOpacity={0.35} />
          {Array.from({ length: 8 }, (_, i) => {
            const t = (i * Math.PI) / 4;
            return <line key={i} x1={r2(18 * Math.cos(t))} y1={r2(18 * Math.sin(t))} x2={r2(54 * Math.cos(t))} y2={r2(54 * Math.sin(t))} strokeWidth={1.4} />;
          })}
          {["T", "A", "R", "O"].map((ch, i) => {
            const t = (i * Math.PI) / 2 - Math.PI / 2;
            return (
              <text key={ch} x={r2(64 * Math.cos(t))} y={r2(64 * Math.sin(t) + 5)} fill={g} stroke="none" fontSize={14} textAnchor="middle" fontFamily="serif">
                {ch}
              </text>
            );
          })}
          <path d="M-14,-96 L0,-118 L14,-96 Z" fill={g} stroke="none" />
          <path d="M-84,-30 C-70,-10 -96,10 -82,30 C-70,48 -94,60 -82,80" strokeWidth={2} />
          {[[-82, -116], [82, -116], [-82, 116], [82, 116]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={9} fill={a} fillOpacity={0.3} />
          ))}
        </g>
      );
    case 11:
      return (
        <g {...S}>
          <rect x={-80} y={-110} width={16} height={230} fill={a} fillOpacity={0.12} />
          <rect x={64} y={-110} width={16} height={230} fill={a} fillOpacity={0.12} />
          <path d="M0,-124 L5,-112 V20 H-5 V-112 Z" fill="#e5e7eb" fillOpacity={0.85} strokeWidth={1.6} />
          <line x1={-18} y1={20} x2={18} y2={20} strokeWidth={4} />
          <line x1={0} y1={22} x2={0} y2={40} strokeWidth={4} />
          <circle cx={0} cy={44} r={4} fill={g} />
          <circle cx={0} cy={-40} r={4} fill={g} />
          <line x1={-56} y1={-40} x2={56} y2={-40} strokeWidth={2.4} />
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M${s * 56},-40 L${s * 56 - 18},10 M${s * 56},-40 L${s * 56 + 18},10`} strokeWidth={1} />
              <path d={`M${s * 56 - 22},10 Q${s * 56},30 ${s * 56 + 22},10 Z`} fill={a} fillOpacity={0.35} />
            </g>
          ))}
        </g>
      );
    case 12:
      return (
        <g {...S}>
          <path d="M-70,-112 H70 M-60,-112 V130 M60,-112 V130" strokeWidth={5} stroke="#7c5a2a" />
          <path d="M-70,-112 H70" strokeWidth={1.4} />
          {[-48, -20, 24, 52].map((x) => (
            <ellipse key={x} cx={x} cy={-120} rx={6} ry={3} fill="#4ade80" fillOpacity={0.6} stroke="none" />
          ))}
          <line x1={0} y1={-112} x2={0} y2={-96} strokeWidth={1.4} />
          <path d="M0,-96 V-30 M0,-72 L-24,-60 L0,-48" strokeWidth={3} />
          <path d="M-14,-30 H14 L10,30 H-10 Z" fill={a} fillOpacity={0.3} />
          <path d="M-10,0 L-26,20 L-10,30 M10,0 L26,20 L10,30" />
          <circle cx={0} cy={48} r={34} fill="#fde68a" opacity={0.2} stroke="none" />
          <circle cx={0} cy={48} r={26} strokeWidth={1.2} />
          <circle cx={0} cy={48} r={13} />
        </g>
      );
    case 13:
      return (
        <g {...S}>
          <line x1={-64} y1={-120} x2={-64} y2={40} strokeWidth={3} />
          <path d="M-64,-118 H14 L2,-92 L14,-66 H-64 Z" fill="#0b0b12" />
          <Rose x={-26} y={-92} r={12} stroke={g} />
          <path d="M16,-10 C16,-44 -16,-54 -30,-30 C-44,-6 -30,18 -18,22 V40 H22 V22 C36,16 44,-4 34,-22 C30,-30 22,-30 16,-10 Z" fill="#f5f0e1" fillOpacity={0.88} />
          <ellipse cx={-10} cy={0} rx={8} ry={9} fill="#0b0b12" stroke="none" />
          <ellipse cx={18} cy={0} rx={8} ry={9} fill="#0b0b12" stroke="none" />
          <path d="M2,10 L-2,20 H6 Z" fill="#0b0b12" stroke="none" />
          <path d="M-12,32 V40 M-2,32 V40 M8,32 V40 M18,32 V40" stroke="#0b0b12" strokeWidth={1.4} />
          <rect x={-74} y={70} width={20} height={60} fill={a} fillOpacity={0.2} />
          <rect x={54} y={70} width={20} height={60} fill={a} fillOpacity={0.2} />
          <path d="M-30,130 A30,30 0 0,1 30,130 Z" fill="#fde68a" fillOpacity={0.6} />
          <Rays cx={0} cy={130} r1={34} r2={46} count={18} stroke={g} width={1} />
        </g>
      );
    case 14:
      return (
        <g {...S}>
          <path d="M-10,-100 C-70,-120 -86,-50 -72,-6 C-56,-40 -30,-56 -10,-60" fill="#be123c" fillOpacity={0.35} />
          <path d="M10,-100 C70,-120 86,-50 72,-6 C56,-40 30,-56 10,-60" fill="#be123c" fillOpacity={0.35} />
          <circle cx={0} cy={-98} r={11} />
          <circle cx={0} cy={-114} r={4} fill={g} />
          <rect x={-14} y={-76} width={28} height={28} />
          <path d="M0,-72 L11,-52 H-11 Z" fill={g} fillOpacity={0.5} />
          <g transform="translate(-42 -4)">
            <path d="M-12,-16 H12 Q12,4 0,8 Q-12,4 -12,-16 Z" fill={a} fillOpacity={0.4} />
          </g>
          <g transform="translate(42 44)">
            <path d="M-12,-16 H12 Q12,4 0,8 Q-12,4 -12,-16 Z" fill={a} fillOpacity={0.4} />
          </g>
          <path d="M-34,-16 C-6,-10 14,4 34,26" stroke="#7dd3fc" strokeWidth={3} strokeDasharray="5 4" />
          <path d="M-90,122 Q-40,110 -20,124 T60,92" strokeWidth={1.4} />
          <circle cx={66} cy={86} r={10} fill="#fde68a" fillOpacity={0.6} />
          <ellipse cx={-50} cy={118} rx={34} ry={7} stroke="#7dd3fc" />
        </g>
      );
    case 15:
      return (
        <g {...S}>
          <path d={starPath(0, -96, 5, 22, 9, 90)} fill={a} fillOpacity={0.4} />
          <path d="M-20,-62 C-46,-80 -48,-104 -40,-118 M20,-62 C46,-80 48,-104 40,-118" strokeWidth={3} />
          <path d="M-20,-50 L-90,-80 L-70,-50 L-88,-30 L-60,-24 L-70,0 L-20,-20 Z" fill="#0b0b12" />
          <path d="M20,-50 L90,-80 L70,-50 L88,-30 L60,-24 L70,0 L20,-20 Z" fill="#0b0b12" />
          <circle cx={0} cy={-42} r={20} fill="#0b0b12" />
          <circle cx={-7} cy={-46} r={3} fill="#ef4444" stroke="none" />
          <circle cx={7} cy={-46} r={3} fill="#ef4444" stroke="none" />
          <rect x={-40} y={10} width={80} height={36} fill={a} fillOpacity={0.15} />
          <path d="M-30,46 Q-40,70 -46,88 M30,46 Q40,70 46,88" strokeDasharray="3 3" strokeWidth={2.4} />
          <circle cx={-48} cy={98} r={9} />
          <path d="M-48,107 V130" />
          <circle cx={48} cy={98} r={9} />
          <path d="M48,107 V130" />
          <path d="M-48,128 Q-52,138 -60,136 M48,128 Q52,138 60,136" strokeWidth={1.2} />
        </g>
      );
    case 16:
      return (
        <g {...S}>
          <path d="M-90,130 Q-60,96 -40,108 Q0,90 40,108 Q60,96 90,130 Z" fill={a} fillOpacity={0.15} />
          <path d="M-28,110 L-22,-60 H22 L28,110 Z" fill="#3f3a52" fillOpacity={0.8} />
          {[-30, 10, 50].map((y) => (
            <rect key={y} x={-6} y={y} width={12} height={18} rx={6} fill="#f97316" fillOpacity={0.8} />
          ))}
          <path d="M-12,-80 L-18,-62 H18 L12,-80 L6,-70 L0,-84 L-6,-70 Z" fill={g} transform="rotate(32 30 -110) translate(20 -10)" />
          <path d="M84,-128 L30,-84 L48,-80 L4,-48" stroke="#fef08a" strokeWidth={4} />
          <path d="M-22,-58 q-10,-20 4,-30 q2,14 10,6 q-2,-14 10,-18 q-2,18 12,24" fill="#f97316" fillOpacity={0.7} stroke="#fdba74" strokeWidth={1} />
          {[[-62, -40], [-50, 10], [62, -20], [56, 30], [-70, 60]].map(([x, y], i) => (
            <path key={i} d={`M${x},${y} q4,-8 0,-14 q-4,6 0,14`} fill="#fde68a" stroke="none" />
          ))}
          <circle cx={-54} cy={-10} r={6} />
          <path d="M-54,-4 L-58,20 M-58,6 L-70,-6" strokeWidth={1.6} />
          <circle cx={56} cy={4} r={6} />
          <path d="M56,10 L60,32 M58,16 L72,8" strokeWidth={1.6} />
        </g>
      );
    case 17:
      return (
        <g {...S}>
          <circle cx={0} cy={-74} r={44} fill="#fef9c3" opacity={0.12} stroke="none" />
          <path d={starPath(0, -74, 8, 40, 14, -90)} fill="#fef3c7" fillOpacity={0.9} strokeWidth={1.2} />
          {[[-66, -112], [-74, -60], [-62, -16], [66, -112], [74, -60], [62, -16], [0, -10]].map(([x, y], i) => (
            <path key={i} d={starPath(x, y, 8, 11, 4)} fill="#fde68a" stroke="none" />
          ))}
          <ellipse cx={18} cy={104} rx={66} ry={16} fill="#38bdf8" fillOpacity={0.25} stroke="#7dd3fc" />
          <path d="M-60,40 q-8,14 -2,24 q12,4 16,-10 q-4,-12 -14,-14 Z" fill={a} fillOpacity={0.4} />
          <path d="M-50,62 C-40,86 -30,96 -20,104" stroke="#7dd3fc" strokeWidth={2.4} strokeDasharray="4 3" />
          <path d="M30,30 q-8,14 -2,24 q12,4 16,-10 q-4,-12 -14,-14 Z" fill={a} fillOpacity={0.4} />
          <path d="M42,50 C46,70 40,86 36,100" stroke="#7dd3fc" strokeWidth={2.4} strokeDasharray="4 3" />
          <path d="M-84,130 Q-70,106 -56,112" strokeWidth={1.4} />
        </g>
      );
    case 18:
      return (
        <g {...S}>
          <circle cx={0} cy={-76} r={36} fill="#e0e7ff" fillOpacity={0.15} />
          <Rays cx={0} cy={-76} r1={40} r2={56} count={32} stroke={g} width={1} />
          <path d="M8,-108 A32,32 0 1,0 8,-44 A26,26 0 1,1 8,-108 Z" fill="#e0e7ff" fillOpacity={0.85} stroke="none" />
          <circle cx={-6} cy={-80} r={2} fill="#1e1b4b" stroke="none" />
          {[-40, -20, 0, 20, 40].map((x, i) => (
            <path key={x} d={`M${x},${-26 + (i % 2) * 8} q4,-8 0,-12 q-4,4 0,12`} fill="#fde68a" stroke="none" />
          ))}
          <path d="M-82,40 V-4 L-72,-14 L-62,-4 V40 Z" fill={a} fillOpacity={0.2} />
          <path d="M82,40 V-4 L72,-14 L62,-4 V40 Z" fill={a} fillOpacity={0.2} />
          <path d="M0,108 C-20,80 24,64 4,40 C-12,20 10,4 0,-12" strokeWidth={1.4} strokeDasharray="4 4" />
          <ellipse cx={0} cy={116} rx={70} ry={14} fill="#38bdf8" fillOpacity={0.3} stroke="#7dd3fc" />
          <path d="M-8,112 q8,-14 16,0 M-4,106 l-6,-8 M4,106 l6,-8" stroke="#fb7185" strokeWidth={2} />
          <path d="M-56,74 l6,-14 l6,14 Z M-60,74 q10,6 20,0" fill="#e5e7eb" fillOpacity={0.5} strokeWidth={1.4} />
          <path d="M56,74 l-6,-14 l-6,14 Z M60,74 q-10,6 -20,0" fill="#6b7280" fillOpacity={0.6} strokeWidth={1.4} />
        </g>
      );
    case 19:
      return (
        <g {...S}>
          <circle cx={0} cy={-54} r={74} fill="#fde68a" opacity={0.12} stroke="none" />
          {Array.from({ length: 16 }, (_, i) => {
            const t = (i / 16) * Math.PI * 2;
            const x1 = r2(44 * Math.cos(t)), y1 = r2(-54 + 44 * Math.sin(t));
            const x2 = r2(72 * Math.cos(t)), y2 = r2(-54 + 72 * Math.sin(t));
            return i % 2 ? (
              <path key={i} d={`M${x1},${y1} Q${r2((x1 + x2) / 2 + 8 * Math.sin(t))},${r2((y1 + y2) / 2 - 8 * Math.cos(t))} ${x2},${y2}`} strokeWidth={2} />
            ) : (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={3} />
            );
          })}
          <circle cx={0} cy={-54} r={40} fill="#fbbf24" fillOpacity={0.85} />
          <circle cx={-13} cy={-60} r={3.5} fill="#7c2d12" stroke="none" />
          <circle cx={13} cy={-60} r={3.5} fill="#7c2d12" stroke="none" />
          <path d="M-14,-40 Q0,-30 14,-40" stroke="#7c2d12" />
          <path d="M-90,70 H90" strokeWidth={1.4} />
          {[-66, -22, 22, 66].map((x) => (
            <g key={x}>
              <line x1={x} y1={70} x2={x} y2={46} strokeWidth={1.6} />
              <Rays cx={x} cy={38} r1={6} r2={14} count={12} stroke="#fbbf24" width={3} />
              <circle cx={x} cy={38} r={6} fill="#78350f" stroke="none" />
            </g>
          ))}
          <ellipse cx={0} cy={106} rx={24} ry={12} fill="#f5f0e1" fillOpacity={0.75} />
          <circle cx={0} cy={84} r={9} fill="#fde68a" fillOpacity={0.6} />
          <path d="M14,92 L30,68 L46,74 L30,82" fill="#ef4444" fillOpacity={0.7} strokeWidth={1.2} />
        </g>
      );
    case 20:
      return (
        <g {...S}>
          <path d="M-90,-60 q20,-30 50,-14 q20,-30 54,-8 q30,-20 60,10 q20,10 16,30 H-90 Z" fill="#e0e7ff" fillOpacity={0.12} strokeWidth={1.2} />
          <circle cx={-18} cy={-100} r={11} />
          <path d="M-30,-104 C-80,-126 -90,-90 -78,-70 M-6,-104 C40,-130 70,-108 60,-80" fill="#be123c" fillOpacity={0.3} />
          <path d="M-10,-90 L58,-40 L62,-54 Z" fill={g} fillOpacity={0.6} />
          <rect x={20} y={-66} width={22} height={18} fill="#f5f0e1" fillOpacity={0.7} strokeWidth={1} transform="rotate(36 31 -57)" />
          <path d="M31,-66 V-48 M22,-57 H40" stroke="#be123c" strokeWidth={2} transform="rotate(36 31 -57)" />
          {[-56, 0, 56].map((x) => (
            <g key={x}>
              <rect x={x - 18} y={84} width={36} height={18} fill="#3f3a52" fillOpacity={0.7} />
              <circle cx={x} cy={54} r={8} />
              <path d={`M${x},62 V84 M${x},66 L${x - 16},44 M${x},66 L${x + 16},44`} />
            </g>
          ))}
          <path d="M-90,118 Q-45,108 0,118 T90,118" stroke="#7dd3fc" strokeWidth={1.4} />
        </g>
      );
    case 21:
      return (
        <g {...S}>
          <ellipse cx={0} cy={0} rx={58} ry={92} stroke="#4ade80" strokeWidth={6} opacity={0.7} />
          {Array.from({ length: 24 }, (_, i) => {
            const t = (i / 24) * Math.PI * 2;
            return (
              <ellipse
                key={i}
                cx={r2(58 * Math.cos(t))}
                cy={r2(92 * Math.sin(t))}
                rx={6}
                ry={2.6}
                fill="#86efac"
                stroke="none"
                transform={`rotate(${r2((t * 180) / Math.PI + 60)} ${r2(58 * Math.cos(t))} ${r2(92 * Math.sin(t))})`}
              />
            );
          })}
          <path d="M-12,-92 C-6,-102 6,-82 12,-92 C6,-102 -6,-82 -12,-92 Z M-12,92 C-6,82 6,102 12,92 C6,82 -6,102 -12,92 Z" stroke="#ef4444" fill="#ef4444" fillOpacity={0.5} />
          <circle cx={0} cy={-46} r={10} />
          <path d="M0,-36 L0,20 M0,20 L-14,58 M0,20 L10,40 L-6,52 M0,-24 L-22,-6 M0,-24 L22,-12" />
          <path d="M-8,-20 Q-30,10 0,20 Q24,8 8,-20" fill="#a78bfa" fillOpacity={0.3} strokeWidth={1} />
          {[[-78, -112, "♒"], [78, -112, "♏"], [-78, 116, "♉"], [78, 116, "♌"]].map(([x, y, s]) => (
            <g key={String(s)}>
              <circle cx={Number(x)} cy={Number(y) - 4} r={13} fill={a} fillOpacity={0.2} />
              <text x={Number(x)} y={Number(y) + 2} fill={g} stroke="none" fontSize={16} textAnchor="middle">
                {s}
              </text>
            </g>
          ))}
        </g>
      );
  }
  return null;
}

/* ---------- palettes ---------- */

const PALETTE: Record<string, { from: string; to: string; accent: string }> = {
  major: { from: "#2a1a5e", to: "#0b0620", accent: "#c4b5fd" },
  wands: { from: "#5a1a12", to: "#1a0605", accent: "#fb923c" },
  cups: { from: "#0f3557", to: "#040d1c", accent: "#7dd3fc" },
  swords: { from: "#33295c", to: "#0d0a1e", accent: "#e9d5ff" },
  pentacles: { from: "#1c4026", to: "#06140a", accent: "#fde68a" },
};

/* ---------- full card face ---------- */

export function CardFace({ card, className }: { card: TarotCard; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const pal = PALETTE[card.suit ?? "major"];
  const g = `url(#gold-${uid})`;
  const numeral =
    card.arcana === "major"
      ? ROMAN[card.number]
      : card.number === 1
        ? "ACE"
        : card.number <= 10
          ? ROMAN[card.number]
          : COURT_TH[card.number];

  const art =
    card.arcana === "major" ? (
      <MajorArt n={card.number} g={g} a={pal.accent} />
    ) : card.number >= 11 ? (
      <CourtArt card={card} g={g} a={pal.accent} />
    ) : (
      <PipArt card={card} g={g} a={pal.accent} />
    );

  const nameEn = card.name.toUpperCase();

  return (
    <svg viewBox="0 0 300 500" className={className} role="img" aria-label={`${card.name} ${card.nameTh}`}>
      <defs>
        <linearGradient id={`gold-${uid}`} gradientUnits="userSpaceOnUse" x1="-150" y1="-250" x2="300" y2="500">
          <stop offset="0%" stopColor="#fff1c1" />
          <stop offset="35%" stopColor="#e2b553" />
          <stop offset="65%" stopColor="#a8741f" />
          <stop offset="100%" stopColor="#f7dc8f" />
        </linearGradient>
        <radialGradient id={`bg-${uid}`} cx="50%" cy="42%" r="75%">
          <stop offset="0%" stopColor={pal.from} />
          <stop offset="100%" stopColor={pal.to} />
        </radialGradient>
        <radialGradient id={`glow-${uid}`} cx="50%" cy="45%" r="45%">
          <stop offset="0%" stopColor={pal.accent} stopOpacity="0.28" />
          <stop offset="100%" stopColor={pal.accent} stopOpacity="0" />
        </radialGradient>
        <pattern id={`dots-${uid}`} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="7" cy="7" r="0.7" fill={pal.accent} opacity="0.25" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="300" height="500" rx="18" fill={`url(#bg-${uid})`} />
      <rect x="0" y="0" width="300" height="500" rx="18" fill={`url(#dots-${uid})`} />
      <rect x="20" y="60" width="260" height="340" fill={`url(#glow-${uid})`} />
      <rect x="9" y="9" width="282" height="482" rx="12" fill="none" stroke={g} strokeWidth="3" />
      <rect x="17" y="17" width="266" height="466" rx="8" fill="none" stroke={g} strokeWidth="0.8" />
      {[[17, 17], [283, 17], [17, 483], [283, 483]].map(([x, y], i) => (
        <path key={i} d={starPath(x, y, 4, 9, 2.5)} fill={g} />
      ))}
      {/* numeral */}
      <path d="M110,48 H190" stroke={g} strokeWidth="0.6" />
      <text x="150" y="42" textAnchor="middle" fill={g} fontSize="22" fontFamily="var(--font-cinzel), serif" letterSpacing="3">
        {numeral}
      </text>
      {/* art */}
      <g transform="translate(150 225)">{art}</g>
      {/* name banner */}
      <path d="M30,412 H270 L260,436 L270,460 H30 L40,436 Z" fill="#0b0620" fillOpacity="0.55" stroke={g} strokeWidth="1.4" />
      <text
        x="150"
        y="432"
        textAnchor="middle"
        fill={g}
        fontSize={nameEn.length > 16 ? 13 : 16}
        fontFamily="var(--font-cinzel), serif"
        letterSpacing="1.5"
      >
        {nameEn}
      </text>
      <text x="150" y="452" textAnchor="middle" fill="#f5e9c8" fontSize="13" fontFamily="var(--font-thai), sans-serif">
        {card.nameTh}
      </text>
      <text x="150" y="477" textAnchor="middle" fill={pal.accent} opacity="0.7" fontSize="10" fontFamily="var(--font-thai), sans-serif">
        ธาตุ{card.element} · {card.astrology.split(" (")[0]}
      </text>
    </svg>
  );
}

/* ---------- card back ---------- */

export function CardBack({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const g = `url(#bgold-${uid})`;
  return (
    <svg viewBox="0 0 300 500" className={className} aria-hidden>
      <defs>
        <linearGradient id={`bgold-${uid}`} gradientUnits="userSpaceOnUse" x1="-150" y1="-250" x2="300" y2="500">
          <stop offset="0%" stopColor="#fff1c1" />
          <stop offset="40%" stopColor="#d9a441" />
          <stop offset="100%" stopColor="#f7dc8f" />
        </linearGradient>
        <radialGradient id={`bbg-${uid}`} cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor="#3b1d7a" />
          <stop offset="60%" stopColor="#1a0b3d" />
          <stop offset="100%" stopColor="#0a0418" />
        </radialGradient>
        <pattern id={`bpat-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M12,2 L14,10 L22,12 L14,14 L12,22 L10,14 L2,12 L10,10 Z" fill="#c4b5fd" opacity="0.09" />
        </pattern>
      </defs>
      <rect width="300" height="500" rx="18" fill={`url(#bbg-${uid})`} />
      <rect width="300" height="500" rx="18" fill={`url(#bpat-${uid})`} />
      <rect x="9" y="9" width="282" height="482" rx="12" fill="none" stroke={g} strokeWidth="3" />
      <rect x="18" y="18" width="264" height="464" rx="8" fill="none" stroke={g} strokeWidth="0.8" strokeDasharray="2 4" />
      <g transform="translate(150 250)" stroke={g} fill="none">
        <circle r="104" strokeWidth="1" />
        <circle r="96" strokeWidth="0.6" strokeDasharray="1 5" />
        <circle r="70" strokeWidth="1.4" />
        {Array.from({ length: 12 }, (_, i) => {
          const t = (i / 12) * Math.PI * 2;
          return <line key={i} x1={r2(70 * Math.cos(t))} y1={r2(70 * Math.sin(t))} x2={r2(96 * Math.cos(t))} y2={r2(96 * Math.sin(t))} strokeWidth="0.8" />;
        })}
        <path d={starPath(0, 0, 12, 66, 30)} strokeWidth="1.2" fill="#c4b5fd" fillOpacity="0.07" />
        <path d={starPath(0, 0, 6, 40, 23)} strokeWidth="1.4" />
        <circle r="18" fill="#fde68a" fillOpacity="0.15" strokeWidth="1.4" />
        <path d="M6,-12 A13,13 0 1,0 6,12 A10,10 0 1,1 6,-12 Z" fill={g} stroke="none" />
        {/* moon phases */}
        {[-2, -1, 0, 1, 2].map((k) => (
          <g key={k} transform={`translate(${k * 34} -150)`}>
            <circle r="9" strokeWidth="1" fill={k === 0 ? "#fde68a" : "none"} fillOpacity="0.5" />
            {k !== 0 && <path d={`M0,-9 A9,9 0 0,${k < 0 ? 0 : 1} 0,9 A${Math.abs(k) * 3},9 0 0,${k < 0 ? 1 : 0} 0,-9`} fill={g} stroke="none" />}
          </g>
        ))}
        {[-2, -1, 0, 1, 2].map((k) => (
          <path key={k} d={starPath(k * 34, 150, k === 0 ? 8 : 4, k === 0 ? 12 : 6, k === 0 ? 4 : 2)} fill={g} stroke="none" />
        ))}
      </g>
      {[[40, 40], [260, 40], [40, 460], [260, 460]].map(([x, y], i) => (
        <path key={i} d={starPath(x, y, 8, 12, 3)} fill={g} />
      ))}
    </svg>
  );
}
