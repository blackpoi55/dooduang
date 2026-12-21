import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ดูดวง · ไพ่ทาโรต์ตามตำรา",
    short_name: "ดูดวง",
    description: "ดูดวงไพ่ทาโรต์ (ไพ่ยิปซี) 78 ใบ ทำนายความรัก การงาน การเงิน สุขภาพ ตรงตามตำรา Rider-Waite ใช้ได้แม้ออฟไลน์",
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
      {
        name: "ดูดวงไพ่ทาโรต์",
        short_name: "ไพ่ทาโรต์",
        url: "/tarot",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "คลังความหมายไพ่ 78 ใบ",
        short_name: "ความหมายไพ่",
        url: "/tarot/cards",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
