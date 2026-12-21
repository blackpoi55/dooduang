import { moonLongitude, sunLongitude, toZodiac, signIndex, type Zodiac } from "./astro/ephemeris";
import { lifePath, lifePathHarmony } from "./numerology/calc";
import { planetOfDay, thaksaFrom, weekdayOf, type ThaiPlanet } from "./thaksa";

export interface Person {
  name: string;
  y: number;
  m: number;
  d: number;
  /** "HH:MM" local Thai time; empty = unknown (noon is used) */
  time: string;
}

const ELEMENTS = ["ไฟ", "ดิน", "ลม", "น้ำ"] as const;
export const elementOfSign = (i: number) => ELEMENTS[i % 4];

/** Aspect between two signs by angular distance in whole signs. */
export const ASPECTS = [
  {
    key: "conjunction",
    name: "ราศีเดียวกัน (กุมกัน)",
    score: 78,
    text: "คุณทั้งคู่มองโลกคล้ายกัน เข้าใจกันได้โดยไม่ต้องอธิบายมาก แต่เพราะเหมือนกันเกินไป เวลามีจุดอ่อนก็มักพลาดพร้อมกัน ต้องผลัดกันเป็นฝ่ายถอยบ้าง",
  },
  {
    key: "semisextile",
    name: "ราศีติดกัน (30°)",
    score: 60,
    text: "เป็นคู่ที่ต่างกันพอให้เรียนรู้จากกัน แต่จังหวะชีวิตมักไม่ตรงกัน คนหนึ่งเริ่มอีกคนยังไม่พร้อม ต้องอาศัยความอดทนและการสื่อสารสม่ำเสมอ",
  },
  {
    key: "sextile",
    name: "มุมเสริม (60°)",
    score: 85,
    text: "มุมที่ส่งเสริมกันตามตำรา คุยกันถูกคอ เป็นทั้งคนรักและเพื่อนในเวลาเดียวกัน โอกาสดีๆ มักเข้ามาเมื่ออยู่ด้วยกัน ขอเพียงลงมือทำร่วมกันจริง",
  },
  {
    key: "square",
    name: "มุมฉาก (90°)",
    score: 52,
    text: "มุมแห่งแรงเสียดทาน ดึงดูดกันแรงแต่ก็ปะทะกันบ่อย ต่างคนต่างมีวิธีของตัวเองและไม่ยอมกัน ความรักแบบนี้เติบโตได้ถ้าทั้งคู่ยอมปรับ ไม่ใช่รอให้อีกฝ่ายเปลี่ยน",
  },
  {
    key: "trine",
    name: "มุมตรีโกณ (120°) ธาตุเดียวกัน",
    score: 92,
    text: "มุมที่ดีที่สุดตามตำราโหราศาสตร์ ธาตุเดียวกันจึงเข้าใจธรรมชาติของกันและกัน อยู่ด้วยกันแล้วสบายใจ ราบรื่น ระวังเพียงความเคยชินจนลืมเติมความหวาน",
  },
  {
    key: "quincunx",
    name: "มุมเหลื่อม (150°)",
    score: 48,
    text: "สองคนนี้มีความต้องการที่ไม่ค่อยเชื่อมกัน มักต้องปรับตัวมากกว่าคู่อื่น ความรักจะไปรอดเมื่อยอมรับความต่างและตกลงกติกาให้ชัดเจนตั้งแต่ต้น",
  },
  {
    key: "opposition",
    name: "ราศีตรงข้าม (180°)",
    score: 70,
    text: "ขั้วตรงข้ามที่ดึงดูดกันอย่างรุนแรง ต่างคนต่างมีสิ่งที่อีกฝ่ายขาด ถ้าเห็นคุณค่าของความต่างจะเติมเต็มกันได้ดีมาก แต่ถ้าแข่งกันเป็นฝ่ายถูกจะเหนื่อยทั้งคู่",
  },
];

export function aspectBetween(a: number, b: number) {
  const dist = (b - a + 12) % 12;
  return ASPECTS[Math.min(dist, 12 - dist)];
}

