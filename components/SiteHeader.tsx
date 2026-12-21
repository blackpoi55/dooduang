"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { getMuted, setMuted, subscribeMuted } from "@/lib/sound";

const NAV = [
  { href: "/", label: "หน้าแรก" },
  { href: "/tarot", label: "ดูดวงไพ่ทาโรต์" },
  { href: "/tarot/cards", label: "คลังความหมายไพ่" },
];

export default function SiteHeader() {
  const path = usePathname();
  const muted = useSyncExternalStore(subscribeMuted, getMuted, () => false);

  return (
    <header className="relative z-40 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4">
      <Link href="/" className="group flex items-center gap-2">
        <span className="relative grid h-9 w-9 place-items-center rounded-full border border-gold-300/50 text-gold-200 shadow-[0_0_18px_rgba(217,164,65,.4)] transition group-hover:rotate-180 duration-700">
          ☾
        </span>
        <span className="font-charm text-2xl text-gold glow-text">ดูดวง</span>
      </Link>
      <nav className="flex items-center gap-1 text-sm">
        {NAV.map((n) => {
          const active = n.href === "/" ? path === "/" : path === n.href;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`hidden rounded-full px-3 py-1.5 transition sm:block ${active ? "bg-gold-300/15 text-gold-200" : "text-violet-100/70 hover:text-gold-200"}`}
            >
              {n.label}
            </Link>
          );
        })}
        <Link href="/tarot" className="rounded-full px-3 py-1.5 text-gold-200 sm:hidden">
          ไพ่ทาโรต์
        </Link>
        <button
          onClick={() => {
            setMuted(!muted);
          }}
          className="ml-1 grid h-8 w-8 place-items-center rounded-full border border-violet-300/20 text-violet-100/70 hover:text-gold-200"
          aria-label={muted ? "เปิดเสียง" : "ปิดเสียง"}
          title={muted ? "เปิดเสียง" : "ปิดเสียง"}
        >
          {muted ? "🔇" : "🔔"}
        </button>
      </nav>
    </header>
  );
}
