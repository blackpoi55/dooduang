"use client";

import { useSearchParams } from "next/navigation";
import TopicIcon from "../TopicIcon";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { TOPICS, type DeckEntry } from "@/lib/tarot";
import { SPREADS, getSpreadPositions, type Spread } from "@/lib/tarot/spreads";
import type { Topic } from "@/lib/tarot/types";
import ShuffleStage from "./ShuffleStage";
import PickStage from "./PickStage";
import RevealStage from "./RevealStage";
import { playChime, playDrone } from "@/lib/sound";

type Step = "topic" | "spread" | "question" | "meditate" | "shuffle" | "pick" | "reveal";
const STEPS: { key: Step; label: string }[] = [
  { key: "topic", label: "เรื่องที่ถาม" },
  { key: "spread", label: "รูปแบบไพ่" },
  { key: "question", label: "ตั้งจิต" },
  { key: "shuffle", label: "สับไพ่" },
  { key: "pick", label: "เลือกไพ่" },
  { key: "reveal", label: "คำทำนาย" },
];

const SUGGEST: Record<Topic, string[]> = {
  general: ["ช่วงนี้ชีวิตของฉันจะเป็นอย่างไร", "สิ่งที่ฉันควรรู้ในเดือนนี้คืออะไร", "ฉันควรโฟกัสกับเรื่องอะไร"],
  love: ["เขาคิดกับฉันอย่างไร", "ความสัมพันธ์นี้จะไปต่อได้ไหม", "เมื่อไหร่ฉันจะเจอเนื้อคู่", "เราจะได้กลับมาคืนดีกันไหม"],
  career: ["ฉันควรเปลี่ยนงานไหม", "งานที่สมัครไปจะได้ไหม", "ธุรกิจของฉันจะไปได้ดีไหม", "จะได้เลื่อนตำแหน่งไหม"],
  finance: ["การเงินช่วงนี้เป็นอย่างไร", "ควรลงทุนในเรื่องนี้ไหม", "จะมีโชคลาภเข้ามาไหม", "จะปลดหนี้ได้เมื่อไหร่"],
  health: ["สุขภาพช่วงนี้ต้องระวังอะไร", "อาการที่เป็นอยู่จะดีขึ้นไหม", "ควรดูแลตัวเองอย่างไร"],
};

const fade = {
  initial: { opacity: 0, y: 24, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -24, filter: "blur(6px)" },
  transition: { duration: 0.45 },
};

export default function TarotReader() {
  const query = useSearchParams();
  const initialTopic = TOPICS.find((t) => t.key === query.get("topic"))?.key;
  return <Reading key={initialTopic ?? "start"} initialTopic={initialTopic} />;
}

