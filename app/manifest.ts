import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ดูดวง · ไพ่ทาโรต์ ดวงรายวัน เซียมซี",
    short_name: "ดูดวง",
    description: "ดูดวงไพ่ทาโรต์ 78 ใบ ดวงรายวัน 12 ราศี เลขศาสตร์ เซียมซี ไพ่ป๊อก และดวงคู่รัก ทำนายตรงตามตำรา พร้อมลูกแก้วพยากรณ์ไว้เล่นสนุก ใช้ได้แม้ออฟไลน์",
    lang: "th",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#05020f",
    theme_color: "#05020f",
    categories: ["entertainment", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "ดูดวงไพ่ทาโรต์", short_name: "ไพ่ทาโรต์", url: "/tarot", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "ดวงรายวัน 12 ราศี", short_name: "ดวงรายวัน", url: "/horoscope", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "เสี่ยงเซียมซี", short_name: "เซียมซี", url: "/siamsi", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "ดวงคู่รัก", short_name: "คู่รัก", url: "/love-match", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
