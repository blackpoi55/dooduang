import type { Metadata } from "next";
import CardLibrary from "@/components/tarot/CardLibrary";

export const metadata: Metadata = {
  title: "คลังความหมายไพ่ทาโรต์ 78 ใบ",
  description: "ความหมายไพ่ทาโรต์ทั้ง 78 ใบ หัวตั้งและกลับหัว ทั้งความรัก การงาน การเงิน สุขภาพ ตามตำรา Rider-Waite",
};

export default function CardsPage() {
  return <CardLibrary />;
}
