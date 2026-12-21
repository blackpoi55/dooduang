import { useId } from "react";
import type { PlayingCard, PSuit } from "@/lib/playing/data";

const RED = "#c3122c";
const BLACK = "#16161d";
export const suitColor = (s: PSuit) => (s === "hearts" || s === "diamonds" ? RED : BLACK);

/** Suit shapes drawn in a 100×100 box */
export function SuitShape({ suit, x, y, size, flip = false }: { suit: PSuit; x: number; y: number; size: number; flip?: boolean }) {
  const s = size / 100;
  const t = `translate(${x - size / 2} ${y - size / 2}) scale(${s})${flip ? " rotate(180 50 50)" : ""}`;
  const fill = suitColor(suit);
  return (
    <g transform={t} fill={fill}>
      {suit === "hearts" && <path d="M50 92C20 68 3 50 3 31 3 15 15 5 28.5 5 38 5 45.5 10.5 50 19 54.5 10.5 62 5 71.5 5 85 5 97 15 97 31 97 50 80 68 50 92Z" />}
      {suit === "diamonds" && <path d="M50 2 86 50 50 98 14 50Z" />}
      {suit === "spades" && (
        <path d="M50 3C62 22 95 40 95 63 95 77 84 85 72.5 85 64 85 57 80.5 53.5 74 54.5 85 59 92 67 98H33C41 92 45.5 85 46.5 74 43 80.5 36 85 27.5 85 16 85 5 77 5 63 5 40 38 22 50 3Z" />
      )}
      {suit === "clubs" && (
        <>
          <circle cx="50" cy="27" r="20" />
          <circle cx="25" cy="59" r="20" />
          <circle cx="75" cy="59" r="20" />
          <circle cx="50" cy="55" r="11" />
          <path d="M50 52C52 74 58 89 68 98H32C42 89 48 74 50 52Z" />
        </>
      )}
    </g>
  );
}

// pip positions in a unit box (column x, row y); bottom-half pips are drawn upside down
const C = [0.22, 0.5, 0.78];
const PIPS: Record<string, [number, number][]> = {
  "2": [[C[1], 0], [C[1], 1]],
  "3": [[C[1], 0], [C[1], 0.5], [C[1], 1]],
  "4": [[C[0], 0], [C[2], 0], [C[0], 1], [C[2], 1]],
  "5": [[C[0], 0], [C[2], 0], [C[1], 0.5], [C[0], 1], [C[2], 1]],
  "6": [[C[0], 0], [C[2], 0], [C[0], 0.5], [C[2], 0.5], [C[0], 1], [C[2], 1]],
  "7": [[C[0], 0], [C[2], 0], [C[1], 0.25], [C[0], 0.5], [C[2], 0.5], [C[0], 1], [C[2], 1]],
  "8": [[C[0], 0], [C[2], 0], [C[1], 0.25], [C[0], 0.5], [C[2], 0.5], [C[1], 0.75], [C[0], 1], [C[2], 1]],
  "9": [[C[0], 0], [C[2], 0], [C[0], 1 / 3], [C[2], 1 / 3], [C[1], 0.5], [C[0], 2 / 3], [C[2], 2 / 3], [C[0], 1], [C[2], 1]],
  "10": [[C[0], 0], [C[2], 0], [C[1], 1 / 6], [C[0], 1 / 3], [C[2], 1 / 3], [C[0], 2 / 3], [C[2], 2 / 3], [C[1], 5 / 6], [C[0], 1], [C[2], 1]],
};

const r1 = (n: number) => Math.round(n * 10) / 10;

function CourtEmblem({ rank, color }: { rank: "J" | "Q" | "K"; color: string }) {
  // a crown, tiara or plumed cap above the letter (top half; mirrored for the bottom half)
  return (
    <g>
      {rank === "K" && <path d="M95 104 103 76 114 94 125 70 136 94 147 76 155 104Z" fill="#e0b448" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />}
      {rank === "Q" && (
        <>
          <path d="M98 104Q100 84 112 90 118 74 125 70 132 74 138 90 150 84 152 104Z" fill="#e0b448" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="125" cy="66" r="4.5" fill={color} />
        </>
      )}
      {rank === "J" && (
        <>
          <path d="M100 104Q104 84 125 82 146 84 150 104Z" fill="#e0b448" stroke={color} strokeWidth="2.5" />
          <path d="M136 84Q150 60 166 58 154 70 146 88" fill={color} opacity=".85" />
        </>
      )}
      <text x="125" y="150" textAnchor="middle" fontSize="50" fontFamily="var(--font-deco), serif" fontWeight="700" fill={color}>
        {rank}
      </text>
    </g>
  );
}

