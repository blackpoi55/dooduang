"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SIAMSI, type SiamsiLot } from "@/lib/siamsi/data";
import { randInt } from "@/lib/tarot";
import { playChime, playClack, playDrone } from "@/lib/sound";
import PageHeader, { Panel } from "../ui/PageHeader";
import ShareImage from "../ui/ShareImage";
import { siamsiImage } from "@/lib/share/images";

type Stage = "pray" | "shake" | "fall" | "toss" | "result";
type Block = "flat" | "round";

const THAI_DIGITS = "๐๑๒๓๔๕๖๗๘๙";
const thaiNum = (n: number) => String(n).replace(/\d/g, (d) => THAI_DIGITS[Number(d)]);

const CATEGORIES: [keyof SiamsiLot, string][] = [
  ["fortune", "โชคลาภ ทรัพย์สิน"],
  ["love", "เนื้อคู่ คู่ครอง"],
  ["career", "การงาน ค้าขาย"],
  ["health", "ความเจ็บป่วย"],
  ["travel", "การเดินทาง"],
  ["lost", "ของหาย สิ่งที่รอคอย"],
  ["lawsuit", "คดีความ ความขัดแย้ง"],
  ["pregnancy", "บุตร การตั้งครรภ์"],
];

const RANK_STYLE: Record<string, string> = {
  ดีมาก: "bg-red-700 text-amber-50",
  ดี: "bg-red-600/90 text-amber-50",
  ปานกลาง: "bg-amber-700 text-amber-50",
  ไม่ค่อยดี: "bg-stone-700 text-stone-100",
};

