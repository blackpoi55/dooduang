import type { Metadata, Viewport } from "next";
import { Cinzel, Cinzel_Decorative, Charm, Noto_Serif_Thai } from "next/font/google";
import Starfield from "@/components/fx/Starfield";
import CursorTrail from "@/components/fx/CursorTrail";
import SiteHeader from "@/components/SiteHeader";
import PwaManager from "@/components/PwaManager";
import "./globals.css";

const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"] });
const cinzelDeco = Cinzel_Decorative({ variable: "--font-deco", subsets: ["latin"], weight: ["400", "700"] });
const charm = Charm({ variable: "--font-charm", subsets: ["thai", "latin"], weight: ["400", "700"] });
const notoThai = Noto_Serif_Thai({ variable: "--font-thai", subsets: ["thai", "latin"] });

export const metadata: Metadata = {
  title: { default: "ดูดวง · ศาสตร์แห่งดวงดาวและไพ่ทาโรต์", template: "%s · ดูดวง" },
  description: "ดูดวงไพ่ทาโรต์ (ไพ่ยิปซี) ครบ 78 ใบ ทำนายตรงตามตำรา Rider-Waite เลือกดูได้ทั้งความรัก การงาน การเงิน สุขภาพ",
  applicationName: "ดูดวง",
  appleWebApp: { capable: true, title: "ดูดวง", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#05020f", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${cinzel.variable} ${cinzelDeco.variable} ${charm.variable} ${notoThai.variable} h-full antialiased`}>
      <body className="relative flex min-h-full flex-col">
        <Starfield />
        <CursorTrail />
        <PwaManager />
        <SiteHeader />
        <main className="flex flex-1 flex-col">{children}</main>
        <footer className="relative z-10 px-6 py-8 text-center text-xs text-violet-200/40">
          ✦ คำทำนายเป็นไปเพื่อความบันเทิงและเป็นแนวทางในการไตร่ตรอง โปรดใช้วิจารณญาณในการตัดสินใจ ✦
        </footer>
      </body>
    </html>
  );
}
