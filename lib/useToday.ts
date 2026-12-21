"use client";

import { useSyncExternalStore } from "react";
import { getProfileRaw, parseProfile, subscribeProfile } from "./profile";

const noop = () => () => {};

function todayKey() {
  const t = new Date(Date.now() + 7 * 3600000);
  return `${t.getUTCFullYear()}-${t.getUTCMonth() + 1}-${t.getUTCDate()}`;
}

/** Today's Bangkok date as {y,m,d}; null during server prerender. */
export function useToday(): { y: number; m: number; d: number } | null {
  const key = useSyncExternalStore(noop, todayKey, () => null);
  if (!key) return null;
  const [y, m, d] = key.split("-").map(Number);
  return { y, m, d };
}

/** Saved profile (null on server or when none saved). */
export function useProfile() {
  const raw = useSyncExternalStore(subscribeProfile, getProfileRaw, () => null);
  return parseProfile(raw);
}
