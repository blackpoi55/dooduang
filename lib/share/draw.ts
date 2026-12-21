"use client";

/** Canvas toolkit for the shareable result images (1080×1350, the 4:5 size that IG, LINE and Facebook show uncropped). */

export const W = 1080;
export const H = 1350;
export type Ctx = CanvasRenderingContext2D;

export interface Fonts {
  charm: string;
  thai: string;
  cinzel: string;
}

/** Resolve the real font-family lists next/font generated, by reading them off throwaway elements. */
export function getFonts(): Fonts {
  const probe = (cls: string) => {
    const el = document.createElement("span");
    el.className = cls;
    el.style.position = "absolute";
    el.style.visibility = "hidden";
    document.body.appendChild(el);
    const fam = getComputedStyle(el).fontFamily;
    el.remove();
    return fam || "serif";
  };
  return { charm: probe("font-charm"), thai: getComputedStyle(document.body).fontFamily || "serif", cinzel: probe("font-cinzel") };
}

/** Make sure the web fonts are downloaded before drawing; a canvas silently falls back otherwise. */
export async function ensureFonts(f: Fonts) {
  const sample = "ดูดวงไพ่ ABC 123";
  await Promise.allSettled([
    document.fonts.load(`700 60px ${f.charm}`, sample),
    document.fonts.load(`400 60px ${f.charm}`, sample),
    document.fonts.load(`400 30px ${f.thai}`, sample),
    document.fonts.load(`600 30px ${f.thai}`, sample),
    document.fonts.load(`600 40px ${f.cinzel}`, sample),
  ]);
}

export function createCanvas() {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.textBaseline = "alphabetic";
  return { canvas: c, ctx };
}

export function setSpacing(ctx: Ctx, px: number) {
  const c = ctx as Ctx & { letterSpacing?: string };
  if ("letterSpacing" in c) c.letterSpacing = `${px}px`;
}

/* ---------- Thai-aware line breaking ---------- */

const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("th", { granularity: "word" }) : null;

/** Word pieces; Thai has no spaces, so without Intl.Segmenter fall back to clusters (base + combining marks). */
function pieces(text: string): string[] {
  if (segmenter) return Array.from(segmenter.segment(text), (s) => s.segment);
  return text.match(/[\s\S][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*/g) ?? [text];
}

export function wrapLines(ctx: Ctx, text: string, maxW: number): string[] {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const p of pieces(para)) {
      const test = line + p;
      if (ctx.measureText(test).width <= maxW) {
        line = test;
        continue;
      }
      if (line.trim()) lines.push(line.trim());
      line = p.trimStart();
      // a single piece wider than the line: break it by clusters
      if (ctx.measureText(line).width > maxW) {
        let part = "";
        for (const ch of line.match(/[\s\S][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*/g) ?? []) {
          if (ctx.measureText(part + ch).width > maxW && part) {
            lines.push(part);
            part = ch;
          } else part += ch;
        }
        line = part;
      }
    }
    if (line.trim()) lines.push(line.trim());
  }
  return lines;
}

/** Draw wrapped text; returns the y below the last line. Truncates with … past maxLines. */
export function paragraph(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  opt: { maxW: number; lineH: number; maxLines?: number; align?: CanvasTextAlign },
): number {
  let lines = wrapLines(ctx, text, opt.maxW);
  if (opt.maxLines && lines.length > opt.maxLines) {
    lines = lines.slice(0, opt.maxLines);
    let last = lines[lines.length - 1];
    while (last && ctx.measureText(last + "…").width > opt.maxW) last = Array.from(last).slice(0, -1).join("");
    lines[lines.length - 1] = last + "…";
  }
  ctx.textAlign = opt.align ?? "center";
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * opt.lineH));
  return y + lines.length * opt.lineH;
}

/* ---------- decoration ---------- */

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gold(ctx: Ctx, y0: number, y1: number) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, "#fff3cf");
  g.addColorStop(0.5, "#f0c878");
  g.addColorStop(1, "#c08a35");
  return g;
}

export function sparkle(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

/** Night-sky background, nebula glows, stars and a double gold frame. */
export function background(ctx: Ctx, seed = 7) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1c1133");
  bg.addColorStop(0.55, "#0f0a21");
  bg.addColorStop(1, "#07040f");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = (x: number, y: number, r: number, color: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  glow(180, 220, 620, "rgba(91,33,182,0.38)");
  glow(980, 820, 520, "rgba(157,23,77,0.22)");
  glow(520, 1400, 640, "rgba(30,64,175,0.22)");

  const rnd = mulberry32(seed);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * W,
      y = rnd() * H,
      r = rnd() * 1.6 + 0.3;
    ctx.globalAlpha = 0.25 + rnd() * 0.65;
    ctx.fillStyle = ["#fff", "#f7dc8f", "#c4b5fd", "#bae6fd"][Math.floor(rnd() * 4)];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 9; i++) {
    ctx.globalAlpha = 0.5 + rnd() * 0.4;
    sparkle(ctx, rnd() * W, rnd() * H, 6 + rnd() * 8, "#fff4d6");
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "rgba(233,196,106,0.75)";
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, W - 68, H - 68);
  ctx.strokeStyle = "rgba(233,196,106,0.3)";
  ctx.lineWidth = 1;
  ctx.strokeRect(46, 46, W - 92, H - 92);
  for (const [x, y] of [
    [34, 34],
    [W - 34, 34],
    [34, H - 34],
    [W - 34, H - 34],
  ]) {
    ctx.fillStyle = "#0f0a21";
    ctx.fillRect(x - 14, y - 14, 28, 28);
    sparkle(ctx, x, y, 13, "#f0c878");
  }
}

