"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SIGNS, MOON_HOUSES, SUN_HOUSES } from "@/lib/horoscope/data";
import {
  bangkokDayStart,
  formatBangkokTime,
  moonIngressOnDay,
  moonPhase,
  moonSign,
  sunSign,
  type Zodiac,
} from "@/lib/astro/ephemeris";
import { planetOfDay, thaksaFrom, thaiDate, weekdayOf, WEEKDAY_TH } from "@/lib/thaksa";
import { useProfile, useToday } from "@/lib/useToday";
import { saveProfile } from "@/lib/profile";
import PageHeader, { Panel, Stars } from "../ui/PageHeader";
import MoonPhase from "../ui/MoonPhase";
import BirthFields from "../ui/BirthForm";
import { playChime } from "@/lib/sound";
import ShareImage from "../ui/ShareImage";
import { horoscopeImage } from "@/lib/share/images";

const glyph = (s: string) => s + "\uFE0E";
const HOUSE_NAME = ["ตนุ", "กดุมภะ", "สหัชชะ", "พันธุ", "ปุตตะ", "อริ", "ปัตนิ", "มรณะ", "ศุภะ", "กัมมะ", "ลาภะ", "วินาศ"];
const CATS = [
  ["overall", "ภาพรวม", "✦"],
  ["love", "ความรัก", "♥"],
  ["career", "การงาน", "♜"],
  ["finance", "การเงิน", "◈"],
  ["health", "สุขภาพ", "✚"],
] as const;

function addDays(t: { y: number; m: number; d: number }, n: number) {
  const x = new Date(Date.UTC(t.y, t.m - 1, t.d + n));
  return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() };
}

