import { major } from "./major";
import { wands } from "./wands";
import { cups } from "./cups";
import { swords } from "./swords";
import { pentacles } from "./pentacles";
import type { Suit, TarotCard, Topic } from "./types";

export * from "./types";

export const DECK: TarotCard[] = [...major, ...wands, ...cups, ...swords, ...pentacles];

const byId = new Map(DECK.map((c) => [c.id, c]));
export function getCard(id: string): TarotCard | undefined {
  return byId.get(id);
}

export const TOPICS: { key: Topic; label: string; icon: string; desc: string }[] = [
  { key: "general", label: "ภาพรวมชีวิต", icon: "✦", desc: "ดวงโดยรวม สิ่งที่กำลังจะเกิดขึ้น" },
  { key: "love", label: "ความรัก", icon: "❤", desc: "คู่ครอง คนในใจ เนื้อคู่" },
  { key: "career", label: "การงาน", icon: "♛", desc: "งาน ธุรกิจ การเรียน" },
  { key: "finance", label: "การเงิน", icon: "❂", desc: "รายรับ โชคลาภ การลงทุน" },
  { key: "health", label: "สุขภาพ", icon: "✚", desc: "กาย ใจ พลังชีวิต" },
];

export const SUIT_INFO: Record<
  Suit,
  { th: string; element: string; domain: string; color: string }
> = {
  wands: { th: "ไม้เท้า", element: "ไฟ", domain: "พลัง ความกระตือรือร้น การลงมือทำ และความทะเยอทะยาน", color: "#f97316" },
  cups: { th: "ถ้วย", element: "น้ำ", domain: "อารมณ์ ความรัก ความสัมพันธ์ และจิตใจ", color: "#38bdf8" },
  swords: { th: "ดาบ", element: "ลม", domain: "ความคิด การสื่อสาร ความขัดแย้ง และการตัดสินใจ", color: "#c4b5fd" },
  pentacles: { th: "เหรียญ", element: "ดิน", domain: "เงินทอง การงาน ร่างกาย และความมั่นคงทางวัตถุ", color: "#facc15" },
};

export const ROMAN = [
  "0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X",
  "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI",
];

export const COURT_TH: Record<number, string> = { 11: "PAGE", 12: "KNIGHT", 13: "QUEEN", 14: "KING" };

/** Cryptographically random integer in [0, max) */
export function randInt(max: number): number {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let x: number;
  do {
    crypto.getRandomValues(buf);
    x = buf[0];
  } while (x >= limit);
  return x % max;
}

export interface DeckEntry {
  id: string;
  reversed: boolean;
}

/** Fisher–Yates shuffle with true randomness; each card has `reverseChance` of being reversed. */
export function shuffleDeck(reverseChance: number, prev?: DeckEntry[]): DeckEntry[] {
  const deck: DeckEntry[] = prev
    ? prev.map((d) => ({ ...d }))
    : DECK.map((c) => ({ id: c.id, reversed: false }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  // shuffling physically turns some cards around
  for (const d of deck) {
    if (randInt(1000) < reverseChance * 1000) d.reversed = !d.reversed;
  }
  if (reverseChance === 0) deck.forEach((d) => (d.reversed = false));
  return deck;
}

/** Traditional cut: split into piles, the chosen pile goes on top. */
export function cutDeck(deck: DeckEntry[], pile: number, piles = 3): DeckEntry[] {
  const size = Math.ceil(deck.length / piles);
  const chunks: DeckEntry[][] = [];
  for (let i = 0; i < piles; i++) chunks.push(deck.slice(i * size, (i + 1) * size));
  const chosen = chunks[pile];
  const rest = chunks.filter((_, i) => i !== pile).flat();
  return [...chosen, ...rest];
}