const ELEMENT_PAIR: Record<string, string> = {
  "ไฟ-ไฟ": "ไฟกับไฟ: ร้อนแรง สนุก กล้าได้กล้าเสีย แต่ถ้าทะเลาะก็ลุกเป็นไฟได้ทันที ต้องมีคนหนึ่งเป็นฝ่ายเย็นลงก่อน",
  "ดิน-ดิน": "ดินกับดิน: มั่นคง จริงจัง สร้างฐานะด้วยกันได้ดี แต่บางครั้งเรียบเกินจนขาดความตื่นเต้น ควรหาเรื่องใหม่ๆ ทำด้วยกัน",
  "ลม-ลม": "ลมกับลม: คุยกันไม่มีวันหมด เป็นเพื่อนคู่คิด แต่ระวังพูดมากกว่าทำ และต่างคนต่างไม่ยอมผูกมัดง่ายๆ",
  "น้ำ-น้ำ": "น้ำกับน้ำ: ลึกซึ้งทางอารมณ์ เข้าใจความรู้สึกกันโดยไม่ต้องพูด แต่ถ้าอ่อนไหวพร้อมกันก็จมดิ่งได้ทั้งคู่",
  "ไฟ-ลม": "ไฟกับลม: ลมช่วยให้ไฟลุกโชน เป็นคู่ที่ส่งเสริมกันอย่างดี กระตือรือร้น มีไอเดียและพลังลงมือทำ",
  "ดิน-น้ำ": "ดินกับน้ำ: น้ำหล่อเลี้ยงดินให้งอกงาม เป็นคู่ที่อบอุ่น ดูแลกันและกัน เหมาะกับการสร้างครอบครัว",
  "ไฟ-ดิน": "ไฟกับดิน: คนหนึ่งอยากไปเร็ว อีกคนอยากไปอย่างมั่นคง ถ้าแบ่งบทบาทกันได้จะกลายเป็นทีมที่ทั้งกล้าและรอบคอบ",
  "ไฟ-น้ำ": "ไฟกับน้ำ: ดึงดูดกันเพราะความต่าง แต่ไฟร้อนแรงอาจทำร้ายใจน้ำที่อ่อนไหว ต้องใช้ความใจเย็นและความอ่อนโยนอย่างมาก",
  "ลม-ดิน": "ลมกับดิน: คนหนึ่งคิดกว้าง อีกคนคิดจริง มักเห็นต่างเรื่องการใช้ชีวิต ถ้ารับฟังกันจะช่วยเติมเต็มจุดที่ขาด",
  "ลม-น้ำ": "ลมกับน้ำ: เหตุผลกับความรู้สึก ลมอาจดูเย็นชาในสายตาน้ำ น้ำอาจดูเจ้าอารมณ์ในสายตาลม ต้องเรียนรู้ภาษาใจของกันและกัน",
};
export function elementPairText(a: string, b: string) {
  return ELEMENT_PAIR[`${a}-${b}`] ?? ELEMENT_PAIR[`${b}-${a}`];
}

export const LIFE_PATH_HARMONY = {
  same: { score: 88, text: "เลขเส้นทางชีวิตอยู่ในกลุ่มเดียวกัน มีเป้าหมายและวิธีคิดไปทางเดียวกัน เข้าใจกันง่าย" },
  friendly: { score: 74, text: "เลขเส้นทางชีวิตต่างกลุ่มแต่ส่งเสริมกัน คนหนึ่งเติมสิ่งที่อีกคนขาด" },
  challenging: { score: 55, text: "เลขเส้นทางชีวิตต่างกลุ่มกันชัดเจน มุมมองชีวิตต่างกันมาก ต้องคุยเรื่องอนาคตให้ตรงกัน" },
};

/** What the partner's day-planet means when it falls on each ทักษา position of yours. */
export const THAKSA_PARTNER: Record<string, { score: number; text: string }> = {
  บริวาร: { score: 80, text: "เกิดวันเดียวกัน เป็นคนในบริวารเดียวกัน เข้าใจกัน พึ่งพากันได้" },
  อายุ: { score: 75, text: "อีกฝ่ายอยู่ในตำแหน่งอายุ ช่วยให้ชีวิตเป็นปกติสุข อยู่ด้วยกันแล้วสุขภาพใจดี" },
  เดช: { score: 78, text: "อีกฝ่ายอยู่ในตำแหน่งเดช ส่งเสริมบารมีและความน่าเชื่อถือของคุณ" },
  ศรี: { score: 95, text: "อีกฝ่ายอยู่ในตำแหน่งศรี เป็นคู่ที่นำโชคลาภ เสน่ห์ และความเจริญมาให้คุณ ตามตำราถือว่าดีมาก" },
  มูละ: { score: 82, text: "อีกฝ่ายอยู่ในตำแหน่งมูละ ช่วยสร้างฐานะ ทรัพย์สินมั่นคงขึ้นเมื่ออยู่ด้วยกัน" },
  อุตสาหะ: { score: 72, text: "อีกฝ่ายอยู่ในตำแหน่งอุตสาหะ ทำงานหนักเคียงข้างกัน ความสำเร็จมาจากความพยายามร่วมกัน" },
  มนตรี: { score: 90, text: "อีกฝ่ายอยู่ในตำแหน่งมนตรี เป็นผู้อุปถัมภ์ คอยให้คำปรึกษาและปกป้องคุณ" },
  กาลกิณี: { score: 35, text: "อีกฝ่ายตกตำแหน่งกาลกิณีของคุณ ตามตำราทักษาถือเป็นคู่ที่มักขัดแย้งหรือพาเรื่องยุ่งยากมาให้ ต้องระวังและให้อภัยกันมากเป็นพิเศษ" },
};

