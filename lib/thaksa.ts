/**
 * ตำราทักษา (Thai Thaksa system).
 * The eight planets sit on a wheel in a fixed order. Starting from the planet of a person's
 * day of birth (or of the current day), the eight positions are counted clockwise:
 * บริวาร อายุ เดช ศรี มูละ อุตสาหะ มนตรี กาลกิณี.
 */

export type PlanetKey = "sun" | "moon" | "mars" | "mercury" | "saturn" | "jupiter" | "rahu" | "venus";

export interface ThaiPlanet {
  key: PlanetKey;
  name: string; // ดาว…
  day: string; // วันประจำดาว
  number: number; // เลขประจำดาว ๑–๘
  power: number; // เลขกำลังดาว (รวมกัน 108)
  color: string; // สีประจำดาว
  hex: string;
}

/** Wheel order of the ทักษา */
export const THAKSA_WHEEL: ThaiPlanet[] = [
  { key: "sun", name: "ดาวอาทิตย์", day: "วันอาทิตย์", number: 1, power: 6, color: "แดง", hex: "#e0453a" },
  { key: "moon", name: "ดาวจันทร์", day: "วันจันทร์", number: 2, power: 15, color: "เหลือง / ครีม", hex: "#f3d35a" },
  { key: "mars", name: "ดาวอังคาร", day: "วันอังคาร", number: 3, power: 8, color: "ชมพู", hex: "#f08db4" },
  { key: "mercury", name: "ดาวพุธ", day: "วันพุธ (กลางวัน)", number: 4, power: 17, color: "เขียว", hex: "#3fae6a" },
  { key: "saturn", name: "ดาวเสาร์", day: "วันเสาร์", number: 7, power: 10, color: "ม่วง / ดำ", hex: "#7b4bb3" },
  { key: "jupiter", name: "ดาวพฤหัสบดี", day: "วันพฤหัสบดี", number: 5, power: 19, color: "ส้ม / แสด", hex: "#f08a2c" },
  { key: "rahu", name: "ดาวราหู", day: "วันพุธ (กลางคืน)", number: 8, power: 12, color: "เทา / ดำ", hex: "#6b6b78" },
  { key: "venus", name: "ดาวศุกร์", day: "วันศุกร์", number: 6, power: 21, color: "ฟ้า / น้ำเงิน", hex: "#4a8fe0" },
];

export const THAKSA_POSITIONS = [
  { key: "boriwan", name: "บริวาร", meaning: "คนรอบข้าง ลูกน้อง ครอบครัว", wear: "ช่วยให้คนรอบข้างให้ความร่วมมือ" },
  { key: "ayu", name: "อายุ", meaning: "สุขภาพ ความเป็นอยู่ อายุยืน", wear: "เสริมสุขภาพและความราบรื่นในชีวิต" },
  { key: "det", name: "เดช", meaning: "อำนาจ บารมี ชื่อเสียง", wear: "เสริมอำนาจ ความน่าเชื่อถือ เหมาะกับวันเจรจา" },
  { key: "si", name: "ศรี", meaning: "โชคลาภ เงินทอง เสน่ห์", wear: "เสริมโชคลาภ การเงิน และเสน่ห์" },
  { key: "mula", name: "มูละ", meaning: "ทรัพย์สิน หลักทรัพย์ มรดก", wear: "เสริมความมั่นคงของทรัพย์สิน" },
  { key: "utsaha", name: "อุตสาหะ", meaning: "การงาน ความขยัน ความสำเร็จจากความพยายาม", wear: "เสริมการงาน ความขยันขันแข็ง" },
  { key: "montri", name: "มนตรี", meaning: "ผู้ใหญ่อุปถัมภ์ ผู้ช่วยเหลือ", wear: "ผู้ใหญ่เมตตา มีคนคอยช่วยเหลือ" },
  { key: "kalakini", name: "กาลกิณี", meaning: "อัปมงคล อุปสรรค", wear: "ควรหลีกเลี่ยงสีนี้" },
] as const;

/** JS weekday (0 = Sunday) → planet on the wheel. Wednesday night (18:00 onward) is ราหู. */
export function planetOfDay(weekday: number, wednesdayNight = false): ThaiPlanet {
  const map: PlanetKey[] = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"];
  const key = weekday === 3 && wednesdayNight ? "rahu" : map[weekday];
  return THAKSA_WHEEL.find((p) => p.key === key)!;
}

/** The eight ทักษา positions starting from a given planet. */
export function thaksaFrom(start: ThaiPlanet) {
  const i = THAKSA_WHEEL.findIndex((p) => p.key === start.key);
  return THAKSA_POSITIONS.map((pos, k) => ({ ...pos, planet: THAKSA_WHEEL[(i + k) % 8] }));
}

export const WEEKDAY_TH = ["วันอาทิตย์", "วันจันทร์", "วันอังคาร", "วันพุธ", "วันพฤหัสบดี", "วันศุกร์", "วันเสาร์"];
export const MONTH_TH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
export const MONTH_TH_FULL = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];

/** "21 ธันวาคม 2569" (Buddhist Era) */
export function thaiDate(y: number, m: number, d: number) {
  return `${d} ${MONTH_TH_FULL[m - 1]} ${y + 543}`;
}

/** Weekday of a civil date (no timezone issues). */
export function weekdayOf(y: number, m: number, d: number) {
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Today's civil date in Bangkok. */
export function bangkokToday(): { y: number; m: number; d: number } {
  const t = new Date(Date.now() + 7 * 3600000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
