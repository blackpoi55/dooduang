"use client";

import {
  W,
  FOOTER_TOP,
  background,
  createCanvas,
  drawCard,
  ensureFonts,
  footer,
  getFonts,
  gold,
  header,
  loadImage,
  panel,
  paragraph,
  roundRect,
  sparkle,
  svgToImage,
  wrapLines,
  type Ctx,
  type Fonts,
} from "./draw";

async function start(seed: number) {
  const f = getFonts();
  await ensureFonts(f);
  const { canvas, ctx } = createCanvas();
  background(ctx, seed);
  return { f, canvas, ctx };
}

/** “ความรัก  text…” with the label in gold and the text wrapping under it. */
function labeledParagraph(ctx: Ctx, f: Fonts, label: string, text: string, x: number, y: number, maxW: number, lineH: number, maxLines: number) {
  ctx.textAlign = "left";
  ctx.font = `600 24px ${f.thai}`;
  ctx.fillStyle = "#f6d690";
  ctx.fillText(label, x, y);
  const lw = ctx.measureText(label).width + 16;
  ctx.font = `400 24px ${f.thai}`;
  ctx.fillStyle = "#ece6ff";
  const first = wrapLines(ctx, text, maxW - lw)[0] ?? "";
  const rest = text.slice(text.indexOf(first) + first.length).trim();
  let lines = [first, ...(rest ? wrapLines(ctx, rest, maxW) : [])];
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    let last = lines[maxLines - 1];
    const lim = maxLines === 1 ? maxW - lw : maxW;
    while (last && ctx.measureText(last + "…").width > lim) last = Array.from(last).slice(0, -1).join("");
    lines[maxLines - 1] = last + "…";
  }
  lines.forEach((l, i) => ctx.fillText(l, i === 0 ? x + lw : x, y + i * lineH));
}

/* ---------- shared: a row (or two) of cards with labels ---------- */

interface CardSlot {
  img: CanvasImageSource;
  label: string;
  name: string;
  reversed?: boolean;
  aspect: number; // height / width
  pad?: number;
  bg?: string;
}

function cardGeometry(n: number, maxCardW: number, aspect: number) {
  const rows = n > 5 ? 2 : 1;
  const perRow = Math.ceil(n / rows);
  const gap = 26;
  const cardW = Math.min(maxCardW, (W - 180 - gap * (perRow - 1)) / perRow);
  const cardH = cardW * aspect;
  const labelH = 84;
  return { rows, perRow, gap, cardW, cardH, labelH, height: rows * (cardH + labelH) + (rows - 1) * 10 };
}

/** Start the cards lower when there is spare room, so short spreads sit in the middle of the image. */
function cardsTop(y: number, height: number, below: number) {
  const free = FOOTER_TOP - (y + 40) - height - below;
  return y + 40 + Math.max(0, free * 0.45);
}

function cardRows(ctx: Ctx, f: Fonts, slots: CardSlot[], top: number, maxCardW: number): number {
  const n = slots.length;
  const { rows, perRow, gap, cardW, cardH, labelH } = cardGeometry(n, maxCardW, slots[0].aspect);
  let y = top;
  for (let r = 0; r < rows; r++) {
    const row = slots.slice(r * perRow, (r + 1) * perRow);
    const rowW = row.length * cardW + (row.length - 1) * gap;
    row.forEach((s, i) => {
      const x = (W - rowW) / 2 + i * (cardW + gap);
      drawCard(ctx, s.img, x, y, cardW, cardH, { reversed: s.reversed, pad: s.pad, bg: s.bg });
      const cx = x + cardW / 2;
      ctx.font = `400 ${n > 5 ? 19 : 22}px ${f.thai}`;
      ctx.fillStyle = "rgba(221,210,240,0.75)";
      paragraph(ctx, s.label, cx, y + cardH + 32, { maxW: cardW + gap - 6, lineH: 26, maxLines: 1 });
      ctx.font = `700 ${n > 5 ? 22 : 27}px ${f.charm}`;
      ctx.fillStyle = "#f6d690";
      paragraph(ctx, s.name + (s.reversed ? " (กลับหัว)" : ""), cx, y + cardH + 74, { maxW: cardW + gap - 6, lineH: 30, maxLines: 1 });
    });
    y += cardH + labelH + (rows > 1 ? 10 : 0);
  }
  return y;
}

