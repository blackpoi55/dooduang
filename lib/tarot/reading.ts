import { DECK, SUIT_INFO, getCard, type DeckEntry } from "./index";
import type { Suit, TarotCard, Topic } from "./types";

export interface DrawnCard {
  card: TarotCard;
  reversed: boolean;
}

export function hydrate(entries: DeckEntry[]): DrawnCard[] {
  return entries.map((e) => ({ card: getCard(e.id)!, reversed: e.reversed }));
}

/** Energy score per card: +1 very positive ... -1 challenging */
export function cardScore({ card, reversed }: DrawnCard): number {
  const base = card.yesNo === "yes" ? 1 : card.yesNo === "no" ? -1 : 0;
  if (!reversed) return base;
  if (base === 1) return -0.25; // a good card reversed is weakened / delayed
  if (base === -1) return 0.35; // a hard card reversed often means release or the worst has passed
  return -0.5;
}

export type Verdict = "yes" | "no" | "maybe";

export function yesNoVerdict(d: DrawnCard): Verdict {
  const s = cardScore(d);
  if (s >= 0.6) return "yes";
  if (s <= -0.6) return "no";
  return "maybe";
}

export const VERDICT_TEXT: Record<Verdict, { title: string; text: string }> = {
  yes: { title: "ใช่", text: "พลังของไพ่เปิดทางให้ สิ่งที่ถามมีแนวโน้มจะเกิดขึ้นหรือเป็นไปในทางที่คุณหวัง" },
  no: { title: "ไม่ใช่", text: "ไพ่เตือนว่าเรื่องนี้ยังไม่เป็นไปตามที่หวังในตอนนี้ หรือมีเหตุผลที่ควรหยุดคิดก่อน" },
  maybe: { title: "ยังไม่แน่นอน", text: "คำตอบยังไม่ชัด ขึ้นอยู่กับการกระทำและการตัดสินใจของคุณ ลองถามใหม่ในอีกระยะ หรือใช้สเปรดที่ละเอียดขึ้น" },
};

const NUMEROLOGY: Record<number, string> = {
  1: "เลข 1 (เอซ) ซ้ำกัน: พลังแห่งการเริ่มต้นใหม่ โอกาสใหม่กำลังเปิดหลายทาง",
  2: "เลข 2 ซ้ำกัน: เรื่องของการเลือก การร่วมมือ และความสมดุลระหว่างสองสิ่ง",
  3: "เลข 3 ซ้ำกัน: การเติบโต ความคิดสร้างสรรค์ และการขยายตัว",
  4: "เลข 4 ซ้ำกัน: ความมั่นคง โครงสร้าง แต่ก็อาจหมายถึงการหยุดนิ่ง",
  5: "เลข 5 ซ้ำกัน: ความขัดแย้ง ความไม่แน่นอน และบททดสอบที่ต้องผ่าน",
  6: "เลข 6 ซ้ำกัน: ความกลมเกลียว การให้และรับ และการเยียวยา",
  7: "เลข 7 ซ้ำกัน: การทบทวนตัวเอง การประเมิน และบทเรียนทางจิตใจ",
  8: "เลข 8 ซ้ำกัน: การเคลื่อนไหว การเปลี่ยนแปลง และพลังในการควบคุมสถานการณ์",
  9: "เลข 9 ซ้ำกัน: ใกล้บทสรุป ความสำเร็จเกือบสมบูรณ์ และการพึ่งพาตัวเอง",
  10: "เลข 10 ซ้ำกัน: จุดสิ้นสุดของวัฏจักร สิ่งหนึ่งจบเพื่อให้สิ่งใหม่เริ่ม",
  11: "เพจหลายใบ: ข่าวสาร การเรียนรู้ และพลังของความเยาว์วัย",
  12: "อัศวินหลายใบ: การเคลื่อนไหวรวดเร็ว การเดินทาง และเรื่องที่เปลี่ยนเร็ว",
  13: "ราชินีหลายใบ: พลังสตรีเพศ ความเข้าใจ และการดูแลมีบทบาทสูง",
  14: "ราชาหลายใบ: อำนาจ ความรับผิดชอบ และผู้ใหญ่ที่มีอิทธิพลต่อเรื่องนี้",
};

