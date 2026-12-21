// Generates the PWA / favicon icons from scripts/icon-source.svg.
// Run: node scripts/gen-icons.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "scripts", "icon-source.svg"), "utf8");

// "any" icons: rounded square. "maskable": full-bleed square (OS applies its own mask; art sits in the safe zone).
const rounded = src.replace("<!-- BG_SHAPE -->", '<rect width="512" height="512" rx="112" fill="url(#bg)"/>');
const square = src
  .replace("<!-- BG_SHAPE -->", '<rect width="512" height="512" fill="url(#bg)"/>')
  .replace('viewBox="0 0 512 512"', 'viewBox="-64 -64 640 640"')
  .replace("<rect width=\"512\" height=\"512\"", '<rect x="-64" y="-64" width="640" height="640"');

mkdirSync(join(root, "public", "icons"), { recursive: true });

const jobs = [
  [rounded, "public/icons/icon-192.png", 192],
  [rounded, "public/icons/icon-512.png", 512],
  [square, "public/icons/maskable-512.png", 512],
  [square, "app/apple-icon.png", 180],
];
for (const [svg, out, size] of jobs) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(join(root, out));
  console.log("wrote", out);
}
writeFileSync(join(root, "app", "icon.svg"), rounded);
console.log("wrote app/icon.svg");