function headlineBlock(ctx: Ctx, f: Fonts, headline: string, detail: string | undefined, y: number) {
  // big spreads leave less room: step the headline down until two lines fit above the footer
  const room = FOOTER_TOP - 12 - y;
  const size = [46, 40, 34].find((s) => s * 1.7 + s * 1.35 <= room) ?? 34;
  const lineH = Math.round(size * 1.35);
  ctx.font = `700 ${size}px ${f.charm}`;
  ctx.fillStyle = gold(ctx, y, y + size * 3);
  y = paragraph(ctx, headline, W / 2, y + Math.round(size * 1.7), { maxW: 880, lineH, maxLines: room >= size * 1.7 + lineH ? 2 : 1 });
  if (detail) {
    const room = Math.floor((FOOTER_TOP - y - 10) / 42);
    if (room >= 1) {
      ctx.font = `400 28px ${f.thai}`;
      ctx.fillStyle = "rgba(236,230,255,0.85)";
      y = paragraph(ctx, detail, W / 2, y + 22, { maxW: 860, lineH: 42, maxLines: Math.min(room, 4) });
    }
  }
  return y;
}

function questionLine(ctx: Ctx, f: Fonts, text: string, y: number) {
  if (!text) return y;
  ctx.font = `400 29px ${f.thai}`;
  ctx.fillStyle = "rgba(236,230,255,0.8)";
  return paragraph(ctx, text, W / 2, y + 44, { maxW: 860, lineH: 40, maxLines: 2 });
}

/* ---------- tarot ---------- */

export async function tarotImage(d: {
  spreadName: string;
  topicLabel: string;
  question: string;
  cards: { id: string; nameTh: string; reversed: boolean; label: string }[];
  headline: string;
  point?: string;
}) {
  const { f, canvas, ctx } = await start(11);
  let y = header(ctx, f, "TAROT READING", d.spreadName);
  y = questionLine(ctx, f, `เรื่อง${d.topicLabel}${d.question ? ` · “${d.question}”` : ""}`, y);
  const imgs = await Promise.all(d.cards.map((c) => loadImage(`/cards/${c.id}.webp`)));
  const n = d.cards.length;
  const maxW = n === 1 ? 300 : n <= 3 ? 240 : n <= 5 ? 180 : 150;
  y = cardRows(
    ctx,
    f,
    d.cards.map((c, i) => ({ img: imgs[i], label: c.label, name: c.nameTh, reversed: c.reversed, aspect: 5 / 3 })),
    cardsTop(y, cardGeometry(n, maxW, 5 / 3).height, d.point ? 330 : 240),
    maxW,
  );
  headlineBlock(ctx, f, d.headline, d.point, y + 6);
  footer(ctx, f);
  return canvas;
}

/* ---------- playing cards ---------- */

export async function playingImage(d: {
  spreadName: string;
  question: string;
  cards: { svg: SVGSVGElement; nameTh: string; label: string }[];
  headline: string;
  yesNo: string | null;
  point?: string;
}) {
  const { f, canvas, ctx } = await start(23);
  let y = header(ctx, f, "CARTOMANCY", d.spreadName);
  y = questionLine(ctx, f, d.question ? `“${d.question}”` : "ดูดวงไพ่ป๊อก 52 ใบ", y);
  const imgs = await Promise.all(d.cards.map((c) => svgToImage(c.svg, 500, 700)));
  const n = d.cards.length;
  const maxW = n === 1 ? 300 : n <= 3 ? 250 : 170;
  y = cardRows(
    ctx,
    f,
    d.cards.map((c, i) => ({ img: imgs[i], label: c.label, name: c.nameTh, aspect: 7 / 5, pad: 0, bg: "#fbf3df" })),
    cardsTop(y, cardGeometry(n, maxW, 7 / 5).height, (d.yesNo ? 140 : 0) + (d.point ? 330 : 240)),
    maxW,
  );
  if (d.yesNo) {
    ctx.font = `400 26px ${f.thai}`;
    ctx.fillStyle = "rgba(221,210,240,0.75)";
    ctx.textAlign = "center";
    ctx.fillText("คำตอบตามสีไพ่", W / 2, y + 30);
    ctx.font = `700 84px ${f.charm}`;
    ctx.fillStyle = gold(ctx, y + 40, y + 130);
    ctx.fillText(d.yesNo, W / 2, y + 136);
    y += 136;
  }
  headlineBlock(ctx, f, d.headline, d.yesNo ? undefined : d.point, y + 4);
  footer(ctx, f);
  return canvas;
}

