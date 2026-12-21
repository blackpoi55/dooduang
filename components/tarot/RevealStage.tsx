"use client";

import { motion } from "motion/react";
import { useMemo, useState } from "react";
import TarotCard3D from "./TarotCard3D";
import CardModal from "./CardModal";
import { CardFace } from "./CardArt";
import { SUIT_INFO, TOPICS, type DeckEntry } from "@/lib/tarot";
import type { Spread, SpreadPosition } from "@/lib/tarot/spreads";
import type { Suit, Topic } from "@/lib/tarot/types";
import { hydrate, synthesize, yesNoVerdict, VERDICT_TEXT } from "@/lib/tarot/reading";
import { useElementWidth } from "@/lib/useElementWidth";
import { playChime, playSwish } from "@/lib/sound";
import ShareImage from "../ui/ShareImage";
import { tarotImage } from "@/lib/share/images";

export default function RevealStage({
  entries,
  spread,
  positions,
  topic,
  question,
  onRestart,
}: {
  entries: DeckEntry[];
  spread: Spread;
  positions: SpreadPosition[];
  topic: Topic;
  question: string;
  onRestart: () => void;
}) {
  const drawn = useMemo(() => hydrate(entries), [entries]);
  const [flipped, setFlipped] = useState<boolean[]>(() => drawn.map(() => false));
  const [modal, setModal] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const allOpen = flipped.every(Boolean);
  const topicInfo = TOPICS.find((t) => t.key === topic)!;
  const synth = useMemo(() => synthesize(drawn, topic), [drawn, topic]);

  const flip = (i: number) => {
    if (flipped[i]) {
      setModal(i);
      return;
    }
    playSwish(0.3);
    const major = drawn[i].card.arcana === "major";
    setTimeout(() => playChime(major ? 440 : 587.33), 350);
    setFlipped((f) => f.map((v, k) => (k === i ? true : v)));
  };
  const flipAll = () => {
    flipped.forEach((v, i) => {
      if (!v) setTimeout(() => flip(i), i * 280);
    });
  };

  // layout
  const xs = positions.map((p) => p.x);
  const ys = positions.map((p) => p.y);
  const minX = Math.min(...xs),
    maxX = Math.max(...xs),
    minY = Math.min(...ys),
    maxY = Math.max(...ys);
  const unitsW = maxX - minX + 1 + (spread.key === "celtic" ? 0.25 : 0);
  const unitsH = maxY - minY + 1;
  const labelSpace = spread.key === "celtic" ? 0 : 34;
  const cardW = Math.min(spread.count === 1 ? 220 : 165, (width || 320) / (unitsW + 0.15));
  const cardH = (cardW * 5) / 3;
  const layoutH = unitsH * cardH + labelSpace + 20;
  const offsetX = (width - (maxX - minX + 1) * cardW) / 2;

  const copyText = () => {
    const lines = [
      `🔮 ผลดูดวงไพ่ทาโรต์ · ${topicInfo.label} · ${spread.name}`,
      question ? `คำถาม: ${question}` : "",
      "",
      ...drawn.map(
        (d, i) =>
          `${positions[i].label}: ${d.card.name} (${d.card.nameTh})${d.reversed ? " กลับหัว" : ""}\n${d.reversed ? d.card.meanings[topic].reversed : d.card.meanings[topic].upright}`,
      ),
      "",
      `สรุป: ${synth.headline}`,
    ].filter((l, i) => l !== "" || i > 1);
    navigator.clipboard?.writeText(lines.join("\n")).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const isYesNo = spread.key === "yesno";
  const verdict = isYesNo ? yesNoVerdict(drawn[0]) : null;

  return (
    <div className="w-full">
      <div className="text-center">
        <p className="font-cinzel text-xs tracking-[0.4em] text-gold-300/70">{spread.nameEn.toUpperCase()}</p>
        <h2 className="mt-2 font-charm text-4xl text-gold sm:text-5xl">{allOpen ? "คำทำนายของคุณ" : "เปิดไพ่ทีละใบ"}</h2>
        {question && <p className="mx-auto mt-3 max-w-xl text-violet-100/80">&ldquo;{question}&rdquo;</p>}
        <p className="mt-2 text-sm text-violet-200/50">
          {topicInfo.icon} {topicInfo.label} · {spread.name}
        </p>
      </div>

      {/* spread layout */}
      <div ref={ref} className="relative mx-auto mt-10 w-full max-w-5xl" style={{ height: width ? layoutH : 300 }}>
        {width > 0 &&
          drawn.map((d, i) => {
            const p = positions[i];
            const left = offsetX + (p.x - minX) * cardW;
            const top = (p.y - minY) * cardH;
            return (
              <motion.div
                key={i}
                className="absolute"
                style={{ left, top, zIndex: p.rotate ? 5 : 1 }}
                initial={{ opacity: 0, y: -120, scale: 0.6, rotate: -15 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: p.rotate ?? 0 }}
                transition={{ type: "spring", stiffness: 120, damping: 15, delay: 0.15 + i * 0.12 }}
              >
                <TarotCard3D
                  card={d.card}
                  reversed={d.reversed}
                  flipped={flipped[i]}
                  onClick={() => flip(i)}
                  glow
                  width={cardW * 0.92}
                  badge={spread.count > 1 ? String(i + 1) : undefined}
                />
                {labelSpace > 0 && (
                  <div className="mt-2 text-center" style={{ width: cardW * 0.92 }}>
                    <div className="truncate font-charm text-lg leading-tight text-gold-200">{p.label}</div>
                  </div>
                )}
              </motion.div>
            );
          })}
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {!allOpen && (
          <button type="button" onClick={flipAll} className="btn-gold rounded-full px-8 py-3">
            เปิดไพ่ทั้งหมด ✦
          </button>
        )}
        {!allOpen && <p className="w-full text-center text-sm text-violet-200/50">แตะที่ไพ่เพื่อเปิด · แตะซ้ำเพื่อดูความหมายเต็ม</p>}
      </div>

      {/* yes / no verdict */}
      {isYesNo && allOpen && verdict && (
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 }} className="mx-auto mt-10 max-w-lg text-center">
          <div className="text-sm tracking-widest text-violet-200/60">ไพ่ตอบว่า</div>
          <div
            className={`mt-2 font-charm text-7xl glow-text ${verdict === "yes" ? "text-emerald-200" : verdict === "no" ? "text-rose-200" : "text-gold-200"}`}
          >
            {VERDICT_TEXT[verdict].title}
          </div>
          <p className="mt-3 text-violet-100/80">{VERDICT_TEXT[verdict].text}</p>
        </motion.div>
      )}

      {/* per-card readings */}
      <div className="mx-auto mt-12 max-w-4xl space-y-5">
        {drawn.map((d, i) =>
          flipped[i] ? (
            <motion.article
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="glass gold-border grid gap-5 rounded-3xl p-5 sm:grid-cols-[110px_1fr] sm:p-6"
            >
              <button type="button" onClick={() => setModal(i)} className="mx-auto w-[90px] sm:w-[110px]">
                <div className="card-shadow overflow-hidden rounded-[6%/3.6%]" style={{ transform: d.reversed ? "rotate(180deg)" : undefined }}>
                  <CardFace card={d.card} className="h-auto w-full" />
                </div>
              </button>
              <div>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  {spread.count > 1 && <span className="font-cinzel text-xs tracking-widest text-gold-300/70">{positions[i].label}</span>}
                  <span className="text-xs text-violet-200/50">{positions[i].desc}</span>
                </div>
                <h3 className="mt-1 font-charm text-3xl text-gold">
                  {d.card.nameTh} <span className="font-cinzel text-base text-violet-200/70">{d.card.name}</span>
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs ${d.reversed ? "bg-rose-400/15 text-rose-200" : "bg-emerald-400/15 text-emerald-200"}`}>
                    {d.reversed ? "⟲ กลับหัว" : "⟰ หัวตั้ง"}
                  </span>
                  {(d.reversed ? d.card.keywords.reversed : d.card.keywords.upright).slice(0, 4).map((k) => (
                    <span key={k} className="rounded-full border border-gold-300/20 px-2.5 py-0.5 text-xs text-gold-100/90">
                      {k}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-[17px] leading-relaxed text-violet-50">
                  {d.reversed ? d.card.meanings[topic].reversed : d.card.meanings[topic].upright}
                </p>
                {topic !== "general" && spread.count <= 3 && (
                  <p className="mt-2 text-sm leading-relaxed text-violet-200/60">
                    ในภาพรวม: {d.reversed ? d.card.meanings.general.reversed : d.card.meanings.general.upright}
                  </p>
                )}
                <p className="mt-3 text-sm text-gold-100/80">✧ {d.reversed ? d.card.advice.reversed : d.card.advice.upright}</p>
              </div>
            </motion.article>
          ) : null,
        )}
      </div>

      {/* synthesis */}
      {allOpen && spread.count >= 3 && (
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.7 }}
          className="glass gold-border mx-auto mt-10 max-w-4xl rounded-3xl p-6 sm:p-8"
        >
          <p className="text-center font-cinzel text-xs tracking-[0.4em] text-gold-300/70">THE READING</p>
          <h3 className="mt-2 text-center font-charm text-4xl text-gold">บทสรุปจากไพ่ทั้งสำรับ</h3>
          <p
            className={`mx-auto mt-4 max-w-2xl text-center text-xl leading-relaxed ${
              synth.tone === "bright" ? "text-emerald-100" : synth.tone === "shadow" ? "text-rose-100" : "text-gold-100"
            }`}
          >
            {synth.headline}
          </p>

          {/* energy meter */}
          <div className="mx-auto mt-6 max-w-md">
            <div className="flex justify-between text-xs text-violet-200/50">
              <span>บททดสอบ</span>
              <span>พลังงานโดยรวม</span>
              <span>ขาขึ้น</span>
            </div>
            <div className="relative mt-1.5 h-2.5 rounded-full bg-gradient-to-r from-rose-500/60 via-amber-300/60 to-emerald-400/70">
              <motion.div
                className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-gold-300 shadow-[0_0_14px_rgba(250,220,140,.9)]"
                initial={{ left: "50%" }}
                animate={{ left: `${50 + synth.score / 2}%` }}
                transition={{ delay: 1.3, duration: 1.2, type: "spring" }}
              />
            </div>
          </div>

          {/* element balance */}
          <div className="mx-auto mt-8 grid max-w-xl grid-cols-5 gap-2 text-center">
            <div className="rounded-xl bg-white/[.04] p-2">
              <div className="font-cinzel text-xl text-violet-100">{synth.majors}</div>
              <div className="text-[11px] text-violet-200/60">ไพ่ชุดใหญ่</div>
            </div>
            {(Object.keys(SUIT_INFO) as Suit[]).map((s) => (
              <div key={s} className="rounded-xl bg-white/[.04] p-2">
                <div className="font-cinzel text-xl" style={{ color: SUIT_INFO[s].color }}>
                  {synth.elementCounts[s]}
                </div>
                <div className="text-[11px] text-violet-200/60">
                  {SUIT_INFO[s].th} · {SUIT_INFO[s].element}
                </div>
              </div>
            ))}
          </div>

          <ul className="mx-auto mt-8 max-w-3xl space-y-3">
            {synth.points.map((pt, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.2 + i * 0.15 }}
                className="flex gap-3 leading-relaxed text-violet-100/85"
              >
                <span className="mt-1 text-gold-300">✦</span>
                <span>{pt}</span>
              </motion.li>
            ))}
          </ul>

          {synth.quintessence && (
            <div className="mx-auto mt-8 flex max-w-3xl items-center gap-5 rounded-2xl border border-violet-300/20 bg-violet-400/[.06] p-4">
              <div className="w-[64px] shrink-0">
                <CardFace card={synth.quintessence} className="card-shadow h-auto w-full" />
              </div>
              <p className="text-sm leading-relaxed text-violet-100/80">{synth.quintessenceText}</p>
            </div>
          )}
        </motion.section>
      )}

      {allOpen && (
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onRestart} className="btn-gold rounded-full px-8 py-3">
            ดูดวงเรื่องใหม่ ✦
          </button>
          <button type="button" onClick={copyText} className="btn-ghost rounded-full px-6 py-3">
            {copied ? "คัดลอกแล้ว ✓" : "คัดลอกผลทำนาย"}
          </button>
          <ShareImage
            fileName="dooduang-tarot"
            text={`ผลดูดวงไพ่ทาโรต์ของฉัน: ${synth.headline}`}
            build={() =>
              tarotImage({
                spreadName: spread.name,
                topicLabel: topicInfo.label,
                question,
                cards: drawn.map((d, i) => ({
                  id: d.card.id,
                  nameTh: d.card.nameTh,
                  reversed: d.reversed,
                  label: spread.count > 1 ? positions[i].label : "ไพ่ของคุณ",
                })),
                headline: synth.headline,
                point: synth.points[0],
              })
            }
          />
        </div>
      )}

      <CardModal
        card={modal !== null ? drawn[modal].card : null}
        reversed={modal !== null ? drawn[modal].reversed : false}
        topic={topic}
        position={modal !== null && spread.count > 1 ? positions[modal].label : undefined}
        onClose={() => setModal(null)}
      />
    </div>
  );
}
