/**
 * Low-precision solar and lunar ephemeris (after Meeus, "Astronomical Algorithms", ch. 25 & 47).
 * Sun ≈ 0.01°, Moon ≈ 0.3° — more than enough to place them in a zodiac sign.
 */

const DEG = Math.PI / 180;
const norm = (x: number) => ((x % 360) + 360) % 360;

/** Julian Day from a JS Date (UTC). */
export function julianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

function centuries(date: Date) {
  return (julianDay(date) - 2451545.0) / 36525;
}

/** Apparent geocentric ecliptic longitude of the Sun, tropical, degrees. */
export function sunLongitude(date: Date): number {
  const T = centuries(date);
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M * DEG) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M * DEG) +
    0.000289 * Math.sin(3 * M * DEG);
  const omega = 125.04 - 1934.136 * T;
  return norm(L0 + C - 0.00569 - 0.00478 * Math.sin(omega * DEG));
}

/** Geocentric ecliptic longitude of the Moon, tropical, degrees (main periodic terms). */
export function moonLongitude(date: Date): number {
  const T = centuries(date);
  const Lp = 218.3164477 + 481267.88123421 * T;
  const D = 297.8501921 + 445267.1114034 * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Mp = 134.9633964 + 477198.8675055 * T;
  const F = 93.272095 + 483202.0175233 * T;
  const s = (x: number) => Math.sin(x * DEG);
  const lon =
    Lp +
    6.288774 * s(Mp) +
    1.274027 * s(2 * D - Mp) +
    0.658314 * s(2 * D) +
    0.213618 * s(2 * Mp) -
    0.185116 * s(M) -
    0.114332 * s(2 * F) +
    0.058793 * s(2 * D - 2 * Mp) +
    0.057066 * s(2 * D - M - Mp) +
    0.053322 * s(2 * D + Mp) +
    0.045758 * s(2 * D - M) -
    0.040923 * s(M - Mp) -
    0.03472 * s(D) -
    0.030383 * s(M + Mp) +
    0.015327 * s(2 * D - 2 * F) -
    0.012528 * s(Mp + 2 * F) +
    0.01098 * s(Mp - 2 * F) +
    0.010675 * s(4 * D - Mp) +
    0.010034 * s(3 * Mp) +
    0.008548 * s(4 * D - 2 * Mp) -
    0.007888 * s(2 * D + M - Mp) -
    0.006766 * s(2 * D + M) -
    0.005163 * s(D - Mp) +
    0.004987 * s(D + M) +
    0.004036 * s(2 * D - M + Mp);
  return norm(lon);
}

/** Lahiri (Chitrapaksha) ayanamsa, degrees — the sidereal offset used by Thai/Indian astrology. */
export function ayanamsa(date: Date): number {
  const years = (julianDay(date) - 2451545.0) / 365.25;
  return 23.853 + years * (50.29 / 3600);
}

export type Zodiac = "tropical" | "sidereal";

export function toZodiac(tropicalLon: number, date: Date, zodiac: Zodiac): number {
  return zodiac === "tropical" ? tropicalLon : norm(tropicalLon - ayanamsa(date));
}

/** Sign index 0 (Aries) .. 11 (Pisces) */
export function signIndex(lon: number): number {
  return Math.floor(norm(lon) / 30);
}

export function sunSign(date: Date, zodiac: Zodiac): number {
  return signIndex(toZodiac(sunLongitude(date), date, zodiac));
}
export function moonSign(date: Date, zodiac: Zodiac): number {
  return signIndex(toZodiac(moonLongitude(date), date, zodiac));
}

/** Moon phase angle (0 = new, 180 = full) and illuminated fraction. */
export function moonPhase(date: Date): { angle: number; illumination: number; name: string } {
  const angle = norm(moonLongitude(date) - sunLongitude(date));
  const illumination = (1 - Math.cos(angle * DEG)) / 2;
  const names = [
    "จันทร์ดับ (เดือนมืด)",
    "ข้างขึ้นอ่อน",
    "ข้างขึ้นครึ่งดวง",
    "ข้างขึ้นเกือบเต็มดวง",
    "จันทร์เพ็ญ (เต็มดวง)",
    "ข้างแรมเริ่มแหว่ง",
    "ข้างแรมครึ่งดวง",
    "ข้างแรมใกล้ดับ",
  ];
  return { angle, illumination, name: names[Math.floor(((angle + 22.5) % 360) / 45)] };
}

/** Bangkok (UTC+7) midnight of the calendar day containing `date`. */
export function bangkokDayStart(date: Date): Date {
  const local = new Date(date.getTime() + 7 * 3600000);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - 7 * 3600000);
}

/** If the Moon changes sign during the Bangkok calendar day, return the ingress time. */
export function moonIngressOnDay(dayStart: Date, zodiac: Zodiac): { at: Date; from: number; to: number } | null {
  const end = new Date(dayStart.getTime() + 86400000 - 1);
  const a = moonSign(dayStart, zodiac);
  const b = moonSign(end, zodiac);
  if (a === b) return null;
  let lo = dayStart.getTime(),
    hi = end.getTime();
  while (hi - lo > 30000) {
    const mid = (lo + hi) / 2;
    if (moonSign(new Date(mid), zodiac) === a) lo = mid;
    else hi = mid;
  }
  return { at: new Date(hi), from: a, to: b };
}

export function formatBangkokTime(d: Date): string {
  const local = new Date(d.getTime() + 7 * 3600000);
  return `${String(local.getUTCHours()).padStart(2, "0")}:${String(local.getUTCMinutes()).padStart(2, "0")} น.`;
}
