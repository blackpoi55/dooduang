"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CardBack } from "./CardArt";
import { cutDeck, shuffleDeck, type DeckEntry } from "@/lib/tarot";
import { playChime, playSwish } from "@/lib/sound";

const STACK = 14;

export default function ShuffleStage({
  reverseChance,
  onDone,
}: {
  reverseChance: number;
  onDone: (deck: DeckEntry[]) => void;
}) {
  const [deck, setDeck] = useState<DeckEntry[] | null>(null);
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<"shuffle" | "cut" | "cutting">("shuffle");
  const [chosenPile, setChosenPile] = useState<number | null>(null);
  const holdRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const deckRef = useRef<DeckEntry[] | null>(null);

  const doShuffle = () => {
    const next = shuffleDeck(reverseChance, deckRef.current ?? undefined);
    deckRef.current = next;
    setDeck(next);
    setCount((c) => c + 1);
    playSwish(0.3);
    setTimeout(() => playSwish(0.2), 260);
    setTimeout(() => playSwish(0.15), 520);
  };

  const startHold = () => {
    doShuffle();
    holdRef.current = setInterval(doShuffle, 950);
  };
  const stopHold = () => {
    if (holdRef.current) clearInterval(holdRef.current);
    holdRef.current = null;
  };
  useEffect(() => stopHold, []);

  const cut = (pile: number) => {
    if (!deck) return;
    setChosenPile(pile);
    setPhase("cutting");
    playSwish(0.35);
    playChime(392);
    const next = cutDeck(deck, pile);
    setTimeout(() => onDone(next), 1300);
  };

  return (
    <div className="flex flex-col items-center">
      {phase === "shuffle" && (
        <>
          <h2 className="text-center font-charm text-4xl text-gold sm:text-5xl">สับไพ่ด้วยพลังจิตของคุณ</h2>
          <p className="mt-3 max-w-lg text-center text-violet-200/70">
            นึกถึงคำถามไว้ในใจ แล้ว<b className="text-gold-200">กดค้าง</b>ที่สำรับไพ่เพื่อสับ สับจนกว่าจะรู้สึกว่า &ldquo;พอแล้ว&rdquo;
          </p>

          <button
            type="button"
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            onContextMenu={(e) => e.preventDefault()}
            className="relative mt-10 h-[300px] w-[300px] max-w-full touch-none select-none sm:h-[340px] sm:w-[420px]"
            aria-label="กดค้างเพื่อสับไพ่"
          >
            <div className="card-aura !inset-[10%]" />
            {Array.from({ length: STACK }, (_, i) => {
              const side = i % 2 === 0 ? -1 : 1;
              const depth = STACK - i;
              return (
                <motion.div
                  key={`${count}-${i}`}
                  className="card-shadow absolute left-1/2 top-1/2 w-[120px] -translate-x-1/2 -translate-y-1/2 sm:w-[140px]"
                  style={{ zIndex: i }}
                  initial={{ x: 0, y: -depth * 1.2, rotate: 0 }}
                  animate={
                    count === 0
                      ? { x: 0, y: -depth * 1.2, rotate: (i - STACK / 2) * 0.4 }
                      : {
                          x: [0, side * 95, side * 95, side * 20, 0],
                          y: [-depth * 1.2, -depth * 1.2 + 10, -depth * 2 - 30, -depth * 1.2 - 10, -depth * 1.2],
                          rotate: [0, side * 10, side * 16, side * 3, (i - STACK / 2) * 0.4],
                        }
                  }
                  transition={{ duration: 0.85, delay: count === 0 ? 0 : (STACK - i) * 0.012, ease: "easeInOut" }}
                >
                  <CardBack className="h-auto w-full" />
                </motion.div>
              );
            })}
          </button>

          <div className="mt-4 h-6 font-cinzel text-sm tracking-widest text-gold-300/80">
            {count > 0 ? `สับไพ่แล้ว ${count} ครั้ง` : "กดค้างที่สำรับ"}
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={doShuffle} className="btn-ghost rounded-full px-6 py-3">
              สับอีกครั้ง
            </button>
            <button type="button" disabled={count === 0} onClick={() => setPhase("cut")} className="btn-gold rounded-full px-8 py-3">
              พอแล้ว ตัดไพ่ →
            </button>
          </div>
        </>
      )}

      {(phase === "cut" || phase === "cutting") && (
        <>
          <h2 className="text-center font-charm text-4xl text-gold sm:text-5xl">ตัดไพ่</h2>
          <p className="mt-3 max-w-lg text-center text-violet-200/70">
            ตามตำรา ให้ใช้<b className="text-gold-200">มือซ้าย</b> (มือที่ใกล้หัวใจ) แบ่งไพ่ออกเป็นสามกอง แล้วเลือกกองที่รู้สึกถูกเรียกหา
          </p>
          <div className="mt-12 flex items-end justify-center gap-3 sm:gap-12">
            {[0, 1, 2].map((p) => {
              const isChosen = chosenPile === p;
              const away = phase === "cutting" && !isChosen;
              return (
                <motion.button
                  key={p}
                  type="button"
                  disabled={phase === "cutting"}
                  onClick={() => cut(p)}
                  className="group relative w-[84px] sm:w-[120px]"
                  initial={{ opacity: 0, y: 40, x: (1 - p) * 100 }}
                  animate={
                    phase === "cutting"
                      ? isChosen
                        ? { y: -40, scale: 1.12, x: (1 - p) * 110 }
                        : { opacity: 0.25, y: 20, x: (1 - p) * 40, scale: 0.9 }
                      : { opacity: 1, y: 0, x: 0 }
                  }
                  transition={{ duration: 0.7, delay: phase === "cut" ? p * 0.12 : 0, ease: "easeOut" }}
                  whileHover={phase === "cut" ? { y: -14 } : undefined}
                >
                  {Array.from({ length: 6 }, (_, k) => (
                    <div
                      key={k}
                      className={`card-shadow ${k === 0 ? "relative" : "absolute inset-0"}`}
                      style={{ transform: `translate(${k * 1.6}px, ${-k * 3}px)`, opacity: k === 5 ? 1 : 0.9 }}
                    >
                      <CardBack className="h-auto w-full" />
                    </div>
                  ))}
                  {!away && phase === "cut" && <div className="card-aura opacity-0 transition group-hover:opacity-100" />}
                  <div className="mt-4 text-center font-charm text-xl text-gold-200">กองที่ {p + 1}</div>
                </motion.button>
              );
            })}
          </div>
          {phase === "cutting" && <p className="mt-8 animate-pulse text-gold-200">กำลังรวมไพ่… พลังของคุณถูกส่งไปยังสำรับแล้ว</p>}
        </>
      )}
    </div>
  );
}
