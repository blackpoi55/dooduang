import Link from "next/link";
import HeroCards from "@/components/HeroCards";
import TopicIcon from "@/components/TopicIcon";
import FortuneIcon, { type FortuneKey } from "@/components/FortuneIcon";
import { TOPICS } from "@/lib/tarot";

const MORE: [FortuneKey, string, string, string][] = [
  ["horoscope", "/horoscope", "ดวงรายวัน", "12 ราศี จากดาวจริงวันนี้"],
  ["numerology", "/numerology", "เลขศาสตร์", "รหัสชีวิตจากวันเกิด"],
  ["siamsi", "/siamsi", "เซียมซี", "เขย่าเสี่ยงทายขอคำตอบ"],
  ["playing", "/playing-cards", "ไพ่ป๊อก", "ทำนายด้วยไพ่ 52 ใบ"],
  ["love", "/love-match", "ดวงคู่รัก", "เทียบดวงสองคน"],
  ["crystal", "/crystal-ball", "ลูกแก้ว", "ถามใช่หรือไม่ เล่นสนุก"],
];

const steps = [
  ["ตั้งคำถาม", "เลือกเรื่องที่อยากรู้ แล้วตั้งคำถามให้ชัดเจน"],
  ["ทำสมาธิ", "หายใจลึก ๆ ให้ใจสงบ แล้วนึกถึงคำถามของคุณ"],
  ["สับและตัดไพ่", "สับไพ่จนพอใจ แล้วเลือกกองที่ดึงดูดคุณ"],
  ["เปิดไพ่", "เลือกไพ่ทีละใบ แล้วอ่านคำทำนายในแต่ละตำแหน่ง"],
];

export default function Home() {
  return (
    <div className="landing">
      <section className="tabletop">
        <div className="hero-wrap">
          <div className="hero-copy">
            <p className="eyebrow font-cinzel">✦ &nbsp; TAROT READING</p>
            <h1 className="font-charm">เปิดไพ่ทาโรต์<br /><span>ไขความลับแห่งชะตา</span></h1>
            <p className="intro">ตั้งจิตถึงเรื่องที่อยากรู้ สับไพ่และเลือกด้วยตัวคุณเอง<br />พบคำทำนายจากไพ่ทาโรต์ครบสำรับ 78 ใบ</p>
            <div className="actions">
              <Link href="/tarot" className="btn-gold"><span aria-hidden>✦</span> เริ่มดูดวง</Link>
              <Link href="/tarot/cards" className="btn-ghost">
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/></svg>
                คลังไพ่ 78 ใบ
              </Link>
            </div>
          </div>
          <HeroCards />
        </div>
      </section>
      <section className="paths">
        <h2>เลือกเรื่องที่อยากรู้</h2>
        <div className="topic-links">
          {[...TOPICS.slice(1), TOPICS[0]].map((t) => (
            <Link key={t.key} href={`/tarot?topic=${t.key}`}>
              <TopicIcon topic={t.key} />
              <strong>{t.label}</strong>
              <span>{t.desc}</span>
            </Link>
          ))}
        </div>
        <h2>ศาสตร์การทำนายอื่น ๆ</h2>
        <div className="topic-links more-links">
          {MORE.map(([icon, href, label, desc]) => (
            <Link key={href} href={href}>
              <FortuneIcon name={icon} />
              <strong>{label}</strong>
              <span>{desc}</span>
            </Link>
          ))}
        </div>
        <h2>วิธีดูดวงไพ่ทาโรต์</h2>
        <ol className="grid gap-6 sm:grid-cols-4">
          {steps.map(([title, desc], i) => (
            <li key={title}>
              <span className="font-cinzel text-gold-200">0{i + 1}</span>
              <h3 className="my-2 text-xl">{title}</h3>
              <p className="text-sm text-violet-100/70">{desc}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
