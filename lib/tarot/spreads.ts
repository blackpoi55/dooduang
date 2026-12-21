import type { Topic } from "./types";

export interface SpreadPosition {
  label: string;
  desc: string;
  /** layout center in card-width units (x) and card-height units (y) */
  x: number;
  y: number;
  rotate?: number;
}

export interface Spread {
  key: string;
  name: string;
  nameEn: string;
  count: number;
  desc: string;
  topics?: Topic[];
  positions: SpreadPosition[] | ((topic: Topic) => SpreadPosition[]);
}

export const SPREADS: Spread[] = [
  {
    key: "one",
    name: "ไพ่ใบเดียว",
    nameEn: "One Card",
    count: 1,
    desc: "คำตอบตรงประเด็นสำหรับคำถามเดียว หรือสาส์นประจำวันจากไพ่",
    positions: [{ label: "สาส์นจากไพ่", desc: "แก่นของเรื่องที่คุณถาม พลังงานหลักที่กำลังส่งผล", x: 0, y: 0 }],
  },
  {
    key: "yesno",
    name: "ใช่ หรือ ไม่ใช่",
    nameEn: "Yes / No",
    count: 1,
    desc: "ตั้งคำถามแบบปิดในใจ แล้วให้ไพ่ตอบตามตำราว่าใช่ ไม่ใช่ หรือยังไม่แน่นอน",
    positions: [{ label: "คำตอบ", desc: "ไพ่ตอบคำถามของคุณ", x: 0, y: 0 }],
  },
  {
    key: "three",
    name: "อดีต · ปัจจุบัน · อนาคต",
    nameEn: "Past · Present · Future",
    count: 3,
    desc: "สเปรดคลาสสิก มองเส้นทางของเรื่องราวตั้งแต่ต้นเหตุจนถึงแนวโน้มข้างหน้า",
    positions: [
      { label: "อดีต", desc: "ต้นเหตุ สิ่งที่ผ่านมาและยังส่งผลอยู่", x: -1.15, y: 0 },
      { label: "ปัจจุบัน", desc: "สถานการณ์ ณ ตอนนี้", x: 0, y: 0 },
      { label: "อนาคต", desc: "แนวโน้มที่จะเกิดขึ้นหากเดินทางนี้ต่อไป", x: 1.15, y: 0 },
    ],
  },
  {
    key: "situation",
    name: "สถานการณ์ · อุปสรรค · ทางออก",
    nameEn: "Situation · Obstacle · Advice",
    count: 4,
    desc: "เจาะลึกปัญหาที่กำลังเผชิญ พร้อมคำแนะนำและผลลัพธ์ที่น่าจะเกิดขึ้น",
    positions: [
      { label: "สถานการณ์", desc: "สภาพของเรื่องที่คุณถามในตอนนี้", x: -1.725, y: 0 },
      { label: "อุปสรรค", desc: "สิ่งที่ขวางทางหรือต้องระวัง", x: -0.575, y: 0 },
      { label: "คำแนะนำ", desc: "สิ่งที่ควรทำเพื่อผ่านพ้น", x: 0.575, y: 0 },
      { label: "ผลลัพธ์", desc: "ปลายทางที่น่าจะเกิดขึ้น", x: 1.725, y: 0 },
    ],
  },
  {
    key: "relationship",
    name: "ใจเขา · ใจเรา",
    nameEn: "Relationship Spread",
    count: 5,
    desc: "ดูความรู้สึกของทั้งสองฝ่าย สภาพความสัมพันธ์ อุปสรรค และอนาคตของความรัก",
    topics: ["love"],
    positions: [
      { label: "ใจคุณ", desc: "ความรู้สึกและท่าทีของคุณต่อความสัมพันธ์นี้", x: -1.15, y: -0.55 },
      { label: "ใจเขา", desc: "ความรู้สึกและท่าทีของอีกฝ่าย", x: 1.15, y: -0.55 },
      { label: "ความสัมพันธ์", desc: "สภาพความสัมพันธ์ในตอนนี้", x: 0, y: 0 },
      { label: "อุปสรรค", desc: "สิ่งที่ขวางหรือบั่นทอนความรัก", x: -1.15, y: 0.6 },
      { label: "แนวโน้ม", desc: "อนาคตของความสัมพันธ์นี้", x: 1.15, y: 0.6 },
    ],
  },
  {
    key: "celtic",
    name: "กางเขนเซลติก",
    nameEn: "Celtic Cross",
    count: 10,
    desc: "สเปรดที่ละเอียดและเก่าแก่ที่สุดตามตำรา A.E. Waite ใช้ 10 ใบ เปิดดูทุกมิติของคำถาม",
    positions: [
      { label: "1 · ปัจจุบัน", desc: "หัวใจของเรื่อง สถานการณ์ปัจจุบัน", x: -1.3, y: 0 },
      { label: "2 · สิ่งที่ขวาง", desc: "สิ่งที่ขวางหรือท้าทาย (ไพ่ที่วางพาด)", x: -1.3, y: 0, rotate: 90 },
      { label: "3 · รากฐาน", desc: "ต้นเหตุลึกๆ จิตใต้สำนึก", x: -1.3, y: 1.05 },
      { label: "4 · อดีตที่ผ่านมา", desc: "เรื่องที่เพิ่งผ่านไปและกำลังคลาย", x: -2.5, y: 0 },
      { label: "5 · ความหวัง", desc: "เป้าหมาย สิ่งที่หวัง หรือผลที่ดีที่สุดที่เป็นไปได้", x: -1.3, y: -1.05 },
      { label: "6 · อนาคตอันใกล้", desc: "สิ่งที่กำลังจะเข้ามาในเร็ววัน", x: -0.1, y: 0 },
      { label: "7 · ตัวคุณ", desc: "ทัศนคติและท่าทีของคุณเอง", x: 1.5, y: 1.58 },
      { label: "8 · สิ่งแวดล้อม", desc: "คนรอบข้างและอิทธิพลภายนอก", x: 1.5, y: 0.53 },
      { label: "9 · ความหวังและความกลัว", desc: "สิ่งที่คุณหวังหรือกลัวลึกๆ", x: 1.5, y: -0.53 },
      { label: "10 · ผลลัพธ์", desc: "บทสรุปของเรื่องนี้", x: 1.5, y: -1.58 },
    ],
  },
];

export function getSpreadPositions(spread: Spread, topic: Topic): SpreadPosition[] {
  return typeof spread.positions === "function" ? spread.positions(topic) : spread.positions;
}
