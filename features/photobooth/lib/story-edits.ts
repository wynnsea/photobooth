import { drawRoundedRectPath, fitSingleLine } from "./canvas-renderer";
import { drawPhoto, rounded, sans, setTracking, type Ctx } from "./poster-kit";
import {
  IOS_BLUE,
  STORY_H,
  STORY_W,
  brandLine,
  card,
  chatBubble,
  checkBadge,
  cherries,
  flower,
  heartPath,
  pastedPhoto,
  rng,
  sparkle,
  starShape,
  statusBar,
  strawberry,
  tornPath,
  type StoryArgs,
} from "./story-kit";

/**
 * "Pinterest edit" story templates: the photos are the hero and phone-UI bits
 * (picker badges, chat bubbles, widgets, camera chrome) are layered on top like
 * stickers. Generic UI only — no real app names or logos.
 */

const INK = "#111114";
const GREY = "#8A8A8E";

/** Outlined, rotated hand-lettering (big "today" style). */
function letters(ctx: Ctx, text: string, cx: number, cy: number, rot: number, maxW: number, maxSize: number, fill: string, outline: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const t = fitSingleLine(ctx, text, (s) => rounded(700, s), maxSize, 60, maxW);
  ctx.font = rounded(700, t.size);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = t.size * 0.2;
  ctx.strokeStyle = outline;
  ctx.strokeText(t.text, 0, 0);
  ctx.lineWidth = t.size * 0.1;
  ctx.strokeStyle = "#FFFFFF";
  ctx.strokeText(t.text, 0, 0);
  ctx.fillStyle = fill;
  ctx.fillText(t.text, 0, 0);
  ctx.restore();
}