export function PlayingCardFace({ card, className = "" }: { card: PlayingCard; className?: string }) {
  const color = suitColor(card.suit);
  const isCourt = card.rank === "J" || card.rank === "Q" || card.rank === "K";
  const label = card.rank;
  const corner = (
    <g>
      <text x="25" y="46" textAnchor="middle" fontSize={label === "10" ? 30 : 36} fontWeight="700" fontFamily="var(--font-cinzel), serif" fill={color} letterSpacing={label === "10" ? -2 : 0}>
        {label}
      </text>
      <SuitShape suit={card.suit} x={25} y={66} size={24} />
    </g>
  );
  const box = { x: 66, y: 62, w: 118, h: 226 };
  const pid = useId();
  return (
    <svg viewBox="0 0 250 350" className={`block h-full w-full ${className}`} role="img" aria-label={card.nameTh}>
      <defs>
        <linearGradient id={pid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffdf7" />
          <stop offset="1" stopColor="#f1ebdc" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="248" height="348" rx="16" fill={`url(#${pid})`} stroke="#cfc6b0" strokeWidth="2" />
      {corner}
      <g transform="rotate(180 125 175)">{corner}</g>

      {card.rank === "A" && (
        <>
          {card.suit === "spades" && <circle cx="125" cy="175" r="66" fill="none" stroke={color} strokeWidth="2" strokeDasharray="2 5" />}
          <SuitShape suit={card.suit} x={125} y={175} size={card.suit === "spades" ? 96 : 82} />
        </>
      )}

      {PIPS[card.rank]?.map(([px, py], i) => (
        <SuitShape key={i} suit={card.suit} x={r1(box.x + px * box.w)} y={r1(box.y + 16 + py * (box.h - 32))} size={38} flip={py > 0.5} />
      ))}

      {isCourt && (
        <>
          <rect x="56" y="50" width="138" height="250" rx="6" fill="#fbf3df" stroke={color} strokeWidth="2.5" />
          <rect x="62" y="56" width="126" height="238" rx="4" fill="none" stroke="#e0b448" strokeWidth="1.5" />
          <line x1="62" y1="194" x2="188" y2="156" stroke={color} strokeOpacity=".35" strokeWidth="1.5" />
          <CourtEmblem rank={card.rank as "J" | "Q" | "K"} color={color} />
          <g transform="rotate(180 125 175)">
            <CourtEmblem rank={card.rank as "J" | "Q" | "K"} color={color} />
          </g>
          <SuitShape suit={card.suit} x={78} y={74} size={22} />
          <SuitShape suit={card.suit} x={172} y={276} size={22} flip />
        </>
      )}
    </svg>
  );
}

export function PlayingCardBack({ className = "" }: { className?: string }) {
  const lid = useId();
  return (
    <svg viewBox="0 0 250 350" className={`block h-full w-full ${className}`} aria-hidden>
      <defs>
        <pattern id={lid} width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="20" height="20" fill="#5a0f1c" />
          <path d="M0 10H20M10 0V20" stroke="#e0b448" strokeOpacity=".55" strokeWidth="1.2" />
          <circle cx="10" cy="10" r="2.2" fill="#f7dc8f" fillOpacity=".7" />
        </pattern>
      </defs>
      <rect x="1" y="1" width="248" height="348" rx="16" fill="#fbf3df" stroke="#cfc6b0" strokeWidth="2" />
      <rect x="12" y="12" width="226" height="326" rx="9" fill={`url(#${lid})`} stroke="#e0b448" strokeWidth="2" />
      <circle cx="125" cy="175" r="34" fill="#5a0f1c" stroke="#e0b448" strokeWidth="2.5" />
      <path d="M125 151l6 16 17 1-13 10 5 17-15-10-15 10 5-17-13-10 17-1Z" fill="#f7dc8f" />
    </svg>
  );
}