export default function Horoscope() {
  const today = useToday();
  const profile = useProfile();
  const [zodiac, setZodiac] = useState<Zodiac>("sidereal");
  const [chosen, setChosen] = useState<number | null>(null);
  const [offset, setOffset] = useState(0);
  const [finder, setFinder] = useState(false);

  // Sign found from the saved birth date, used until the visitor picks one
  const profileSign = useMemo(() => {
    if (!profile) return null;
    const hh = profile.time ? Number(profile.time.split(":")[0]) : 12;
    return sunSign(new Date(Date.UTC(profile.y, profile.m - 1, profile.d, hh - 7)), zodiac);
  }, [profile, zodiac]);
  const sign = chosen ?? profileSign;

  const day = today ? addDays(today, offset) : null;
  const sky = useMemo(() => {
    if (!day) return null;
    const start = bangkokDayStart(new Date(Date.UTC(day.y, day.m - 1, day.d, 5)));
    const noon = new Date(start.getTime() + 12 * 3600000);
    return {
      sun: sunSign(noon, zodiac),
      moon: moonSign(noon, zodiac),
      phase: moonPhase(noon),
      ingress: moonIngressOnDay(start, zodiac),
      weekday: weekdayOf(day.y, day.m, day.d),
    };
  }, [day?.y, day?.m, day?.d, zodiac]); // eslint-disable-line react-hooks/exhaustive-deps

  const colors = sky ? thaksaFrom(planetOfDay(sky.weekday)) : null;

  return (
    <div className="reading-page mx-auto w-full max-w-5xl px-4 pb-14 sm:px-6">
      <PageHeader
        eyebrow="DAILY HOROSCOPE"
        title="ดวงรายวัน 12 ราศี"
        desc="คำนวณจากตำแหน่งจริงของดวงจันทร์และดวงอาทิตย์บนท้องฟ้าในวันนั้น แล้วนับเรือนจากราศีของคุณตามหลักโหราศาสตร์"
      />

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
        <span className="text-violet-200/70">ระบบราศี:</span>
        {(
          [
            ["sidereal", "แบบไทย (สุริยยาตร์)"],
            ["tropical", "แบบสากล (ตะวันตก)"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setZodiac(k)}
            className={`rounded-full border px-4 py-1.5 transition ${zodiac === k ? "border-gold-200 bg-gold-300/15 text-gold-50" : "border-gold-300/25 text-violet-200/80 hover:border-gold-300/60"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* sign picker */}
      <div className="mx-auto mt-6 grid max-w-4xl grid-cols-4 gap-2 sm:grid-cols-6">
        {SIGNS.map((s, i) => (
          <motion.button
            key={s.key}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              setChosen(i);
              playChime();
            }}
            className={`rounded-2xl border px-1 py-3 transition ${sign === i ? "border-gold-200 bg-gradient-to-b from-gold-300/25 to-violet-900/30 shadow-[0_0_24px_rgba(233,196,106,.35)]" : "border-gold-300/20 bg-white/[0.03] hover:border-gold-300/50"}`}
          >
            <span className="block text-3xl text-gold-200">{glyph(s.symbol)}</span>
            <span className="mt-1 block text-[15px] text-violet-50">ราศี{s.th}</span>
            <span className="block text-[10px] text-violet-200/55">{zodiac === "sidereal" ? s.thaiRange : s.tropicalRange}</span>
          </motion.button>
        ))}
      </div>
      <p className="mt-3 text-center text-sm">
        <button className="text-gold-200 underline decoration-gold-300/40 underline-offset-4" onClick={() => setFinder((f) => !f)}>
          ไม่แน่ใจว่าตัวเองราศีอะไร? หาจากวันเกิด
        </button>
      </p>
      <AnimatePresence>
        {finder && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <Panel className="mx-auto mt-3 max-w-md">
              <BirthFields
                key={profile ? "p" : "n"}
                initial={profile}
                onChange={(p) => {
                  if (!p) return;
                  saveProfile({ ...p, name: profile?.name ?? "" });
                  setChosen(null);
                }}
              />
              <p className="mt-3 text-xs text-violet-200/60">
                ระบบคำนวณตำแหน่งดวงอาทิตย์ ณ เวลาเกิด ข้อมูลเก็บไว้ในเครื่องของคุณเท่านั้น
              </p>
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>

      {/* day navigator + sky */}
      {day && sky && (
        <Panel className="mx-auto mt-8 max-w-4xl">
          <div className="flex items-center justify-between gap-2">
            <button className="btn-ghost rounded-full px-3 py-1.5 text-sm" onClick={() => setOffset((o) => o - 1)} disabled={offset <= -1}>
              ‹ เมื่อวาน
            </button>
            <div className="text-center">
              <p className="text-lg text-gold-50">
                {WEEKDAY_TH[sky.weekday]}ที่ {thaiDate(day.y, day.m, day.d)}
              </p>
              <p className="text-xs text-violet-200/60">{offset === 0 ? "วันนี้" : offset > 0 ? "พรุ่งนี้" : "เมื่อวาน"}</p>
            </div>
            <button className="btn-ghost rounded-full px-3 py-1.5 text-sm" onClick={() => setOffset((o) => o + 1)} disabled={offset >= 1}>
              พรุ่งนี้ ›
            </button>
          </div>
          <div className="mt-5 grid items-center gap-4 sm:grid-cols-[auto_1fr_1fr]">
            <div className="mx-auto text-center">
              <MoonPhase angle={sky.phase.angle} />
              <p className="mt-1 text-xs text-violet-200/70">{sky.phase.name}</p>
              <p className="text-[11px] text-violet-200/45">สว่าง {Math.round(sky.phase.illumination * 100)}%</p>
            </div>
            <div className="rounded-2xl bg-black/25 p-4">
              <p className="text-xs text-violet-200/60">ดวงจันทร์โคจรอยู่</p>
              <p className="text-xl text-gold-100">
                {glyph(SIGNS[sky.moon].symbol)} ราศี{SIGNS[sky.moon].th}
              </p>
              {sky.ingress && (
                <p className="mt-1 text-xs text-violet-200/70">
                  ย้ายเข้าราศี{SIGNS[sky.ingress.to].th} เวลา {formatBangkokTime(sky.ingress.at)}
                </p>
              )}
              <p className="mt-2 text-xs text-violet-200/60">ดวงอาทิตย์โคจรอยู่</p>
              <p className="text-xl text-gold-100">
                {glyph(SIGNS[sky.sun].symbol)} ราศี{SIGNS[sky.sun].th}
              </p>
            </div>
            <div className="rounded-2xl bg-black/25 p-4">
              <p className="text-xs text-violet-200/60">สีเสื้อมงคล{WEEKDAY_TH[sky.weekday]} (ตามทักษา)</p>
              <ul className="mt-2 grid gap-1.5 text-sm">
                {colors!
                  .filter((c) => ["ศรี", "เดช", "มนตรี", "กาลกิณี"].includes(c.name))
                  .map((c) => (
                    <li key={c.key} className="flex items-center gap-2">
                      <span className="h-4 w-4 shrink-0 rounded-full ring-1 ring-white/30" style={{ background: c.planet.hex }} />
                      <span className={c.name === "กาลกิณี" ? "text-rose-300" : "text-violet-50"}>{c.planet.color}</span>
                      <span className="text-xs text-violet-200/55">
                        {c.name === "กาลกิณี" ? "สีกาลกิณี ควรเลี่ยง" : `${c.name}: ${c.meaning.split(" ")[0]}`}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </Panel>
      )}

      <AnimatePresence mode="wait">
        {sign !== null && sky && day && (
          <Reading key={`${sign}-${zodiac}-${day.d}`} sign={sign} sky={sky} dateText={`${WEEKDAY_TH[sky.weekday]}ที่ ${thaiDate(day.y, day.m, day.d)}`} />
        )}
      </AnimatePresence>
      {sign === null && today && (
        <p className="mt-10 text-center text-violet-200/70">✦ เลือกราศีของคุณด้านบนเพื่อดูคำทำนาย ✦</p>
      )}
    </div>
  );
}

function Reading({
  sign,
  sky,
  dateText,
}: {
  dateText: string;
  sign: number;
  sky: { sun: number; moon: number; weekday: number; ingress: { to: number; at: Date } | null };
}) {
  const s = SIGNS[sign];
  const house = ((sky.moon - sign + 12) % 12) + 1;
  const sunHouse = ((sky.sun - sign + 12) % 12) + 1;
  const t = MOON_HOUSES[house - 1];
  const month = SUN_HOUSES[sunHouse - 1];
  const nextHouse = sky.ingress ? ((sky.ingress.to - sign + 12) % 12) + 1 : null;
  const dayPlanet = planetOfDay(sky.weekday);
  const lucky = [...new Set([...s.luckyNumbers, dayPlanet.number])];

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.5 }} className="mx-auto mt-8 grid max-w-4xl gap-5">
      <Panel>
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full border border-gold-300/50 bg-gradient-to-b from-violet-800/40 to-black/40 text-5xl text-gold-200 shadow-[0_0_40px_rgba(233,196,106,.25)]">
            {glyph(s.symbol)}
          </div>
          <div className="flex-1">
            <p className="text-sm text-violet-200/70">
              ราศี{s.th} · ธาตุ{s.element} · ดาวเจ้าเรือน{s.ruler.replace("ดาว", "")}
            </p>
            <h2 className="font-charm text-4xl text-gold">{t.title}</h2>
            <p className="mt-1 text-sm text-violet-200/70">
              ดวงจันทร์โคจรเรือนที่ {house} ({HOUSE_NAME[house - 1]}) จากราศีของคุณ
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-violet-200/60">ดวงวันนี้</p>
            <p className="text-2xl">
              <Stars value={t.score} />
            </p>
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {CATS.map(([k, label, icon], i) => (
            <motion.div
              key={k}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
              className={`rounded-2xl border border-gold-300/15 bg-black/20 p-4 ${k === "overall" ? "sm:col-span-2" : ""}`}
            >
              <p className="mb-1 text-gold-200">
                <span className="mr-2 opacity-70">{icon}</span>
                {label}
              </p>
              <p className="leading-relaxed text-violet-50/90">{t[k]}</p>
            </motion.div>
          ))}
        </div>
        <p className="mt-5 rounded-2xl bg-gold-300/10 px-4 py-3 text-center text-gold-50">✦ คำแนะนำ: {t.advice}</p>
        <div className="mt-4 text-center">
          <ShareImage
            fileName={`horoscope-${s.key}`}
            text={`ดวงวันนี้ของราศี${s.th}: ${t.title}`}
            build={() =>
              horoscopeImage({
                signTh: s.th,
                symbol: s.symbol,
                dateText,
                title: t.title,
                score: t.score,
                overall: t.overall,
                sections: [
                  ["ความรัก", t.love],
                  ["การงาน", t.career],
                  ["การเงิน", t.finance],
                ],
                lucky: `เลขนำโชค ${lucky.join(" · ")}   สีประจำราศี ${s.luckyColors.join(", ")}`,
              })
            }
          />
        </div>
        {nextHouse && (
          <p className="mt-3 text-center text-xs text-violet-200/60">
            หลังเวลา {formatBangkokTime(sky.ingress!.at)} ดวงจันทร์ย้ายเข้าเรือนที่ {nextHouse} พลังของวันจะเปลี่ยนเป็น “{MOON_HOUSES[nextHouse - 1].title}”
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
          <span>
            <span className="text-violet-200/60">เลขนำโชค </span>
            {lucky.map((n) => (
              <span key={n} className="mx-0.5 inline-grid h-7 w-7 place-items-center rounded-full border border-gold-300/40 font-cinzel text-gold-100">
                {n}
              </span>
            ))}
          </span>
          <span>
            <span className="text-violet-200/60">สีประจำราศี </span>
            <span className="text-violet-50">{s.luckyColors.join(", ")}</span>
          </span>
        </div>
      </Panel>

      <div className="grid gap-5 md:grid-cols-2">
        <Panel>
          <p className="text-xs text-violet-200/60">ภาพรวมเดือนนี้ · ดวงอาทิตย์เรือนที่ {sunHouse}</p>
          <h3 className="mt-1 text-2xl text-gold">{month.title}</h3>
          <p className="mt-2 leading-relaxed text-violet-50/90">{month.theme}</p>
          <p className="mt-3 text-sm text-gold-100/90">โฟกัส: {month.focus}</p>
        </Panel>
        <Panel>
          <p className="text-xs text-violet-200/60">นิสัยคนราศี{s.th}</p>
          <p className="mt-2 leading-relaxed text-violet-50/90">{s.traits}</p>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-emerald-300/90">จุดเด่น</p>
              <ul className="mt-1 list-inside list-disc text-violet-100/80">
                {s.strengths.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-rose-300/90">จุดที่ต้องระวัง</p>
              <ul className="mt-1 list-inside list-disc text-violet-100/80">
                {s.weaknesses.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-3 text-sm text-violet-200/70">
            ราศีที่เข้ากันดี: {s.bestMatch.map((k) => "ราศี" + SIGNS.find((x) => x.key === k)!.th).join(" · ")}
          </p>
        </Panel>
      </div>
    </motion.div>
  );
}
