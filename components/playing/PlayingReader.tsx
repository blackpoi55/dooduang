"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SUIT_TH, type PlayingCard } from "@/lib/playing/data";
import { P_SPREADS, P_TOPICS, shuffled, synthesizePlaying, type PSpread, type PTopic } from "@/lib/playing/reading";
import { playChime, playSwish } from "@/lib/sound";
import PageHeader, { Panel } from "../ui/PageHeader";
import { PlayingCardBack, PlayingCardFace, SuitShape, suitColor } from "./PlayingCardSvg";
import ShareImage from "../ui/ShareImage";
import { playingImage } from "@/lib/share/images";

type Stage = "setup" | "shuffle" | "pick" | "reveal";

export default function PlayingReader() {
  const [stage, setStage] = useState<Stage>("setup");
  const [spread, setSpread] = useState<PSpread>(P_SPREADS[1]);
  const [topic, setTopic] = useState<PTopic>("general");
  const [question, setQuestion] = useState("");
  const [deck, setDeck] = useState<PlayingCard[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [flipped, setFlipped] = useState<boolean[]>([]);

  const restart = () => {
    setStage("setup");
    setPicked([]);
    setFlipped([]);
  };

  return (
    <div className="reading-page mx-auto w-full max-w-6xl px-4 pb-14 sm:px-6">
      <PageHeader eyebrow="CARTOMANCY" title="ดูดวงไพ่ป๊อก" desc="ไพ่ป๊อก 52 ใบ ทำนายตามตำราไพ่ดูดวงแบบดั้งเดิม โพแดงคือหัวใจ ข้าวหลามตัดคือทรัพย์ ดอกจิกคือการงาน โพดำคือคำเตือน" />

      <AnimatePresence mode="wait">
        {stage === "setup" && (
          <motion.div key="setup" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="mx-auto mt-8 max-w-4xl">
            <div className="grid gap-3 sm:grid-cols-3">
              {P_SPREADS.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setSpread(s)}
                  className={`rounded-2xl border p-5 text-left transition ${spread.key === s.key ? "border-gold-200 bg-gold-300/10 shadow-[0_0_24px_rgba(233,196,106,.25)]" : "border-gold-300/20 bg-white/[0.03] hover:border-gold-300/50"}`}
                >
                  <div className="mb-3 flex gap-1">
                    {s.positions.map((_, i) => (
                      <span key={i} className="h-9 w-6 rounded-[3px] border border-gold-300/60 bg-[#5a0f1c]" />
                    ))}
                  </div>
                  <p className="text-lg text-gold-100">{s.name}</p>
                  <p className="mt-1 text-sm text-violet-200/70">{s.desc}</p>
                </button>
              ))}
            </div>
            {spread.key !== "five" && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <span className="text-sm text-violet-200/70">เรื่องที่อยากรู้:</span>
                {P_TOPICS.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => setTopic(t.key)}
                    className={`rounded-full border px-4 py-1.5 text-sm ${topic === t.key ? "border-gold-200 bg-gold-300/15 text-gold-50" : "border-gold-300/25 text-violet-200/80"}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value.slice(0, 120))}
              placeholder="ตั้งคำถามในใจ หรือพิมพ์ไว้ตรงนี้ (ไม่บังคับ)"
              className="mx-auto mt-5 block w-full max-w-xl rounded-xl border border-gold-300/25 bg-black/30 px-4 py-3 text-center outline-none focus:border-gold-200"
            />
            <div className="mt-6 text-center">
              <button
                className="btn-gold rounded-full px-8 py-3 text-lg"
                onClick={() => {
                  setDeck(shuffled());
                  setStage("shuffle");
                }}
              >
                ไปสับไพ่
              </button>
            </div>
          </motion.div>
        )}

        {stage === "shuffle" && (
          <ShuffleDeck
            key="shuffle"
            onShuffle={() => setDeck(shuffled())}
            onDone={() => {
              setStage("pick");
              playSwish(0.3);
            }}
          />
        )}

        {stage === "pick" && (
          <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6">
            <p className="text-center text-gold-100">
              เลือกไพ่ {spread.positions.length} ใบ ตามความรู้สึก ({picked.length}/{spread.positions.length})
            </p>
            <div className="mt-3 flex justify-center gap-2">
              {spread.positions.map((p, i) => (
                <div key={i} className="text-center">
                  <div className="h-[70px] w-[50px] rounded-md border border-dashed border-gold-300/40 sm:h-[84px] sm:w-[60px]">
                    {picked[i] !== undefined && (
                      <motion.div initial={{ y: 60, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} className="h-full">
                        <PlayingCardBack />
                      </motion.div>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-violet-200/60">{p.label}</p>
                </div>
              ))}
            </div>
            <div className="mx-auto mt-6 flex max-w-5xl flex-wrap justify-center gap-y-3 pl-6 sm:max-w-[860px] sm:pl-10">
              {deck.map((c, i) => {
                const taken = picked.includes(i);
                return (
                  <motion.button
                    key={c.id}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: taken ? 0 : 1, y: 0 }}
                    transition={{ delay: i * 0.008 }}
                    whileHover={taken ? undefined : { y: -12 }}
                    disabled={taken || picked.length >= spread.positions.length}
                    onClick={() => {
                      const next = [...picked, i];
                      setPicked(next);
                      playSwish(0.22);
                      if (next.length === spread.positions.length) {
                        setTimeout(() => {
                          setFlipped(next.map(() => false));
                          setStage("reveal");
                        }, 700);
                      }
                    }}
                    className="-ml-6 h-[63px] w-[45px] rounded-md shadow-[0_4px_10px_rgba(0,0,0,.6)] sm:-ml-10 sm:h-[98px] sm:w-[70px]"
                    aria-label={`ไพ่ใบที่ ${i + 1}`}
                  >
                    <PlayingCardBack />
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}

        {stage === "reveal" && (
          <Reveal
            key="reveal"
            cards={picked.map((i) => deck[i])}
            spread={spread}
            topic={topic}
            question={question}
            flipped={flipped}
            setFlipped={setFlipped}
            onRestart={restart}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ShuffleDeck({ onShuffle, onDone }: { onShuffle: () => void; onDone: () => void }) {
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const riffle = () => {
    setBusy(true);
    onShuffle();
    [0, 140, 280, 420, 560].forEach((t) => setTimeout(() => playSwish(0.18), t));
    setTimeout(() => {
      setBusy(false);
      setCount((c) => c + 1);
    }, 900);
  };
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-10 flex flex-col items-center">
      <div className="relative h-[196px] w-[300px]">
        {Array.from({ length: 10 }, (_, i) => {
          const left = i % 2 === 0;
          return (
            <motion.div
              key={i}
              className="absolute left-1/2 top-0 h-[196px] w-[140px] -ml-[70px] rounded-[9px] shadow-[0_6px_12px_rgba(0,0,0,.5)]"
              style={{ zIndex: i }}
              animate={
                busy
                  ? { x: [0, left ? -80 : 80, 0], rotate: [0, left ? -8 : 8, 0], y: [-i * 0.8, -i * 0.8 - 6, -i * 0.8] }
                  : { x: 0, rotate: (i - 5) * 0.4, y: -i * 0.8 }
              }
              transition={{ duration: 0.9, delay: busy ? (i % 5) * 0.03 : 0 }}
            >
              <PlayingCardBack />
            </motion.div>
          );
        })}
      </div>
      <p className="mt-6 text-violet-200/80">สับไพ่จนกว่าจะรู้สึกว่าพอ ระหว่างนั้นให้นึกถึงคำถาม</p>
      <p className="text-sm text-violet-200/50">สับไปแล้ว {count} ครั้ง</p>
      <div className="mt-4 flex gap-3">
        <button onClick={riffle} disabled={busy} className="btn-ghost rounded-full px-6 py-3">
          สับไพ่
        </button>
        <button onClick={onDone} disabled={busy || count === 0} className="btn-gold rounded-full px-6 py-3">
          แผ่ไพ่บนโต๊ะ
        </button>
      </div>
    </motion.div>
  );
}

function Reveal({
  cards,
  spread,
  topic,
  question,
  flipped,
  setFlipped,
  onRestart,
}: {
  cards: PlayingCard[];
  spread: PSpread;
  topic: PTopic;
  question: string;
  flipped: boolean[];
  setFlipped: (f: boolean[]) => void;
  onRestart: () => void;
}) {
  const allOpen = flipped.every(Boolean);
  const syn = synthesizePlaying(cards);
  const flip = (i: number) => {
    if (flipped[i]) return;
    const next = [...flipped];
    next[i] = true;
    setFlipped(next);
    playSwish(0.3);
    if (next.every(Boolean)) setTimeout(() => playChime(), 500);
  };
  const [cascade, setCascade] = useState(false);
  const flipAll = () => {
    setCascade(true);
    setFlipped(cards.map(() => true));
    cards.forEach((_, i) => setTimeout(() => playSwish(0.25), i * 220));
    setTimeout(() => playChime(), cards.length * 220 + 300);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6">
      {question && <p className="text-center text-gold-100/90">“{question}”</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-3 sm:gap-5">
        {cards.map((c, i) => (
          <div key={c.id} className="text-center">
            <button onClick={() => flip(i)} className="card-3d block h-[154px] w-[110px] sm:h-[210px] sm:w-[150px]" aria-label={flipped[i] ? c.nameTh : "เปิดไพ่"}>
              <div className={`card-inner ${flipped[i] ? "flipped" : ""}`} style={cascade ? { transitionDelay: `${i * 0.22}s` } : undefined}>
                <div className="card-side">
                  <PlayingCardBack />
                </div>
                <div className="card-side front" data-pcard={c.id}>
                  <PlayingCardFace card={c} />
                </div>
              </div>
            </button>
            <p className="mt-2 text-xs text-violet-200/70">{spread.positions[i].label}</p>
            {flipped[i] && <p className="text-sm text-gold-100">{c.nameTh}</p>}
          </div>
        ))}
      </div>
      {!allOpen && (
        <div className="mt-6 text-center">
          <p className="text-sm text-violet-200/60">แตะไพ่ทีละใบเพื่อเปิด</p>
          <button onClick={flipAll} className="btn-ghost mt-3 rounded-full px-6 py-2">
            เปิดทั้งหมด
          </button>
        </div>
      )}

      {allOpen && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: cascade ? 0.6 + cards.length * 0.22 : 0.6 }} className="mx-auto mt-10 grid max-w-4xl gap-5">
          {syn.yesNo && (
            <Panel className="text-center">
              <p className="text-sm text-violet-200/70">คำตอบตามสีไพ่ (แดง = ใช่ · ดำ = ไม่)</p>
              <p className={`font-charm text-6xl ${syn.yesNo === "ใช่" ? "text-gold" : "text-violet-200"}`}>{syn.yesNo}</p>
            </Panel>
          )}
          {cards.map((c, i) => {
            const pos = spread.positions[i];
            const field = pos.field ?? (topic === "general" ? null : topic);
            return (
              <Panel key={c.id}>
                <div className="flex gap-4">
                  <div className="h-[98px] w-[70px] shrink-0">
                    <PlayingCardFace card={c} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-violet-200/60">
                      {pos.label} · {SUIT_TH[c.suit].name}
                    </p>
                    <h3 className="flex items-center gap-2 text-2xl text-gold">
                      <svg viewBox="0 0 100 100" className="h-5 w-5" aria-hidden>
                        <SuitShape suit={c.suit} x={50} y={50} size={90} />
                      </svg>
                      {c.nameTh}
                    </h3>
                    <p className="mt-1 text-sm text-violet-200/70">{c.keywords.join(" · ")}</p>
                  </div>
                </div>
                <p className="mt-3 leading-relaxed text-violet-50/90">{c.meaning}</p>
                {field && (
                  <p className="mt-2 leading-relaxed">
                    <span className="text-gold-200">{P_TOPICS.find((t) => t.key === field)!.label}: </span>
                    <span className="text-violet-50/90">{c[field]}</span>
                  </p>
                )}
                <p className="mt-2 text-sm text-gold-100/80">✦ {c.advice}</p>
              </Panel>
            );
          })}
          <Panel>
            <p className="text-xs text-violet-200/60">บทสรุปจากไพ่ทั้งหมด</p>
            <h3 className="mt-1 text-2xl text-gold">{syn.headline}</h3>
            <div className="mt-3 flex flex-wrap gap-3">
              {(Object.keys(syn.suitCount) as (keyof typeof syn.suitCount)[]).map((s) => (
                <span key={s} className="flex items-center gap-1.5 rounded-full bg-[#fbf3df] px-3 py-1 text-sm" style={{ color: suitColor(s) }}>
                  <svg viewBox="0 0 100 100" className="h-4 w-4" aria-hidden>
                    <SuitShape suit={s} x={50} y={50} size={90} />
                  </svg>
                  {SUIT_TH[s].name} {syn.suitCount[s]}
                </span>
              ))}
            </div>
            {syn.points.length > 0 && (
              <ul className="mt-4 grid gap-2 text-violet-50/90">
                {syn.points.map((p) => (
                  <li key={p}>✦ {p}</li>
                ))}
              </ul>
            )}
          </Panel>
          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={onRestart} className="btn-gold rounded-full px-8 py-3">
              ดูดวงใหม่
            </button>
            <ShareImage
              fileName="dooduang-playing-cards"
              text={`ผลดูดวงไพ่ป๊อกของฉัน: ${syn.headline}`}
              build={() =>
                playingImage({
                  spreadName: spread.name,
                  question,
                  cards: cards.map((c, i) => ({
                    svg: document.querySelector<SVGSVGElement>(`[data-pcard="${c.id}"] svg`)!,
                    nameTh: c.nameTh,
                    label: spread.positions[i].label,
                  })),
                  headline: syn.headline,
                  yesNo: syn.yesNo,
                  point: syn.points[0],
                })
              }
            />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
