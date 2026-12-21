import type { Metadata } from "next";
import Horoscope from "@/components/horoscope/Horoscope";

export const metadata: Metadata = {
  title: "ดวงรายวัน 12 ราศี",
  description: "ดูดวงรายวัน 12 ราศี คำนวณจากตำแหน่งจริงของดวงจันทร์และดวงอาทิตย์ ทั้งราศีแบบไทยและแบบสากล พร้อมสีเสื้อมงคลและเลขนำโชคประจำวัน",
};

export default function HoroscopePage() {
  return <Horoscope />;
}