function birthInstant(p: Person) {
  const [hh, mm] = p.time ? p.time.split(":").map(Number) : [12, 0];
  return new Date(Date.UTC(p.y, p.m - 1, p.d, hh - 7, mm));
}

export interface PersonChart {
  sun: number;
  moon: number;
  lifePath: number;
  planet: ThaiPlanet;
  weekday: number;
}

export function chartOf(p: Person, zodiac: Zodiac): PersonChart {
  const t = birthInstant(p);
  const weekday = weekdayOf(p.y, p.m, p.d);
  const hour = p.time ? Number(p.time.split(":")[0]) : 12;
  return {
    sun: signIndex(toZodiac(sunLongitude(t), t, zodiac)),
    moon: signIndex(toZodiac(moonLongitude(t), t, zodiac)),
    lifePath: lifePath(p.y, p.m, p.d),
    planet: planetOfDay(weekday, weekday === 3 && hour >= 18),
    weekday,
  };
}

export function thaksaRelation(me: ThaiPlanet, partner: ThaiPlanet) {
  const pos = thaksaFrom(me).find((x) => x.planet.key === partner.key)!;
  return { position: pos.name, ...THAKSA_PARTNER[pos.name] };
}

export function matchCharts(a: PersonChart, b: PersonChart) {
  const sunAspect = aspectBetween(a.sun, b.sun);
  const moonAspect = aspectBetween(a.moon, b.moon);
  const sunMoonAB = aspectBetween(a.sun, b.moon);
  const sunMoonBA = aspectBetween(b.sun, a.moon);
  const harmony = lifePathHarmony(a.lifePath, b.lifePath);
  const thaksaAB = thaksaRelation(a.planet, b.planet);
  const thaksaBA = thaksaRelation(b.planet, a.planet);

  const crossBest = Math.max(sunMoonAB.score, sunMoonBA.score);
  const score = Math.round(
    sunAspect.score * 0.25 +
      moonAspect.score * 0.2 +
      crossBest * 0.15 +
      LIFE_PATH_HARMONY[harmony].score * 0.15 +
      ((thaksaAB.score + thaksaBA.score) / 2) * 0.25,
  );
  return { score, sunAspect, moonAspect, sunMoonAB, sunMoonBA, harmony, thaksaAB, thaksaBA };
}

export function verdictOf(score: number) {
  if (score >= 82) return { title: "เนื้อคู่ที่ฟ้าส่งมา", text: "ดวงสองคนนี้ส่งเสริมกันในเกือบทุกมิติ ทั้งทางโหราศาสตร์ เลขศาสตร์ และทักษา ถ้ารักกันอยู่แล้วให้ประคองไว้ให้ดี" };
  if (score >= 70) return { title: "คู่ที่ไปด้วยกันได้ดี", text: "ภาพรวมเข้ากันได้ดี มีจุดที่ต้องปรับบ้างตามธรรมชาติ แต่พื้นฐานแข็งแรงพอจะพากันไปได้ไกล" };
  if (score >= 58) return { title: "คู่ที่ต้องเรียนรู้กัน", text: "มีทั้งจุดที่ดึงดูดและจุดที่ขัดกัน ความสัมพันธ์จะดีหรือไม่ขึ้นกับความตั้งใจปรับตัวของทั้งสองคน" };
  return { title: "คู่ที่ต้องฝ่าบททดสอบ", text: "ตามตำราพลังของสองดวงนี้ขัดกันหลายด้าน ไม่ได้แปลว่ารักกันไม่ได้ แต่ต้องใช้ความเข้าใจ ความอดทน และการสื่อสารมากกว่าคู่อื่น" };
}
