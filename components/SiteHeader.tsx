"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getMuted, setMuted, subscribeMuted } from "@/lib/sound";
import FortuneIcon, { type FortuneKey } from "./FortuneIcon";

const NAV: [string, string, FortuneKey][] = [
  ["/", "หน้าแรก", "home"],
  ["/tarot", "ไพ่ทาโรต์", "tarot"],
  ["/horoscope", "ดวงรายวัน", "horoscope"],
  ["/numerology", "เลขศาสตร์", "numerology"],
  ["/siamsi", "เซียมซี", "siamsi"],
  ["/playing-cards", "ไพ่ป๊อก", "playing"],
  ["/love-match", "ดวงคู่รัก", "love"],
  ["/crystal-ball", "ลูกแก้ว", "crystal"],
];

export default function SiteHeader() {
  const path = usePathname();
  const muted = useSyncExternalStore(subscribeMuted, getMuted, () => false);
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const current = (url: string) => ((url === "/" ? path === "/" : path.startsWith(url)) ? "page" : undefined);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuBtn.current?.focus();
    };
    // the menu only exists on narrow screens: rotating to a wide one closes it
    const wide = window.matchMedia("(min-width: 1101px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="mast">
      <div>
        <Link href="/" className="brand font-charm" onClick={() => setOpen(false)}>
          <svg width="42" height="42" viewBox="0 0 48 48" fill="currentColor" aria-hidden>
            <path d="M25 4A20 20 0 1 0 44 30 18 18 0 0 1 25 4ZM18 8A20 20 0 0 0 40 35 18 18 0 0 1 18 8Z" fillRule="evenodd"/>
            <path d="m31 6 2.3 9L42 18l-8.7 2.5L31 30l-2.6-9.5L20 18l8.4-3ZM41 3l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>
          </svg>ดูดวง
        </Link>
        <nav aria-label="เมนูหลัก">{NAV.map(([url, label]) => (
          <Link key={url} href={url} aria-current={current(url)}>
            {label}
          </Link>
        ))}</nav>
        <div className="mast-tools">
        <button onClick={() => setMuted(!muted)} aria-label={muted ? "เปิดเสียง" : "ปิดเสียง"}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 9h4l5-5v16l-5-5H3Z" />
            <path d={muted ? "m16 9 6 6m0-6-6 6" : "M16 8q4 4 0 8M19 5q7 7 0 14"}/>
          </svg>
          <span className="hidden sm:inline">{muted ? "เสียงปิด" : "เสียงเปิด"}</span>
        </button>
        <button ref={menuBtn} type="button" className="menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu-sheet">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
            <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} />
          </svg>
          <span>{open ? "ปิด" : "เมนู"}</span>
        </button>
        </div>
      </div>
      {open && (
        <section id="menu-sheet" className="menu-sheet" role="navigation" aria-label="เมนูมือถือ" onClick={() => setOpen(false)}>
          <ul>
            {NAV.map(([url, label, icon]) => (
              <li key={url}>
                <Link href={url} aria-current={current(url)}>
                  <FortuneIcon name={icon} />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </header>
  );
}