export default function Siamsi() {
  const [stage, setStage] = useState<Stage>("pray");
  const [question, setQuestion] = useState("");
  const [progress, setProgress] = useState(0);
  const [lot, setLot] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  const holding = useRef(false);
  const progressRef = useRef(0);

  const drawStick = useCallback(() => {
    const n = randInt(SIAMSI.length) + 1;
    setLot(n);
    setStage("fall");
    playClack(0.45, 0.8);
    setTimeout(() => playClack(0.35, 0.7), 260);
  }, []);

  // shaking loop: grows while the button is held or the phone is shaken
  const shake = useCallback(
    (amount: number) => {
      if (progressRef.current >= 100) return;
      progressRef.current = Math.min(100, progressRef.current + amount);
      setProgress(progressRef.current);
      if (Math.random() < 0.7) playClack(0.12 + Math.random() * 0.18, 0.9 + Math.random() * 0.5);
      if (progressRef.current >= 100) setTimeout(drawStick, 250);
    },
    [drawStick],
  );

  useEffect(() => {
    if (stage !== "shake") return;
    const id = setInterval(() => holding.current && shake(2.4), 60);
    let last = 0;
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const mag = Math.abs(a.x ?? 0) + Math.abs(a.y ?? 0) + Math.abs(a.z ?? 0);
      const now = performance.now();
      if (mag > 24 && now - last > 70) {
        last = now;
        shake(4);
      }
    };
    window.addEventListener("devicemotion", onMotion);
    return () => {
      clearInterval(id);
      window.removeEventListener("devicemotion", onMotion);
    };
  }, [stage, shake]);

  const startShaking = async () => {
    // iOS asks for motion permission; it must be requested from a tap
    const DME = typeof DeviceMotionEvent !== "undefined" ? (DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }) : null;
    if (DME?.requestPermission) {
      try {
        await DME.requestPermission();
      } catch {}
    }
    progressRef.current = 0;
    setProgress(0);
    setStage("shake");
    playDrone(2.5);
  };

  const reshake = () => {
    progressRef.current = 0;
    setProgress(0);
    setLot(null);
    setStage("shake");
  };

  const reset = () => {
    setStage("pray");
    setLot(null);
    setTries(0);
    progressRef.current = 0;
    setProgress(0);
  };

  const shaking = stage === "shake" && progress > 0 && progress < 100;

  return (
    <div className="reading-page mx-auto w-full max-w-4xl px-4 pb-14 sm:px-6">
      <PageHeader
        eyebrow="SIAM SI · FORTUNE STICKS"
        title="เสี่ยงเซียมซี"
        desc="ตั้งจิตอธิษฐาน เขย่ากระบอกจนไม้ติ้วหล่นออกมาหนึ่งอัน แล้วเสี่ยงไม้ปัวะเพื่อขอคำยืนยันก่อนรับใบเซียมซี"
      />

      <AnimatePresence mode="wait">
        {stage === "pray" && (
          <motion.div key="pray" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
            <Panel className="mx-auto mt-8 max-w-xl text-center">
              <div className="mx-auto mb-4 w-28">
                <Cylinder shaking={false} />
              </div>
              <ol className="mx-auto grid max-w-md gap-2 text-left text-violet-50/90">
                <li>๑. ทำจิตใจให้สงบ ระลึกถึงสิ่งศักดิ์สิทธิ์ที่คุณนับถือ</li>
                <li>๒. กล่าวชื่อ นามสกุล วันเดือนปีเกิด และที่อยู่ในใจ</li>
                <li>๓. ตั้งคำอธิษฐานเพียงเรื่องเดียวให้ชัดเจน</li>
              </ol>
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value.slice(0, 120))}
                placeholder="เรื่องที่ขอเสี่ยงทาย (ไม่ใส่ก็ได้)"
                className="mt-5 w-full rounded-xl border border-gold-300/25 bg-black/30 px-4 py-3 text-center outline-none focus:border-gold-200"
              />
              <button onClick={startShaking} className="btn-gold mt-5 rounded-full px-8 py-3 text-lg">
                อธิษฐานแล้ว เริ่มเขย่า
              </button>
            </Panel>
          </motion.div>
        )}

        {stage === "shake" && (
          <motion.div key="shake" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-8 flex flex-col items-center">
            {question && <p className="mb-2 text-center text-gold-100/90">“{question}”</p>}
            <div className="relative w-44 select-none sm:w-52">
              <Cylinder shaking={shaking} />
            </div>
            <div className="mt-4 h-2 w-60 overflow-hidden rounded-full bg-white/10">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-gold-400 to-gold-200" animate={{ width: `${progress}%` }} transition={{ duration: 0.1 }} />
            </div>
            <button
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                holding.current = true;
              }}
              onPointerUp={() => (holding.current = false)}
              onPointerCancel={() => (holding.current = false)}
              onContextMenu={(e) => e.preventDefault()}
              className="btn-gold mt-5 touch-none rounded-full px-10 py-4 text-lg select-none"
            >
              กดค้างไว้เพื่อเขย่า
            </button>
            <p className="mt-3 text-sm text-violet-200/60">บนมือถือ เขย่าเครื่องได้เหมือนเขย่ากระบอกจริง</p>
          </motion.div>
        )}

        {stage === "fall" && lot && (
          <motion.div key="fall" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-8 flex flex-col items-center">
            <div className="relative h-56 w-full max-w-md">
              <motion.div
                initial={{ y: -220, rotate: -6, opacity: 0 }}
                animate={{ y: 40, rotate: -84, opacity: 1 }}
                transition={{ type: "spring", stiffness: 120, damping: 11 }}
                className="absolute left-1/2 top-0 -ml-[14px]"
              >
                <Stick number={lot} />
              </motion.div>
            </div>
            <p className="text-center text-xl text-gold-100">
              ไม้ติ้วหล่นออกมา เลขที่ <span className="font-charm text-3xl text-gold">{thaiNum(lot)}</span>
            </p>
            <p className="mt-1 text-sm text-violet-200/70">ตามธรรมเนียม ให้เสี่ยงไม้ปัวะถามว่าใช่เลขนี้หรือไม่</p>
            <button onClick={() => setStage("toss")} className="btn-gold mt-5 rounded-full px-8 py-3 text-lg">
              เสี่ยงไม้ปัวะ
            </button>
          </motion.div>
        )}

        {stage === "toss" && lot && (
          <Toss
            key={`toss-${tries}`}
            onYes={() => {
              setStage("result");
              playChime(440);
            }}
            onNo={() => {
              setTries((t) => t + 1);
              reshake();
            }}
          />
        )}

        {stage === "result" && lot && (
          <motion.div key="result" initial={{ opacity: 0, y: 30, rotateX: 25 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 0.7 }} className="mt-8">
            <Slip lot={SIAMSI[lot - 1]} question={question} />
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={reset} className="btn-gold rounded-full px-7 py-3">
                เสี่ยงเรื่องใหม่
              </button>
              <ShareImage
                fileName={`siamsi-${lot}`}
                text={`ฉันเสี่ยงเซียมซีได้ใบที่ ${thaiNum(lot)} (${SIAMSI[lot - 1].rank})`}
                build={() => {
                  const l = SIAMSI[lot - 1];
                  return siamsiImage({ numberTh: thaiNum(l.number), rank: l.rank, poem: l.poem, summary: l.summary, fortune: l.fortune, love: l.love, question });
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- cylinder ---------- */

const STICKS = Array.from({ length: 15 }, (_, i) => ({
  x: 64 + i * 5,
  h: 70 + ((i * 37) % 23),
  r: (i - 7) * 1.4,
}));

function Cylinder({ shaking }: { shaking: boolean }) {
  return (
    <div className="relative">
      <div className="absolute inset-x-[22%] bottom-[-2%] h-[7%] rounded-[50%] bg-black/60 blur-md" aria-hidden />
    <motion.svg
      viewBox="0 0 200 300"
      className="relative w-full"
      animate={shaking ? { rotate: [-9, 9, -7, 8, -9], y: [0, -6, 0, -4, 0] } : { rotate: -4, y: 0 }}
      transition={shaking ? { duration: 0.32, repeat: Infinity } : { duration: 0.4 }}
      style={{ originX: "50%", originY: "90%" }}
      aria-hidden
    >
      <defs>
        <linearGradient id="lacquer" x1="0" x2="1">
          <stop offset="0" stopColor="#5e0d12" />
          <stop offset=".35" stopColor="#c1272d" />
          <stop offset=".55" stopColor="#e2463d" />
          <stop offset="1" stopColor="#6b1015" />
        </linearGradient>
        <linearGradient id="band" x1="0" x2="1">
          <stop offset="0" stopColor="#8a5a1c" />
          <stop offset=".45" stopColor="#ffe39a" />
          <stop offset="1" stopColor="#8a5a1c" />
        </linearGradient>
        <linearGradient id="bamboo" x1="0" x2="1">
          <stop offset="0" stopColor="#b88748" />
          <stop offset=".5" stopColor="#f1d39a" />
          <stop offset="1" stopColor="#a87638" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="96" rx="52" ry="13" fill="#2a0508" />
      {STICKS.map((s, i) => (
        <motion.g
          key={i}
          animate={shaking ? { y: [0, -8 - (i % 4) * 3, 0] } : { y: 0 }}
          transition={shaking ? { duration: 0.18 + (i % 3) * 0.05, repeat: Infinity, delay: (i % 5) * 0.03 } : {}}
        >
          <g transform={`rotate(${s.r} ${s.x} 200)`}>
            <rect x={s.x - 2.2} y={100 - s.h} width="4.4" height={s.h + 100} rx="2" fill="url(#bamboo)" />
            <rect x={s.x - 2.2} y={100 - s.h} width="4.4" height="12" rx="2" fill="#c1272d" />
          </g>
        </motion.g>
      ))}
      <path d="M48 96 L54 280 Q100 296 146 280 L152 96 Q100 112 48 96Z" fill="url(#lacquer)" />
      <path d="M50 116 Q100 132 150 116 L149.5 128 Q100 144 50.5 128Z" fill="url(#band)" />
      <path d="M53 252 Q100 268 147 252 L146.6 264 Q100 280 53.4 264Z" fill="url(#band)" />
      <text x="100" y="200" textAnchor="middle" fontSize="38" fill="#ffd98a" fontFamily="serif" opacity=".9">
        籤
      </text>
      <path d="M66 140 Q70 200 68 246" stroke="#fff" strokeOpacity=".18" strokeWidth="6" fill="none" strokeLinecap="round" />
      <ellipse cx="100" cy="96" rx="52" ry="13" fill="none" stroke="url(#band)" strokeWidth="4" />
    </motion.svg>
    </div>
  );
}

function Stick({ number }: { number: number }) {
  return (
    <div className="relative h-60 w-7 rounded-full bg-gradient-to-r from-[#a87638] via-[#f1d39a] to-[#a87638] shadow-[0_10px_20px_rgba(0,0,0,.6)]">
      <div className="absolute inset-x-0 top-0 h-9 rounded-t-full bg-gradient-to-r from-[#7a1015] via-[#d8342f] to-[#7a1015]" />
      <span className="absolute left-1/2 top-[42%] -translate-x-1/2 rotate-90 font-charm text-xl whitespace-nowrap text-[#6b1015]">
        {thaiNum(number)}
      </span>
    </div>
  );
}

/* ---------- moon blocks ---------- */

function MoonBlock({ face }: { face: Block }) {
  return (
    <svg viewBox="0 0 120 64" className="w-28 sm:w-32" aria-hidden>
      <defs>
        <radialGradient id="dome" cx="45%" cy="30%" r="80%">
          <stop offset="0" stopColor="#ff7a5c" />
          <stop offset=".5" stopColor="#c1272d" />
          <stop offset="1" stopColor="#5e0d12" />
        </radialGradient>
        <linearGradient id="flatface" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9b878" />
          <stop offset="1" stopColor="#a8682e" />
        </linearGradient>
      </defs>
      {face === "round" ? (
        <>
          <path d="M6 52 Q60 -18 114 52 Q60 40 6 52Z" fill="url(#dome)" stroke="#3a0609" strokeWidth="1.5" />
          <path d="M30 26 Q50 10 72 12" stroke="#ffd2c0" strokeOpacity=".6" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M6 52 Q60 -18 114 52 Q60 40 6 52Z" fill="url(#flatface)" stroke="#5c3510" strokeWidth="1.5" />
          <path d="M18 46 Q60 2 102 46" stroke="#5c3510" strokeOpacity=".35" strokeWidth="1.2" fill="none" />
          <path d="M30 44 Q60 16 90 44" stroke="#5c3510" strokeOpacity=".25" strokeWidth="1" fill="none" />
        </>
      )}
    </svg>
  );
}

const TOSS_TEXT = {
  yes: { title: "ไม้ปัวะยืนยัน", text: "หงายหนึ่ง คว่ำหนึ่ง สิ่งศักดิ์สิทธิ์ยืนยันว่าเป็นใบนี้ รับใบเซียมซีได้" },
  laugh: { title: "ไม้หัวเราะ", text: "หงายทั้งสองอัน คำถามยังไม่ชัดหรือยังไม่ถึงเวลา ให้ตั้งจิตใหม่แล้วเขย่าอีกครั้ง" },
  no: { title: "ไม้คว่ำ", text: "คว่ำทั้งสองอัน ไม่ใช่ใบนี้ ให้ตั้งจิตให้มั่นแล้วเขย่าใหม่" },
};

function Toss({ onYes, onNo }: { onYes: () => void; onNo: () => void }) {
  const [faces, setFaces] = useState<[Block, Block] | null>(null);
  const [flying, setFlying] = useState(false);
  const outcome = faces ? (faces[0] !== faces[1] ? "yes" : faces[0] === "flat" ? "laugh" : "no") : null;

  const toss = () => {
    setFlying(true);
    setFaces(null);
    const f: [Block, Block] = [randInt(2) ? "flat" : "round", randInt(2) ? "flat" : "round"];
    setTimeout(() => {
      setFaces(f);
      setFlying(false);
      playClack(0.5, 0.6);
      setTimeout(() => playClack(0.4, 0.55), 110);
    }, 1050);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-8 flex flex-col items-center text-center">
      <p className="text-violet-200/80">อธิษฐานในใจว่า “ใช่ใบนี้หรือไม่” แล้วโยนไม้ปัวะทั้งคู่</p>
      <div className="mt-6 flex h-48 items-end justify-center gap-6">
        {[0, 1].map((i) => (
          <motion.div
            key={i}
            animate={
              flying
                ? { y: [0, -170 - i * 20, 0], rotate: [0, 380 + i * 160, 720 + i * 200], x: [0, i ? 30 : -30, i ? 18 : -18] }
                : { y: 0, rotate: i ? 8 : -10, x: i ? 18 : -18 }
            }
            transition={flying ? { duration: 1.05, ease: [0.3, 0, 0.6, 1] } : { duration: 0.2 }}
          >
            <MoonBlock face={faces?.[i] ?? (i ? "flat" : "round")} />
          </motion.div>
        ))}
      </div>
      <div className="mt-4 min-h-24">
        {outcome && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <p className={`text-2xl ${outcome === "yes" ? "text-gold" : "text-rose-200"}`}>{TOSS_TEXT[outcome].title}</p>
            <p className="mx-auto mt-1 max-w-md text-violet-100/80">{TOSS_TEXT[outcome].text}</p>
          </motion.div>
        )}
      </div>
      {!outcome && (
        <button onClick={toss} disabled={flying} className="btn-gold rounded-full px-10 py-3 text-lg">
          โยนไม้ปัวะ
        </button>
      )}
      {outcome === "yes" && (
        <button onClick={onYes} className="btn-gold rounded-full px-10 py-3 text-lg">
          รับใบเซียมซี
        </button>
      )}
      {outcome && outcome !== "yes" && (
        <button onClick={onNo} className="btn-gold rounded-full px-10 py-3 text-lg">
          เขย่าใหม่
        </button>
      )}
    </motion.div>
  );
}

/* ---------- the slip ---------- */

function Slip({ lot, question }: { lot: SiamsiLot; question: string }) {
  return (
    <article
      className="relative mx-auto max-w-2xl overflow-hidden rounded-md p-1.5 text-[#3b1408] shadow-[0_30px_70px_-20px_rgba(0,0,0,.9)]"
      style={{ background: "linear-gradient(160deg,#f9e3b4,#f2cf8e 55%,#e9bd76)" }}
    >
      <div className="rounded-sm border-2 border-[#a3171d] p-1">
        <div className="rounded-sm border border-[#a3171d]/60 px-5 py-6 sm:px-9">
          <header className="flex items-center justify-between gap-3 border-b border-[#a3171d]/40 pb-4">
            <div>
              <p className="text-sm tracking-widest text-[#a3171d]">ใบเซียมซี</p>
              <p className="mt-1 font-charm text-5xl leading-[1.45] text-[#a3171d]">ใบที่ {thaiNum(lot.number)}</p>
            </div>
            <span className={`rounded-full px-4 py-1.5 text-lg ${RANK_STYLE[lot.rank]}`}>{lot.rank}</span>
          </header>
          {question && <p className="mt-4 text-center text-sm text-[#6d3215]">เรื่องที่อธิษฐาน: {question}</p>}
          <div className="my-5 text-center font-charm text-[22px] leading-[1.9] sm:text-2xl">
            <p>
              {lot.poem[0]} &nbsp; {lot.poem[1]}
            </p>
            <p>
              {lot.poem[2]} &nbsp; {lot.poem[3]}
            </p>
          </div>
          <p className="rounded bg-[#a3171d]/10 px-4 py-3 leading-relaxed">{lot.summary}</p>
          <dl className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {CATEGORIES.map(([k, label]) => (
              <div key={k} className="border-b border-dashed border-[#a3171d]/30 pb-2">
                <dt className="text-sm font-semibold text-[#a3171d]">{label}</dt>
                <dd className="leading-relaxed">{lot[k] as string}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-center text-xs text-[#6d3215]/70">
            คำทำนายเป็นเพียงแนวทาง ผลจริงขึ้นอยู่กับการกระทำของตนเอง ทำดีย่อมได้ดี
          </p>
        </div>
      </div>
    </article>
  );
}