const TOPIC_TH: Record<Topic, string> = {
  general: "ภาพรวม",
  love: "ความรัก",
  career: "การงาน",
  finance: "การเงิน",
  health: "สุขภาพ",
};

export interface Synthesis {
  headline: string;
  tone: "bright" | "mixed" | "shadow";
  score: number; // -100..100
  points: string[];
  quintessence?: TarotCard;
  quintessenceText?: string;
  elementCounts: Record<Suit, number>;
  majors: number;
  reversed: number;
}

export function synthesize(cards: DrawnCard[], topic: Topic): Synthesis {
  const n = cards.length;
  const majors = cards.filter((c) => c.card.arcana === "major").length;
  const reversed = cards.filter((c) => c.reversed).length;
  const courts = cards.filter((c) => c.card.arcana === "minor" && c.card.number >= 11);
  const elementCounts: Record<Suit, number> = { wands: 0, cups: 0, swords: 0, pentacles: 0 };
  cards.forEach((c) => c.card.suit && elementCounts[c.card.suit]++);

  const avg = cards.reduce((s, c) => s + cardScore(c), 0) / n;
  const score = Math.round(avg * 100);
  const tone: Synthesis["tone"] = avg > 0.3 ? "bright" : avg < -0.2 ? "shadow" : "mixed";

  const points: string[] = [];

  if (n >= 3) {
    // Major arcana weight
    const ratio = majors / n;
    if (ratio >= 0.5)
      points.push(
        `ไพ่ชุดใหญ่ (Major Arcana) ออกมาถึง ${majors} จาก ${n} ใบ ตามตำราแปลว่าเรื่องนี้เป็นเรื่องใหญ่ระดับโชคชะตา มีพลังที่เหนือการควบคุมเข้ามาเกี่ยวข้อง และจะส่งผลต่อชีวิตในระยะยาว`,
      );
    else if (majors === 0)
      points.push(
        "ไม่มีไพ่ชุดใหญ่ออกมาเลย หมายความว่าเรื่องนี้อยู่ในมือคุณเกือบทั้งหมด เป็นเรื่องในชีวิตประจำวันที่เปลี่ยนแปลงได้ด้วยการกระทำของคุณเอง",
      );
    else
      points.push(
        `มีไพ่ชุดใหญ่ ${majors} ใบ แสดงว่ามีบทเรียนสำคัญของชีวิตแฝงอยู่ในเรื่องนี้ ผสมกับเรื่องที่คุณควบคุมได้เอง`,
      );

    // Dominant element
    const sorted = (Object.entries(elementCounts) as [Suit, number][]).sort((a, b) => b[1] - a[1]);
    const [topSuit, topCount] = sorted[0];
    if (topCount >= 2 && topCount > sorted[1][1]) {
      const info = SUIT_INFO[topSuit];
      points.push(
        `ไพ่ชุด${info.th} (ธาตุ${info.element}) เด่นที่สุด ${topCount} ใบ พลังของเรื่องนี้จึงหมุนรอบ${info.domain}`,
      );
    }
    const missing = sorted.filter(([, c]) => c === 0).map(([s]) => SUIT_INFO[s]);
    if (n >= 5 && missing.length === 1) {
      const m = missing[0];
      points.push(`ขาดธาตุ${m.element} (ชุด${m.th}) ไปทั้งหมด อาจเป็นจุดที่คุณมองข้าม คือเรื่องของ${m.domain}`);
    }

    // Reversals
    const rr = reversed / n;
    if (rr >= 0.6)
      points.push(
        `ไพ่กลับหัวถึง ${reversed} ใบ พลังงานโดยรวมยังติดขัด ล่าช้า หรือถูกเก็บกดไว้ข้างใน ต้องแก้ที่ตัวเองและปลดล็อกบางอย่างก่อน สิ่งต่างๆ จึงจะไหลลื่น`,
      );
    else if (reversed === 0)
      points.push("ไพ่ทุกใบออกหัวตั้ง พลังงานไหลเวียนตรงไปตรงมา สิ่งที่ไพ่บอกจะแสดงผลอย่างชัดเจนและค่อนข้างเร็ว");

    // Court cards
    if (courts.length >= 2)
      points.push(
        `มีไพ่ราชสำนักถึง ${courts.length} ใบ บอกว่ามีหลายคนเข้ามาเกี่ยวข้องกับเรื่องนี้ บุคคลรอบตัวมีอิทธิพลต่อผลลัพธ์มาก`,
      );
    else if (courts.length === 1)
      points.push(
        `ไพ่${courts[0].card.nameTh}อาจหมายถึงบุคคลที่มีบทบาทในเรื่องนี้ หรือบุคลิกที่คุณควรนำมาใช้`,
      );

    // Number patterns
    const counts = new Map<number, number>();
    cards.forEach((c) => {
      if (c.card.arcana === "minor") counts.set(c.card.number, (counts.get(c.card.number) ?? 0) + 1);
    });
    for (const [num, cnt] of counts) if (cnt >= 2 && NUMEROLOGY[num]) points.push(NUMEROLOGY[num]);

    // Special pairs
    const ids = new Set(cards.map((c) => c.card.id));
    if (ids.has("major-16") && ids.has("major-17"))
      points.push("หอคอยคู่กับดวงดาว: หลังพายุใหญ่จะมีการเยียวยาและความหวังใหม่ตามมาเสมอ");
    if (ids.has("major-13") && ids.has("major-20"))
      points.push("ความตายคู่กับการพิพากษา: การจบลงครั้งนี้คือการเกิดใหม่อย่างแท้จริง");
    if (ids.has("major-06") && ids.has("cups-02"))
      points.push("คู่รักคู่กับสองถ้วย: สัญญาณความรักที่แรงที่สุดคู่หนึ่งในสำรับ");
    if (ids.has("major-19") && ids.has("major-21"))
      points.push("พระอาทิตย์คู่กับโลก: ความสำเร็จที่สมบูรณ์และเป็นที่ประจักษ์");
  }

  // Quintessence (traditional): sum numbers, reduce until ≤ 22 → a Major card
  let quintessence: TarotCard | undefined;
  let quintessenceText: string | undefined;
  if (n >= 3) {
    let sum = cards.reduce((s, c) => s + (c.card.arcana === "major" ? c.card.number : Math.min(c.card.number, 10)), 0);
    while (sum > 21) sum = String(sum).split("").reduce((a, b) => a + Number(b), 0);
    quintessence = DECK.find((c) => c.arcana === "major" && c.number === sum)!;
    quintessenceText = `ตามวิธีหาไพ่แก่นแท้ (Quintessence) ผลรวมของไพ่ทั้งหมดลดทอนได้ ${sum} ตรงกับไพ่ ${quintessence.name} (${quintessence.nameTh}) ซึ่งเป็นบทเรียนเบื้องลึกของเรื่องนี้: ${quintessence.advice.upright}`;
  }

  const t = TOPIC_TH[topic];
  const headline =
    tone === "bright"
      ? `ดวงด้าน${t}ของคุณอยู่ในช่วงขาขึ้น พลังของไพ่ส่วนใหญ่เป็นบวก`
      : tone === "shadow"
        ? `ดวงด้าน${t}มีบททดสอบที่ต้องเผชิญ ไพ่เตือนให้ระวังและเตรียมรับมือ`
        : `ดวงด้าน${t}มีทั้งแสงและเงา ผลลัพธ์ขึ้นอยู่กับการตัดสินใจของคุณ`;

  return { headline, tone, score, points, quintessence, quintessenceText, elementCounts, majors, reversed };
}
