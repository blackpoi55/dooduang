"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CRYSTAL_ANSWERS, TONE_INFO, type CrystalAnswer } from "@/lib/crystal/data";
import { crystalImage } from "@/lib/share/images";
import { playDrone, playReveal, startHum } from "@/lib/sound";
import { randInt } from "@/lib/tarot";
import PageHeader, { Panel } from "../ui/PageHeader";
import ShareImage from "../ui/ShareImage";
import CrystalStage, { type StageHandle } from "./CrystalStage";

type Stage = "ask" | "focus" | "reveal";

const EXAMPLES = ["วันนี้จะมีข่าวดีไหม", "เขาคิดถึงเราอยู่ไหม", "ควรเริ่มเรื่องนี้เลยไหม"];

export default function CrystalBall() {
  const [stage, setStage] = useState<Stage>("ask");
  const [question, setQuestion] = useState("");
  const [progress, setProgress] = useState(0);
  const [answer, setAnswer] = useState<CrystalAnswer | null>(null);
  const holding = useRef(false);
  const progressRef = useRef(0);
  const lastIndex = useRef(-1);
  const revealTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hum = useRef<ReturnType<typeof startHum>>(null);
  const scene = useRef<StageHandle>(null);

  const hush = useCallback(() => {
    hum.current?.stop();
    hum.current = null;
  }, []);

  useEffect(
    () => () => {
      if (revealTimer.current) clearTimeout(revealTimer.current);
      hush();
    },
    [hush],
  );

  const reveal = useCallback(() => {
    // never the same answer twice in a row
    let i = randInt(CRYSTAL_ANSWERS.length);
    if (i === lastIndex.current) i = (i + 1 + randInt(CRYSTAL_ANSWERS.length - 1)) % CRYSTAL_ANSWERS.length;
    lastIndex.current = i;
    const a = CRYSTAL_ANSWERS[i];
    holding.current = false;
    setAnswer(a);
    setStage("reveal");
    hush();
    playReveal(a.tone === "yes" ? 587.33 : a.tone === "wait" ? 440 : 349.23);
    navigator.vibrate?.([40, 40, 140]);
  }, [hush]);

  // the mist gathers while the button is held or the phone is shaken
  const gather = useCallback(
    (amount: number) => {
      const before = progressRef.current;
      if (before >= 100) return;
      const next = Math.min(100, before + amount);
      progressRef.current = next;
      setProgress(next);
      hum.current ??= startHum();
      hum.current?.level(next / 100);
      const step = Math.floor(next / 20);
      if (step > Math.floor(before / 20)) navigator.vibrate?.(8 + step * 6);
      // a held breath at full power before the burst
      if (next >= 100) revealTimer.current = setTimeout(reveal, 650);
    },
    [reveal],
  );

  useEffect(() => {
    if (stage !== "focus") return;
    const id = setInterval(() => holding.current && gather(1.7), 60);
    let last = 0;
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const mag = Math.abs(a.x ?? 0) + Math.abs(a.y ?? 0) + Math.abs(a.z ?? 0);
      const now = performance.now();
      if (mag > 24 && now - last > 70) {
        last = now;
        gather(4);
      }
    };
    window.addEventListener("devicemotion", onMotion);
    return () => {
      clearInterval(id);
      window.removeEventListener("devicemotion", onMotion);
    };
  }, [stage, gather]);

  const focus = () => {
    progressRef.current = 0;
    setProgress(0);
    setAnswer(null);
    setStage("focus");
    playDrone(4);
  };

  const start = async () => {
    // iOS asks for motion permission; it must be requested from a tap
    const DME = typeof DeviceMotionEvent !== "undefined" ? (DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }) : null;
    if (DME?.requestPermission) {
      try {
        await DME.requestPermission();
      } catch {}
    }
    focus();
  };

  const askNew = () => {
    setQuestion("");
    setAnswer(null);
    progressRef.current = 0;
    setProgress(0);
    setStage("ask");
  };

  const hold = () => {
    holding.current = true;
  };
  const stop = () => {
    holding.current = false;
    if (progressRef.current < 100) hush();
  };

  const tone = answer ? TONE_INFO[answer.tone] : null;

  return (
    <div className="reading-page mx-auto w-full max-w-4xl px-4 pb-14 sm:px-6">
      {/* the house lights go down while the ball is working */}
      <div className={`relative z-10 transition-opacity duration-700 ${stage === "ask" ? "" : "opacity-40"}`}>
        <PageHeader
          eyebrow="CRYSTAL BALL · YES OR NO"
          title="ลูกแก้วพยากรณ์"
          desc="ถามเรื่องที่ตอบได้ว่าใช่หรือไม่ใช่ เพ่งจิตไปที่ลูกแก้ว แล้วรอคำตอบลอยขึ้นมาจากหมอก"
        />
      </div>

      <CrystalStage
        ref={scene}
        progress={stage === "focus" ? progress : 0}
        answer={stage === "reveal" ? answer : null}
        holdable={stage === "focus"}
        onHold={hold}
        onRelease={stop}
      />

      <AnimatePresence mode="wait">
        {stage === "ask" && (
          <motion.div key="ask" className="relative z-10" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <Panel className="mx-auto mt-4 max-w-xl text-center">
              <label htmlFor="crystal-question" className="text-gold-100">
                อยากถามอะไรลูกแก้ว
              </label>
              <input
                id="crystal-question"
                value={question}
                onChange={(e) => setQuestion(e.target.value.slice(0, 120))}
                placeholder="พิมพ์คำถาม หรือนึกในใจก็ได้"
                className="mt-3 w-full rounded-xl border border-gold-300/25 bg-black/30 px-4 py-3 text-center outline-none focus:border-gold-200"
              />
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {EXAMPLES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuestion(q)}
                    className="rounded-full border border-violet-300/20 px-3 py-1.5 text-sm text-violet-100/80 hover:border-gold-300/50 hover:text-gold-100"
                  >
                    {q}
                  </button>
                ))}
              </div>
              <button type="button" onClick={start} className="btn-gold mt-5 rounded-full px-8 py-3 text-lg">
                เริ่มเพ่งลูกแก้ว
              </button>
            </Panel>
          </motion.div>
        )}

        {stage === "focus" && (
          <motion.div key="focus" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-10 mt-3 flex flex-col items-center text-center">
            <p className="min-h-7 text-gold-100/90">{question ? `“${question}”` : "นึกถึงคำถามของคุณในใจ"}</p>
            <div
              className="mt-3 h-2 w-60 overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-label="พลังที่รวบรวมได้"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
            >
              <div className="h-full origin-left rounded-full bg-gradient-to-r from-violet-400 to-gold-200" style={{ transform: `scaleX(${progress / 100})` }} />
            </div>
            <button
              type="button"
              onPointerDown={(e) => {
                hold();
                try {
                  e.currentTarget.setPointerCapture(e.pointerId);
                } catch {}
              }}
              onPointerUp={stop}
              onPointerCancel={stop}
              onKeyDown={(e) => {
                if (e.key !== " " && e.key !== "Enter") return;
                e.preventDefault();
                hold();
              }}
              onKeyUp={stop}
              onBlur={stop}
              onContextMenu={(e) => e.preventDefault()}
              className="btn-gold mt-5 touch-none rounded-full px-10 py-4 text-lg select-none"
            >
              กดค้างไว้เพื่อเพ่งจิต
            </button>
            <p className="mt-3 text-sm text-violet-200/60">กดค้างที่ลูกแก้วก็ได้ หรือเขย่ามือถือแทน</p>
          </motion.div>
        )}

        {stage === "reveal" && answer && tone && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="relative z-10 mt-3 flex flex-col items-center text-center"
          >
            {question && <p className="mb-3 text-violet-100/80">“{question}”</p>}
            <span className="rounded-full border px-5 py-1 text-lg" style={{ color: tone.color, borderColor: tone.color }}>
              {tone.label}
            </span>
            <p className="mx-auto mt-3 max-w-lg text-lg leading-relaxed text-violet-50/90">{answer.detail}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={askNew} className="btn-gold rounded-full px-7 py-3">
                ถามเรื่องใหม่
              </button>
              <button type="button" onClick={focus} className="btn-ghost rounded-full px-6 py-3">
                เพ่งอีกครั้ง
              </button>
              <ShareImage
                fileName="dooduang-crystal-ball"
                text={`ลูกแก้วพยากรณ์ตอบฉันว่า “${answer.lines.join(" ")}”`}
                build={() => crystalImage({ question, lines: answer.lines, detail: answer.detail, toneLabel: tone.label, color: tone.color, ...scene.current!.capture() })}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mx-auto mt-8 max-w-xl text-center text-sm text-violet-200/60">
        ลูกแก้วเป็นการเสี่ยงทายเล่นสนุก คำตอบมาจากการสุ่ม ไม่ได้อิงตำราเหมือนการดูดวงแบบอื่นในเว็บ เรื่องสุขภาพ การเงิน และกฎหมาย ควรปรึกษาผู้เชี่ยวชาญ
      </p>
    </div>
  );
}