/* ---------- siamsi ---------- */

export async function siamsiImage(d: {
  numberTh: string;
  rank: string;
  poem: string[];
  summary: string;
  fortune: string;
  love: string;
  question: string;
}) {
  const { f, canvas, ctx } = await start(5);
  const y = header(ctx, f, "SIAM SI · FORTUNE STICK", "เสี่ยงเซียมซี");
  const x0 = 110,
    x1 = W - 110,
    top = y + 4,
    bottom = FOOTER_TOP - 26;
  // paper slip
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  const paper = ctx.createLinearGradient(x0, top, x1, bottom);
  paper.addColorStop(0, "#f9e3b4");
  paper.addColorStop(0.55, "#f2cf8e");
  paper.addColorStop(1, "#e7b96f");
  roundRect(ctx, x0, top, x1 - x0, bottom - top, 10);
  ctx.fillStyle = paper;
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#a3171d";
  ctx.lineWidth = 4;
  ctx.strokeRect(x0 + 14, top + 14, x1 - x0 - 28, bottom - top - 28);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x0 + 24, top + 24, x1 - x0 - 48, bottom - top - 48);

  const red = "#a3171d",
    ink = "#3b1408",
    cx = W / 2,
    tw = x1 - x0 - 120;
  ctx.textAlign = "center";
  ctx.font = `400 26px ${f.thai}`;
  ctx.fillStyle = red;
  ctx.fillText("✦  ใบเซียมซี  ✦", cx, top + 70);
  ctx.font = `700 92px ${f.charm}`;
  ctx.fillText(`ใบที่ ${d.numberTh}`, cx, top + 205);
  // rank pill
  ctx.font = `600 30px ${f.thai}`;
  const rw = ctx.measureText(d.rank).width + 56;
  roundRect(ctx, cx - rw / 2, top + 228, rw, 52, 26);
  ctx.fillStyle = d.rank === "ไม่ค่อยดี" ? "#57534e" : d.rank === "ปานกลาง" ? "#b45309" : red;
  ctx.fill();
  ctx.fillStyle = "#fff7e6";
  ctx.fillText(d.rank, cx, top + 265);

  let py = top + 306;
  if (d.question) {
    ctx.font = `400 24px ${f.thai}`;
    ctx.fillStyle = "rgba(109,50,21,0.85)";
    py = paragraph(ctx, `เรื่องที่อธิษฐาน: ${d.question}`, cx, py + 20, { maxW: tw, lineH: 34, maxLines: 1 });
  }
  ctx.font = `400 38px ${f.charm}`;
  ctx.fillStyle = ink;
  d.poem.forEach((line, i) => {
    paragraph(ctx, line, cx, py + 60 + i * 56, { maxW: tw, lineH: 50, maxLines: 1 });
  });
  py += 60 + 4 * 56 - 10;
  ctx.strokeStyle = "rgba(163,23,29,0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 240, py);
  ctx.lineTo(cx + 240, py);
  ctx.stroke();

  ctx.font = `400 27px ${f.thai}`;
  ctx.fillStyle = ink;
  py = paragraph(ctx, d.summary, cx, py + 46, { maxW: tw, lineH: 40, maxLines: 3 });
  for (const [label, text] of [
    ["โชคลาภ", d.fortune],
    ["เนื้อคู่", d.love],
  ]) {
    if (bottom - py < 110) break;
    ctx.font = `600 25px ${f.thai}`;
    ctx.fillStyle = red;
    ctx.fillText(label, cx, py + 40);
    ctx.font = `400 25px ${f.thai}`;
    ctx.fillStyle = ink;
    py = paragraph(ctx, text, cx, py + 76, { maxW: tw, lineH: 36, maxLines: 2 });
  }
  footer(ctx, f);
  return canvas;
}

