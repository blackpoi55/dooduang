"use client";

import type { TarotCard } from "@/lib/tarot/types";
import { CardBack, CardFace } from "./CardArt";

export default function TarotCard3D({
  card,
  reversed,
  flipped,
  onClick,
  glow,
  width,
  badge,
}: {
  card: TarotCard;
  reversed: boolean;
  flipped: boolean;
  onClick?: () => void;
  glow?: boolean;
  width: number;
  badge?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="card-3d card-shadow group relative block cursor-pointer outline-none transition-[filter] hover:brightness-110"
      style={{ width, height: (width * 5) / 3 }}
      aria-label={flipped ? `${card.name}${reversed ? " (กลับหัว)" : ""}` : "เปิดไพ่"}
    >
      {glow && !flipped && <div className="card-aura" />}
      <div className={`card-inner ${flipped ? "flipped" : ""}`}>
        <div className="card-side back">
          <CardBack className="h-full w-full" />
          {!flipped && <div className="holo" />}
        </div>
        <div className="card-side front">
          <div className="h-full w-full transition-transform duration-700" style={{ transform: reversed ? "rotate(180deg)" : undefined }}>
            <CardFace card={card} className="h-full w-full" />
          </div>
          <div className="holo opacity-60" />
        </div>
      </div>
      {badge && (
        <span className="absolute -left-2 -top-2 z-10 grid h-6 min-w-6 place-items-center rounded-full border border-gold-300/60 bg-[#1a0b3d] px-1.5 font-cinzel text-[11px] text-gold-200 shadow-[0_0_10px_rgba(217,164,65,.5)]">
          {badge}
        </span>
      )}
    </button>
  );
}
