"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion } from "motion/react";
import {
  BIRTHDAY_NUMBER,
  EXPRESSION,
  LIFE_PATH,
  PERSONAL_YEAR,
  PERSONALITY,
  SOUL_URGE,
  THAI_BIRTH_DAYS,
  type CoreNumber,
} from "@/lib/numerology/data";
import { birthDayKey, lifePath, nameNumbers, personalYear, reduce } from "@/lib/numerology/calc";
import { planetOfDay, thaksaFrom, thaiDate, weekdayOf } from "@/lib/thaksa";
import { saveProfile, type Profile } from "@/lib/profile";
import { useProfile, useToday } from "@/lib/useToday";
import { playChime, playDrone } from "@/lib/sound";
import PageHeader, { Panel } from "../ui/PageHeader";
import BirthFields from "../ui/BirthForm";
import ShareImage from "../ui/ShareImage";
import { numerologyImage } from "@/lib/share/images";

/** Reduction chain shown to the visitor, e.g. 1995 → 24 → 6 */
function steps(n: number) {
  const chain = [n];
  while (chain[chain.length - 1] !== reduce(chain[chain.length - 1]) || chain[chain.length - 1] > 33) {
    const last = chain[chain.length - 1];
    const next = String(last).split("").reduce((a, b) => a + Number(b), 0);
    chain.push(next);
    if (next === reduce(next)) break;
  }
  return { r: reduce(n), text: chain.join(" → ") };
}

function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, to, { duration: 1.6, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [to]);
  return <>{v}</>;
}

export default function Numerology() {
  const profile = useProfile();
  const today = useToday();
  const [form, setForm] = useState<Profile | null>(null);
  const [english, setEnglish] = useState("");
  const [result, setResult] = useState<{ p: Profile; english: string } | null>(null);
  const data = form ?? profile;

  const calc = () => {
    if (!data) return;
    saveProfile({ ...data, name: profile?.name ?? data.name ?? "" });
    setResult({ p: data, english });
    playDrone(2);
    setTimeout(() => playChime(), 900);
  };

  return (
    <div className="reading-page mx-auto w-full max-w-5xl px-4 pb-14 sm:px-6">
      <PageHeader
        eyebrow="NUMEROLOGY"
        title="เลขศาสตร์ วันเกิด"
        desc="ถอดรหัสตัวเลขจากวันเดือนปีเกิดตามศาสตร์พีทาโกรัส ควบคู่กับตำราวันเกิดและทักษาแบบไทย"
      />
      <Panel className="mx-auto mt-8 max-w-xl">
        <BirthFields key={profile ? "p" : "n"} initial={profile} onChange={setForm} />
        <label className="mt-3 grid gap-1 text-sm text-gold-200">
          ชื่อ-นามสกุล ภาษาอังกฤษ (สะกดตามบัตร ไม่บังคับ)
          <input
            value={english}
            onChange={(e) => setEnglish(e.target.value.slice(0, 60))}
            placeholder="เช่น SOMCHAI JAIDEE"
            className="w-full rounded-xl border border-gold-300/25 bg-black/30 px-3 py-2.5 uppercase outline-none focus:border-gold-200"
          />
        </label>
        <p className="mt-2 text-xs text-violet-200/55">ถ้าเกิดวันพุธหลัง 18:00 น. ให้ใส่เวลาเกิด เพื่อนับเป็นวันพุธกลางคืน (ราหู) ตามตำราไทย</p>
        <button onClick={calc} disabled={!data} className="btn-gold mt-5 w-full rounded-full py-3 text-lg">
          ถอดรหัสตัวเลข
        </button>
      </Panel>

      <AnimatePresence mode="wait">
        {result && <Result key={JSON.stringify(result)} p={result.p} english={result.english} year={today?.y ?? result.p.y} />}
      </AnimatePresence>
    </div>
  );
}