function pill(ctx: Ctx, text: string, cx: number, cy: number, rot: number, bg: string, fg: string, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.font = rounded(600, size);
  const w = ctx.measureText(text).width + size * 1.2;
  const h = size * 1.7;
  ctx.shadowColor = "rgba(0,0,0,0.16)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = bg;
  drawRoundedRectPath(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

// ─────────────────────────── 1. photo album / picker ───────────────────────────

export function drawAlbum({ ctx, pick, c, title, subtitle, sticker }: StoryArgs) {
  ctx.fillStyle = "#F2F2F7";
  ctx.fillRect(0, 0, STORY_W, STORY_H);
  statusBar(ctx, INK);

  // nav
  ctx.save();
  ctx.textBaseline = "middle";
  ctx.font = sans(500, 38);
  ctx.fillStyle = IOS_BLUE;
  ctx.fillText("Cancel", 44, 150);
  ctx.textAlign = "right";
  ctx.font = sans(700, 38);
  ctx.fillText("Done", 1036, 150);
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.font = sans(700, 40);
  ctx.fillText("My Album", 540, 150);
  ctx.restore();

  // hero + right column
  drawPhoto(ctx, pick(0), 40, 210, 660, 900, 10, c, "#D9D9DE");
  checkBadge(ctx, 662, 250, 28, "1");
  drawPhoto(ctx, pick(1), 716, 210, 324, 430, 10, c, "#D9D9DE");
  checkBadge(ctx, 1002, 250, 28, "2");

  chatBubble(ctx, "thank u for today ♡", 716, 670, { size: 27, maxW: 330 });
  chatBubble(ctx, "today was really fun", 716, 738, { size: 27, maxW: 330 });

  // Decline / Accept
  ctx.save();
  ctx.font = sans(600, 28);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#E5E5EA";
  drawRoundedRectPath(ctx, 716, 820, 156, 64, 32);
  ctx.fill();
  ctx.fillStyle = "#FF3B30";
  ctx.fillText("Decline", 794, 853);
  ctx.fillStyle = "#34C759";
  drawRoundedRectPath(ctx, 884, 820, 156, 64, 32);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("Accept", 962, 853);
  ctx.restore();

  drawPhoto(ctx, pick(2), 716, 904, 324, 206, 10, c, "#D9D9DE");
  checkBadge(ctx, 1002, 940, 24, "3");

  // edit menu over the hero
  ctx.save();
  const items = ["Select", "Select All", "Paste"];
  ctx.font = sans(500, 28);
  const widths = items.map((t) => ctx.measureText(t).width + 50);
  const menuW = widths.reduce((a, b) => a + b, 0) + 50;
  const mx = 370 - menuW / 2;
  const my = 1020;
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 20;
  ctx.fillStyle = "rgba(38,38,40,0.94)";
  drawRoundedRectPath(ctx, mx, my, menuW, 62, 16);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#FFFFFF";
  ctx.textBaseline = "middle";
  let ix = mx;
  items.forEach((t, i) => {
    ctx.fillText(t, ix + 25, my + 32);
    ix += widths[i];
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(ix, my + 14, 2, 34);
    ctx.fillStyle = "#FFFFFF";
  });
  ctx.beginPath();
  ctx.moveTo(ix + 18, my + 21);
  ctx.lineTo(ix + 30, my + 31);
  ctx.lineTo(ix + 18, my + 41);
  ctx.fill();
  ctx.restore();

  // "memories of / today"
  pill(ctx, subtitle, 300, 790, -0.1, "#FF8DB5", "#FFFFFF", 38);
  letters(ctx, title, 380, 900, -0.1, 540, 200, "#8BD45E", "#2F6B1F");
  sparkle(ctx, 620, 720, 26, "#FFFFFF");
  sparkle(ctx, 240, 760, 18, "#FFFFFF");
  ctx.fillStyle = "#FF5C8A";
  heartPath(ctx, 640, 990, 22);
  ctx.fill();

  // "Today" grid
  ctx.save();
  ctx.textBaseline = "alphabetic";
  ctx.font = sans(800, 46);
  ctx.fillStyle = INK;
  ctx.fillText("Today", 44, 1196);
  ctx.textAlign = "right";
  ctx.font = sans(500, 34);
  ctx.fillStyle = IOS_BLUE;
  ctx.fillText("Select", 1036, 1196);
  ctx.restore();
  const size = (1000 - 32) / 3;
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 3; i++) {
      const x = 40 + i * (size + 16);
      const y = 1222 + row * (size + 16);
      drawPhoto(ctx, pick(row === 0 ? i + 1 : i + 3), x, y, size, size, 8, c, "#D9D9DE");
      if (row === 0) checkBadge(ctx, x + size - 36, y + size - 36, 24);
    }
  }
  sticker?.("bunny", 110, 300, 150, -0.15);

  // selection bar
  ctx.save();
  ctx.fillStyle = "rgba(249,249,251,0.96)";
  ctx.fillRect(0, 1790, STORY_W, 130);
  ctx.fillStyle = "#D1D1D6";
  ctx.fillRect(0, 1790, STORY_W, 2);
  ctx.textBaseline = "middle";
  ctx.font = sans(500, 34);
  ctx.fillStyle = IOS_BLUE;
  ctx.fillText("Cancel", 44, 1842);
  ctx.textAlign = "right";
  ctx.font = sans(700, 34);
  ctx.fillText("Post all (3)", 1036, 1842);
  ctx.textAlign = "center";
  ctx.font = sans(600, 30);
  ctx.fillStyle = INK;
  ctx.fillText("3 Photos Selected", 540, 1842);
  ctx.restore();
  brandLine(ctx, c.showBrandMark, 540, 1896, "#AEAEB2");
}

// ─────────────────────────── 2. calendar over a big photo ───────────────────────────

