import { FILTER_MAP } from "../constants/filters";
import type {
  CapturedShot,
  CollageBgOverride,
  CollageDecorLevel,
  CollageLayoutId,
  CollagePhotoStyle,
  CollagePoint,
  CollageThemeId,
  StripCustomization,
} from "../types/photobooth";
import {
  drawImageCover,
  drawRoundedRectPath,
  getDisplayFontFamily,
  loadImage,
} from "./canvas-renderer";
import { heartPath, starPath } from "./character-art";

export const COLLAGE_W = 1080;
export const COLLAGE_H = 1920;

type Ctx = CanvasRenderingContext2D;
type Rand = () => number;
type ResolvedPhotoStyle = Exclude<CollagePhotoStyle, "theme-default">;
type ResolvedLayoutId = Exclude<CollageLayoutId, "theme-default">;

export interface CollageSlot {
  /** Center X in 1080×1920 space. */
  cx: number;
  /** Center Y in 1080×1920 space. */
  cy: number;
  /** Photo aperture width. */
  w: number;
  /** Photo aperture height. */
  h: number;
  /** Rotation in radians. */
  rot: number;
  /** Optional aperture shape (defaults to rectangle). */
  shape?: "rect" | "circle";
}

export interface CollageLayoutDef {
  id: ResolvedLayoutId;
  name: string;
  subtitle: string;
  slots: CollageSlot[];
}

export const COLLAGE_LAYOUTS: CollageLayoutDef[] = [
  {
    id: "staggered-3",
    name: "Staggered 3",
    subtitle: "3 polaroid zig-zag bebas",
    slots: [
      { cx: 706, cy: 486, w: 360, h: 360, rot: -0.07 },
      { cx: 300, cy: 904, w: 380, h: 380, rot: 0.01 },
      { cx: 696, cy: 1356, w: 360, h: 360, rot: 0.08 },
    ],
  },
  {
    id: "diagonal-4",
    name: "Diagonal 4",
    subtitle: "4 polaroid miring dinamis",
    slots: [
      { cx: 312, cy: 618, w: 320, h: 320, rot: -0.29 },
      { cx: 744, cy: 526, w: 320, h: 320, rot: 0.24 },
      { cx: 748, cy: 1094, w: 318, h: 318, rot: 0.21 },
      { cx: 322, cy: 1368, w: 326, h: 326, rot: -0.24 },
    ],
  },
  {
    id: "vintage-mix-4",
    name: "Archive Mix",
    subtitle: "Campuran landscape & portrait",
    slots: [
      { cx: 344, cy: 480, w: 460, h: 340, rot: -0.03 },
      { cx: 774, cy: 874, w: 440, h: 330, rot: -0.09 },
      { cx: 266, cy: 1118, w: 340, h: 460, rot: 0.01 },
      { cx: 344, cy: 1626, w: 440, h: 320, rot: 0.07 },
    ],
  },
  {
    id: "picnic-3",
    name: "Editorial 3",
    subtitle: "Susunan bertumpuk santai",
    slots: [
      { cx: 378, cy: 422, w: 540, h: 430, rot: -0.02 },
      { cx: 690, cy: 966, w: 560, h: 420, rot: 0.03 },
      { cx: 360, cy: 1476, w: 460, h: 480, rot: -0.04 },
    ],
  },
  {
    id: "hero-4",
    name: "Hero + 3 Mini",
    subtitle: "1 foto besar + 3 polaroid",
    slots: [
      { cx: 540, cy: 604, w: 740, h: 580, rot: -0.015 },
      { cx: 244, cy: 1330, w: 280, h: 280, rot: -0.14 },
      { cx: 544, cy: 1364, w: 280, h: 280, rot: 0.05 },
      { cx: 836, cy: 1316, w: 280, h: 280, rot: 0.14 },
    ],
  },
  {
    id: "garden-circle",
    name: "Garden Stack",
    subtitle: "3 frame lebar + lencana bulat",
    slots: [
      { cx: 560, cy: 365, w: 690, h: 350, rot: 0 },
      { cx: 560, cy: 760, w: 690, h: 350, rot: 0 },
      { cx: 560, cy: 1155, w: 690, h: 350, rot: 0 },
      { cx: 185, cy: 565, w: 230, h: 230, rot: 0, shape: "circle" },
      { cx: 215, cy: 1410, w: 230, h: 255, rot: 0 },
    ],
  },
  {
    id: "stamp-duo",
    name: "Stamp + Portrait",
    subtitle: "2 perangko miring + foto utama",
    slots: [
      { cx: 650, cy: 500, w: 470, h: 580, rot: 0.08 },
      { cx: 390, cy: 1030, w: 460, h: 560, rot: -0.14 },
      { cx: 730, cy: 1440, w: 480, h: 640, rot: 0 },
    ],
  },
];

const LAYOUT_MAP = Object.fromEntries(
  COLLAGE_LAYOUTS.map((l) => [l.id, l]),
) as Record<ResolvedLayoutId, CollageLayoutDef>;

export const COLLAGE_PHOTO_STYLES: { id: CollagePhotoStyle; label: string }[] = [
  { id: "theme-default", label: "Ikut tema" },
  { id: "white-stamp", label: "Perangko Putih" },
  { id: "thin-white", label: "Garis Tipis" },
  { id: "polaroid", label: "Polaroid" },
  { id: "stamp", label: "Perangko Warna" },
  { id: "taped", label: "Selotip" },
  { id: "clean", label: "Polos" },
];

export const COLLAGE_BG_OVERRIDES: {
  id: CollageBgOverride;
  label: string;
  swatch: string;
}[] = [
  { id: "theme", label: "Asli", swatch: "linear-gradient(135deg, #E2E8F0, #CBD5E1)" },
  { id: "ocean", label: "Denim", swatch: "#5E7F9B" },
  { id: "cream", label: "Krem", swatch: "#FAF4E8" },
  { id: "blush", label: "Blush", swatch: "#FFE4EE" },
  { id: "garden", label: "Sage", swatch: "#DDF0D6" },
  { id: "midnight", label: "Malam", swatch: "#171B2E" },
  { id: "newsprint", label: "Koran", swatch: "#EFECE4" },
];

// ── Utilities ────────────────────────────────────────────

function mulberry32(seed: number): Rand {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function font(kind: "rounded" | "serif" | "sans"): string {
  if (kind === "rounded") return getDisplayFontFamily();
  const root = typeof document !== "undefined" ? getComputedStyle(document.documentElement) : null;
  if (kind === "serif") {
    const v = root?.getPropertyValue("--font-young-serif").trim();
    return v ? `${v}, Georgia, serif` : "Georgia, serif";
  }
  const v = root?.getPropertyValue("--font-inter-tight").trim();
  return v ? `${v}, system-ui, sans-serif` : "system-ui, sans-serif";
}

function paintPaperGrain(ctx: Ctx, rand: Rand, count = 1800, light = "rgba(255,255,255,0.06)", dark = "rgba(15,23,42,0.05)") {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = rand() > 0.5 ? light : dark;
    ctx.fillRect(rand() * COLLAGE_W, rand() * COLLAGE_H, 3 + rand() * 4, 3 + rand() * 4);
  }
}

function paintCustomBg(ctx: Ctx, bg: Exclude<CollageBgOverride, "theme">, rand: Rand) {
  const palette: Record<Exclude<CollageBgOverride, "theme">, [string, string]> = {
    ocean: ["#597A96", "#6D8DA9"],
    cream: ["#FBF6EB", "#F2E9D8"],
    blush: ["#FFE8F0", "#FFD4E4"],
    garden: ["#E4F3DD", "#C9E4BE"],
    midnight: ["#131628", "#261E42"],
    newsprint: ["#F2EFE7", "#E6E1D6"],
  };
  const [c0, c1] = palette[bg];
  const g = ctx.createLinearGradient(0, 0, 0, COLLAGE_H);
  g.addColorStop(0, c0);
  g.addColorStop(1, c1);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
  paintPaperGrain(ctx, rand, 1400);
}

function drawTornScrap(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  rot: number,
  fill: string,
  rand: Rand,
  drawTextBars = true,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let px = 0; px <= w; px += 14) ctx.lineTo(px, (rand() - 0.5) * 14);
  for (let py = 0; py <= h; py += 14) ctx.lineTo(w + (rand() - 0.5) * 14, py);
  for (let px = w; px >= 0; px -= 14) ctx.lineTo(px, h + (rand() - 0.5) * 14);
  for (let py = h; py >= 0; py -= 14) ctx.lineTo((rand() - 0.5) * 14, py);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowColor = "transparent";
  if (drawTextBars) {
    ctx.clip();
    ctx.fillStyle = "rgba(40, 42, 50, 0.28)";
    for (let ly = 26; ly < h - 20; ly += 18) {
      ctx.fillRect(24, ly, (w - 48) * (0.55 + rand() * 0.42), 7);
    }
  }
  ctx.restore();
}

