import Link from "next/link";
import HeroCards from "@/components/HeroCards";

const FORTUNES = [
  {
    href: "/tarot",
    title: "ไพ่ทาโรต์",
    en: "TAROT",
    desc: "ไพ่ยิปซีครบ 78 ใบ ตามตำรา Rider-Waite สับ ตัด และเลือกไพ่ด้วยมือคุณเอง พร้อมคำทำนายละเอียดทุกตำแหน่ง",
    icon: "🂠",
    ready: true,
  },
  { href: "#", title: "ดวงรายวัน 12 ราศี", en: "HOROSCOPE", desc: "ดวงประจำวันตามราศีเกิด สีมงคล เลขนำโชค", icon: "♈", ready: false },
  { href: "#", title: "เลขศาสตร์", en: "NUMEROLOGY", desc: "ถอดรหัสชีวิตจากวันเดือนปีเกิด และพลังของตัวเลข", icon: "⑨", ready: false },
  { href: "#", title: "เซียมซี", en: "FORTUNE STICKS", desc: "เขย่าเซียมซีเสี่ยงทาย รับใบคำทำนาย", icon: "🎋", ready: false },
  { href: "#", title: "ไพ่ป๊อกดูดวง", en: "PLAYING CARDS", desc: "ศาสตร์ไพ่ป๊อก 52 ใบแบบไทยโบราณ", icon: "♠", ready: false },
  { href: "#", title: "ดวงคู่รัก", en: "LOVE MATCH", desc: "ดูความเข้ากันของคู่จากราศีและวันเกิด", icon: "♡", ready: false },
];

const TOPICS = [
  { t: "ความรัก", d: "เขาคิดยังไง · เนื้อคู่ · คืนดี", i: "❤" },
  { t: "การงาน", d: "เปลี่ยนงาน · เลื่อนขั้น · ธุรกิจ", i: "♛" },
  { t: "การเงิน", d: "โชคลาภ · หนี้สิน · ลงทุน", i: "❂" },
  { t: "สุขภาพ", d: "พลังกาย · พลังใจ", i: "✚" },
  { t: "ภาพรวม", d: "ชีวิตช่วงนี้จะเป็นยังไง", i: "✦" },
];

export default function Home() {
  return (
    <div className="relative">
      {/* HERO */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-6 md:grid-cols-2 md:pt-12">
        <div className="relative z-10 text-center md:text-left">
          <p className="font-cinzel text-xs tracking-[0.5em] text-gold-300/80">✦ ORACLE OF THE STARS ✦</p>
          <h1 className="mt-4 font-charm text-6xl leading-[1.4] md:text-7xl">
            <span className="text-gold glow-text">ไขความลับ</span>
            <br />
            <span className="text-violet-50">แห่งโชคชะตา</span>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-violet-100/75 md:mx-0">
            ตั้งจิตอธิษฐาน สับไพ่ด้วยมือของคุณเอง แล้วให้ไพ่ทาโรต์ทั้ง 78 ใบบอกเล่าสิ่งที่ซ่อนอยู่ ตรงไปตรงมาตามตำราดั้งเดิม
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3 md:justify-start">
            <Link href="/tarot" className="btn-gold rounded-full px-8 py-3.5 text-lg">
              เริ่มดูดวงไพ่ทาโรต์ ✦
            </Link>
            <Link href="/tarot/cards" className="btn-ghost rounded-full px-6 py-3.5">
              ความหมายไพ่ 78 ใบ
            </Link>
          </div>
          <div className="mt-10 flex justify-center gap-8 text-center md:justify-start">
            {[
              ["78", "ใบครบสำรับ"],
              ["6", "รูปแบบการวางไพ่"],
              ["5", "หัวข้อคำถาม"],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="font-cinzel text-3xl text-gold">{n}</div>
                <div className="text-xs text-violet-200/60">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <HeroCards />
      </section>

      {/* TOPICS STRIP */}
      <section className="relative mx-auto max-w-6xl px-5">
        <div className="glass gold-border grid grid-cols-2 gap-px overflow-hidden rounded-3xl sm:grid-cols-5">
          {TOPICS.map((t) => (
            <Link href="/tarot" key={t.t} className="group bg-black/10 p-5 text-center transition hover:bg-gold-300/10">
              <div className="text-2xl text-gold-200 transition group-hover:scale-125">{t.i}</div>
              <div className="mt-2 font-charm text-2xl text-violet-50">{t.t}</div>
              <div className="mt-1 text-xs text-violet-200/55">{t.d}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* FORTUNE TYPES */}
      <section className="relative mx-auto max-w-6xl px-5 py-20">
        <div className="text-center">
          <p className="font-cinzel text-xs tracking-[0.4em] text-gold-300/70">CHOOSE YOUR PATH</p>
          <h2 className="mt-3 font-charm text-5xl text-gold">เลือกศาสตร์ที่อยากดู</h2>
          <p className="mt-3 text-violet-200/60">เริ่มต้นด้วยไพ่ทาโรต์ ศาสตร์อื่นๆ กำลังตามมาเร็วๆ นี้</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FORTUNES.map((f) => {
            const inner = (
              <>
                <div className="flex items-start justify-between">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl border border-gold-300/30 bg-gold-300/5 text-3xl text-gold-200 shadow-[0_0_24px_rgba(217,164,65,.2)]">
                    {f.icon}
                  </span>
                  {f.ready ? (
                    <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs text-emerald-200">เปิดให้ดูแล้ว</span>
                  ) : (
                    <span className="rounded-full bg-violet-300/10 px-3 py-1 text-xs text-violet-200/60">เร็วๆ นี้</span>
                  )}
                </div>
                <p className="mt-5 font-cinzel text-[11px] tracking-[0.35em] text-gold-300/60">{f.en}</p>
                <h3 className="mt-1 font-charm text-3xl text-violet-50">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-violet-200/65">{f.desc}</p>
                {f.ready && <p className="mt-5 text-sm text-gold-200 transition group-hover:translate-x-1">เข้าสู่ห้องทำนาย →</p>}
              </>
            );
            return f.ready ? (
              <Link
                key={f.title}
                href={f.href}
                className="glass gold-border group rounded-3xl p-6 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_0_50px_rgba(217,164,65,.25)]"
              >
                {inner}
              </Link>
            ) : (
              <div key={f.title} className="glass group cursor-not-allowed rounded-3xl p-6 opacity-60">
                {inner}
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative mx-auto max-w-5xl px-5 pb-16">
        <h2 className="text-center font-charm text-4xl text-gold">พิธีการดูไพ่ตามตำรา</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-4">
          {[
            ["I", "ตั้งคำถาม", "เลือกเรื่องที่อยากรู้ และตั้งคำถามในใจให้ชัดเจน"],
            ["II", "ทำสมาธิ", "หายใจลึกๆ ส่งพลังจิตไปยังสำรับไพ่"],
            ["III", "สับและตัดไพ่", "สับไพ่จนกว่าจะรู้สึกว่าพอ แล้วตัดไพ่ด้วยมือซ้าย"],
            ["IV", "เลือกและเปิดไพ่", "เลือกไพ่ที่ดึงดูดใจ แล้วเปิดรับคำทำนาย"],
          ].map(([n, t, d]) => (
            <div key={n} className="glass rounded-2xl p-5 text-center">
              <div className="font-cinzel text-2xl text-gold">{n}</div>
              <div className="mt-2 font-charm text-2xl">{t}</div>
              <p className="mt-2 text-sm text-violet-200/60">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
