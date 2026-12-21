export type Topic = "general" | "love" | "career" | "finance" | "health";

export type Suit = "wands" | "cups" | "swords" | "pentacles";

export interface Dual {
  upright: string;
  reversed: string;
}

export interface TarotCard {
  /** e.g. "major-00", "wands-01", "cups-14" */
  id: string;
  /** English name, e.g. "The Fool", "Ace of Wands", "King of Cups" */
  name: string;
  /** Thai name, e.g. "คนโง่ (The Fool)" style without the English part: "คนเขลา", "เอซไม้เท้า" */
  nameTh: string;
  arcana: "major" | "minor";
  suit?: Suit;
  /** Majors: 0-21. Minors: 1-10 pips, 11 Page, 12 Knight, 13 Queen, 14 King */
  number: number;
  /** ธาตุ: "ไฟ" | "น้ำ" | "ลม" | "ดิน" */
  element: string;
  /** Golden Dawn astrological attribution in Thai, e.g. "ดาวอังคารในราศีเมษ" */
  astrology: string;
  keywords: { upright: string[]; reversed: string[] };
  /** One-sentence description of the traditional Rider-Waite imagery (Thai) */
  imagery: string;
  meanings: Record<Topic, Dual>;
  advice: Dual;
  /** Traditional yes/no reading for the upright card */
  yesNo: "yes" | "no" | "maybe";
}
