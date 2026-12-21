import type { Metadata } from "next";
import Numerology from "@/components/numerology/Numerology";

export const metadata: Metadata = {
  title: "เลขศาสตร์ วันเกิด",
  description: "คำนวณเลขเส้นทางชีวิต เลขชะตาจากชื่อ ปีส่วนตัว ตามศาสตร์พีทาโกรัส พร้อมตำราวันเกิด กำลังวัน และทักษาสีเสริมดวงแบบไทย",
};

export default function NumerologyPage() {
  return <Numerology />;
}
