import type { Metadata } from "next";
import TarotReader from "@/components/tarot/TarotReader";

export const metadata: Metadata = {
  title: "ดูดวงไพ่ทาโรต์",
  description: "ดูดวงไพ่ทาโรต์ 78 ใบ ทำนายความรัก การงาน การเงิน สุขภาพ สับไพ่ ตัดไพ่ และเลือกไพ่ด้วยตัวเอง",
};

export default function TarotPage() {
  return <TarotReader />;
}
