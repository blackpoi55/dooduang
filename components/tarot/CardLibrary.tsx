"use client";

import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { DECK, SUIT_INFO } from "@/lib/tarot";
import type { Suit, TarotCard } from "@/lib/tarot/types";
import { CardFace } from "./CardArt";
import CardModal from "./CardModal";

const FILTERS: { key: "all" | "major" | Suit; label: string }[] = [
  { key: "all", label: "ทั้งหมด 78 ใบ" },
  { key: "major", label: "ไพ่ชุดใหญ่ 22 ใบ" },
  { key: "wands", label: "ไม้เท้า · ไฟ" },
  { key: "cups", label: "ถ้วย · น้ำ" },
  { key: "swords", label: "ดาบ · ลม" },
  { key: "pentacles", label: "เหรียญ · ดิน" },
];

export default function CardLibrary() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<{ card: TarotCard; reversed: boolean } | null>(null);

  const cards = useMemo(() => {
    const s = q.trim().toLowerCase();
    return DECK.filter((c) => (filter === "all" ? true : filter === "major" ? c.arcana === "major" : c.suit === filter)).filter(
      (c) =>
        !s ||
        c.name.toLowerCase().includes(s) ||
        c.nameTh.includes(s) ||
        c.keywords.upright.some((k) => k.includes(s)) ||
        c.keywords.reversed.some((k) => k.includes(s)),
    );
  }, [filter, q]);

  return (
    <div className="reading-page mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
      <div className="text-center">
        <p className="font-cinzel text-xs tracking-[0.4em] text-gold-300/70">THE BOOK OF CARDS</p>
        <h1 className="mt-2 font-charm text-5xl text-gold glow-text sm:text-6xl">คลังความหมายไพ่ทาโรต์</h1>
        <p className="mx-auto mt-3 max-w-2xl text-violet-200/65">
          ความหมายครบทั้ง 78 ใบ ทั้งหัวตั้งและกลับหัว อ้างอิงสำรับ Rider-Waite-Smith (1909) พร้อมธาตุและโหราศาสตร์ตามระบบ Golden Dawn
        </p>
      </div>

      <div className="mt-8 flex flex-col items-center gap-4">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-3 py-2.5 text-sm transition ${
                filter === f.key ? "bg-gold-300/20 text-gold-100 shadow-[0_0_16px_rgba(250,220,140,.3)]" : "border border-violet-300/20 text-violet-200/70 hover:text-gold-200"
              }`}
              style={f.key !== "all" && f.key !== "major" ? { borderColor: filter === f.key ? undefined : SUIT_INFO[f.key].color + "44" } : undefined}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="ค้นหาไพ่" placeholder="ค้นหาชื่อไพ่หรือคำสำคัญ…"
          className="w-full max-w-md rounded-full border border-gold-300/25 bg-black/30 px-5 py-2.5 text-violet-50 outline-none placeholder:text-violet-200/60 focus:border-gold-200"
        />
      </div>

      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-7 min-[480px]:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
        {cards.map((c, i) => (
          <motion.button
            key={c.id}
            type="button"
            layout
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.015, 0.4) }}
            whileHover={{ y: -8, rotate: -1.5 }}
            onClick={() => setOpen({ card: c, reversed: false })}
            className="group min-w-0 text-left"
          >
            <div className="card-shadow relative overflow-hidden rounded-[6%/3.6%]">
              <CardFace card={c} className="h-auto w-full" />
              <div className="holo opacity-0 transition group-hover:opacity-100" />
            </div>
            <div className="mt-3 text-center text-gold-200">{c.nameTh}</div>
            <div className="mt-1 truncate text-center text-xs text-violet-200/60">{c.keywords.upright.slice(0, 2).join(" · ")}</div>
          </motion.button>
        ))}
      </div>
      {cards.length === 0 && <p className="mt-10 text-center text-violet-200/50">ไม่พบไพ่ที่ค้นหา</p>}

      <CardModal onReverse={() => open && setOpen({ ...open, reversed: !open.reversed })} card={open?.card ?? null} reversed={open?.reversed ?? false} topic="general" onClose={() => setOpen(null)} />
    </div>
  );
}
