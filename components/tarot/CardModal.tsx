"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { CardFace } from "./CardArt";
import { TOPICS, SUIT_INFO } from "@/lib/tarot";
import type { TarotCard, Topic } from "@/lib/tarot/types";

export default function CardModal({
  card,
  reversed,
  topic,
  position,
  onClose,
  onReverse,
}: {
  card: TarotCard | null;
  reversed: boolean;
  topic: Topic;
  position?: string;
  onClose: () => void;
  onReverse?: () => void;
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  return (
    <AnimatePresence>
      {card && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            className="glass gold-border relative max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-t-3xl p-5 scrollbar-thin sm:rounded-3xl sm:p-8"
            initial={{ y: 60, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 60, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
          >
            <button onClick={onClose} className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-gold-300/30 text-gold-200 hover:bg-gold-300/10" aria-label="ปิด">
              ✕
            </button>
            <div className="grid gap-6 sm:grid-cols-[230px_1fr]">
              <div className="mx-auto w-[180px] sm:w-[230px]">
                <div className="card-shadow relative overflow-hidden rounded-[6%/3.6%]" style={{ transform: reversed ? "rotate(180deg)" : undefined }}>
                  <CardFace card={card} className="h-auto w-full" />
                  <div className="holo" />
                </div>
                {onReverse && (
                  <button type="button" onClick={onReverse} className="btn-gold mt-4 w-full rounded-full py-3 text-sm">
                    {reversed ? "ดูความหมายหัวตั้ง ⟰" : "ดูความหมายกลับหัว ⟲"}
                  </button>
                )}
                <div className="mt-4 space-y-1 text-center text-xs text-violet-200/60">
                  <div>ธาตุ{card.element}{card.suit ? ` · ชุด${SUIT_INFO[card.suit].th}` : " · ไพ่ชุดใหญ่"}</div>
                  <div>โหราศาสตร์: {card.astrology}</div>
                </div>
              </div>
              <div>
                {position && <p className="font-cinzel text-xs tracking-[0.3em] text-gold-300/70">{position}</p>}
                <h3 className="mt-1 font-charm text-4xl text-gold">{card.nameTh}</h3>
                <p className="font-cinzel text-sm text-violet-200/70">
                  {card.name}
                  <span className={`ml-2 rounded-full px-2 py-0.5 font-sans text-xs ${reversed ? "bg-rose-400/15 text-rose-200" : "bg-emerald-400/15 text-emerald-200"}`}>
                    {reversed ? "กลับหัว" : "หัวตั้ง"}
                  </span>
                </p>
                <p className="mt-4 text-sm italic leading-relaxed text-violet-200/60">ภาพบนไพ่: {card.imagery}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(reversed ? card.keywords.reversed : card.keywords.upright).map((k) => (
                    <span key={k} className="rounded-full border border-gold-300/25 bg-gold-300/5 px-2.5 py-0.5 text-xs text-gold-100">
                      {k}
                    </span>
                  ))}
                </div>
                <div className="mt-5 space-y-3">
                  {[topic, ...TOPICS.map((t) => t.key).filter((t) => t !== topic)].map((tk) => {
                    const t = TOPICS.find((x) => x.key === tk)!;
                    const main = tk === topic;
                    return (
                      <div key={tk} className={`rounded-2xl p-4 ${main ? "border border-gold-300/30 bg-gold-300/[.06]" : "bg-white/[.03]"}`}>
                        <div className={`text-sm ${main ? "text-gold-200" : "text-violet-200/70"}`}>
                          {t.icon} {t.label}
                          {main && " · หัวข้อที่คุณถาม"}
                        </div>
                        <p className={`mt-1 leading-relaxed ${main ? "text-violet-50" : "text-sm text-violet-100/70"}`}>
                          {reversed ? card.meanings[tk].reversed : card.meanings[tk].upright}
                        </p>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 rounded-2xl border border-violet-300/20 bg-violet-400/[.06] p-4">
                  <div className="text-sm text-violet-200">✧ คำแนะนำจากไพ่</div>
                  <p className="mt-1 text-violet-50">{reversed ? card.advice.reversed : card.advice.upright}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