function Result({ p, english, year }: { p: Profile; english: string; year: number }) {
  const lp = lifePath(p.y, p.m, p.d);
  const L = LIFE_PATH[lp];
  const mS = steps(p.m),
    dS = steps(p.d),
    yS = steps(p.y);
  const py = personalYear(p.m, p.d, year);
  const names = english.trim() ? nameNumbers(english) : null;
  const weekday = weekdayOf(p.y, p.m, p.d);
  const night = weekday === 3 && !!p.time && Number(p.time.split(":")[0]) >= 18;
  const bd = THAI_BIRTH_DAYS.find((x) => x.key === birthDayKey(weekday, night))!;
  const thaksa = thaksaFrom(planetOfDay(weekday, night));

  const fade = (i: number) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.3 + i * 0.15, duration: 0.6 } });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto mt-10 grid max-w-4xl gap-5">
      {/* life path */}
      <motion.div {...fade(0)}>
        <Panel>
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <div className="relative grid h-40 w-40 shrink-0 place-items-center">
              <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(250,220,140,.35),rgba(139,92,246,.2)_55%,transparent_70%)] breathe" />
              <svg viewBox="0 0 160 160" className="spin-slower absolute inset-0" aria-hidden>
                <circle cx="80" cy="80" r="74" fill="none" stroke="#e9c46a" strokeOpacity=".5" strokeDasharray="2 6" />
                <circle cx="80" cy="80" r="62" fill="none" stroke="#e9c46a" strokeOpacity=".25" />
              </svg>
              <span className="relative font-cinzel text-7xl text-gold glow-text">
                <CountUp to={lp} />
              </span>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <p className="text-sm text-violet-200/70">เลขเส้นทางชีวิต (Life Path){[11, 22, 33].includes(lp) ? " · เลขมาสเตอร์" : ""}</p>
              <h2 className="font-charm text-4xl text-gold">{L.title}</h2>
              <p className="mt-1 text-xs text-violet-200/55">
                เดือน {mS.text} · วัน {dS.text} · ปี {yS.text} · รวม {mS.r}+{dS.r}+{yS.r} = {mS.r + dS.r + yS.r}
                {mS.r + dS.r + yS.r !== lp ? ` → ${lp}` : ""}
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                {L.keywords.map((k) => (
                  <span key={k} className="rounded-full border border-gold-300/30 px-2.5 py-0.5 text-xs text-gold-100">
                    {k}
                  </span>
                ))}
              </div>
              <p className="mt-3 leading-relaxed text-violet-50/90">{L.nature}</p>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <List title="จุดแข็ง" items={L.strengths} tone="text-emerald-300/90" />
            <List title="บทเรียนที่ต้องเผชิญ" items={L.challenges} tone="text-rose-300/90" />
            {(
              [
                ["ความรัก", L.love],
                ["การงาน", L.career],
                ["การเงิน", L.money],
                ["สุขภาพ", L.health],
              ] as const
            ).map(([t, v]) => (
              <div key={t} className="rounded-2xl bg-black/20 p-4">
                <p className="text-gold-200">{t}</p>
                <p className="mt-1 leading-relaxed text-violet-50/85">{v}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded-2xl bg-gold-300/10 px-4 py-3 text-center text-gold-50">✦ {L.advice}</p>
        </Panel>
      </motion.div>

      <div className="grid gap-5 md:grid-cols-2">
        <motion.div {...fade(1)}>
          <Panel className="h-full">
            <p className="text-xs text-violet-200/60">เลขวันเกิด (Birthday Number)</p>
            <p className="mt-1 font-cinzel text-4xl text-gold">{p.d}</p>
            <p className="mt-2 leading-relaxed text-violet-50/90">{BIRTHDAY_NUMBER[p.d]}</p>
          </Panel>
        </motion.div>
        <motion.div {...fade(2)}>
          <Panel className="h-full">
            <p className="text-xs text-violet-200/60">
              ปีส่วนตัว (Personal Year) พ.ศ. {year + 543}
            </p>
            <p className="mt-1 flex items-baseline gap-3">
              <span className="font-cinzel text-4xl text-gold">{py}</span>
              <span className="text-xl text-gold-100">{PERSONAL_YEAR[py].title}</span>
            </p>
            <p className="mt-2 leading-relaxed text-violet-50/90">{PERSONAL_YEAR[py].text}</p>
            <p className="mt-2 text-sm text-gold-100/85">✦ {PERSONAL_YEAR[py].advice}</p>
          </Panel>
        </motion.div>
      </div>

      {names && (
        <motion.div {...fade(3)}>
          <Panel>
            <p className="text-xs text-violet-200/60">ตัวเลขจากชื่อ (ตารางพีทาโกรัส A=1 … I=9)</p>
            <div className="mt-3 flex flex-wrap gap-1">
              {names.letters.map((x, i) => (
                <span key={i} className={`grid w-8 rounded-md border text-center ${x.vowel ? "border-gold-200/60 bg-gold-300/10" : "border-violet-300/20"}`}>
                  <span className="text-sm text-violet-50">{x.l}</span>
                  <span className="font-cinzel text-xs text-gold-200">{x.v}</span>
                </span>
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <NameNum label="เลขแห่งชะตา (Expression)" hint="ทุกตัวอักษร" n={names.expression} text={EXPRESSION[names.expression]} />
              {names.soulUrge !== 0 && <NameNum label="เลขแห่งจิตวิญญาณ (Soul Urge)" hint="สระ A E I O U" n={names.soulUrge} text={SOUL_URGE[names.soulUrge]} />}
              {names.personality !== 0 && <NameNum label="เลขบุคลิกภาพ (Personality)" hint="พยัญชนะ" n={names.personality} text={PERSONALITY[names.personality]} />}
            </div>
          </Panel>
        </motion.div>
      )}

      {/* Thai birth day */}
      <motion.div {...fade(4)}>
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-violet-200/60">ตำราวันเกิดแบบไทย · เกิด{thaiDate(p.y, p.m, p.d)}</p>
              <h3 className="text-3xl text-gold">คนเกิด{bd.name}</h3>
            </div>
            <div className="flex gap-2 text-center text-sm">
              <Badge label="ดาวประจำวัน" value={bd.planet} />
              <Badge label="กำลังวัน" value={String(bd.power)} />
              <Badge label="สีวันเกิด" value={bd.color} />
            </div>
          </div>
          <p className="mt-1 text-sm text-violet-200/70">พระประจำวันเกิด: พระพุทธรูป{bd.buddha}</p>
          <p className="mt-3 leading-relaxed text-violet-50/90">{bd.personality}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <List title="ข้อดี" items={bd.strengths} tone="text-emerald-300/90" />
            <List title="ข้อควรระวัง" items={bd.cautions} tone="text-rose-300/90" />
            <div className="rounded-2xl bg-black/20 p-4">
              <p className="text-gold-200">งานที่เหมาะ</p>
              <p className="mt-1 text-violet-50/85">{bd.career}</p>
            </div>
            <div className="rounded-2xl bg-black/20 p-4">
              <p className="text-gold-200">ความรัก</p>
              <p className="mt-1 text-violet-50/85">{bd.love}</p>
            </div>
          </div>

          <h4 className="mt-6 text-xl text-gold-100">ทักษาประจำวันเกิด และสีเสริมดวง</h4>
          <p className="text-sm text-violet-200/60">นับจากดาวประจำวันเกิดของคุณเวียนขวาตามผังทักษา</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {thaksa.map((t, i) => (
              <motion.div
                key={t.key}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1 + i * 0.07 }}
                className={`rounded-2xl border p-3 ${t.name === "กาลกิณี" ? "border-rose-400/50 bg-rose-950/30" : t.name === "ศรี" ? "border-gold-200/70 bg-gold-300/10" : "border-gold-300/15 bg-black/20"}`}
              >
                <div className="flex items-center gap-2">
                  <span className="h-5 w-5 shrink-0 rounded-full ring-1 ring-white/30" style={{ background: t.planet.hex }} />
                  <span className={t.name === "กาลกิณี" ? "text-rose-200" : "text-gold-100"}>{t.name}</span>
                </div>
                <p className="mt-1 text-sm text-violet-50">
                  {t.planet.name} · สี{t.planet.color}
                </p>
                <p className="text-xs text-violet-200/60">{t.name === "กาลกิณี" ? "ควรหลีกเลี่ยงสีนี้" : t.meaning}</p>
              </motion.div>
            ))}
          </div>
        </Panel>
      </motion.div>
      <div className="text-center">
        <ShareImage
          className="btn-gold rounded-full px-8 py-3"
          fileName={`numerology-${lp}`}
          text={`เลขเส้นทางชีวิตของฉันคือ ${lp} · ${L.title}`}
          build={() => {
            const si = thaksa.find((t) => t.name === "ศรี")!.planet;
            const kala = thaksa.find((t) => t.name === "กาลกิณี")!.planet;
            return numerologyImage({
              number: lp,
              master: [11, 22, 33].includes(lp),
              title: L.title,
              keywords: L.keywords,
              nature: L.nature,
              birthDay: bd.name,
              power: bd.power,
              goodColor: { name: si.color, hex: si.hex },
              badColor: { name: kala.color, hex: kala.hex },
            });
          }}
        />
      </div>
    </motion.div>
  );
}

function List({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  return (
    <div className="rounded-2xl bg-black/20 p-4">
      <p className={tone}>{title}</p>
      <ul className="mt-1 list-inside list-disc text-violet-50/85">
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  );
}

function Badge({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-gold-300/25 px-3 py-1.5">
      <p className="text-[10px] text-violet-200/60">{label}</p>
      <p className="text-gold-100">{value}</p>
    </div>
  );
}

function NameNum({ label, hint, n, text }: { label: string; hint: string; n: CoreNumber; text: string }) {
  return (
    <div className="rounded-2xl bg-black/20 p-4">
      <p className="text-sm text-gold-200">{label}</p>
      <p className="text-[11px] text-violet-200/50">{hint}</p>
      <p className="my-1 font-cinzel text-3xl text-gold">{n}</p>
      <p className="text-sm leading-relaxed text-violet-50/85">{text}</p>
    </div>
  );
}
