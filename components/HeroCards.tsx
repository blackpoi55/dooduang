"use client";

import { useRef, useState } from "react";
import { CardBack, CardFace } from "@/components/tarot/CardArt";
import { getCard } from "@/lib/tarot";

const ZODIAC = "♈♉♊♋♌♍♎♏♐♑♒♓".split("").map((z) => z + "\uFE0E");

export default function HeroCards() {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cards = ["major-18", "major-17", "major-19"].map((id) => getCard(id)!);

  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      className="relative mx-auto aspect-square w-full max-w-[520px] select-none"
      style={{ perspective: 1200 }}
    >
      {/* zodiac rings */}
      <div className="spin-slow absolute inset-[4%] rounded-full border border-gold-300/20">
        {ZODIAC.map((z, i) => (
          <span
            key={z}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-lg text-gold-300/60"
            style={{
              left: `${(50 + 46 * Math.sin((i * Math.PI) / 6)).toFixed(3)}%`,
              top: `${(50 - 46 * Math.cos((i * Math.PI) / 6)).toFixed(3)}%`,
            }}
          >
            {z}
          </span>
        ))}
      </div>
      <div className="spin-slower absolute inset-[14%] rounded-full border border-dashed border-violet-300/20" />
      <div className="absolute inset-[22%] rounded-full border border-gold-300/10" />

      {/* orb */}
      <div className="float absolute left-1/2 top-[56%] h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2">
        <div className="orb absolute inset-0 rounded-full" />
        <div className="orb-swirl absolute inset-[10%] rounded-full" />
        <div className="absolute -bottom-[16%] left-1/2 h-[18%] w-[70%] -translate-x-1/2 rounded-[50%] bg-gradient-to-b from-gold-400 to-gold-600 shadow-[0_10px_30px_rgba(0,0,0,.6)]" />
      </div>

      {/* fanned cards */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out"
        style={{ transform: `rotateY(${tilt.x * 10}deg) rotateX(${-tilt.y * 10}deg)`, transformStyle: "preserve-3d" }}
      >
        {cards.map((c, i) => {
          const rot = (i - 1) * 16;
          return (
            <div
              key={c.id}
              className="card-shadow absolute left-1/2 top-[8%] w-[30%]"
              style={{
                transform: `translateX(-50%) translateX(${(i - 1) * 62}%) translateY(${Math.abs(i - 1) * 8}%) rotate(${rot}deg) translateZ(${i === 1 ? 40 : 0}px)`,
                zIndex: i === 1 ? 3 : 1,
              }}
            >
              <div
                className="relative aspect-[3/5] overflow-hidden rounded-[6%/3.6%]"
                style={{ animation: `float ${6 + i}s ease-in-out ${i * 0.7}s infinite` }}
              >
                <CardFace card={c} className="h-full w-full" />
                <div className="holo" />
              </div>
            </div>
          );
        })}
        <div className="card-shadow absolute bottom-[4%] left-[6%] w-[16%] -rotate-12 opacity-80">
          <CardBack className="h-auto w-full" />
        </div>
        <div className="card-shadow absolute bottom-[8%] right-[6%] w-[16%] rotate-[18deg] opacity-80">
          <CardBack className="h-auto w-full" />
        </div>
      </div>
    </div>
  );
}