/* ---------- love match ---------- */

export async function loveImage(d: {
  nameA: string;
  nameB: string;
  score: number;
  title: string;
  text: string;
  facts: [string, string][];
}) {
  const { f, canvas, ctx } = await start(14);
  let y = header(ctx, f, "LOVE COMPATIBILITY", "ดวงคู่รัก");
  // names
  ctx.font = `700 50px ${f.charm}`;
  ctx.fillStyle = "#fff1dc";
  ctx.textAlign = "right";
  ctx.fillText(d.nameA, W / 2 - 46, y + 76);
  ctx.textAlign = "left";
  ctx.fillText(d.nameB, W / 2 + 46, y + 76);
  ctx.font = `400 46px ${f.thai}`;
  ctx.fillStyle = "#f472b6";
  ctx.textAlign = "center";
  ctx.fillText("♥", W / 2, y + 74);
  y += 96;

  // score ring
  const cx = W / 2,
    cy = y + 150,
    r = 130;
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r + 90);
  glow.addColorStop(0, "rgba(244,114,182,0.25)");
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(cx - r - 90, cy - r - 90, (r + 90) * 2, (r + 90) * 2);
  ctx.lineWidth = 22;
  ctx.strokeStyle = "rgba(255,255,255,0.09)";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  const ring = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
  ring.addColorStop(0, "#f9a8d4");
  ring.addColorStop(1, "#f7dc8f");
  ctx.strokeStyle = ring;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * d.score) / 100);
  ctx.stroke();
  ctx.lineCap = "butt";
  ctx.font = `600 92px ${f.cinzel}`;
  ctx.fillStyle = gold(ctx, cy - 55, cy + 26);
  ctx.fillText(`${d.score}%`, cx, cy + 26);
  ctx.font = `400 26px ${f.thai}`;
  ctx.fillStyle = "rgba(221,210,240,0.75)";
  ctx.fillText("ความเข้ากัน", cx, cy + 68);
  y = cy + r + 40;

  ctx.font = `700 60px ${f.charm}`;
  ctx.fillStyle = gold(ctx, y, y + 70);
  y = paragraph(ctx, d.title, W / 2, y + 84, { maxW: 880, lineH: 70, maxLines: 1 });
  ctx.font = `400 28px ${f.thai}`;
  ctx.fillStyle = "rgba(236,230,255,0.85)";
  y = paragraph(ctx, d.text, W / 2, y + 14, { maxW: 860, lineH: 42, maxLines: 3 });

  const rowH = 52;
  const rows = d.facts.slice(0, Math.max(0, Math.floor((FOOTER_TOP - y - 40) / rowH)));
  if (rows.length) {
    const top = y + 12;
    panel(ctx, 130, top, W - 260, rows.length * rowH + 20, 22);
    rows.forEach(([k, v], i) => {
      const ry = top + 10 + i * rowH + 36;
      ctx.textAlign = "left";
      ctx.font = `600 25px ${f.thai}`;
      ctx.fillStyle = "#f6d690";
      ctx.fillText(k, 160, ry);
      ctx.textAlign = "right";
      ctx.font = `400 25px ${f.thai}`;
      ctx.fillStyle = "#ece6ff";
      paragraph(ctx, v, W - 160, ry, { maxW: 560, lineH: 30, maxLines: 1, align: "right" });
    });
  }
  footer(ctx, f);
  return canvas;
}

