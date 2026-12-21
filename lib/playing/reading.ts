import { PLAYING_CARDS, SUIT_TH, type PlayingCard, type PRank, type PSuit } from "./data";
import { randInt } from "../tarot";

export type PTopic = "general" | "love" | "money" | "work";
export const P_TOPICS: { key: PTopic; label: string }[] = [
  { key: "general", label: "ภาพรวม" },
  { key: "love", label: "ความรัก" },
  { key: "money", label: "การเงิน" },
  { key: "work", label: "การงาน" },
];

export interface PSpread {
  key: string;
  name: string;
  desc: string;
  positions: { label: string; field?: "love" | "money" | "work" }[];
}

export const P_SPREADS: PSpread[] = [
  { key: "one", name: "ไพ่ใบเดียว", desc: "คำตอบสั้นตรงประเด็น พร้อมคำตอบ ใช่ หรือ ไม่ ตามสีไพ่", positions: [{ label: "คำตอบของคุณ" }] },
  { key: "three", name: "ไพ่สามใบ", desc: "อดีตที่ส่งผล สถานการณ์ปัจจุบัน และแนวโน้มข้างหน้า", positions: [{ label: "อดีต" }, { label: "ปัจจุบัน" }, { label: "อนาคต" }] },
  {
    key: "five",
    name: "ไพ่ห้าใบ ดูดวงชะตา",
    desc: "อ่านครบทุกด้าน ตัวคุณ ความรัก การเงิน การงาน และบทสรุป",
    positions: [{ label: "ตัวคุณตอนนี้" }, { label: "ความรัก", field: "love" }, { label: "การเงิน", field: "money" }, { label: "การงาน", field: "work" }, { label: "บทสรุป" }],
  },
];

export function shuffled(): PlayingCard[] {
  const deck = [...PLAYING_CARDS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/** Traditional cartomancy meanings for several cards of the same rank in one reading */
const SAME_RANK: Partial<Record<PRank, Record<2 | 3 | 4, string>>> = {
  A: { 2: "เอซสองใบ: การร่วมมือหรือการรวมกัน อาจเป็นหุ้นส่วนหรือการแต่งงาน", 3: "เอซสามใบ: ข่าวดีและความสำเร็จที่เข้ามาเร็ว", 4: "เอซสี่ใบ: การเปลี่ยนแปลงครั้งใหญ่ที่สุดในช่วงนี้ เรื่องสำคัญกำลังมาถึง" },
  K: { 2: "คิงสองใบ: ความร่วมมือทางธุรกิจกับผู้ใหญ่", 3: "คิงสามใบ: ผู้มีอำนาจยื่นมือช่วยเหลือ", 4: "คิงสี่ใบ: เกียรติยศ ความสำเร็จ และการยอมรับ" },
  Q: { 2: "แหม่มสองใบ: การพบปะกับเพื่อนผู้หญิง ระวังเรื่องที่เล่าต่อกัน", 3: "แหม่มสามใบ: มีคนพูดถึงคุณลับหลัง ระวังคำนินทา", 4: "แหม่มสี่ใบ: งานสังสรรค์ การรวมญาติหรือรวมเพื่อน" },
  J: { 2: "แจ็คสองใบ: การโต้เถียงเล็กน้อยที่ไม่ควรเก็บมาใส่ใจ", 3: "แจ็คสามใบ: ความวุ่นวายจากเพื่อนหรือคนรอบตัว", 4: "แจ็คสี่ใบ: งานรื่นเริงที่คึกคักและเสียงดัง" },
  "10": { 2: "สิบสองใบ: การเปลี่ยนแปลงด้านการงานหรือโชคที่ไม่คาดคิด", 3: "สิบสามใบ: เรื่องเอกสาร สัญญา หรือกฎหมายที่ต้องดูให้ละเอียด", 4: "สิบสี่ใบ: โชคดีมากและความสำเร็จในสิ่งที่ทำ" },
  "9": { 2: "เก้าสองใบ: ความพอใจและความสบายใจ", 3: "เก้าสามใบ: สุขภาพดีและความสำเร็จ", 4: "เก้าสี่ใบ: เรื่องที่ไม่คาดฝันจะเกิดขึ้น" },
  "8": { 2: "แปดสองใบ: ความรักใหม่หรือความสัมพันธ์ระยะสั้น", 3: "แปดสามใบ: ความกังวลเรื่องครอบครัว", 4: "แปดสี่ใบ: ทั้งสุขและทุกข์ปะปนกัน" },
  "7": { 2: "เจ็ดสองใบ: ความรักที่ตอบรับกันทั้งสองฝ่าย", 3: "เจ็ดสามใบ: ความเสียใจกับสิ่งที่ผ่านไป", 4: "เจ็ดสี่ใบ: มีแผนการลับหรือคนที่ไม่หวังดี" },
};

export function synthesizePlaying(cards: PlayingCard[]) {
  const suitCount = { hearts: 0, diamonds: 0, clubs: 0, spades: 0 } as Record<PSuit, number>;
  cards.forEach((c) => suitCount[c.suit]++);
  const tone = cards.reduce((a, c) => a + c.tone, 0);
  const red = suitCount.hearts + suitCount.diamonds;

  const dominant = (Object.keys(suitCount) as PSuit[]).filter((s) => suitCount[s] >= 2 && suitCount[s] === Math.max(...Object.values(suitCount)));
  const points: string[] = [];
  if (cards.length > 1) {
    if (dominant.length === 1) points.push(`ไพ่${SUIT_TH[dominant[0]].name}ออกมากที่สุด: ${SUIT_TH[dominant[0]].domain}`);
    if (suitCount.spades >= Math.ceil(cards.length / 2)) points.push("โพดำออกมากกว่าครึ่ง เป็นสัญญาณเตือนให้ระวังตัว ชะลอการตัดสินใจเรื่องใหญ่ และดูแลสุขภาพ");
    if (suitCount.hearts === 0 && cards.length >= 5) points.push("ไม่มีไพ่โพแดงเลย ช่วงนี้ใจคุณอาจห่างจากเรื่องความรักหรือครอบครัว ลองให้เวลากับคนใกล้ตัวมากขึ้น");
    if (suitCount.diamonds === 0 && cards.length >= 5) points.push("ไม่มีไพ่ข้าวหลามตัด เรื่องเงินยังไม่ใช่จุดเด่นในช่วงนี้ ใช้จ่ายอย่างระมัดระวัง");
  }
  const byRank = new Map<PRank, number>();
  cards.forEach((c) => byRank.set(c.rank, (byRank.get(c.rank) ?? 0) + 1));
  byRank.forEach((n, r) => {
    const t = SAME_RANK[r]?.[Math.min(n, 4) as 2 | 3 | 4];
    if (n >= 2 && t) points.push(t);
  });

  const ratio = tone / cards.length;
  const headline =
    ratio > 0.34 ? "ดวงกำลังเปิด สิ่งดีๆ รออยู่ข้างหน้า" : ratio < -0.34 ? "ช่วงนี้มีบททดสอบ ต้องตั้งสติและระวังตัว" : "ดวงมีทั้งขึ้นและลง ผลลัพธ์อยู่ที่การตัดสินใจของคุณ";
  const yesNo = cards.length === 1 ? (red ? "ใช่" : "ไม่") : null;
  return { suitCount, tone, headline, points, yesNo };
}
