import type { BirthDayKey, CoreNumber } from "./data";

const MASTER = new Set([11, 22, 33]);

/** Reduce to one digit, keeping master numbers 11, 22, 33 when `keepMaster`. */
export function reduce(n: number, keepMaster = true): number {
  while (n > 9 && !(keepMaster && MASTER.has(n))) {
    n = String(n)
      .split("")
      .reduce((a, b) => a + Number(b), 0);
  }
  return n;
}

/** Life Path: reduce month, day and year separately, then add and reduce (standard Pythagorean method). */
export function lifePath(y: number, m: number, d: number): CoreNumber {
  return reduce(reduce(m) + reduce(d) + reduce(y)) as CoreNumber;
}

/** Pythagorean letter values: A=1 … I=9, J=1 … */
function letterValue(ch: string) {
  const c = ch.toUpperCase().charCodeAt(0) - 64;
  return c >= 1 && c <= 26 ? ((c - 1) % 9) + 1 : 0;
}
const VOWELS = new Set(["A", "E", "I", "O", "U"]);

export function nameNumbers(name: string) {
  const letters = name.toUpperCase().replace(/[^A-Z]/g, "").split("");
  if (!letters.length) return null;
  const sum = (arr: string[]) => arr.reduce((a, ch) => a + letterValue(ch), 0);
  const vowels = letters.filter((l) => VOWELS.has(l));
  const consonants = letters.filter((l) => !VOWELS.has(l));
  return {
    expression: reduce(sum(letters)) as CoreNumber,
    soulUrge: (vowels.length ? reduce(sum(vowels)) : 0) as CoreNumber | 0,
    personality: (consonants.length ? reduce(sum(consonants)) : 0) as CoreNumber | 0,
    letters: letters.map((l) => ({ l, v: letterValue(l), vowel: VOWELS.has(l) })),
  };
}

/** Personal Year for a calendar year (1–9, master numbers not kept). */
export function personalYear(m: number, d: number, year: number): 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 {
  return reduce(reduce(m) + reduce(d) + reduce(year), false) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
}

export function birthDayKey(weekday: number, wednesdayNight: boolean): BirthDayKey {
  const keys: BirthDayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  return weekday === 3 && wednesdayNight ? "wedNight" : keys[weekday];
}

/** Classical numerology harmony groups: 1-5-7 (mind), 2-4-8 (practical), 3-6-9 (creative). */
export function lifePathHarmony(a: number, b: number): "same" | "friendly" | "challenging" {
  const base = (n: number) => reduce(n, false);
  const group = (n: number) => ([1, 5, 7].includes(n) ? 0 : [2, 4, 8].includes(n) ? 1 : 2);
  const ga = group(base(a)),
    gb = group(base(b));
  if (ga === gb) return "same";
  // creative (3-6-9) and practical (2-4-8) complement; mind (1-5-7) with creative is lively
  if ((ga === 1 && gb === 2) || (ga === 2 && gb === 1) || (ga === 0 && gb === 2) || (ga === 2 && gb === 0)) return "friendly";
  return "challenging";
}