function drawWaveBand(ctx: Ctx, baseY: number, flip: boolean, colorA: string, colorB: string) {
  ctx.save();
  if (flip) {
    ctx.translate(0, baseY);
    ctx.scale(1, -1);
    baseY = 0;
  }
  // Curled crest scallops across width
  const curls = [
    [90, 120, 130],
    [320, 140, 110],
    [590, 110, 135],
    [860, 145, 115],
    [1040, 110, 120],
  ];
  for (const [cx, cy, r] of curls) {
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(cx, baseY + cy - 10, r + 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colorA;
    ctx.beginPath();
    ctx.arc(cx, baseY + cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#EAF4FA";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx - 10, baseY + cy + 6, r * 0.65, 0.3, Math.PI * 1.45);
    ctx.stroke();
    ctx.strokeStyle = colorB;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx - 10, baseY + cy + 6, r * 0.4, 0.5, Math.PI * 1.6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStickerStar(ctx: Ctx, cx: number, cy: number, r: number, fill: string, rot: number, outline = "#FFFFFF") {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(15, 23, 42, 0.2)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  starPath(ctx, 0, 0, r, r * 0.44, 5);
  ctx.lineJoin = "round";
  ctx.strokeStyle = outline;
  ctx.lineWidth = r * 0.3;
  ctx.stroke();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

function drawJellyfish(ctx: Ctx, cx: number, cy: number, s = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.rotate(-0.18);
  // Tentacles
  for (let i = -3; i <= 3; i++) {
    ctx.strokeStyle = i % 2 === 0 ? "#2E6096" : "#7CB9E8";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(i * 11, 20);
    ctx.bezierCurveTo(i * 14 - 16, 70, i * 12 + 18, 120, i * 15, 175 + Math.abs(i) * 8);
    ctx.stroke();
  }
  // Bell dome
  const g = ctx.createRadialGradient(-10, -18, 8, 0, 0, 62);
  g.addColorStop(0, "#E0F2FE");
  g.addColorStop(0.65, "#60A5FA");
  g.addColorStop(1, "#1D4ED8");
  ctx.fillStyle = g;
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 8, 52, Math.PI, 0);
  ctx.quadraticCurveTo(32, 28, 0, 22);
  ctx.quadraticCurveTo(-32, 28, -52, 8);
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

function drawRetroCamera(ctx: Ctx, cx: number, cy: number, rot: number, body = "#C8CCD4", accent = "#27272A") {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(15, 23, 42, 0.28)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  drawRoundedRectPath(ctx, -110, -68, 220, 136, 16);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = accent;
  ctx.fillRect(-110, -28, 220, 88);
  ctx.fillStyle = "#E5E7EB";
  ctx.fillRect(-85, -56, 38, 18);
  ctx.beginPath();
  ctx.arc(76, -46, 10, 0, Math.PI * 2);
  ctx.fillStyle = "#52525B";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(8, 12, 48, 0, Math.PI * 2);
  ctx.fillStyle = "#D4D4D8";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(8, 12, 34, 0, Math.PI * 2);
  ctx.fillStyle = "#18181B";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 4, 10, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fill();
  ctx.restore();
}

function drawVinylRecord(ctx: Ctx, cx: number, cy: number, r: number, labelColor = "#E5E7EB") {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = "rgba(0,0,0,0.28)";
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = "#18181B";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  for (let rr = r * 0.45; rr < r * 0.92; rr += 14) {
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = labelColor;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.08, 0, Math.PI * 2);
  ctx.fillStyle = "#18181B";
  ctx.fill();
  ctx.restore();
}

function drawBlackCatPeek(ctx: Ctx, cx: number, cy: number, rot: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = "#111115";
  // Ears
  ctx.beginPath();
  ctx.moveTo(-54, -20);
  ctx.lineTo(-68, -96);
  ctx.lineTo(-10, -52);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(54, -20);
  ctx.lineTo(68, -96);
  ctx.lineTo(10, -52);
  ctx.closePath();
  ctx.fill();
  // Head & neck
  ctx.beginPath();
  ctx.ellipse(0, -14, 64, 54, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-38, 10, 76, 80);
  // Big white eyes
  for (const sx of [-24, 24]) {
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(sx, -16, 15, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111115";
    ctx.beginPath();
    ctx.ellipse(sx + 2, -16, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRibbonBow(ctx: Ctx, cx: number, cy: number, s: number, rot: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.strokeStyle = "rgba(0,0,0,0.22)";
  ctx.lineWidth = 2.5;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * s * 0.9, -s * 0.7, side * s, -s * 0.1);
    ctx.quadraticCurveTo(side * s * 0.85, s * 0.55, 0, 0);
    ctx.fill();
    ctx.stroke();
    // Tail
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(side * s * 0.5, s * 0.95);
    ctx.lineTo(side * s * 0.22, s * 0.98);
    ctx.closePath();
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawPushpin(ctx: Ctx, cx: number, cy: number, color = "#DC2626", hi = "#FCA5A5") {
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.34)";
  ctx.beginPath();
  ctx.ellipse(cx + 6, cy + 10, 20, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(cx - 6, cy - 6, 2, cx, cy, 20);
  g.addColorStop(0, hi);
  g.addColorStop(0.55, color);
  g.addColorStop(1, "#7F1D1D");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTapeStrip(ctx: Ctx, cx: number, cy: number, w: number, rot: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  const h = w * 0.3;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  for (let i = 0; i <= 6; i++) ctx.lineTo(-w / 2 + (w / 6) * i, -h / 2 + (i % 2 ? 3 : -3));
  ctx.lineTo(w / 2, h / 2);
  for (let i = 6; i >= 0; i--) ctx.lineTo(-w / 2 + (w / 6) * i, h / 2 + (i % 2 ? -3 : 3));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawQuotePill(ctx: Ctx, cx: number, cy: number, text: string, bg: string, fg: string, rot = 0, size = 34) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.font = `700 ${size}px ${font("rounded")}`;
  const w = ctx.measureText(text).width + size * 1.6;
  const h = size * 1.9;
  ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
  ctx.shadowBlur = 16;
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

function drawScriptHeadline(ctx: Ctx, cx: number, cy: number, text: string, color: string, outline: string | null, rot = 0, size = 96) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.font = `600 ${size}px ${font("serif")}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  if (outline) {
    ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
    ctx.shadowBlur = 14;
    ctx.strokeStyle = outline;
    ctx.lineWidth = size * 0.24;
    ctx.strokeText(text, 0, 0);
  }
  ctx.shadowColor = "transparent";
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function drawSparkle(ctx: Ctx, cx: number, cy: number, size: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.16, -size * 0.16, size, 0);
  ctx.quadraticCurveTo(size * 0.16, size * 0.16, 0, size);
  ctx.quadraticCurveTo(-size * 0.16, size * 0.16, -size, 0);
  ctx.quadraticCurveTo(-size * 0.16, -size * 0.16, 0, -size);
  ctx.fill();
  ctx.restore();
}

function drawWhiteDaisy(ctx: Ctx, cx: number, cy: number, radius: number, rot = 0, petals = 10) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / petals);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.62, radius * 0.24, radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#FACC15";
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#CA8A04";
  ctx.beginPath();
  ctx.arc(-radius * 0.06, -radius * 0.05, radius * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWhiteTulip(ctx: Ctx, cx: number, cy: number, scale: number, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  // Stem + leaves
  ctx.strokeStyle = "#4D7C0F";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.quadraticCurveTo(-8, 95, 6, 175);
  ctx.stroke();
  ctx.fillStyle = "#65A30D";
  ctx.beginPath();
  ctx.ellipse(-28, 110, 14, 48, -0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(26, 120, 14, 46, 0.48, 0, Math.PI * 2);
  ctx.fill();
  // Blossom
  ctx.shadowColor = "rgba(15, 23, 42, 0.18)";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#F8FAFC";
  ctx.beginPath();
  ctx.ellipse(-18, -12, 22, 36, -0.22, 0, Math.PI * 2);
  ctx.ellipse(18, -12, 22, 36, 0.22, 0, Math.PI * 2);
  ctx.ellipse(0, -18, 22, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawOrangeSlice(ctx: Ctx, cx: number, cy: number, radius: number, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(15, 23, 42, 0.24)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = "#FFF7ED";
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#B45309";
  ctx.lineWidth = Math.max(4, radius * 0.11);
  ctx.stroke();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#EA580C";
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.8, 0, Math.PI * 2);
  ctx.fill();
  // Segments
  ctx.fillStyle = "#FED7AA";
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 8);
    ctx.beginPath();
    ctx.moveTo(4, 3);
    ctx.lineTo(radius * 0.72, radius * 0.14);
    ctx.arc(0, 0, radius * 0.73, 0.2, 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#FFFBEB";
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawClover(ctx: Ctx, cx: number, cy: number, size: number, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
  ctx.shadowBlur = 10;
  ctx.strokeStyle = "#4D7C0F";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.quadraticCurveTo(6, size * 0.9, -4, size * 1.45);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((Math.PI / 2) * i + 0.2);
    ctx.fillStyle = i % 2 === 0 ? "#65A30D" : "#84CC16";
    ctx.beginPath();
    ctx.arc(-size * 0.24, -size * 0.44, size * 0.3, 0, Math.PI * 2);
    ctx.arc(size * 0.24, -size * 0.44, size * 0.3, 0, Math.PI * 2);
    ctx.moveTo(0, 0);
    ctx.lineTo(-size * 0.5, -size * 0.35);
    ctx.lineTo(size * 0.5, -size * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawBinderClip(ctx: Ctx, cx: number, cy: number, rot = 0, color = "#65A30D") {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(15, 23, 42, 0.25)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  // Top wire loop
  ctx.strokeStyle = "#4D7C0F";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, -34, 24, 0, Math.PI * 2);
  ctx.stroke();
  // Clip body
  ctx.fillStyle = color;
  drawRoundedRectPath(ctx, -56, -24, 112, 46, 12);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  drawRoundedRectPath(ctx, -46, -16, 92, 12, 6);
  ctx.fill();
  ctx.restore();
}

function drawGooglyEyes(ctx: Ctx, cx: number, cy: number, scale = 1, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  for (const ox of [-20, 20]) {
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ox, 0, 15, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.ellipse(ox + 2, 5, 7, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStrawberryBasket(ctx: Ctx, cx: number, cy: number, scale = 1, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.shadowColor = "rgba(15, 23, 42, 0.24)";
  ctx.shadowBlur = 14;
  // Handle
  ctx.strokeStyle = "#D6C5A2";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, -18, 56, Math.PI, 0);
  ctx.stroke();
  // Strawberries poking out
  for (const [bx, by, br] of [[-26, -12, 22], [18, -16, 24], [-4, -22, 24], [32, -4, 19]] as const) {
    ctx.fillStyle = "#DC2626";
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#16A34A";
    ctx.beginPath();
    ctx.ellipse(bx, by - br * 0.72, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Woven basket body
  ctx.fillStyle = "#E5D3B3";
  ctx.beginPath();
  ctx.moveTo(-64, -6);
  ctx.lineTo(64, -6);
  ctx.lineTo(48, 72);
  ctx.lineTo(-48, 72);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#C2A87E";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawCalloutTag(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, label: string, alignRight = false) {
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.font = `500 28px ${font("sans")}`;
  ctx.fillStyle = "#FFFFFF";
  ctx.shadowColor = "rgba(15, 23, 42, 0.55)";
  ctx.shadowBlur = 8;
  ctx.textAlign = alignRight ? "right" : "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x2 + (alignRight ? -6 : 6), y2 + (y2 < y1 ? -18 : 20));
  ctx.restore();
}

function wrapTextLines(ctx: Ctx, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

export const DEFAULT_CHAT_POS_1: CollagePoint = { x: 48, y: 385 };
export const DEFAULT_CHAT_POS_2: CollagePoint = { x: 52, y: 1590 };

function drawChatBubbles(
  ctx: Ctx,
  msg1: string,
  msg2: string,
  pos1?: CollagePoint | null,
  pos2?: CollagePoint | null,
) {
  const drawBubble = (x: number, y: number, lines: string[], time: string, maxBubbleW: number) => {
    ctx.save();
    ctx.font = `600 26px ${font("sans")}`;
    const lineH = 34;
    const textW = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const timeW = ctx.measureText(time).width * 0.78;
    const singleLine = lines.length === 1 && textW + timeW + 52 <= maxBubbleW;
    const bw = singleLine ? textW + timeW + 56 : Math.min(maxBubbleW, Math.max(textW + 40, 170));
    const bh = singleLine ? 56 : lines.length * lineH + 34;
    const cx = Math.min(COLLAGE_W - bw - 16, Math.max(16, x));
    const cy = Math.min(COLLAGE_H - bh - 16, Math.max(16, y));
    ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
    drawRoundedRectPath(ctx, cx, cy, bw, bh, 18);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#1E293B";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    if (singleLine) {
      ctx.fillText(lines[0], cx + 20, cy + bh / 2);
      ctx.font = `500 18px ${font("sans")}`;
      ctx.fillStyle = "#94A3B8";
      ctx.textAlign = "right";
      ctx.fillText(time, cx + bw - 18, cy + bh / 2 + 4);
    } else {
      lines.forEach((l, i) => {
        ctx.fillText(l, cx + 20, cy + 26 + i * lineH);
      });
      ctx.font = `500 18px ${font("sans")}`;
      ctx.fillStyle = "#94A3B8";
      ctx.textAlign = "right";
      ctx.fillText(time, cx + bw - 18, cy + bh - 16);
    }
    ctx.restore();
    return bh;
  };

  if (msg1.trim()) {
    const p1 = pos1 ?? DEFAULT_CHAT_POS_1;
    const parts = msg1.split("/").map((p) => p.trim()).filter(Boolean);
    let cy = Math.min(COLLAGE_H - 140, Math.max(24, p1.y));
    const bx = Math.min(COLLAGE_W - 220, Math.max(16, p1.x));
    for (const part of parts.slice(0, 2)) {
      ctx.save();
      ctx.font = `600 26px ${font("sans")}`;
      const lines = wrapTextLines(ctx, part, 420);
      ctx.restore();
      const bh = drawBubble(bx, cy, lines, "19:19", 470);
      cy += bh + 12;
    }
  }

  if (msg2.trim()) {
    const p2 = pos2 ?? DEFAULT_CHAT_POS_2;
    const bx = Math.min(COLLAGE_W - 220, Math.max(16, p2.x));
    const by = Math.min(COLLAGE_H - 120, Math.max(24, p2.y));
    ctx.save();
    ctx.font = `600 26px ${font("sans")}`;
    const lines = wrapTextLines(ctx, msg2.trim(), 430);
    ctx.restore();
    drawBubble(bx, by, lines, "19:21", 490);
  }
}

function drawScallopedMatPath(ctx: Ctx, x: number, y: number, w: number, h: number, notchR = 11, step = 30) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  // Top edge
  for (let px = x + step; px < x + w - step / 2; px += step) {
    ctx.lineTo(px - notchR, y);
    ctx.arc(px, y, notchR, Math.PI, 0, true);
  }
  ctx.lineTo(x + w, y);
  // Right edge
  for (let py = y + step; py < y + h - step / 2; py += step) {
    ctx.lineTo(x + w, py - notchR);
    ctx.arc(x + w, py, notchR, -Math.PI / 2, Math.PI / 2, true);
  }
  ctx.lineTo(x + w, y + h);
  // Bottom edge
  for (let px = x + w - step; px > x + step / 2; px -= step) {
    ctx.lineTo(px + notchR, y + h);
    ctx.arc(px, y + h, notchR, 0, Math.PI, true);
  }
  ctx.lineTo(x, y + h);
  // Left edge
  for (let py = y + h - step; py > y + step / 2; py -= step) {
    ctx.lineTo(x, py + notchR);
    ctx.arc(x, py, notchR, Math.PI / 2, -Math.PI / 2, true);
  }
  ctx.closePath();
}

// ── Collage Themes ───────────────────────────────────────

export interface CollageThemeDef {
  id: CollageThemeId;
  name: string;
  description: string;
  swatch: string;
  defaultLayout: ResolvedLayoutId;
  defaultPhotoStyle: ResolvedPhotoStyle;
  defaultTitle: string;
  defaultSubtitle: string;
  accentColor: string;
  inkColor: string;
  brandColor: string;
  paintUnder: (
    ctx: Ctx,
    rand: Rand,
    bg: CollageBgOverride,
    hasBgPhoto?: boolean,
    decor?: CollageDecorLevel,
  ) => void;
  paintOver: (
    ctx: Ctx,
    rand: Rand,
    slots: CollageSlot[],
    decor: CollageDecorLevel,
    title: string,
    subtitle: string,
    dateText: string,
  ) => void;
}

export const COLLAGE_THEMES: CollageThemeDef[] = [
  {
    id: "ocean-waves",
    name: "Ocean Waves",
    description: "Ombak biru, sobekan buku, ubur-ubur, bintang",
    swatch: "linear-gradient(160deg, #355C7D, #64849F 55%, #A7D8F2)",
    defaultLayout: "staggered-3",
    defaultPhotoStyle: "polaroid",
    defaultTitle: "",
    defaultSubtitle: "",
    accentColor: "#2A5677",
    inkColor: "#FFFFFF",
    brandColor: "#EAF4FA",
    paintUnder(ctx, rand, bg, hasBgPhoto, decor) {
      if (hasBgPhoto) {
        // Custom blurred photo already covers the background canvas
      } else if (bg === "theme") {
        const g = ctx.createLinearGradient(0, 0, 0, COLLAGE_H);
        g.addColorStop(0, "#5C7B96");
        g.addColorStop(1, "#6C8CA7");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
        paintPaperGrain(ctx, rand, 2200);
      } else {
        paintCustomBg(ctx, bg, rand);
      }
      if (decor !== "none") {
        drawTornScrap(ctx, -30, 290, 390, 760, 0.02, "#F6F3EC", rand);
        drawTornScrap(ctx, COLLAGE_W - 260, 960, 320, 620, -0.02, "#F6F3EC", rand);
        drawWaveBand(ctx, 20, true, "#2A5478", "#183652");
        drawWaveBand(ctx, COLLAGE_H - 20, false, "#2A5478", "#183652");
      }
    },
    paintOver(ctx, _rand, slots, decor, title, subtitle) {
      if (decor === "full") {
        drawJellyfish(ctx, 340, 250, 1.05);
        drawStickerStar(ctx, 240, 440, 44, "#2A4766", -0.2);
        drawStickerStar(ctx, 376, 480, 52, "#46688A", 0.15);
        drawStickerStar(ctx, 976, 704, 46, "#2A4766", 0.25);
        drawStickerStar(ctx, 904, 818, 36, "#7BA0BF", -0.15);
        drawStickerStar(ctx, 646, 924, 46, "#2A4766", -0.2);
        drawStickerStar(ctx, 730, 1020, 34, "#7BA0BF", 0.2);
        // Cute music listener mascot bottom-left
        ctx.save();
        ctx.translate(320, 1510);
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#18181B";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.ellipse(0, 66, 68, 72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, -18, 72, 54, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Headphones
        ctx.strokeStyle = "#18181B";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(0, -24, 72, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
        ctx.fillStyle = "#D4D4D8";
        ctx.beginPath();
        ctx.ellipse(-68, -16, 20, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Vinyl in paws
        drawVinylRecord(ctx, 18, 58, 44, "#E4E4E7");
        ctx.restore();
      }
      if (title) drawScriptHeadline(ctx, COLLAGE_W / 2, 230, title, "#1E3A5F", "#FFFFFF", -0.02, 74);
      if (subtitle && slots.length > 0) drawQuotePill(ctx, COLLAGE_W / 2, COLLAGE_H - 120, subtitle, "#FFFFFF", "#2A5677", 0, 30);
    },
  },
  {
    id: "indie-always",
    name: "Indie Always",
    description: "Polaroid miring, kucing hitam, gitar, kamera",
    swatch: "linear-gradient(145deg, #F3F3F6, #D4D4DC 60%, #18181B)",
    defaultLayout: "diagonal-4",
    defaultPhotoStyle: "polaroid",
    defaultTitle: "always ♡ forever",
    defaultSubtitle: "Make Memories",
    accentColor: "#18181B",
    inkColor: "#18181B",
    brandColor: "#18181B",
    paintUnder(ctx, rand, bg, hasBgPhoto, decor) {
      if (hasBgPhoto) {
        // Custom blurred photo already covers the background canvas
      } else if (bg === "theme") {
        ctx.fillStyle = "#E4E4E9";
        ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
        ctx.fillStyle = "#F5F5F7";
        ctx.fillRect(0, 0, COLLAGE_W, 380);
        ctx.fillRect(460, 1420, COLLAGE_W - 460, 500);
        paintPaperGrain(ctx, rand, 1200);
      } else {
        paintCustomBg(ctx, bg, rand);
      }
      if (decor !== "none") {
        drawVinylRecord(ctx, 540, 960, 260, "#D4D4D8");
        // Tilted grey felt strip across center
        ctx.save();
        ctx.translate(540, 880);
        ctx.rotate(-0.22);
        ctx.fillStyle = "#A1A1AA";
        ctx.fillRect(-520, -68, 1040, 136);
        ctx.fillStyle = "#18181B";
        ctx.font = `700 108px ${font("serif")}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText('"i love you"', 0, 4);
        ctx.restore();
      }
    },
    paintOver(ctx, _rand, slots, decor, title, subtitle) {
      if (decor === "full") {
        drawBlackCatPeek(ctx, 390, 340, 0.25);
        drawRetroCamera(ctx, 210, 270, -0.05, "#D4D4D8", "#3F3F46");
        drawRetroCamera(ctx, 620, 200, 0.08, "#D4D4D8", "#3F3F46");
        drawRibbonBow(ctx, 880, 236, 56, 0.55, "#18181B");
        drawRibbonBow(ctx, 600, 1245, 50, 0.12, "#F4F4F5");
        // Moon + retro silver camera at bottom
        ctx.save();
        ctx.beginPath();
        ctx.arc(540, 1610, 94, 0, Math.PI * 2);
        ctx.fillStyle = "#D4D4D8";
        ctx.fill();
        ctx.fillStyle = "#A1A1AA";
        ctx.beginPath();
        ctx.arc(510, 1590, 22, 0, Math.PI * 2);
        ctx.arc(572, 1635, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawRetroCamera(ctx, 290, 1785, -0.22, "#D4D4D8", "#18181B");
        // Black stars
        for (const [sx, sy, sr] of [[170, 900, 46], [920, 740, 50], [920, 1355, 52]] as const) {
          ctx.save();
          ctx.translate(sx, sy);
          ctx.fillStyle = "#09090B";
          starPath(ctx, 0, 0, sr, sr * 0.4, 5);
          ctx.fill();
          ctx.restore();
        }
        // Guitar on left
        ctx.save();
        ctx.translate(145, 1200);
        ctx.rotate(0.45);
        ctx.fillStyle = "#111115";
        ctx.beginPath();
        ctx.ellipse(0, 70, 56, 68, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#D4A373";
        ctx.fillRect(-10, -160, 20, 175);
        ctx.fillStyle = "#F4F4F5";
        ctx.fillRect(-18, 45, 36, 48);
        ctx.restore();
      }
      if (title) {
        drawScriptHeadline(ctx, 540, 118, title, "#18181B", "#FFFFFF", 0, 72);
      }
      if (subtitle) {
        drawScriptHeadline(ctx, 790, 1545, subtitle, "#18181B", "#FFFFFF", -0.04, 64);
      }
      void slots;
    },
  },
  {
    id: "vintage-red-string",
    name: "Vintage Archive",
    description: "Kliping koran, kalender retro, pin & benang merah",
    swatch: "linear-gradient(145deg, #EDE6D4, #D9CBB0 60%, #DC2626)",
    defaultLayout: "vintage-mix-4",
    defaultPhotoStyle: "polaroid",
    defaultTitle: "",
    defaultSubtitle: "memories last forever",
    accentColor: "#DC2626",
    inkColor: "#1E1E1E",
    brandColor: "#FFFFFF",
    paintUnder(ctx, rand, bg, hasBgPhoto, decor) {
      if (hasBgPhoto) {
        // Custom blurred photo already covers the background canvas
      } else if (bg === "theme") {
        ctx.fillStyle = "#2F3437";
        ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
        paintPaperGrain(ctx, rand, 1800, "rgba(255,255,255,0.08)", "rgba(0,0,0,0.12)");
      } else {
        paintCustomBg(ctx, bg, rand);
      }
      if (decor !== "none") {
        // Vintage calendar page top-left
        drawTornScrap(ctx, 20, 180, 660, 520, -0.1, "#F5ECD3", rand, false);
        ctx.save();
        ctx.translate(340, 260);
        ctx.rotate(-0.1);
        ctx.fillStyle = "#C93B2B";
        ctx.font = `700 48px ${font("serif")}`;
        ctx.textAlign = "center";
        ctx.fillText("April   1957", 0, 0);
        ctx.restore();
        // Newsprint column & receipt behind center
        drawTornScrap(ctx, 230, 310, 780, 1460, 0.01, "#ECE6D4", rand, true);
        drawTornScrap(ctx, 480, 440, 520, 440, 0.01, "#F7F4EC", rand, false);
        ctx.save();
        ctx.fillStyle = "#1D4ED8";
        ctx.font = `700 54px ${font("serif")}`;
        ctx.fillText("Thank You!", 590, 680);
        ctx.restore();
        // Masthead clipping
        ctx.save();
        ctx.translate(820, 355);
        ctx.rotate(0.05);
        ctx.fillStyle = "#18181B";
        ctx.font = `700 72px ${font("serif")}`;
        ctx.textAlign = "center";
        ctx.fillText("Times", 0, 0);
        ctx.restore();
      }
    },
    paintOver(ctx, _rand, slots, decor, title, subtitle) {
      if (decor !== "none") {
        // Red yarn string connecting corner pushpins cleanly along edges
        const pins = slots.map((s, idx) => ({
          x: s.cx + (idx % 2 === 0 ? s.w * 0.32 : -s.w * 0.32),
          y: s.cy - s.h * 0.44,
        }));
        if (pins.length > 1) {
          ctx.save();
          ctx.strokeStyle = "#B91C1C";
          ctx.lineWidth = 10;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.shadowColor = "rgba(0,0,0,0.3)";
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(pins[0].x, pins[0].y);
          for (const p of pins.slice(1)) ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.restore();
        }
        for (const p of pins) drawPushpin(ctx, p.x, p.y);
      }

      if (decor === "full") {
        drawRetroCamera(ctx, 240, 740, -0.22, "#D6D3D1", "#78350F");
      }
      if (title) drawScriptHeadline(ctx, COLLAGE_W / 2, 118, title, "#FAF5E8", "#18181B", -0.02, 72);
      if (subtitle) {
        drawQuotePill(ctx, 180, 1460, subtitle, "#F5EFE6", "#B91C1C", -0.06, 26);
      }
    },
  },
  {
    id: "picnic-berry",
    name: "Picnic Berry",
    description: "Taman hijau cerah, stroberi, pita gingham, semanggi",
    swatch: "linear-gradient(150deg, #4D7C0F, #84CC16 55%, #DC2626)",
    defaultLayout: "picnic-3",
    defaultPhotoStyle: "stamp",
    defaultTitle: "I'm so pretty",
    defaultSubtitle: "Falling in Love",
    accentColor: "#B91C1C",
    inkColor: "#FFFFFF",
    brandColor: "#ECFCCB",
    paintUnder(ctx, rand, bg, hasBgPhoto) {
      if (hasBgPhoto) {
        // Custom blurred photo already covers the background canvas
      } else if (bg === "theme") {
        const g = ctx.createLinearGradient(0, 0, 0, COLLAGE_H);
        g.addColorStop(0, "#3F6212");
        g.addColorStop(0.5, "#65A30D");
        g.addColorStop(1, "#4D7C0F");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
        // Sunlit garden foliage bokeh
        for (let i = 0; i < 95; i++) {
          ctx.fillStyle = rand() > 0.45 ? "rgba(217, 249, 157, 0.24)" : "rgba(20, 83, 45, 0.25)";
          ctx.beginPath();
          ctx.arc(rand() * COLLAGE_W, rand() * COLLAGE_H, 22 + rand() * 68, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        paintCustomBg(ctx, bg, rand);
      }
    },
    paintOver(ctx, _rand, slots, decor, title, subtitle) {
      if (decor === "full") {
        // Red glossy sewing buttons top-left
        for (const [bx, by, br] of [[96, 165, 58], [160, 130, 26], [64, 240, 32]] as const) {
          ctx.save();
          ctx.fillStyle = "#B91C1C";
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#EF4444";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(bx, by, br * 0.72, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#7F1D1D";
          for (const [hx, hy] of [[-br*0.2,-br*0.2],[br*0.2,-br*0.2],[-br*0.2,br*0.2],[br*0.2,br*0.2]]) {
            ctx.beginPath();
            ctx.arc(bx + hx, by + hy, br * 0.1, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        drawRibbonBow(ctx, 108, 634, 48, -0.05, "#B91C1C");
        drawRibbonBow(ctx, 114, 1356, 44, -0.18, "#DC2626");
        // Lucky clovers
        for (const [cx, cy, cr] of [[372, 1066, 28], [442, 1152, 34]] as const) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.fillStyle = "#A3E635";
          for (let k = 0; k < 4; k++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath();
            ctx.arc(0, -cr * 0.65, cr * 0.55, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        // Strawberry & jam toast doodle
        drawTornScrap(ctx, 28, 860, 150, 185, -0.1, "#FAF9F6", _rand, true);
        // Cake bottom-left
        ctx.save();
        ctx.translate(105, 1730);
        ctx.fillStyle = "#991B1B";
        ctx.beginPath();
        ctx.ellipse(0, 32, 62, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-62, -16, 124, 48);
        ctx.fillStyle = "#FFF7ED";
        ctx.beginPath();
        ctx.ellipse(0, -16, 62, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#DC2626";
        ctx.beginPath();
        ctx.arc(0, -28, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (title) drawQuotePill(ctx, 840, 822, title, "#881337", "#FFF1F2", 0, 30);
      if (subtitle) {
        ctx.save();
        ctx.fillStyle = "#7F1D1D";
        drawRoundedRectPath(ctx, 470, 1730, 380, 96, 14);
        ctx.fill();
        ctx.fillStyle = "#FFF1F2";
        ctx.font = `600 36px ${font("serif")}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(subtitle, 660, 1778);
        ctx.restore();
      }
      void slots;
    },
  },
  {
    id: "cyber-dream",
    name: "Cyber Dream",
    description: "Grid Y2K pastel, kupu-kupu, bintang chrome",
    swatch: "linear-gradient(135deg, #C7D2FE, #FBCFE8 55%, #A5F3FC)",
    defaultLayout: "diagonal-4",
    defaultPhotoStyle: "taped",
    defaultTitle: "Y2K DREAM",
    defaultSubtitle: "★ BESTIES ★",
    accentColor: "#6366F1",
    inkColor: "#312E81",
    brandColor: "#312E81",
    paintUnder(ctx, rand, bg, hasBgPhoto, decor) {
      if (hasBgPhoto) {
        // Custom blurred photo already covers the background canvas
      } else if (bg === "theme") {
        const g = ctx.createLinearGradient(0, 0, COLLAGE_W, COLLAGE_H);
        g.addColorStop(0, "#E0E7FF");
        g.addColorStop(0.5, "#FCE7F3");
        g.addColorStop(1, "#CFFAFE");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
      } else {
        paintCustomBg(ctx, bg, rand);
      }
      if (decor !== "none") {
        ctx.strokeStyle = "rgba(99, 102, 241, 0.2)";
        ctx.lineWidth = 2;
        for (let x = 0; x < COLLAGE_W; x += 54) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, COLLAGE_H);
          ctx.stroke();
        }
        for (let y = 0; y < COLLAGE_H; y += 54) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(COLLAGE_W, y);
          ctx.stroke();
        }
      }
    },
    paintOver(ctx, rand, _slots, decor, title, subtitle) {
      if (decor === "full") {
        for (const [cx, cy, sz] of [[150, 260, 48], [920, 320, 44], [140, 1650, 52], [930, 1620, 42]] as const) {
          drawSparkle(ctx, cx, cy, sz, "#FFFFFF");
          drawSparkle(ctx, cx, cy, sz * 0.72, "#818CF8");
        }
        drawRibbonBow(ctx, 880, 1480, 52, 0.2, "#F472B6");
        for (let i = 0; i < 8; i++) {
          drawSparkle(ctx, 80 + rand() * (COLLAGE_W - 160), 220 + rand() * (COLLAGE_H - 420), 16 + rand() * 14, "#FFFFFF");
        }
      }
      if (title) drawScriptHeadline(ctx, COLLAGE_W / 2, 130, title, "#4338CA", "#FFFFFF", -0.02, 78);
      if (subtitle) drawQuotePill(ctx, COLLAGE_W / 2, COLLAGE_H - 130, subtitle, "#FFFFFF", "#4F46E5", 0, 30);
    },
  },
  {
    id: "cafe-journal",
    name: "Café Journal",
    description: "Kertas linen krem, noda kopi, catatan harian",
    swatch: "linear-gradient(145deg, #FBF6ED, #E6D2B5 65%, #78350F)",
    defaultLayout: "staggered-3",
    defaultPhotoStyle: "taped",
    defaultTitle: "Coffee & Us",
    defaultSubtitle: "Latte Time",
    accentColor: "#92400E",
    inkColor: "#451A03",
    brandColor: "#451A03",
    paintUnder(ctx, rand, bg, hasBgPhoto, decor) {
      if (hasBgPhoto) {
        // Custom blurred photo already covers the background canvas
      } else if (bg === "theme") {
        ctx.fillStyle = "#FBF5EA";
        ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
        paintPaperGrain(ctx, rand, 1800, "rgba(255,255,255,0.2)", "rgba(120,53,15,0.06)");
      } else {
        paintCustomBg(ctx, bg, rand);
      }
      if (decor !== "none") {
        // Subtle coffee ring stains
        for (const [rx, ry, rr] of [[240, 420, 110], [820, 1480, 130]] as const) {
          ctx.strokeStyle = "rgba(146, 64, 14, 0.14)";
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.arc(rx, ry, rr, 0, Math.PI * 2);
          ctx.stroke();
        }
        drawTornScrap(ctx, 40, 1280, 340, 460, -0.04, "#EFE4D1", rand, true);
      }
    },
    paintOver(ctx, _rand, _slots, decor, title, subtitle) {
      if (decor === "full") {
        drawStickerStar(ctx, 880, 310, 38, "#D97706", 0.2);
        drawStickerStar(ctx, 210, 1520, 42, "#92400E", -0.15);
      }
      if (title) drawScriptHeadline(ctx, COLLAGE_W / 2, 130, title, "#78350F", "#FFFDF8", -0.02, 76);
      if (subtitle) drawQuotePill(ctx, 830, COLLAGE_H - 135, subtitle, "#78350F", "#FEF3C7", -0.05, 28);
    },
  },
  {
    id: "midnight-stardust",
    name: "Midnight Stars",
    description: "Langit malam berbintang, bulan emas, rasi bintang",
    swatch: "linear-gradient(155deg, #0F172A, #312E81 65%, #FDE047)",
    defaultLayout: "hero-4",
    defaultPhotoStyle: "polaroid",
    defaultTitle: "Starry Night",
    defaultSubtitle: "Dream On",
    accentColor: "#FACC15",
    inkColor: "#FEF9C3",
    brandColor: "#E0E7FF",
    paintUnder(ctx, rand, bg, hasBgPhoto, decor) {
      if (hasBgPhoto) {
        // Custom blurred photo already covers the background canvas
      } else if (bg === "theme") {
        const g = ctx.createLinearGradient(0, 0, 0, COLLAGE_H);
        g.addColorStop(0, "#0F172A");
        g.addColorStop(0.55, "#1E1B4B");
        g.addColorStop(1, "#312E81");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
      } else {
        paintCustomBg(ctx, bg, rand);
      }
      if (decor !== "none") {
        for (let i = 0; i < 120; i++) {
          ctx.fillStyle = `rgba(254, 240, 138, ${0.25 + rand() * 0.7})`;
          ctx.beginPath();
          ctx.arc(rand() * COLLAGE_W, rand() * COLLAGE_H, 1.5 + rand() * 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    paintOver(ctx, _rand, _slots, decor, title, subtitle) {
      if (decor === "full") {
        // Golden crescent moon
        ctx.save();
        ctx.fillStyle = "#FDE047";
        ctx.beginPath();
        ctx.arc(890, 220, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1E1B4B";
        ctx.beginPath();
        ctx.arc(918, 206, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawSparkle(ctx, 160, 260, 44, "#FDE047");
        drawSparkle(ctx, 180, 1640, 38, "#93C5FD");
        drawSparkle(ctx, 910, 1620, 42, "#FDE047");
      }
      if (title) drawScriptHeadline(ctx, 470, 150, title, "#FEF08A", "#1E1B4B", -0.02, 78);
      if (subtitle) drawQuotePill(ctx, COLLAGE_W / 2, COLLAGE_H - 130, subtitle, "#FEF08A", "#1E1B4B", 0, 28);
    },
  },
  {
    id: "kawaii-scrapbook",
    name: "Kawaii Diary",
    description: "Gingham pastel, stiker hati, pita manis",
    swatch: "repeating-linear-gradient(45deg, #FFE4EE 0 12px, #FFF5F8 12px 24px)",
    defaultLayout: "hero-4",
    defaultPhotoStyle: "taped",
    defaultTitle: "Cute Moments",
    defaultSubtitle: "xoxo ♡",
    accentColor: "#EC4899",
    inkColor: "#9D174D",
    brandColor: "#9D174D",
    paintUnder(ctx, rand, bg, hasBgPhoto) {
      if (hasBgPhoto) {
        // Custom blurred photo already covers the background canvas
      } else if (bg === "theme") {
        ctx.fillStyle = "#FFF4F8";
        ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
        ctx.fillStyle = "rgba(244, 114, 182, 0.16)";
        for (let x = 0; x < COLLAGE_W; x += 64) ctx.fillRect(x, 0, 32, COLLAGE_H);
        for (let y = 0; y < COLLAGE_H; y += 64) ctx.fillRect(0, y, COLLAGE_W, 32);
      } else {
        paintCustomBg(ctx, bg, rand);
      }
    },
    paintOver(ctx, rand, _slots, decor, title, subtitle) {
      if (decor === "full") {
        drawRibbonBow(ctx, 150, 250, 52, -0.2, "#F472B6");
        drawRibbonBow(ctx, 930, 1610, 52, 0.18, "#FB7185");
        for (let i = 0; i < 8; i++) {
          ctx.save();
          ctx.translate(100 + rand() * (COLLAGE_W - 200), 220 + rand() * (COLLAGE_H - 420));
          ctx.fillStyle = rand() > 0.5 ? "rgba(244, 114, 182, 0.55)" : "rgba(255, 255, 255, 0.9)";
          heartPath(ctx, 0, -14, 24);
          ctx.fill();
          ctx.restore();
        }
      }
      if (title) drawScriptHeadline(ctx, COLLAGE_W / 2, 140, title, "#DB2777", "#FFFFFF", -0.02, 76);
      if (subtitle) drawQuotePill(ctx, COLLAGE_W / 2, COLLAGE_H - 130, subtitle, "#FFFFFF", "#DB2777", 0, 30);
    },
  },
  {
    id: "chat-stamp",
    name: "Story Chat",
    description: "Perangko putih, klip hijau, gelembung chat",
    swatch: "linear-gradient(155deg, #D9F99D, #65A30D 55%, #FFFFFF)",
    defaultLayout: "stamp-duo",
    defaultPhotoStyle: "white-stamp",
    defaultTitle: "",
    defaultSubtitle: "( ^◡^ )",
    accentColor: "#65A30D",
    inkColor: "#FFFFFF",
    brandColor: "#FFFFFF",
    paintUnder(ctx, rand, bg, hasBgPhoto, decor) {
      if (hasBgPhoto) {
        // Blurred photo background already spans the canvas
      } else if (bg === "theme") {
        const g = ctx.createLinearGradient(0, 0, COLLAGE_W, COLLAGE_H);
        g.addColorStop(0, "#E4F2DA");
        g.addColorStop(0.5, "#B7DC9D");
        g.addColorStop(1, "#70A15A");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
        for (let i = 0; i < 65; i++) {
          ctx.fillStyle = rand() > 0.45 ? "rgba(255, 255, 255, 0.28)" : "rgba(54, 83, 20, 0.2)";
          ctx.beginPath();
          ctx.arc(rand() * COLLAGE_W, rand() * COLLAGE_H, 26 + rand() * 72, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        paintCustomBg(ctx, bg, rand);
      }
      if (decor !== "none") {
        // Window frame silhouettes behind the floating stamps
        ctx.save();
        ctx.strokeStyle = "rgba(20, 38, 22, 0.55)";
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.moveTo(0, 520);
        ctx.lineTo(COLLAGE_W, 690);
        ctx.moveTo(0, 1260);
        ctx.lineTo(COLLAGE_W, 1420);
        ctx.moveTo(310, 0);
        ctx.lineTo(430, COLLAGE_H);
        ctx.stroke();
        ctx.restore();
      }
    },
    paintOver(ctx, _rand, slots, decor, title, subtitle) {
      // Top binder clip anchored on the first stamp
      if (decor !== "none" && slots[0]) {
        drawBinderClip(ctx, slots[0].cx + 20, slots[0].cy - slots[0].h / 2 - 22, slots[0].rot, "#65A30D");
      }
      if (decor === "full") {
        // Corner leafy bush silhouettes
        for (const [lx, ly, lr] of [[120, 60, 110], [270, 50, 125], [430, 30, 100], [980, 1340, 115], [120, 1740, 115]] as const) {
          ctx.fillStyle = "rgba(77, 124, 15, 0.82)";
          ctx.beginPath();
          ctx.arc(lx, ly, lr, 0, Math.PI * 2);
          ctx.fill();
        }
        drawGooglyEyes(ctx, 415, 345, 0.95, -0.04);
        drawClover(ctx, 495, 620, 44, -0.08);
        drawOrangeSlice(ctx, 905, 825, 56, 0.14);
        drawOrangeSlice(ctx, 830, 860, 62, -0.2);
        drawStickerStar(ctx, 972, 110, 32, "#FACC15", 0.2, "#FEF08A");
        drawStickerStar(ctx, 765, 945, 30, "#FACC15", -0.15, "#FEF08A");
        drawStickerStar(ctx, 145, 1160, 28, "#FACC15", 0.12, "#FEF08A");
      }
      if (title) {
        drawScriptHeadline(ctx, COLLAGE_W / 2, 135, title, "#FFFFFF", "rgba(20, 83, 45, 0.72)", -0.02, 74);
      }
      if (subtitle) {
        drawQuotePill(ctx, COLLAGE_W - 175, COLLAGE_H - 355, subtitle, "#FDBA74", "#E11D48", 0, 30);
      }
    },
  },
  {
    id: "garden-poetry",
    name: "Garden Poetry",
    description: "Taman hijau cerah, bunga putih & skrip puitis",
    swatch: "linear-gradient(160deg, #84CC16, #3F6212 60%, #ECFCCB)",
    defaultLayout: "garden-circle",
    defaultPhotoStyle: "thin-white",
    defaultTitle: "Beautiful",
    defaultSubtitle: "Your smile, your eyes",
    accentColor: "#65A30D",
    inkColor: "#FFFFFF",
    brandColor: "#FFFFFF",
    paintUnder(ctx, rand, bg, hasBgPhoto) {
      if (hasBgPhoto) {
        // Blurred photo background spans the full canvas
      } else if (bg === "theme") {
        const g = ctx.createLinearGradient(0, 0, 0, COLLAGE_H);
        g.addColorStop(0, "#65A30D");
        g.addColorStop(0.45, "#4D7C0F");
        g.addColorStop(1, "#1A2E05");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
        for (let i = 0; i < 110; i++) {
          ctx.fillStyle = rand() > 0.4 ? "rgba(236, 252, 203, 0.22)" : "rgba(20, 83, 45, 0.28)";
          ctx.beginPath();
          ctx.arc(rand() * COLLAGE_W, rand() * COLLAGE_H, 24 + rand() * 76, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        paintCustomBg(ctx, bg, rand);
      }
    },
    paintOver(ctx, _rand, _slots, decor, title, subtitle) {
      if (decor === "full") {
        drawWhiteDaisy(ctx, 180, 150, 74, 0.2, 8);
        drawWhiteDaisy(ctx, 880, 360, 86, -0.15, 7);
        drawWhiteTulip(ctx, 860, 770, 0.95, 0.14);
        drawWhiteDaisy(ctx, 165, 1080, 72, 0.3, 10);
        drawWhiteTulip(ctx, 415, 1640, 1.15, -0.2);
        drawWhiteTulip(ctx, 175, 1715, 1.05, 0.22);
        drawWhiteTulip(ctx, 975, 1705, 0.95, -0.1);
        ctx.save();
        ctx.font = `italic 400 24px ${font("serif")}`;
        ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
        ctx.shadowColor = "rgba(15, 23, 42, 0.45)";
        ctx.shadowBlur = 8;
        ctx.fillText("morning dew", 285, 1065);
        ctx.fillText("pretty flower", 715, 675);
        ctx.restore();
      }
      if (title) {
        drawScriptHeadline(ctx, 575, 128, title, "#FFFFFF", "rgba(20, 83, 45, 0.36)", 0, 78);
        drawScriptHeadline(ctx, 410, 1675, title, "#FFFFFF", "rgba(20, 83, 45, 0.42)", -0.02, 102);
      }
      if (subtitle) {
        ctx.save();
        ctx.font = `italic 600 50px ${font("serif")}`;
        ctx.fillStyle = "#FFFFFF";
        ctx.shadowColor = "rgba(15, 23, 42, 0.48)";
        ctx.shadowBlur = 14;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(subtitle, 370, 1775);
        ctx.restore();
      }
    },
  },
  {
    id: "daisy-editorial",
    name: "Daisy Editorial",
    description: "Tag catatan kata, aster putih, pita & stroberi",
    swatch: "linear-gradient(150deg, #65A30D, #A3E635 55%, #FFF1F2)",
    defaultLayout: "picnic-3",
    defaultPhotoStyle: "thin-white",
    defaultTitle: "Pocket Sized",
    defaultSubtitle: "can i be yours?",
    accentColor: "#E11D48",
    inkColor: "#FFFFFF",
    brandColor: "#FFFFFF",
    paintUnder(ctx, rand, bg, hasBgPhoto) {
      if (hasBgPhoto) {
        // Custom blurred photo already drawn
      } else if (bg === "theme") {
        const g = ctx.createLinearGradient(0, 0, COLLAGE_W, COLLAGE_H);
        g.addColorStop(0, "#4D7C0F");
        g.addColorStop(0.55, "#84CC16");
        g.addColorStop(1, "#365314");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
        for (let i = 0; i < 85; i++) {
          ctx.fillStyle = rand() > 0.5 ? "rgba(254, 249, 195, 0.2)" : "rgba(20, 83, 45, 0.3)";
          ctx.beginPath();
          ctx.arc(rand() * COLLAGE_W, rand() * COLLAGE_H, 24 + rand() * 68, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        paintCustomBg(ctx, bg, rand);
      }
    },
    paintOver(ctx, _rand, _slots, decor, title, subtitle) {
      if (decor === "full") {
        drawRibbonBow(ctx, 118, 255, 62, -0.08, "#FCE7F3");
        drawStrawberryBasket(ctx, 778, 690, 1.32, 0);
        drawWhiteDaisy(ctx, 825, 1410, 48, 0.15, 8);
        drawWhiteDaisy(ctx, 215, 1655, 44, -0.2, 8);
        drawWhiteDaisy(ctx, 975, 1345, 22, 0.1, 8);
        drawWhiteDaisy(ctx, 165, 515, 18, 0.2, 8);
        // Delicate white callout pointer labels
        drawCalloutTag(ctx, 585, 445, 635, 515, "the beauty");
        drawCalloutTag(ctx, 270, 560, 220, 625, "cute");
        drawCalloutTag(ctx, 488, 995, 535, 1085, "daisies!");
        drawCalloutTag(ctx, 245, 1495, 210, 1575, "pretty");
        drawCalloutTag(ctx, 920, 1445, 955, 1520, "ink - love");
        // Small pink accent hearts
        for (const [hx, hy] of [[365, 985], [532, 1618]] as const) {
          ctx.save();
          ctx.translate(hx, hy);
          ctx.fillStyle = "#FDA4AF";
          heartPath(ctx, 0, -10, 18);
          ctx.fill();
          ctx.restore();
        }
      }
      if (subtitle) {
        drawScriptHeadline(ctx, 855, 910, subtitle, "#FFFFFF", "rgba(20, 83, 45, 0.36)", -0.04, 52);
      }
      if (title) {
        drawScriptHeadline(ctx, 540, 1685, title, "#FFFFFF", "rgba(15, 23, 42, 0.35)", -0.02, 92);
      }
    },
  },
];

const THEME_MAP = Object.fromEntries(COLLAGE_THEMES.map((t) => [t.id, t])) as Record<
  CollageThemeId,
  CollageThemeDef
>;

export function getCollageTheme(id: CollageThemeId): CollageThemeDef {
  return THEME_MAP[id] ?? COLLAGE_THEMES[0];
}

export interface ResolvedCollageSlot extends CollageSlot {
  index: number;
  hidden: boolean;
  scale: number;
}

export function getResolvedCollageSlots(
  customization: Pick<
    StripCustomization,
    "collageThemeId" | "collageLayoutId" | "collageSlotOverrides"
  >,
): ResolvedCollageSlot[] {
  const theme = getCollageTheme(customization.collageThemeId);
  const layoutId: ResolvedLayoutId =
    customization.collageLayoutId === "theme-default"
      ? theme.defaultLayout
      : customization.collageLayoutId;
  const layout = LAYOUT_MAP[layoutId] ?? COLLAGE_LAYOUTS[0];

  return layout.slots.map((base, index) => {
    const ov = customization.collageSlotOverrides?.[index];
    const scale = Math.min(1.7, Math.max(0.45, ov?.scale ?? 1));
    const cx = Math.min(COLLAGE_W - 40, Math.max(40, base.cx + (ov?.dx ?? 0)));
    const cy = Math.min(COLLAGE_H - 40, Math.max(40, base.cy + (ov?.dy ?? 0)));
    const w = Math.round(base.w * scale);
    const h = Math.round(base.h * scale);
    const rot = base.rot + (ov?.dRot ?? 0);
    const shape =
      ov?.shape && ov.shape !== "default" ? ov.shape : (base.shape ?? "rect");
    return {
      index,
      cx,
      cy,
      w,
      h,
      rot,
      shape,
      hidden: Boolean(ov?.hidden),
      scale,
    };
  });
}

// ── Photo Slot Renderer ──────────────────────────────────

function drawStyledPhotoSlot(
  ctx: Ctx,
  slot: CollageSlot,
  style: ResolvedPhotoStyle,
  img: HTMLImageElement | null,
  slotIndex: number,
  filterCss: string,
  overlayColor: string | undefined,
  overlayBlend: GlobalCompositeOperation | undefined,
  vignetteStrength: number | undefined,
  accentColor: string,
) {
  const { cx, cy, w, h, rot, shape = "rect" } = slot;
  const isCircle = shape === "circle";
  const r = Math.min(w, h) / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // Outer card / border depending on style & shape
  if (isCircle) {
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.28)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    if (style === "white-stamp" || style === "stamp") {
      ctx.fillStyle = style === "stamp" ? accentColor : "#FFFFFF";
      const outerR = r + 18;
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = "transparent";
      const notchCount = 24;
      for (let i = 0; i < notchCount; i++) {
        const a = (Math.PI * 2 * i) / notchCount;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (outerR - 2), Math.sin(a) * (outerR - 2), 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style !== "clean") {
      const borderW = style === "thin-white" ? 6 : 12;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(0, 0, r + borderW, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (style === "polaroid") {
    const padX = Math.round(w * 0.08);
    const padTop = Math.round(w * 0.08);
    const padBot = Math.round(h * 0.22);
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.28)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-w / 2 - padX, -h / 2 - padTop, w + padX * 2, h + padTop + padBot);
    ctx.restore();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.12)";
    ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2 - padX, -h / 2 - padTop, w + padX * 2, h + padTop + padBot);
  } else if (style === "stamp" || style === "white-stamp") {
    const pad = style === "white-stamp" ? 26 : 22;
    const sw = w + pad * 2;
    const sh = h + pad * 2;
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.28)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = style === "white-stamp" ? "#FFFFFF" : accentColor;
    drawScallopedMatPath(ctx, -sw / 2, -sh / 2, sw, sh, 9, 28);
    ctx.fill();
    ctx.restore();
  } else if (style === "thin-white") {
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.26)";
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10);
    ctx.restore();
  } else if (style === "taped") {
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.25)";
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20);
    ctx.restore();
  } else {
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.26)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = "#FFFFFF";
    drawRoundedRectPath(ctx, -w / 2, -h / 2, w, h, 18);
    ctx.fill();
    ctx.restore();
  }

  // Photo aperture
  ctx.save();
  if (isCircle) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
  } else if (style === "clean") {
    drawRoundedRectPath(ctx, -w / 2, -h / 2, w, h, 18);
  } else {
    ctx.beginPath();
    ctx.rect(-w / 2, -h / 2, w, h);
  }
  ctx.clip();

  if (img) {
    if ("filter" in ctx) ctx.filter = filterCss;
    drawImageCover(ctx, img, -w / 2, -h / 2, w, h);
    if ("filter" in ctx) ctx.filter = "none";

    if (overlayColor) {
      ctx.save();
      ctx.globalCompositeOperation = overlayBlend ?? "soft-light";
      ctx.fillStyle = overlayColor;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }
    if (vignetteStrength && vignetteStrength > 0) {
      const vgR = Math.hypot(w / 2, h / 2);
      const vg = ctx.createRadialGradient(0, 0, vgR * 0.45, 0, 0, vgR);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, `rgba(0,0,0,${vignetteStrength})`);
      ctx.fillStyle = vg;
      ctx.fillRect(-w / 2, -h / 2, w, h);
    }
  } else {
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = "#64748B";
    ctx.font = `600 28px ${font("sans")}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`Foto ${slotIndex + 1}`, 0, 0);
  }
  ctx.restore();

  if (style === "taped" && !isCircle) {
    drawTapeStrip(ctx, -w / 2 + 24, -h / 2 + 4, 128, -0.45, "rgba(253, 230, 138, 0.82)");
    drawTapeStrip(ctx, w / 2 - 24, h / 2 - 4, 128, -0.42, "rgba(253, 230, 138, 0.82)");
  }

  ctx.restore();
}

// ── Main Collage Render Entry ────────────────────────────

export async function renderCollage(
  shots: (CapturedShot | null)[],
  customization: StripCustomization,
): Promise<HTMLCanvasElement> {
  const theme = getCollageTheme(customization.collageThemeId);
  const photoStyle: ResolvedPhotoStyle =
    customization.collagePhotoStyle === "theme-default"
      ? theme.defaultPhotoStyle
      : customization.collagePhotoStyle;
  const filter = FILTER_MAP[customization.filterId];
  const resolvedSlots = getResolvedCollageSlots(customization);
  const visibleSlots = resolvedSlots.filter((slot) => !slot.hidden);

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement("canvas");
  canvas.width = COLLAGE_W;
  canvas.height = COLLAGE_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not initialize 2D canvas context.");

  const validShots = shots.filter((s): s is CapturedShot => Boolean(s));
  const bgSourceUrl =
    customization.collageBgImage ??
    (customization.collageUseShotAsBg ? (validShots[0]?.dataUrl ?? null) : null);
  const bgImg = bgSourceUrl ? await loadImage(bgSourceUrl).catch(() => null) : null;

  if (bgImg) {
    ctx.save();
    if ("filter" in ctx) ctx.filter = "blur(12px) brightness(0.92) saturate(1.06)";
    drawImageCover(ctx, bgImg, -28, -28, COLLAGE_W + 56, COLLAGE_H + 56);
    if ("filter" in ctx) ctx.filter = "none";
    ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
    ctx.fillRect(0, 0, COLLAGE_W, COLLAGE_H);
    ctx.restore();
  }

  const seed = theme.id.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 13);
  const rand = mulberry32(seed);

  theme.paintUnder(ctx, rand, customization.collageBgOverride, Boolean(bgImg), customization.collageDecor);

  // Resolve available non-null shots & apply per-slot override or custom order
  const order = customization.collagePhotoOrder.length ? customization.collagePhotoOrder : [0, 1, 2, 3];
  const loadedImages = await Promise.all(
    visibleSlots.map(async (slot) => {
      if (validShots.length === 0) return null;
      const ov = customization.collageSlotOverrides?.[slot.index];
      const overrideShot = ov?.shotIndex !== undefined ? shots[ov.shotIndex] : null;
      const mappedIdx = order[slot.index % order.length] ?? slot.index;
      const picked = overrideShot ?? shots[mappedIdx] ?? validShots[slot.index % validShots.length];
      return picked ? loadImage(picked.dataUrl) : null;
    }),
  );

  visibleSlots.forEach((slot, idx) => {
    drawStyledPhotoSlot(
      ctx,
      slot,
      photoStyle,
      loadedImages[idx],
      slot.index,
      filter.cssFilter,
      filter.overlayColor,
      filter.overlayBlend,
      filter.vignetteStrength,
      theme.accentColor,
    );
  });

  const resolvedTitle = customization.collageShowTitle
    ? customization.collageTitle.trim() || theme.defaultTitle
    : "";
  const resolvedSubtitle = customization.collageShowSubtitle
    ? customization.collageSubtitle.trim() || theme.defaultSubtitle
    : "";
  theme.paintOver(
    ctx,
    mulberry32(seed + 7),
    visibleSlots,
    customization.collageDecor,
    resolvedTitle,
    resolvedSubtitle,
    customization.dateText,
  );

  if (customization.collageShowChat) {
    drawChatBubbles(
      ctx,
      customization.collageChat1.trim() || "hari ini aku pake outfit favorit / cantik kan",
      customization.collageChat2.trim() || "selain pemandangannya yang cantik, hasilnya juga gemes ^^",
      customization.collageChatPos1,
      customization.collageChatPos2,
    );
  }

  if (customization.showDate && customization.dateText.trim()) {
    drawQuotePill(ctx, 154, COLLAGE_H - 94, customization.dateText.trim(), "rgba(255,255,255,0.92)", "#1E293B", -0.04, 24);
  }

  // Permanent small copyright
  ctx.save();
  ctx.fillStyle = bgImg
    ? "#FFFFFF"
    : customization.collageBgOverride === "theme"
      ? theme.brandColor
      : customization.collageBgOverride === "midnight" || customization.collageBgOverride === "ocean"
        ? "#F8FAFC"
        : "#1E293B";
  if (bgImg) {
    ctx.shadowColor = "rgba(15, 23, 42, 0.55)";
    ctx.shadowBlur = 8;
  }
  ctx.globalAlpha = bgImg ? 0.85 : 0.65;
  ctx.font = `500 18px ${font("sans")}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("photobooth by wynnsea", COLLAGE_W / 2, COLLAGE_H - 34);
  ctx.restore();

  return canvas;
}