/** Eyebrow + big Thai title; returns the y below it. */
export function header(ctx: Ctx, f: Fonts, eyebrow: string, title: string, y = 128): number {
  ctx.textAlign = "center";
  ctx.font = `600 24px ${f.cinzel}`;
  setSpacing(ctx, 9);
  ctx.fillStyle = "rgba(240,200,120,0.75)";
  ctx.fillText(eyebrow, W / 2, y);
  setSpacing(ctx, 0);
  ctx.font = `700 74px ${f.charm}`;
  ctx.fillStyle = gold(ctx, y + 50, y + 136);
  ctx.shadowColor = "rgba(233,196,106,0.45)";
  ctx.shadowBlur = 24;
  ctx.fillText(title, W / 2, y + 126);
  ctx.shadowBlur = 0;
  return y + 160;
}

/** Brand line at the bottom; content should stay above FOOTER_TOP. */
export const FOOTER_TOP = H - 140;
export function footer(ctx: Ctx, f: Fonts) {
  const y = H - 84;
  ctx.strokeStyle = "rgba(233,196,106,0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 300, y - 62);
  ctx.lineTo(W / 2 - 24, y - 62);
  ctx.moveTo(W / 2 + 24, y - 62);
  ctx.lineTo(W / 2 + 300, y - 62);
  ctx.stroke();
  sparkle(ctx, W / 2, y - 62, 10, "#f0c878");

  ctx.font = `700 42px ${f.charm}`;
  const brand = "ดูดวง";
  ctx.font = `500 22px ${f.cinzel}`;
  setSpacing(ctx, 3);
  const host = location.host;
  const hostW = ctx.measureText(host).width;
  ctx.font = `700 42px ${f.charm}`;
  setSpacing(ctx, 0);
  const brandW = ctx.measureText(brand).width;
  const total = brandW + 26 + hostW;
  const x0 = W / 2 - total / 2;
  ctx.textAlign = "left";
  ctx.fillStyle = gold(ctx, y - 36, y + 6);
  ctx.fillText(brand, x0, y);
  ctx.font = `500 22px ${f.cinzel}`;
  setSpacing(ctx, 3);
  ctx.fillStyle = "rgba(236,230,255,0.6)";
  ctx.fillText(host, x0 + brandW + 26, y - 6);
  setSpacing(ctx, 0);
}

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Soft translucent panel like the site's .glass */
export function panel(ctx: Ctx, x: number, y: number, w: number, h: number, r = 28) {
  roundRect(ctx, x, y, w, h, r);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "rgba(48,32,72,0.72)");
  g.addColorStop(1, "rgba(20,14,38,0.82)");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = "rgba(233,196,106,0.32)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => res(img);
    img.onerror = () => rej(new Error("image failed: " + src.slice(0, 60)));
    img.src = src;
  });
}

/** Rasterize an on-screen <svg> (e.g. a playing card) to an image. */
export function svgToImage(svg: SVGSVGElement, w: number, h: number) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(w));
  clone.setAttribute("height", String(h));
  clone.removeAttribute("class");
  const xml = new XMLSerializer().serializeToString(clone);
  return loadImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml));
}

/** A card picture with rounded corners, gold edge and shadow; rotated 180° when reversed. */
export function drawCard(ctx: Ctx, img: CanvasImageSource, x: number, y: number, w: number, h: number, opt: { reversed?: boolean; pad?: number; bg?: string; radius?: number } = {}) {
  const r = opt.radius ?? w * 0.055;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (opt.reversed) ctx.rotate(Math.PI);
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  roundRect(ctx, -w / 2, -h / 2, w, h, r);
  ctx.fillStyle = opt.bg ?? "#181325";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.save();
  roundRect(ctx, -w / 2, -h / 2, w, h, r);
  ctx.clip();
  const p = (opt.pad ?? 0.025) * w;
  ctx.drawImage(img, -w / 2 + p, -h / 2 + p, w - 2 * p, h - 2 * p);
  ctx.restore();
  roundRect(ctx, -w / 2, -h / 2, w, h, r);
  ctx.strokeStyle = "#edc480";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("toBlob failed"))), "image/jpeg", 0.92));
}