export function drawCalendar({ ctx, pick, c, title, subtitle, date, sticker }: StoryArgs) {
  const RED = "#FF3B30";
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, STORY_W, STORY_H);

  // big photo fading into the page
  drawPhoto(ctx, pick(0), 0, 660, STORY_W, STORY_H - 660, 0, c, "#D9D9DE");
  const fade = ctx.createLinearGradient(0, 660, 0, 1010);
  fade.addColorStop(0, "rgba(255,255,255,1)");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 660, STORY_W, 360);

  statusBar(ctx, INK);

  // toolbar
  ctx.save();
  ctx.strokeStyle = RED;
  ctx.fillStyle = RED;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(60, 132);
  ctx.lineTo(42, 152);
  ctx.lineTo(60, 172);
  ctx.stroke();
  ctx.font = sans(500, 40);
  ctx.textBaseline = "middle";
  ctx.fillText(String(date.getFullYear()), 76, 153);
  ctx.lineWidth = 5;
  // list
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(840, 138 + i * 15);
    ctx.lineTo(880, 138 + i * 15);
    ctx.stroke();
  }
  // search
  ctx.beginPath();
  ctx.arc(936, 148, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(948, 160);
  ctx.lineTo(962, 174);
  ctx.stroke();
  // plus
  ctx.beginPath();
  ctx.moveTo(1020, 132);
  ctx.lineTo(1020, 172);
  ctx.moveTo(1000, 152);
  ctx.lineTo(1040, 152);
  ctx.stroke();
  ctx.restore();

  // month
  ctx.save();
  ctx.textBaseline = "alphabetic";
  const t = fitSingleLine(ctx, title, (s) => sans(800, s), 128, 70, 1000);
  ctx.font = sans(800, t.size);
  ctx.fillStyle = INK;
  ctx.fillText(t.text, 40, 320);
  ctx.restore();

  // grid
  const colW = 1000 / 7;
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  ctx.save();
  ctx.font = sans(600, 30);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = GREY;
  days.forEach((d, i) => ctx.fillText(d, 40 + colW * (i + 0.5), 392));
  ctx.restore();

  const year = date.getFullYear();
  const month = date.getMonth();
  const today = date.getDate();
  const first = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const rowH = 108;
  for (let d = 1; d <= count; d++) {
    const idx = first + d - 1;
    const cx = 40 + colW * ((idx % 7) + 0.5);
    const cy = 470 + rowH * Math.floor(idx / 7);
    ctx.save();
    ctx.font = sans(500, 48);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (d === today) {
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(String(d), cx, cy + 2);
    } else {
      ctx.lineJoin = "round";
      ctx.lineWidth = 12;
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.strokeText(String(d), cx, cy + 2);
      ctx.fillStyle = idx % 7 >= 5 ? "#6E6E73" : INK;
      ctx.fillText(String(d), cx, cy + 2);
    }
    ctx.restore();
  }

  // pasted polaroid + note
  pastedPhoto(ctx, pick(1), 820, 1500, 300, 360, 0.1, c, { border: 16, radius: 4, bottom: 76 });
  ctx.save();
  ctx.translate(820, 1500);
  ctx.rotate(0.1);
  const n = fitSingleLine(ctx, subtitle, (s) => rounded(600, s), 34, 22, 300);
  ctx.font = rounded(600, n.size);
  ctx.fillStyle = "#3A3A3C";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(n.text, 0, 180 + 52);
  ctx.restore();
  sparkle(ctx, 640, 1320, 24, "#FFFFFF");
  sparkle(ctx, 1000, 1290, 16, "#FFFFFF");
  ctx.fillStyle = RED;
  heartPath(ctx, 640, 1400, 24);
  ctx.fill();
  sticker?.("cloud", 140, 1780, 170, -0.1);
  brandLine(ctx, c.showBrandMark, 540, 1896, "rgba(255,255,255,0.9)");
}

// ─────────────────────────── 3. camera with pasted bits ───────────────────────────

