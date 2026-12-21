"use client";

/** The user's own birth data, remembered on this device so every page can pre-fill it. */
export interface Profile {
  name: string;
  y: number;
  m: number;
  d: number;
  time: string;
}

const KEY = "dd-profile";
let cache: string | null | undefined;
const listeners = new Set<() => void>();

export function getProfileRaw(): string | null {
  if (cache === undefined) {
    try {
      cache = localStorage.getItem(KEY);
    } catch {
      cache = null;
    }
  }
  return cache;
}
export function parseProfile(raw: string | null): Profile | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Profile;
  } catch {
    return null;
  }
}
export function saveProfile(p: Profile) {
  cache = JSON.stringify(p);
  try {
    localStorage.setItem(KEY, cache);
  } catch {}
  listeners.forEach((l) => l());
}
export function subscribeProfile(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