function Reading({ initialTopic }: { initialTopic?: Topic }) {
  const [step, setStep] = useState<Step>(initialTopic ? "spread" : "topic");
  const [topic, setTopic] = useState<Topic>(initialTopic ?? "general");
  const [spread, setSpread] = useState<Spread>(SPREADS[2]);
  const [question, setQuestion] = useState("");
  const [useReversed, setUseReversed] = useState(true);
  const [deck, setDeck] = useState<DeckEntry[]>([]);
  const [drawn, setDrawn] = useState<DeckEntry[]>([]);
  const [session, setSession] = useState(0);

  const positions = getSpreadPositions(spread, topic);
  const stepIndex = STEPS.findIndex((s) => s.key === (step === "meditate" ? "question" : step));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const restart = () => {
    setStep("topic");
    setQuestion("");
    setDrawn([]);
    setSession((s) => s + 1);
  };

  const availableSpreads = SPREADS.filter((s) => !s.topics || s.topics.includes(topic));

  return (
    <div className="reading-page mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
      {/* stepper */}
      <ol className="mx-auto mb-10 flex max-w-3xl items-center justify-between gap-1">
        {STEPS.map((s, i) => {
          const done = i < stepIndex;
          const active = i === stepIndex;
          return (
            <li key={s.key} className="flex flex-1 items-center gap-1 last:flex-none">
              <div className="flex flex-col items-center gap-1">
                <span
                  className={`grid h-8 w-8 place-items-center rounded-full border font-cinzel text-xs transition-all duration-500 ${
                    active
                      ? "border-gold-200 bg-gold-300/20 text-gold-100 shadow-[0_0_18px_rgba(250,220,140,.6)]"
                      : done
                        ? "border-gold-300/60 bg-gold-300/10 text-gold-300"
                        : "border-violet-300/20 text-violet-200/40"
                  }`}
                >
                  {done ? "✓" : ["I", "II", "III", "IV", "V", "VI"][i]}
                </span>
                <span className={`hidden whitespace-nowrap text-[11px] sm:block ${active ? "text-gold-200" : "text-violet-200/40"}`}>{s.label}</span>
              </div>
              {i < STEPS.length - 1 && <span className={`mb-0 h-px flex-1 sm:mb-5 ${done ? "bg-gold-300/50" : "bg-violet-300/15"}`} />}
            </li>
          );
        })}
      </ol>

      <AnimatePresence mode="wait">
        {step === "topic" && (
          <motion.section key="topic" {...fade} className="text-center">
            <p className="font-cinzel text-xs tracking-[0.4em] text-gold-300/70">STEP I</p>
            <h1 className="mt-2 font-charm text-5xl text-gold glow-text sm:text-6xl">อยากรู้เรื่องอะไร</h1>
            <p className="mt-3 text-violet-200/65">เลือกหัวข้อที่ใจคุณกำลังถามหา ไพ่จะอ่านความหมายตามเรื่องนั้นโดยเฉพาะ</p>
            <div className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-4">
              {TOPICS.map((t, i) => (
                <motion.button
                  key={t.key}
                  type="button"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  whileHover={{ y: -8, scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setTopic(t.key);
                    if (spread.topics && !spread.topics.includes(t.key)) setSpread(SPREADS[2]);
                    playChime(523.25);
                    setStep("spread");
                  }}
                  className="glass gold-border group relative w-[calc(50%-8px)] overflow-hidden rounded-3xl px-4 py-7 sm:w-[calc(33.333%-11px)] lg:w-[calc(20%-13px)]"
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-gold-300/0 to-gold-300/0 transition group-hover:from-gold-300/10" />
                  <div className="relative text-4xl text-gold-200 drop-shadow-[0_0_12px_rgba(250,220,140,.6)] transition group-hover:scale-125"><span className="flex justify-center"><TopicIcon topic={t.key} /></span></div>
                  <div className="relative mt-3 font-charm text-3xl text-violet-50">{t.label}</div>
                  <div className="relative mt-1 text-xs text-violet-200/55">{t.desc}</div>
                </motion.button>
              ))}
            </div>
          </motion.section>
        )}

        {step === "spread" && (
          <motion.section key="spread" {...fade} className="text-center">
            <p className="font-cinzel text-xs tracking-[0.4em] text-gold-300/70">STEP II · {TOPICS.find((t) => t.key === topic)?.label}</p>
            <h1 className="mt-2 font-charm text-5xl text-gold glow-text sm:text-6xl">เลือกรูปแบบการวางไพ่</h1>
            <p className="mt-3 text-violet-200/65">ยิ่งไพ่มาก คำทำนายยิ่งละเอียด</p>
            <div className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {availableSpreads.map((s, i) => (
                <motion.button
                  key={s.key}
                  type="button"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ y: -6 }}
                  onClick={() => {
                    setSpread(s);
                    playChime(587.33);
                    setStep("question");
                  }}
                  className={`glass gold-border rounded-3xl p-5 text-left ${s.topics ? "ring-1 ring-rose-300/30" : ""}`}
                >
                  <SpreadPreview spread={s} topic={topic} />
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-cinzel text-[11px] tracking-[0.25em] text-gold-300/70">{s.nameEn.toUpperCase()}</span>
                    <span className="rounded-full bg-gold-300/10 px-2.5 py-0.5 text-xs text-gold-200">{s.count} ใบ</span>
                  </div>
                  <div className="mt-1 font-charm text-2xl text-violet-50">
                    {s.name} {s.topics && <span className="text-sm text-rose-200">· แนะนำสำหรับความรัก</span>}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-violet-200/60">{s.desc}</p>
                </motion.button>
              ))}
            </div>
            <button type="button" onClick={() => setStep("topic")} className="mt-8 text-sm text-violet-200/60 hover:text-gold-200">
              ← เปลี่ยนหัวข้อ
            </button>
          </motion.section>
        )}

        {step === "question" && (
          <motion.section key="question" {...fade} className="mx-auto max-w-2xl text-center">
            <p className="font-cinzel text-xs tracking-[0.4em] text-gold-300/70">STEP III</p>
            <h1 className="mt-2 font-charm text-5xl text-gold glow-text sm:text-6xl">ตั้งจิตอธิษฐาน</h1>
            <p className="mt-3 text-violet-200/65">พิมพ์คำถามหรือนึกไว้ในใจก็ได้ ยิ่งคำถามชัด ไพ่ยิ่งตอบตรง</p>
            <div className="glass gold-border mt-8 rounded-3xl p-5 text-left sm:p-7">
              <label className="text-sm text-gold-200" htmlFor="q">
                คำถามของคุณ{spread.key === "yesno" && " (ควรเป็นคำถามที่ตอบได้ว่าใช่หรือไม่ใช่)"}
              </label>
              <textarea
                id="q"
                value={question}
                onChange={(e) => setQuestion(e.target.value.slice(0, 200))}
                rows={3}
                placeholder="เช่น ความสัมพันธ์นี้จะไปต่อได้ไหม…"
                className="mt-2 w-full resize-none rounded-2xl border border-gold-300/25 bg-black/30 p-4 text-lg text-violet-50 outline-none transition placeholder:text-violet-200/30 focus:border-gold-200 focus:shadow-[0_0_24px_rgba(250,220,140,.25)]"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGEST[topic].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQuestion(s)}
                    className="rounded-full border border-violet-300/20 px-3 py-1 text-xs text-violet-100/70 transition hover:border-gold-300/50 hover:text-gold-100"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <label className="mt-6 flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-white/[.03] p-4">
                <span>
                  <span className="block text-violet-50">ใช้ไพ่กลับหัว (Reversed)</span>
                  <span className="text-xs text-violet-200/55">ตามตำรา Waite ไพ่กลับหัวให้ความหมายที่ลึกและตรงขึ้น แนะนำให้เปิดไว้</span>
                </span>
                <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${useReversed ? "bg-gold-400" : "bg-violet-300/20"}`}>
                  <input type="checkbox" className="sr-only" checked={useReversed} onChange={(e) => setUseReversed(e.target.checked)} />
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${useReversed ? "left-6" : "left-1"}`} />
                </span>
              </label>
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => setStep("spread")} className="btn-ghost rounded-full px-6 py-3">
                ← ย้อนกลับ
              </button>
              <button
                type="button"
                onClick={() => {
                  playDrone(7);
                  setStep("meditate");
                }}
                className="btn-gold rounded-full px-8 py-3"
              >
                ทำสมาธิก่อนสับไพ่ ☾
              </button>
            </div>
          </motion.section>
        )}

        {step === "meditate" && <Meditation key="meditate" question={question} onDone={() => setStep("shuffle")} />}

        {step === "shuffle" && (
          <motion.section key={`shuffle-${session}`} {...fade}>
            <ShuffleStage
              reverseChance={useReversed ? 0.5 : 0}
              onDone={(d) => {
                setDeck(d);
                setStep("pick");
              }}
            />
          </motion.section>
        )}

        {step === "pick" && (
          <motion.section key="pick" {...fade}>
            <PickStage
              deck={deck}
              positions={positions}
              onDone={(idx) => {
                setDrawn(idx.map((i) => deck[i]));
                setStep("reveal");
              }}
            />
          </motion.section>
        )}

        {step === "reveal" && (
          <motion.section key="reveal" {...fade}>
            <RevealStage entries={drawn} spread={spread} positions={positions} topic={topic} question={question} onRestart={restart} />
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

function Meditation({ question, onDone }: { question: string; onDone: () => void }) {
  const [phase, setPhase] = useState(0);
  const texts = ["หายใจเข้าลึกๆ…", "กลั้นไว้… นึกถึงคำถาม", "ค่อยๆ หายใจออก…", "ส่งพลังจิตไปที่สำรับไพ่"];
  useEffect(() => {
    const t = setInterval(() => setPhase((p) => p + 1), 1900);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (phase >= texts.length) onDone();
  }, [phase, texts.length, onDone]);

  return (
    <motion.section {...fade} className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="relative grid h-64 w-64 place-items-center">
        <div className="breathe absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(250,220,140,.35),rgba(139,92,246,.25)_45%,transparent_70%)]" />
        <div className="spin-slow absolute inset-4 rounded-full border border-dashed border-gold-300/40" />
        <div className="orb relative h-28 w-28 rounded-full">
          <div className="orb-swirl absolute inset-2 rounded-full" />
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={phase}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="mt-10 font-charm text-4xl text-gold-100 glow-text"
        >
          {texts[Math.min(phase, texts.length - 1)]}
        </motion.p>
      </AnimatePresence>
      {question && <p className="mt-4 max-w-md text-violet-200/60">&ldquo;{question}&rdquo;</p>}
      <button type="button" onClick={onDone} className="mt-10 text-sm text-violet-200/50 hover:text-gold-200">
        ข้าม →
      </button>
    </motion.section>
  );
}

function SpreadPreview({ spread, topic }: { spread: Spread; topic: Topic }) {
  const pos = getSpreadPositions(spread, topic);
  const xs = pos.map((p) => p.x),
    ys = pos.map((p) => p.y);
  const minX = Math.min(...xs),
    maxX = Math.max(...xs),
    minY = Math.min(...ys),
    maxY = Math.max(...ys);
  const cw = 18,
    ch = 30;
  const W = (maxX - minX + 1) * cw,
    H = (maxY - minY + 1) * ch;
  return (
    <div className="grid h-[120px] place-items-center rounded-2xl bg-black/25">
      <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} style={{ height: Math.min(100, H * 0.9 + 20), maxWidth: "90%" }}>
        {pos.map((p, i) => {
          const x = (p.x - minX) * cw + 1.5;
          const y = (p.y - minY) * ch + 1.5;
          return (
            <g key={i} transform={p.rotate ? `rotate(90 ${x + (cw - 3) / 2} ${y + (ch - 3) / 2})` : undefined}>
              <rect x={x} y={y} width={cw - 3} height={ch - 3} rx={2} fill="#2a1a5e" stroke="#e2b553" strokeWidth={0.8} />
              <text x={x + (cw - 3) / 2} y={y + (ch - 3) / 2 + 3} fontSize={8} textAnchor="middle" fill="#f7dc8f" fontFamily="serif">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
