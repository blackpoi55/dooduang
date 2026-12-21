import type { Metadata } from "next";
import Siamsi from "@/components/siamsi/Siamsi";

export const metadata: Metadata = {
  title: "เสี่ยงเซียมซี",
  description: "เสี่ยงเซียมซีออนไลน์ เขย่ากระบอกให้ไม้ติ้วหล่น เสี่ยงไม้ปัวะยืนยัน แล้วรับใบเซียมซีพร้อมคำทำนาย โชคลาภ คู่ครอง การงาน ของหาย",
};

export default function SiamsiPage() {
  return <Siamsi />;
}