/* ---------- daily horoscope ---------- */

function star(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

export async function horoscopeImage(d: {
  signTh: string;
  symbol: string;
  dateText: string;
  title: string;
  score: number;
  overall: string;
  sections: [string, string][];
  lucky: string;
}) {
  const { f, canvas, ctx } = await start(3);
  let y = header(ctx, f, "DAILY HOROSCOPE", "ดวงรายวัน");
  ctx.font = `400 28px ${f.thai}`;
  ctx.fillStyle = "rgba(236,230,255,0.8)";
  ctx.textAlign = "center";
  ctx.fillText(d.dateText, W / 2, y + 26);
  // sign medallion
  const cx = W / 2,
    cy = y + 118,
    r = 70;
  const g = ctx.createRadialGradient(cx, cy - 20, 10, cx, cy, r);
  g.addColorStop(0, "rgba(124,58,237,0.55)");
  g.addColorStop(1, "rgba(15,10,33,0.9)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(233,196,106,0.7)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = `78px "Segoe UI Symbol", "Noto Sans Symbols 2", "Apple Symbols", ${f.thai}`;
  ctx.fillStyle = "#f7dc8f";
  ctx.fillText(d.symbol + "\uFE0E", cx, cy + 27);
  y = cy + r;
  ctx.font = `700 54px ${f.charm}`;
  ctx.fillStyle = gold(ctx, y + 30, y + 90);
  ctx.fillText(`ราศี${d.signTh}`, W / 2, y + 86);
  ctx.fillStyle = "#f7dc8f";
  for (let i = 0; i < 5; i++) {
    ctx.globalAlpha = i < d.score ? 1 : 0.2;
    star(ctx, W / 2 + (i - 2) * 44, y + 124, 16);
  }
  ctx.globalAlpha = 1;
  ctx.font = `400 24px ${f.thai}`;
  ctx.fillStyle = "rgba(221,210,240,0.75)";
  ctx.fillText(d.lucky, W / 2, y + 172);
  y += 172;

  ctx.font = `700 48px ${f.charm}`;
  ctx.fillStyle = gold(ctx, y + 30, y + 80);
  y = paragraph(ctx, d.title, W / 2, y + 78, { maxW: 880, lineH: 60, maxLines: 1 });
  ctx.font = `400 26px ${f.thai}`;
  ctx.fillStyle = "rgba(236,230,255,0.88)";
  y = paragraph(ctx, d.overall, W / 2, y + 6, { maxW: 880, lineH: 38, maxLines: 3 });

  const boxTop = y + 4;
  const boxH = FOOTER_TOP - boxTop - 10;
  if (boxH > 120) {
    panel(ctx, 110, boxTop, W - 220, boxH, 24);
    const each = (boxH - 24) / d.sections.length;
    const lines = Math.max(1, Math.min(2, Math.floor((each - 8) / 32)));
    d.sections.forEach(([label, text], i) => {
      labeledParagraph(ctx, f, label, text, 140, boxTop + 12 + i * each + 34, W - 280, 32, lines);
    });
  }
  footer(ctx, f);
  return canvas;
}

/* ---------- numerology ---------- */

export async function numerologyImage(d: {
  number: number;
  master: boolean;
  title: string;
  keywords: string[];
  nature: string;
  birthDay: string;
  power: number;
  goodColor: { name: string; hex: string };
  badColor: { name: string; hex: string };
}) {
  const { f, canvas, ctx } = await start(9);
  let y = header(ctx, f, "NUMEROLOGY", "เลขเส้นทางชีวิต");
  const cx = W / 2,
    cy = y + 150,
    r = 128;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r + 70);
  g.addColorStop(0, "rgba(250,220,140,0.35)");
  g.addColorStop(0.55, "rgba(139,92,246,0.22)");
  g.addColorStop(1, "transparent");
  ctx.fillStyle = g;
  ctx.fillRect(cx - r - 70, cy - r - 70, (r + 70) * 2, (r + 70) * 2);
  ctx.strokeStyle = "rgba(233,196,106,0.5)";
  ctx.setLineDash([3, 10]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(233,196,106,0.25)";
  ctx.beginPath();
  ctx.arc(cx, cy, r - 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = `600 150px ${f.cinzel}`;
  ctx.fillStyle = gold(ctx, cy - 80, cy + 50);
  ctx.textAlign = "center";
  ctx.shadowColor = "rgba(233,196,106,0.5)";
  ctx.shadowBlur = 30;
  ctx.fillText(String(d.number), cx, cy + 52);
  ctx.shadowBlur = 0;
  y = cy + r + 20;
  if (d.master) {
    ctx.font = `600 22px ${f.thai}`;
    ctx.fillStyle = "#f6d690";
    ctx.fillText("✦ เลขมาสเตอร์ ✦", cx, y + 10);
    y += 20;
  }
  ctx.font = `700 60px ${f.charm}`;
  ctx.fillStyle = gold(ctx, y, y + 70);
  y = paragraph(ctx, d.title, W / 2, y + 88, { maxW: 880, lineH: 70, maxLines: 1 });

  // keyword chips (wrap to rows)
  ctx.font = `400 24px ${f.thai}`;
  const chips = d.keywords.map((k) => ({ k, w: ctx.measureText(k).width + 36 }));
  const rows: (typeof chips)[] = [[]];
  let rowW = 0;
  for (const c of chips) {
    if (rowW + c.w > 860 && rows[rows.length - 1].length) {
      rows.push([]);
      rowW = 0;
    }
    rows[rows.length - 1].push(c);
    rowW += c.w + 12;
  }
  y += 10;
  for (const row of rows) {
    const total = row.reduce((a, c) => a + c.w, 0) + (row.length - 1) * 12;
    let x = W / 2 - total / 2;
    for (const c of row) {
      roundRect(ctx, x, y, c.w, 44, 22);
      ctx.strokeStyle = "rgba(233,196,106,0.45)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#fbe7bd";
      ctx.textAlign = "center";
      ctx.fillText(c.k, x + c.w / 2, y + 31);
      x += c.w + 12;
    }
    y += 54;
  }
  ctx.font = `400 27px ${f.thai}`;
  ctx.fillStyle = "rgba(236,230,255,0.88)";
  const thaiBox = 150;
  const room = Math.floor((FOOTER_TOP - thaiBox - y - 30) / 40);
  y = paragraph(ctx, d.nature, W / 2, y + 46, { maxW: 860, lineH: 40, maxLines: Math.max(1, Math.min(room, 4)) });

  const top = Math.min(y + 10, FOOTER_TOP - thaiBox);
  panel(ctx, 130, top, W - 260, thaiBox - 14, 22);
  ctx.textAlign = "center";
  ctx.font = `600 28px ${f.thai}`;
  ctx.fillStyle = "#f6d690";
  ctx.fillText(`คนเกิด${d.birthDay} · กำลังวัน ${d.power}`, W / 2, top + 50);
  ctx.font = `400 25px ${f.thai}`;
  const part1 = `สีเสริมโชค ${d.goodColor.name}`;
  const part2 = `สีกาลกิณี ${d.badColor.name}`;
  const w1 = ctx.measureText(part1).width,
    w2 = ctx.measureText(part2).width;
  const total = 34 + w1 + 60 + 34 + w2;
  let x = W / 2 - total / 2;
  const dot = (hex: string) => {
    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.arc(x + 12, top + 92, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 1;
    ctx.stroke();
    x += 34;
  };
  ctx.textAlign = "left";
  dot(d.goodColor.hex);
  ctx.fillStyle = "#ece6ff";
  ctx.fillText(part1, x, top + 101);
  x += w1 + 60;
  dot(d.badColor.hex);
  ctx.fillStyle = "#fda4af";
  ctx.fillText(part2, x, top + 101);
  sparkle(ctx, W / 2 - total / 2 + 34 + w1 + 30, top + 92, 7, "rgba(240,200,120,0.6)");
  footer(ctx, f);
  return canvas;
}

/* ---------- crystal ball ---------- */

export async function crystalImage(d: {
  question: string;
  lines: string[];
  detail: string;
  toneLabel: string;
  color: string;
  /** live WebGL ball, or null when the device has no WebGL */
  orb: HTMLCanvasElement | HTMLImageElement | null;
  ring: SVGSVGElement;
  stand: SVGSVGElement;
}) {
  const { f, canvas, ctx } = await start(31);
  const [ring, stand] = await Promise.all([svgToImage(d.ring, 1000, 1000), svgToImage(d.stand, 880, 540)]);
  const cx = W / 2,
    r = 248,
    cy = 652;

  const glow = (radius: number, alpha: string) => {
    const g = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, radius);
    g.addColorStop(0, d.color + alpha);
    g.addColorStop(1, d.color + "00");
    ctx.fillStyle = g;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  };
  glow(r * 2.1, "80");
  // light rays
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 24; i++) {
    const len = r * (i % 2 ? 1.75 : 2.05);
    const g = ctx.createLinearGradient(r, 0, len, 0);
    g.addColorStop(0, d.color + "66");
    g.addColorStop(1, d.color + "00");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(r * 0.9, -5);
    ctx.lineTo(len, -20);
    ctx.lineTo(len, 20);
    ctx.lineTo(r * 0.9, 5);
    ctx.fill();
    ctx.rotate(Math.PI / 12);
  }
  ctx.restore();
  ctx.globalAlpha = 0.8;
  const rr = r * 1.34;
  ctx.drawImage(ring, cx - rr, cy - rr, rr * 2, rr * 2);
  ctx.globalAlpha = 1;

  if (d.orb) ctx.drawImage(d.orb, cx - r, cy - r, r * 2, r * 2);
  else {
    const g = ctx.createRadialGradient(cx, cy + r * 0.24, 0, cx, cy, r);
    g.addColorStop(0, "#6d3fc4");
    g.addColorStop(0.45, "#3a1a80");
    g.addColorStop(1, "#0a0420");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // same geometry as the page: 440x270 units, the ball being 400 wide with its bottom at y = 88
  const u = (r * 2) / 400;
  ctx.drawImage(stand, cx - 220 * u, cy + r - 168 * u, 440 * u, 270 * u);

  // title last, so the glow stays behind it
  questionLine(ctx, f, d.question ? `“${d.question}”` : "", header(ctx, f, "CRYSTAL BALL", "ลูกแก้วพยากรณ์", 104) - 14);

  // answer: one size for all lines, shrunk until the longest fits inside the ball
  ctx.textAlign = "center";
  let size = 70;
  do {
    size -= 2;
    ctx.font = `700 ${size}px ${f.charm}`;
  } while (size > 30 && Math.max(...d.lines.map((l) => ctx.measureText(l).width)) > r * 1.66);
  const lineH = size * 1.5;
  ctx.fillStyle = "#fffaf0";
  for (const [color, blur] of [["#12042c", 10], [d.color, 26]] as const) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    d.lines.forEach((l, i) => ctx.fillText(l, cx, cy + size * 0.42 + (i - (d.lines.length - 1) / 2) * lineH));
  }
  ctx.shadowBlur = 0;

  // yes / wait / no pill, then the explanation
  const top = cy + r + 134;
  ctx.font = `600 31px ${f.thai}`;
  const pw = ctx.measureText(d.toneLabel).width + 64;
  roundRect(ctx, cx - pw / 2, top, pw, 52, 26);
  ctx.fillStyle = "rgba(12,5,32,0.75)";
  ctx.fill();
  ctx.strokeStyle = d.color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = d.color;
  ctx.fillText(d.toneLabel, cx, top + 37);
  ctx.font = `400 30px ${f.thai}`;
  ctx.fillStyle = "rgba(236,230,255,0.92)";
  paragraph(ctx, d.detail, cx, top + 96, { maxW: 860, lineH: 42, maxLines: 2 });
  footer(ctx, f);
  return canvas;
}
