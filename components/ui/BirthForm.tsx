"use client";

import { useState } from "react";
import { MONTH_TH_FULL } from "@/lib/thaksa";
import type { Profile } from "@/lib/profile";
import { useToday } from "@/lib/useToday";

const field =
  "w-full rounded-xl border border-gold-300/25 bg-black/30 px-3 py-2.5 text-violet-50 outline-none transition focus:border-gold-200";

/**
 * Birth date entry with Buddhist-era years (พ.ศ.), as Thai users expect.
 * Uncontrolled initial values: re-mount with a new `key` to load a saved profile.
 */
export default function BirthFields({
  initial,
  withName = false,
  nameLabel = "ชื่อ",
  namePlaceholder = "",
  withTime = true,
  onChange,
}: {
  initial?: Partial<Profile> | null;
  withName?: boolean;
  nameLabel?: string;
  namePlaceholder?: string;
  withTime?: boolean;
  onChange: (p: Profile | null) => void;
}) {
  const thisYear = useToday()?.y ?? 2026;
  const [v, setV] = useState({
    name: initial?.name ?? "",
    d: initial?.d ?? 0,
    m: initial?.m ?? 0,
    y: initial?.y ?? 0,
    time: initial?.time ?? "",
  });

  const update = (patch: Partial<typeof v>) => {
    const next = { ...v, ...patch };
    setV(next);
    const valid =
      next.d > 0 && next.m > 0 && next.y > 0 && next.d <= new Date(Date.UTC(next.y, next.m, 0)).getUTCDate();
    onChange(valid ? next : null);
  };

  return (
    <div className="grid gap-3">
      {withName && (
        <label className="grid gap-1 text-sm text-gold-200">
          {nameLabel}
          <input className={field} value={v.name} placeholder={namePlaceholder} onChange={(e) => update({ name: e.target.value.slice(0, 60) })} />
        </label>
      )}
      <div className="grid grid-cols-[1fr_1.6fr_1.3fr] gap-2">
        <label className="grid gap-1 text-sm text-gold-200">
          วันที่
          <select className={field} value={v.d} onChange={(e) => update({ d: Number(e.target.value) })}>
            <option value={0}>วัน</option>
            {Array.from({ length: 31 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm text-gold-200">
          เดือน
          <select className={field} value={v.m} onChange={(e) => update({ m: Number(e.target.value) })}>
            <option value={0}>เดือน</option>
            {MONTH_TH_FULL.map((n, i) => (
              <option key={n} value={i + 1}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm text-gold-200">
          ปีเกิด (พ.ศ.)
          <select className={field} value={v.y} onChange={(e) => update({ y: Number(e.target.value) })}>
            <option value={0}>พ.ศ.</option>
            {Array.from({ length: 100 }, (_, i) => thisYear - i).map((y) => (
              <option key={y} value={y}>
                {y + 543}
              </option>
            ))}
          </select>
        </label>
      </div>
      {withTime && (
        <label className="grid gap-1 text-sm text-gold-200">
          เวลาเกิด (ถ้าทราบ ช่วยให้แม่นขึ้น)
          <input type="time" className={field} value={v.time} onChange={(e) => update({ time: e.target.value })} />
        </label>
      )}
    </div>
  );
}
