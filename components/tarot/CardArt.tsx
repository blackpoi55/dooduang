import Image from "next/image";
import type { TarotCard } from "@/lib/tarot/types";

export function CardFace({ card, className }: { card: TarotCard; className?: string }) {
  return (
    <span className={`printed-card card-print ${className ?? ""}`}>
      <Image unoptimized draggable={false} fill
        src={`/cards/${card.id}.webp`} alt={`${card.nameTh} · ${card.name}`} />
    </span>
  );
}

export function CardBack({ className }: { className?: string }) {
  return (
    <Image unoptimized draggable={false} width={300} height={500}
      src="/cards/back.webp" alt="" className={`printed-card ${className ?? ""}`} />
  );
}
