import type { Metadata } from "next";
import CrystalBall from "@/components/crystal/CrystalBall";

export const metadata: Metadata = {
  title: "ลูกแก้วพยากรณ์",
  description: "ถามคำถามใช่หรือไม่กับลูกแก้วพยากรณ์ เขย่ามือถือหรือกดค้างให้หมอกหมุนวน แล้วรอคำตอบลอยขึ้นมา เสี่ยงทายเล่นสนุก ๆ",
};

export default function CrystalBallPage() {
  return <CrystalBall />;
}
