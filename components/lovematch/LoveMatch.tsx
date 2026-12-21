"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion } from "motion/react";
import { SIGNS } from "@/lib/horoscope/data";
import { LIFE_PATH } from "@/lib/numerology/data";
import { chartOf, elementOfSign, elementPairText, LIFE_PATH_HARMONY, matchCharts, verdictOf, type Person } from "@/lib/lovematch";
import type { Zodiac } from "@/lib/astro/ephemeris";
import type { CoreNumber } from "@/lib/numerology/data";
import { saveProfile, type Profile } from "@/lib/profile";
import { useProfile } from "@/lib/useToday";
import { playChime, playDrone } from "@/lib/sound";
import PageHeader, { Panel } from "../ui/PageHeader";
import BirthFields from "../ui/BirthForm";
import ShareImage from "../ui/ShareImage";
import { loveImage } from "@/lib/share/images";

const glyph = (s: string) => s + "\uFE0E";

export default function LoveMatch() {
  const profile = useProfile();
  const [a, setA] = useState<Profile | null>(null);
  const [b, setB] = useState<Profile | null>(null);
  const [zodiac, setZodiac] = useState<Zodiac>("sidereal");
  const [result, setResult] = useState<{ a: Person; b: Person; zodiac: Zodiac } | null>(null);
  const [merging, setMerging] = useState(false);
  const me = a ?? profile;

  const go = () => {
    if (!me || !b) return;
    saveProfile(me);
    setResult(null);
    setMerging(true);
    playDrone(2.4);
    setTimeout(() => {
      setMerging(false);
      setResult({ a: { ...me, name: me.name || "คุณ" }, b: { ...b, name: b.name || "คนรัก" }, zodiac });
      playChime(392);
    }, 2200);
  };

  return (
    <div className="reading-page mx-auto w-full max-w-5xl px-4 pb-14 sm:px-6">
      <PageHeader
        eyebrow="LOVE COMPATIBILITY"
        title="ดวงคู่รัก"
        desc="เทียบดวงสองคนจากตำแหน่งดวงอาทิตย์และดวงจันทร์ในวันเกิดจริง เลขเส้นทางชีวิต และทักษาของวันเกิดแบบไทย"
      />
      <div className="mt-8 grid items-start gap-5 md:grid-cols-[1fr_auto_1fr]">
        <Panel>
          <p className="mb-3 text-center text-gold-100">ดวงของคุณ</p>
          <BirthFields key={profile ? "p" : "n"} initial={profile} withName nameLabel="ชื่อเล่น" namePlaceholder="ชื่อของคุณ" onChange={setA} />
        </Panel>
        <div className="grid place-items-center self-center py-2">
          <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.6, repeat: Infinity }} className="text-5xl text-rose-300 [text-shadow:0_0_18px_rgba(244,114,182,.6)]">
            ♥
          </motion.span>
        </div>
        <Panel>
          <p className="mb-3 text-center text-gold-100">ดวงของคนรัก</p>
          <BirthFields withName nameLabel="ชื่อเล่น" namePlaceholder="ชื่อคนที่คุณคิดถึง" onChange={setB} />
        </Panel>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
        <span className="text-violet-200/70">ระบบราศี:</span>
        {(
          [
            ["sidereal", "แบบไทย"],
            ["tropical", "แบบสากล"],
          ] as const
        ).map(([k, label]) => (
          <button key={k} onClick={() => setZodiac(k)} className={`rounded-full border px-4 py-1.5 ${zodiac === k ? "border-gold-200 bg-gold-300/15 text-gold-50" : "border-gold-300/25 text-violet-200/80"}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="mt-6 text-center">
        <button onClick={go} disabled={!me || !b || merging} className="btn-gold rounded-full px-10 py-3 text-lg">
          ผูกดวงสองคน
        </button>
      </div>

      <AnimatePresence>
        {merging && (
          <motion.div key="merge" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative mx-auto mt-10 h-40 w-72">
            {[0, 1].map((i) => (
              <motion.div
                key={i}
                className={`absolute top-1/2 h-20 w-20 -mt-10 rounded-full ${i ? "bg-[radial-gradient(circle,#fbcfe8,#db2777_60%,transparent_72%)]" : "bg-[radial-gradient(circle,#fff1c1,#d9a441_60%,transparent_72%)]"}`}
                initial={{ left: i ? "78%" : "0%", scale: 0.8 }}
                animate={{ left: ["" + (i ? 78 : 0) + "%", "36%"], scale: [0.8, 1.1, 1.6], rotate: i ? -360 : 360 }}
                transition={{ duration: 2.1, ease: "easeInOut" }}
              />
            ))}
            <p className="absolute inset-x-0 -bottom-6 text-center text-sm text-violet-200/70">กำลังคำนวณตำแหน่งดวงดาวในวันเกิด…</p>
          </motion.div>
        )}
        {result && <Result key={JSON.stringify(result)} {...result} />}
      </AnimatePresence>
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, score, { duration: 1.8, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [score]);
  const C = 2 * Math.PI * 70;
  return (
    <div className="relative mx-auto h-48 w-48">
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="lovering" x1="0" x2="1">
            <stop offset="0" stopColor="#f9a8d4" />
            <stop offset="1" stopColor="#f7dc8f" />
          </linearGradient>
        </defs>
        <circle cx="80" cy="80" r="70" fill="none" stroke="#ffffff14" strokeWidth="10" />
        <circle cx="80" cy="80" r="70" fill="none" stroke="url(#lovering)" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(C * v) / 100} ${C}`} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-cinzel text-5xl text-gold glow-text">{v}%</p>
          <p className="text-xs text-violet-200/70">ความเข้ากัน</p>
        </div>
      </div>
    </div>
  );
}

function Result({ a, b, zodiac }: { a: Person; b: Person; zodiac: Zodiac }) {
  const ca = chartOf(a, zodiac);
  const cb = chartOf(b, zodiac);
  const m = matchCharts(ca, cb);
  const v = verdictOf(m.score);
  const ea = elementOfSign(ca.sun),
    eb = elementOfSign(cb.sun);
  const fade = (i: number) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.4 + i * 0.15 } });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto mt-10 grid max-w-4xl gap-5">
      <Panel className="text-center">
        <p className="text-lg text-violet-100">
          {a.name} <span className="text-rose-300">♥</span> {b.name}
        </p>
        <ScoreRing score={m.score} />
        <h2 className="font-charm text-4xl text-gold">{v.title}</h2>
        <p className="mx-auto mt-2 max-w-xl leading-relaxed text-violet-50/90">{v.text}</p>
      </Panel>

      <motion.div {...fade(0)} className="grid gap-5 md:grid-cols-2">
        {[
          [a, ca],
          [b, cb],
        ].map(([p, c]) => {
          const person = p as Person,
            chart = c as typeof ca;
          return (
            <Panel key={person.name + chart.sun}>
              <p className="text-gold-100">{person.name}</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <Fact label="ราศี (ดวงอาทิตย์)" value={`${glyph(SIGNS[chart.sun].symbol)} ${SIGNS[chart.sun].th} · ธาตุ${elementOfSign(chart.sun)}`} />
                <Fact label="ราศีดวงจันทร์ (ใจ)" value={`${glyph(SIGNS[chart.moon].symbol)} ${SIGNS[chart.moon].th}`} />
                <Fact label="เลขเส้นทางชีวิต" value={`${chart.lifePath} · ${LIFE_PATH[chart.lifePath as CoreNumber].title}`} />
                <Fact label="ดาวประจำวันเกิด" value={chart.planet.name} />
              </div>
              {!person.time && <p className="mt-2 text-[11px] text-violet-200/50">ไม่ได้ระบุเวลาเกิด ใช้เวลาเที่ยงวันแทน ราศีดวงจันทร์อาจคลาดได้</p>}
            </Panel>
          );
        })}
      </motion.div>

      <motion.div {...fade(1)}>
        <Panel>
          <Row title={`ดวงอาทิตย์: ${SIGNS[ca.sun].th} กับ ${SIGNS[cb.sun].th}`} sub={m.sunAspect.name} score={m.sunAspect.score}>
            {m.sunAspect.text}
          </Row>
          <p className="mt-2 rounded-xl bg-black/20 px-4 py-3 text-violet-50/85">{elementPairText(ea, eb)}</p>
          <Row title={`ดวงจันทร์ (อารมณ์และความรู้สึก): ${SIGNS[ca.moon].th} กับ ${SIGNS[cb.moon].th}`} sub={m.moonAspect.name} score={m.moonAspect.score}>
            {m.moonAspect.key === "trine" || m.moonAspect.key === "sextile" || m.moonAspect.key === "conjunction"
              ? "จังหวะอารมณ์ของคุณสองคนไปในทางเดียวกัน รู้ใจกันโดยไม่ต้องพูดมาก เวลามีเรื่องทุกข์ใจปลอบกันได้ดี"
              : m.moonAspect.key === "opposition"
                ? "ความต้องการทางใจอยู่คนละขั้ว คนหนึ่งต้องการสิ่งที่อีกคนไม่ถนัดให้ ถ้ายอมเรียนรู้จะเติมเต็มกันได้"
                : "ความรู้สึกของคุณสองคนเดินคนละจังหวะ ระวังการตีความอารมณ์อีกฝ่ายผิด ควรพูดความรู้สึกออกมาตรงๆ"}
          </Row>
          <Row
            title="ดวงอาทิตย์ของคนหนึ่งกับดวงจันทร์ของอีกคน"
            sub={`${a.name} → ${b.name}: ${m.sunMoonAB.name} · ${b.name} → ${a.name}: ${m.sunMoonBA.name}`}
            score={Math.max(m.sunMoonAB.score, m.sunMoonBA.score)}
          >
            ในตำราโหราศาสตร์ความรัก ดวงอาทิตย์ของฝ่ายหนึ่งที่สัมพันธ์ดีกับดวงจันทร์ของอีกฝ่ายคือสัญญาณของคู่ครองที่ยืนยาว
            {Math.max(m.sunMoonAB.score, m.sunMoonBA.score) >= 78 ? " ซึ่งดวงของคุณสองคนมีจุดนี้ชัดเจน" : " ดวงคู่นี้จุดเชื่อมนี้ยังไม่เด่น ต้องสร้างความผูกพันด้วยการใช้เวลาร่วมกัน"}
          </Row>
        </Panel>
      </motion.div>

      <motion.div {...fade(2)} className="grid gap-5 md:grid-cols-2">
        <Panel>
          <Row title={`เลขเส้นทางชีวิต ${ca.lifePath} กับ ${cb.lifePath}`} sub="เลขศาสตร์" score={LIFE_PATH_HARMONY[m.harmony].score}>
            {LIFE_PATH_HARMONY[m.harmony].text}
          </Row>
        </Panel>
        <Panel>
          <Row title={`ทักษา: ${ca.planet.day} กับ ${cb.planet.day}`} sub={`${b.name} อยู่ตำแหน่ง${m.thaksaAB.position}ของ ${a.name}`} score={m.thaksaAB.score}>
            {m.thaksaAB.text}
          </Row>
          <p className="mt-3 text-sm text-violet-200/75">
            ฝั่ง {b.name}: {a.name} อยู่ตำแหน่ง{m.thaksaBA.position} · {m.thaksaBA.text}
          </p>
        </Panel>
      </motion.div>
      <div className="text-center">
        <ShareImage
          className="btn-gold rounded-full px-8 py-3"
          fileName="dooduang-love"
          text={`ดวงคู่รัก ${a.name} กับ ${b.name} เข้ากัน ${m.score}% · ${v.title}`}
          build={() =>
            loveImage({
              nameA: a.name,
              nameB: b.name,
              score: m.score,
              title: v.title,
              text: v.text,
              facts: [
                ["ราศี", `${SIGNS[ca.sun].th} กับ ${SIGNS[cb.sun].th} · ${m.sunAspect.name}`],
                ["ดวงจันทร์", `${SIGNS[ca.moon].th} กับ ${SIGNS[cb.moon].th} · ${m.moonAspect.name}`],
                ["เลขเส้นทางชีวิต", `${ca.lifePath} กับ ${cb.lifePath}`],
                ["ทักษา", `${b.name} อยู่ตำแหน่ง${m.thaksaAB.position}ของ ${a.name}`],
              ],
            })
          }
        />
      </div>
    </motion.div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-black/20 px-3 py-2">
      <p className="text-[11px] text-violet-200/60">{label}</p>
      <p className="text-violet-50">{value}</p>
    </div>
  );
}

function Row({ title, sub, score, children }: { title: string; sub: string; score: number; children: React.ReactNode }) {
  return (
    <div className="mt-4 first:mt-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-gold-100">{title}</p>
          <p className="text-xs text-violet-200/60">{sub}</p>
        </div>
        <span className="shrink-0 rounded-full border border-gold-300/40 px-2.5 py-0.5 font-cinzel text-sm text-gold-200">{score}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
        <motion.div className="h-full bg-gradient-to-r from-rose-300 to-gold-200" initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ duration: 1.2, delay: 0.5 }} />
      </div>
      <p className="mt-2 leading-relaxed text-violet-50/85">{children}</p>
    </div>
  );
}