export function drawCamera({ ctx, pick, c, title, subtitle, date, sticker }: StoryArgs) {
  const YELLOW = "#FFD60A";
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, STORY_W, STORY_H);
  statusBar(ctx, "#FFFFFF");

  // top controls
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  for (const x of [96, 984]) {
    ctx.beginPath();
    ctx.arc(x, 150, 34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.moveTo(102, 126);
  ctx.lineTo(84, 154);
  ctx.lineTo(97, 154);
  ctx.lineTo(90, 176);
  ctx.lineTo(110, 144);
  ctx.lineTo(97, 144);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(522, 158);
  ctx.lineTo(540, 142);
  ctx.lineTo(558, 158);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (const r of [10, 18]) {
    ctx.beginPath();
    ctx.arc(984, 150, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // viewfinder
  const vy = 200;
  const vh = 1440;
  drawPhoto(ctx, pick(0), 0, vy, STORY_W, vh, 0, c, "#222");
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 2;
  for (const f of [1 / 3, 2 / 3]) {
    ctx.beginPath();
    ctx.moveTo(STORY_W * f, vy);
    ctx.lineTo(STORY_W * f, vy + vh);
    ctx.moveTo(0, vy + vh * f);
    ctx.lineTo(STORY_W, vy + vh * f);
    ctx.stroke();
  }
  ctx.strokeStyle = YELLOW;
  ctx.lineWidth = 4;
  ctx.strokeRect(560, 560, 170, 170);
  ctx.restore();

  // pasted photo + label
  pastedPhoto(ctx, pick(1), 250, 960, 320, 420, -0.07, c, { border: 12, radius: 4 });
  pill(ctx, subtitle, 250, 1215, -0.07, "#111111", "#FFFFFF", 32);

  // bubbles
  const bw = chatBubble(ctx, title, 1040, 300, { align: "right", bg: "#FFFFFF", size: 36, maxW: 560 });
  chatBubble(ctx, "♡♡♡", 1040, 300 + bw + 16, { align: "right", bg: IOS_BLUE, fg: "#FFFFFF", size: 30 });

  // note card
  card(ctx, 620, 1250, 420, 250, 32, "rgba(255,255,255,0.94)");
  ctx.save();
  ctx.textBaseline = "alphabetic";
  ctx.font = sans(700, 30);
  ctx.fillStyle = "#E3A008";
  ctx.fillText("Notes", 652, 1302);
  ctx.font = sans(700, 30);
  ctx.fillStyle = INK;
  ctx.fillText("note to self:", 652, 1352);
  ctx.font = sans(500, 28);
  ctx.fillStyle = "#3A3A3C";
  ctx.fillText("• senyum terus ✦", 652, 1400);
  ctx.fillText("• foto lagi besok", 652, 1446);
  ctx.restore();

  strawberry(ctx, 980, 1200, 80, 0.2);
  sticker?.("bunny", 170, 680, 160, -0.18);
  sparkle(ctx, 460, 1300, 22, "#FFFFFF");

  if (c.showDate) {
    const yy = String(date.getFullYear()).slice(2);
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    ctx.save();
    ctx.font = sans(700, 44);
    setTracking(ctx, 4);
    ctx.textAlign = "right";
    ctx.shadowColor = "rgba(255,120,30,0.9)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#FF9A3C";
    ctx.fillText(`'${yy} ${mm} ${dd}`, 1040, vy + vh - 40);
    ctx.restore();
  }

  // modes + shutter
  ctx.save();
  ctx.font = sans(600, 30);
  setTracking(ctx, 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const modes = ["SLO-MO", "VIDEO", "PHOTO", "PORTRAIT", "PANO"];
  const mx = [110, 320, 540, 770, 990];
  modes.forEach((m, i) => {
    ctx.fillStyle = m === "PHOTO" ? YELLOW : "rgba(255,255,255,0.85)";
    ctx.fillText(m, mx[i], 1700);
  });
  ctx.restore();
  const sy = 1806;
  ctx.save();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(540, sy, 70, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(540, sy, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawPhoto(ctx, pick(2), 110, sy - 50, 100, 100, 18, c, "#333");
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.beginPath();
  ctx.arc(920, sy, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(920, sy, 24, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(920, sy, 24, Math.PI * 0.1, Math.PI * 0.9);
  ctx.stroke();
  ctx.restore();
  brandLine(ctx, c.showBrandMark, 540, 1898, "rgba(255,255,255,0.45)");
}

// ─────────────────────────── 4. notes collage ───────────────────────────

export function drawNotes({ ctx, pick, c, title, subtitle, date, sticker }: StoryArgs) {
  ctx.fillStyle = "#F4F2EC";
  ctx.fillRect(0, 0, STORY_W, STORY_H);
  // faint dot paper
  ctx.fillStyle = "rgba(0,0,0,0.05)";
  for (let y = 20; y < STORY_H; y += 40) for (let x = 20; x < STORY_W; x += 40) ctx.fillRect(x, y, 3, 3);

  pastedPhoto(ctx, pick(0), 330, 580, 560, 760, -0.03, c);
  pastedPhoto(ctx, pick(1), 830, 470, 360, 480, 0.05, c);
  pastedPhoto(ctx, pick(2), 300, 1540, 460, 560, 0.04, c);
  pastedPhoto(ctx, pick(3), 800, 1440, 400, 520, -0.05, c);

  // chat bubbles
  chatBubble(ctx, "you're perfect", 70, 140, { size: 32 });
  chatBubble(ctx, "you are mine", 70, 214, { size: 32 });
  chatBubble(ctx, "i luv u <3", 1040, 780, { align: "right", bg: IOS_BLUE, fg: "#FFFFFF", size: 30 });

  // Notes widget
  const wx = 560;
  const wy = 870;
  card(ctx, wx, wy, 480, 330, 40);
  ctx.save();
  ctx.fillStyle = "#FFD60A";
  drawRoundedRectPath(ctx, wx + 34, wy + 32, 54, 54, 14);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  for (let i = 0; i < 3; i++) ctx.fillRect(wx + 46, wy + 48 + i * 9, 30, 4);
  ctx.textBaseline = "alphabetic";
  ctx.font = sans(700, 34);
  ctx.fillStyle = "#E3A008";
  ctx.fillText("Notes", wx + 104, wy + 72);
  const nt = fitSingleLine(ctx, title, (s) => sans(700, s), 34, 24, 412);
  ctx.font = sans(700, nt.size);
  ctx.fillStyle = INK;
  ctx.fillText(nt.text, wx + 34, wy + 148);
  ctx.font = sans(500, 26);
  ctx.fillStyle = GREY;
  const stamp = `${date.getDate()}/${date.getMonth() + 1}/${String(date.getFullYear()).slice(2)}`;
  ctx.fillText(stamp, wx + 34, wy + 192);
  const sw = ctx.measureText(stamp).width;
  const sub = fitSingleLine(ctx, subtitle, (s) => sans(500, s), 26, 20, 400 - sw);
  ctx.font = sans(500, sub.size);
  ctx.fillText(sub.text, wx + 50 + sw, wy + 192);
  ctx.fillStyle = "#E5E5EA";
  ctx.fillRect(wx + 34, wy + 222, 412, 2);
  ctx.font = sans(700, 30);
  ctx.fillStyle = INK;
  ctx.fillText("Wishlist ✦", wx + 34, wy + 272);
  ctx.font = sans(500, 26);
  ctx.fillStyle = GREY;
  ctx.fillText("photobooth lagi, jajan, nonton", wx + 34, wy + 306);
  ctx.restore();

  // checklist widget
  const hx = 40;
  const hy = 1040;
  card(ctx, hx, hy, 470, 300, 36);
  ctx.save();
  ctx.textBaseline = "alphabetic";
  ctx.font = sans(700, 34);
  ctx.fillStyle = INK;
  ctx.fillText("Home", hx + 32, hy + 62);
  ctx.textAlign = "right";
  ctx.font = sans(500, 26);
  ctx.fillStyle = GREY;
  ctx.fillText("4:29 PM", hx + 440, hy + 62);
  ctx.textAlign = "left";
  const todo: [string, boolean][] = [
    ["photobooth bareng", true],
    ["jajan boba", false],
    ["foto lagi minggu depan", false],
  ];
  todo.forEach(([label, done], i) => {
    const y = hy + 122 + i * 60;
    ctx.lineWidth = 3;
    ctx.strokeStyle = done ? "#E3A008" : "#C7C7CC";
    ctx.fillStyle = "#E3A008";
    ctx.beginPath();
    ctx.arc(hx + 50, y - 10, 16, 0, Math.PI * 2);
    if (done) ctx.fill();
    else ctx.stroke();
    if (done) {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(hx + 42, y - 10);
      ctx.lineTo(hx + 48, y - 3);
      ctx.lineTo(hx + 59, y - 17);
      ctx.stroke();
    }
    ctx.font = sans(500, 28);
    ctx.fillStyle = done ? GREY : INK;
    ctx.fillText(label, hx + 82, y);
    if (done) ctx.fillRect(hx + 82, y - 10, ctx.measureText(label).width, 2);
  });
  ctx.restore();

  sticker?.("bunny", 990, 220, 150, 0.16);
  sticker?.("cloud", 120, 1840, 150, -0.08);
  flower(ctx, 560, 1260, 34, "#FFB3CB");
  flower(ctx, 610, 1300, 22, "#FFFFFF");
  sparkle(ctx, 640, 190, 22, "#C9A227");
  sparkle(ctx, 1000, 1150, 18, "#C9A227");
  brandLine(ctx, c.showBrandMark, 1040, 1890, "#8E8E93", "right");
}

// ─────────────────────────── 5. instagram-style feed ───────────────────────────

function igIcons(ctx: Ctx, x: number, y: number, s: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = "#FF3040";
  ctx.lineWidth = s * 0.09;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  heartPath(ctx, x, y + s * 0.05, s * 0.48);
  ctx.fill();
  // comment
  ctx.beginPath();
  ctx.arc(x + s * 1.4, y, s * 0.42, Math.PI * 0.75, Math.PI * 2.55);
  ctx.lineTo(x + s * 1.4 - s * 0.42, y + s * 0.42);
  ctx.closePath();
  ctx.stroke();
  // send
  const sx = x + s * 2.7;
  ctx.beginPath();
  ctx.moveTo(sx - s * 0.45, y - s * 0.4);
  ctx.lineTo(sx + s * 0.45, y - s * 0.4);
  ctx.lineTo(sx, y + s * 0.45);
  ctx.lineTo(sx - s * 0.05, y - s * 0.05);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function bookmark(ctx: Ctx, x: number, y: number, s: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.09;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x - s * 0.32, y - s * 0.45);
  ctx.lineTo(x + s * 0.32, y - s * 0.45);
  ctx.lineTo(x + s * 0.32, y + s * 0.45);
  ctx.lineTo(x, y + s * 0.2);
  ctx.lineTo(x - s * 0.32, y + s * 0.45);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function avatar(ctx: Ctx, args: StoryArgs, x: number, y: number, r: number) {
  ctx.save();
  const g = ctx.createLinearGradient(x - r, y + r, x + r, y - r);
  g.addColorStop(0, "#FFB13D");
  g.addColorStop(0.5, "#FF3D7F");
  g.addColorStop(1, "#A33DFF");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r + 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(x, y, r + 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawPhoto(ctx, args.pick(0), x - r + 2, y - r + 2, r * 2 - 4, r * 2 - 4, r, args.c, "#ccc");
}

export function drawInstagram(args: StoryArgs) {
  const { ctx, pick, c, title, subtitle, sticker } = args;
  const user = subtitle.replace(/^@/, "");
  drawPhoto(ctx, pick(0), 0, 0, STORY_W, STORY_H, 0, c, "#BDBDC4");
  const shade = ctx.createLinearGradient(0, 0, 0, 640);
  shade.addColorStop(0, "rgba(0,0,0,0.35)");
  shade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, STORY_W, 640);

  // headline: filled + outline echo
  ctx.save();
  const t = fitSingleLine(ctx, title.toUpperCase(), (s) => sans(900, s), 170, 80, 1000);
  ctx.font = sans(900, t.size);
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.lineWidth = t.size * 0.09;
  ctx.strokeStyle = "#111111";
  ctx.strokeText(t.text, 40, 110 + t.size);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(t.text, 40, 110 + t.size);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#FFFFFF";
  ctx.strokeText(t.text, 60, 110 + t.size * 1.9);
  ctx.restore();

  // left editing toolbar
  card(ctx, 30, 620, 96, 720, 48, "rgba(255,255,255,0.82)", 0.12);
  ctx.save();
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ["Aa", "B", "I", "≡", "◎", "✦", "↺"].forEach((g, i) => {
    ctx.font = g === "B" ? sans(800, 34) : g === "I" ? `italic ${sans(600, 34)}` : sans(600, 32);
    ctx.fillText(g, 78, 680 + i * 100);
  });
  ctx.restore();

  // small feed window (top right)
  const fx = 640;
  const fy = 470;
  const fw = 390;
  card(ctx, fx, fy, fw, 560, 28);
  ctx.save();
  ctx.font = sans(700, 28);
  ctx.fillStyle = INK;
  ctx.textBaseline = "middle";
  ctx.fillText("feed", fx + 24, fy + 38);
  ctx.textAlign = "right";
  ctx.fillText("•••", fx + fw - 24, fy + 36);
  ctx.restore();
  drawPhoto(ctx, pick(2), fx, fy + 76, fw, 400, 0, c, "#ccc");
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  const ny = fy + 518;
  // home / search / plus / reels / profile
  ctx.beginPath();
  ctx.moveTo(fx + 40, ny + 6);
  ctx.lineTo(fx + 56, ny - 12);
  ctx.lineTo(fx + 72, ny + 6);
  ctx.lineTo(fx + 72, ny + 18);
  ctx.lineTo(fx + 40, ny + 18);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(fx + 130, ny + 2, 13, 0, Math.PI * 2);
  ctx.moveTo(fx + 140, ny + 12);
  ctx.lineTo(fx + 150, ny + 22);
  ctx.stroke();
  drawRoundedRectPath(ctx, fx + 180, ny - 14, 32, 32, 9);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(fx + 196, ny - 6);
  ctx.lineTo(fx + 196, ny + 10);
  ctx.moveTo(fx + 188, ny + 2);
  ctx.lineTo(fx + 204, ny + 2);
  ctx.stroke();
  drawRoundedRectPath(ctx, fx + 254, ny - 14, 32, 32, 9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(fx + 346, ny + 2, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // post window (bottom right)
  const px = 520;
  const py = 1110;
  const pw = 520;
  card(ctx, px, py, pw, 760, 28);
  avatar(ctx, args, px + 50, py + 46, 26);
  ctx.save();
  ctx.textBaseline = "middle";
  const u = fitSingleLine(ctx, user, (s) => sans(700, s), 28, 20, 320);
  ctx.font = sans(700, u.size);
  ctx.fillStyle = INK;
  ctx.fillText(u.text, px + 92, py + 46);
  ctx.textAlign = "right";
  ctx.font = sans(700, 28);
  ctx.fillText("•••", px + pw - 24, py + 44);
  ctx.restore();
  drawPhoto(ctx, pick(1), px, py + 92, pw, 520, 0, c, "#ccc");
  igIcons(ctx, px + 44, py + 660, 44, INK);
  bookmark(ctx, px + pw - 44, py + 660, 44, INK);
  ctx.save();
  ctx.textBaseline = "alphabetic";
  ctx.font = sans(700, 26);
  ctx.fillStyle = INK;
  ctx.fillText("Disukai bestie dan 999 lainnya", px + 24, py + 720);
  const cap = fitSingleLine(ctx, `${user}  momen favorit ♡`, (s) => sans(500, s), 26, 18, pw - 48);
  ctx.font = sans(500, cap.size);
  ctx.fillStyle = "#3A3A3C";
  ctx.fillText(cap.text, px + 24, py + 752);
  ctx.restore();

  // activity bubble
  ctx.save();
  ctx.fillStyle = "#FF3040";
  ctx.shadowColor = "rgba(0,0,0,0.25)";
  ctx.shadowBlur = 16;
  drawRoundedRectPath(ctx, 170, 1480, 250, 84, 42);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(280, 1564);
  ctx.lineTo(296, 1590);
  ctx.lineTo(312, 1564);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#FFFFFF";
  heartPath(ctx, 222, 1524, 20);
  ctx.fill();
  ctx.font = sans(700, 34);
  ctx.textBaseline = "middle";
  ctx.fillText("999", 252, 1524);
  ctx.beginPath();
  ctx.arc(352, 1512, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(352, 1540, 17, Math.PI, 0);
  ctx.fill();
  ctx.restore();

  sticker?.("star", 160, 1730, 150, -0.12);
  sparkle(ctx, 480, 640, 24, "#FFFFFF");
  brandLine(ctx, c.showBrandMark, 40, 1890, "rgba(255,255,255,0.9)", "left");
}

// ─────────────────────────── 6. gingham scrapbook (dense) ───────────────────────────

const SCRAP = {
  "gingham-red": { main: "#D62B35", stripe: "rgba(214, 43, 53, 0.5)", device: "#C9242E", alt: "#2F5BC9" },
  "gingham-blue": { main: "#2F62C9", stripe: "rgba(47, 98, 201, 0.45)", device: "#2C5BC0", alt: "#D62B35" },
} as const;

export function drawGingham({ ctx, pick, c, title, subtitle, date, theme, sticker }: StoryArgs) {
  const p = SCRAP[theme as keyof typeof SCRAP] ?? SCRAP["gingham-red"];

  // navy pinstripe
  ctx.fillStyle = "#1E2747";
  ctx.fillRect(0, 0, STORY_W, STORY_H);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  for (let x = 10; x < STORY_W; x += 26) ctx.fillRect(x, 0, 3, STORY_H);

  // gingham bottom with a ripped edge
  ctx.save();
  tornPath(ctx, -20, 1080, STORY_W + 40, 900, 5, 30);
  ctx.clip();
  ctx.fillStyle = "#FFF8F4";
  ctx.fillRect(0, 1000, STORY_W, 920);
  ctx.fillStyle = p.stripe;
  for (let x = 0; x < STORY_W; x += 100) ctx.fillRect(x, 1000, 50, 920);
  for (let y = 1000; y < STORY_H; y += 100) ctx.fillRect(0, y, STORY_W, 50);
  ctx.restore();

  // torn cream paper with a moon stamp (top-left)
  ctx.save();
  ctx.translate(250, 250);
  ctx.rotate(-0.06);
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 24;
  ctx.fillStyle = "#F3EBDD";
  tornPath(ctx, -300, -170, 560, 330, 9, 18);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#C9C6C0";
  ctx.beginPath();
  ctx.arc(-110, -10, 100, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#AEABA5";
  for (const [dx, dy, r] of [
    [-140, -40, 22],
    [-80, 30, 16],
    [-120, 40, 10],
    [-70, -50, 12],
  ]) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = rounded(600, 34);
  ctx.fillStyle = "#3A3A3C";
  ctx.fillText(`${date.getDate()}.${date.getMonth() + 1}.${date.getFullYear()}`, 20, 10);
  ctx.restore();

  // speech label with the title
  ctx.save();
  ctx.translate(800, 250);
  ctx.rotate(0.04);
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 20;
  ctx.fillStyle = "#FFFFFF";
  drawRoundedRectPath(ctx, -230, -110, 460, 210, 60);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-150, 90);
  ctx.lineTo(-190, 150);
  ctx.lineTo(-90, 96);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = p.main;
  ctx.lineWidth = 8;
  drawRoundedRectPath(ctx, -212, -92, 424, 174, 48);
  ctx.stroke();
  const t = fitSingleLine(ctx, title, (s) => rounded(700, s), 70, 36, 380);
  ctx.font = rounded(700, t.size);
  ctx.fillStyle = p.main;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(t.text, 0, -4);
  ctx.restore();

  // notebook paper
  ctx.save();
  ctx.translate(330, 870);
  ctx.rotate(-0.04);
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 24;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(-270, -400, 540, 760);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "rgba(80,130,220,0.35)";
  for (let y = -320; y < 360; y += 48) ctx.fillRect(-270, y, 540, 3);
  ctx.fillStyle = "rgba(230,60,60,0.5)";
  ctx.fillRect(-200, -400, 3, 760);
  const n = fitSingleLine(ctx, subtitle, (s) => rounded(600, s), 46, 28, 430);
  ctx.font = rounded(600, n.size);
  ctx.fillStyle = "#1E2747";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(n.text, -185, -282);
  ctx.restore();

  // film strip with 3 photos
  ctx.save();
  ctx.translate(800, 1000);
  ctx.rotate(0.035);
  ctx.shadowColor = "rgba(0,0,0,0.4)";
  ctx.shadowBlur = 30;
  ctx.fillStyle = "#121212";
  ctx.fillRect(-150, -660, 300, 1320);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#F4F1EA";
  for (let y = -640; y < 650; y += 52) {
    drawRoundedRectPath(ctx, -138, y, 22, 30, 5);
    ctx.fill();
    drawRoundedRectPath(ctx, 116, y, 22, 30, 5);
    ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(800, 1000);
    ctx.rotate(0.035);
    drawPhoto(ctx, pick(i), -100, -610 + i * 415, 200, 380, 4, c, "#333");
    ctx.restore();
  }

  // retro player with the 4th photo
  ctx.save();
  ctx.translate(290, 1250);
  ctx.rotate(-0.05);
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = p.device;
  drawRoundedRectPath(ctx, -190, -300, 380, 600, 46);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#FFFFFF";
  drawRoundedRectPath(ctx, -160, -268, 320, 300, 22);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(290, 1250);
  ctx.rotate(-0.05);
  drawPhoto(ctx, pick(3), -150, -258, 300, 280, 16, c, "#ddd");
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.beginPath();
  ctx.arc(0, 160, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  // ◀◀  ❚❚  ▶▶
  for (const dir of [-1, 1]) {
    for (const k of [0, 1]) {
      const bx = dir * (62 + k * 18);
      ctx.beginPath();
      ctx.moveTo(bx + dir * 9, 160);
      ctx.lineTo(bx - dir * 9, 148);
      ctx.lineTo(bx - dir * 9, 172);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillRect(-14, 145, 9, 30);
  ctx.fillRect(5, 145, 9, 30);
  ctx.beginPath();
  ctx.arc(0, 160, 34, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // stickers
  ctx.fillStyle = p.main;
  starShape(ctx, 560, 500, 62);
  ctx.fill();
  starShape(ctx, 990, 1740, 52);
  ctx.fill();
  ctx.fillStyle = p.alt;
  starShape(ctx, 420, 90, 44);
  ctx.fill();
  starShape(ctx, 90, 1610, 40);
  ctx.fill();
  ctx.save();
  ctx.translate(560, 680);
  ctx.rotate(0.15);
  ctx.font = rounded(700, 110);
  ctx.fillStyle = p.main;
  ctx.textAlign = "center";
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#FFFFFF";
  ctx.strokeText("!!", 0, 0);
  ctx.fillText("!!", 0, 0);
  ctx.restore();
  cherries(ctx, 560, 1560, 120, "#D62B35");
  strawberry(ctx, 140, 1700, 110, -0.2);
  strawberry(ctx, 1000, 1420, 80, 0.3);
  // 8-ball
  ctx.save();
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(560, 1790, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFF";
  ctx.beginPath();
  ctx.arc(548, 1778, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#111";
  ctx.font = sans(800, 30);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("8", 548, 1780);
  ctx.restore();
  sticker?.("ghost", 960, 560, 130, 0.15);
  const r = rng(11);
  for (let i = 0; i < 6; i++) sparkle(ctx, 40 + r() * 1000, 40 + r() * 980, 10 + r() * 10, "rgba(255,255,255,0.85)");

  if (c.showBrandMark) {
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    drawRoundedRectPath(ctx, 690, 1852, 300, 44, 22);
    ctx.fill();
    ctx.restore();
    brandLine(ctx, true, 840, 1874, "#1E2747");
  }
}

