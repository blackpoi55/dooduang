"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { getMuted, setMuted, subscribeMuted } from "@/lib/sound";

const NAV = [
  ["/", "หน้าแรก"],
  ["/tarot", "ไพ่ทาโรต์"],
  ["/horoscope", "ดวงรายวัน"],
  ["/numerology", "เลขศาสตร์"],
  ["/siamsi", "เซียมซี"],
  ["/playing-cards", "ไพ่ป๊อก"],
  ["/love-match", "ดวงคู่รัก"],
];

export default function SiteHeader() {
  const path = usePathname();
  const muted = useSyncExternalStore(subscribeMuted, getMuted, () => false);
  const navRef = useRef<HTMLElement>(null);
  // on narrow screens the nav scrolls sideways: keep the current page's link in view
  useEffect(() => {
    const nav = navRef.current;
    const cur = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && cur && nav.scrollWidth > nav.clientWidth) {
      nav.scrollTo({ left: cur.offsetLeft - nav.offsetLeft - nav.clientWidth / 2 + cur.offsetWidth / 2, behavior: "smooth" });
    }
  }, [path]);
  return (
    <header className="mast">
      <div>
        <Link href="/" className="brand font-charm">
          <svg width="42" height="42" viewBox="0 0 48 48" fill="currentColor" aria-hidden>
            <path d="M25 4A20 20 0 1 0 44 30 18 18 0 0 1 25 4ZM18 8A20 20 0 0 0 40 35 18 18 0 0 1 18 8Z" fillRule="evenodd"/>
            <path d="m31 6 2.3 9L42 18l-8.7 2.5L31 30l-2.6-9.5L20 18l8.4-3ZM41 3l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>
          </svg>ดูดวง
        </Link>
        <nav ref={navRef}>{NAV.map(([url, label]) => (
          <Link key={url} href={url} aria-current={(url === "/" ? path === "/" : path.startsWith(url)) ? "page" : undefined}>
            {label}
          </Link>
        ))}</nav>
        <button onClick={() => setMuted(!muted)} aria-label={muted ? "เปิดเสียง" : "ปิดเสียง"}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 9h4l5-5v16l-5-5H3Z" />
            <path d={muted ? "m16 9 6 6m0-6-6 6" : "M16 8q4 4 0 8M19 5q7 7 0 14"}/>
          </svg>
          <span className="hidden sm:inline">{muted ? "เสียงปิด" : "เสียงเปิด"}</span>
        </button>
      </div>
    </header>
  );
}
