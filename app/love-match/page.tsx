import type { Metadata } from "next";
import LoveMatch from "@/components/lovematch/LoveMatch";

export const metadata: Metadata = {
  title: "ดวงคู่รัก",
  description: "ดูดวงคู่รัก เทียบดวงสองคนจากราศีดวงอาทิตย์ ดวงจันทร์ เลขเส้นทางชีวิต และทักษาวันเกิดแบบไทย พร้อมคะแนนความเข้ากัน",
};

export default function LoveMatchPage() {
  return <LoveMatch />;
}
