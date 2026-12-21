import type { Metadata } from "next";
import PlayingReader from "@/components/playing/PlayingReader";

export const metadata: Metadata = {
  title: "ดูดวงไพ่ป๊อก",
  description: "ดูดวงไพ่ป๊อก 52 ใบ ตามตำราไพ่ดูดวงดั้งเดิม เปิดไพ่ใบเดียว สามใบ หรือห้าใบ ทำนายความรัก การเงิน การงาน",
};

export default function PlayingCardsPage() {
  return <PlayingReader />;
}
