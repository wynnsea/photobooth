import type { PosterThemeId } from "../types/photobooth";
import { heartPath, starPath } from "./character-art";
import { drawRoundedRectPath, fitSingleLine, getDisplayFontFamily } from "./canvas-renderer";

/**
 * Poster mode: two photo strips combined on one themed, busy "zine" poster.
 * Output is A-series portrait (1:√2) so it prints cleanly.
 */

export const POSTER_W = 1654;
export const POSTER_H = 2339;

type Ctx = CanvasRenderingContext2D;
type Rand = () => number;

export interface PlacedStrip {
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
}

export interface PosterTextOptions {
  title: string;
  dateText: string;
  showDate: boolean;
  showBrandMark: boolean;
}

interface PosterThemeDef {
  id: PosterThemeId;
  name: string;
  description: string;
  /** CSS background for the picker swatch. */
  swatch: string;
  defaultTitle: string;
  /** Background + decorations underneath the strips. */
  paintUnder: (ctx: Ctx, rand: Rand) => void;
  /** Decorations on top of the strips (tape, scribbles, pins…). */
  paintOver: (ctx: Ctx, rand: Rand, strips: PlacedStrip[]) => void;
  /** How the two strips sit on the poster (default: soft drop shadow). */
  stripStyle?: "brutal" | "glass";
  title: {
    font: "rounded" | "serif" | "sans";
    /** Solid box behind the title with a hard offset shadow (neo-brutalism). */
    box?: { fill: string; border: string; shadow: string };
    color: string | ((ctx: Ctx, y: number, size: number) => CanvasGradient);
    outline?: string;
    glow?: string;
    rotation: number;
  };
  /** Colour for the small date badges. */
  inkColor: string;
  /** Colour for the brand line at the very bottom (defaults to inkColor). */
  brandColor?: string;
  stripShadow: string;
}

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

function fontFamily(kind: "rounded" | "serif" | "sans"): string {
  if (kind === "rounded") return getDisplayFontFamily();
  const root = typeof document !== "undefined" ? getComputedStyle(document.documentElement) : null;
  if (kind === "serif") {
    const v = root?.getPropertyValue("--font-young-serif").trim();
    return v ? `${v}, Georgia, serif` : "Georgia, serif";
  }
  const v = root?.getPropertyValue("--font-inter-tight").trim();
  return v ? `${v}, system-ui, sans-serif` : "system-ui, sans-serif";
}

function tornRect(ctx: Ctx, x: number, y: number, w: number, h: number, rand: Rand, jag = 14) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let px = x; px <= x + w; px += 18) ctx.lineTo(px, y + (rand() - 0.5) * jag);
  ctx.lineTo(x + w, y + h);
  for (let px = x + w; px >= x; px -= 18) ctx.lineTo(px, y + h + (rand() - 0.5) * jag);
  ctx.closePath();
}

function tape(ctx: Ctx, cx: number, cy: number, w: number, rot: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  const h = w * 0.32;
  ctx.moveTo(-w / 2, -h / 2);
  for (let i = 0; i <= 6; i++) ctx.lineTo(-w / 2 + (w / 6) * i, -h / 2 + (i % 2 ? 3 : -3));
  ctx.lineTo(w / 2, h / 2);
  for (let i = 6; i >= 0; i--) ctx.lineTo(-w / 2 + (w / 6) * i, h / 2 + (i % 2 ? -3 : 3));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function wobblyStar(ctx: Ctx, cx: number, cy: number, r: number, color: string, rand: Rand, width = 6) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) {
    const a = -Math.PI / 2 + ((Math.PI * 4) / 5) * i;
    const jitter = 1 + (rand() - 0.5) * 0.18;
    const px = cx + Math.cos(a) * r * jitter;
    const py = cy + Math.sin(a) * r * jitter;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

function scribbleHeart(ctx: Ctx, cx: number, cy: number, s: number, color: string, width = 10, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let pass = 0; pass < 2; pass++) {
    const o = pass * s * 0.04;
    ctx.beginPath();
    ctx.moveTo(o, -s * 0.25);
    ctx.bezierCurveTo(s * 0.55 + o, -s * 0.95, s * 1.15, -s * 0.05, o, s * 0.75);
    ctx.bezierCurveTo(-s * 1.15, -s * 0.05, -s * 0.6 - o, -s * 0.9, o * 2, -s * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

function sparkle(ctx: Ctx, cx: number, cy: number, size: number, color: string) {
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

function filledHeart(ctx: Ctx, cx: number, cy: number, s: number, color: string, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  heartPath(ctx, 0, -s * 0.55, s);
  ctx.fill();
  ctx.restore();
}

function badge(ctx: Ctx, cx: number, cy: number, r: number, text: string, fill: string, ink: string) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `700 ${Math.round(r * 0.9)}px ${fontFamily("rounded")}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + 2);
  ctx.restore();
}

function label(ctx: Ctx, x: number, y: number, text: string, bg: string, ink: string, rot = 0, size = 34) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.font = `700 ${size}px ${fontFamily("rounded")}`;
  const w = ctx.measureText(text).width + size * 1.2;
  const h = size * 1.6;
  ctx.fillStyle = bg;
  drawRoundedRectPath(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

/** Text blocks drawn as grey bars, for the newspaper look. */
function textBars(ctx: Ctx, x: number, y: number, w: number, h: number, rand: Rand, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  for (let ly = y; ly < y + h; ly += 22) {
    const lw = rand() > 0.85 ? w * (0.4 + rand() * 0.4) : w;
    ctx.fillRect(x, ly, lw, 9);
  }
  ctx.restore();
}

// ── Themes ───────────────────────────────────────────────

// ── Neo-brutalism & glass helpers ────────────────────────

const INK = "#111111";

/** Flat shape with a thick ink border and a hard (unblurred) offset shadow. */
function brutalShape(ctx: Ctx, path: () => void, fill: string, offset = 18) {
  ctx.save();
  ctx.translate(offset, offset);
  path();
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.restore();
  path();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.lineJoin = "round";
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function brutalLabel(ctx: Ctx, cx: number, cy: number, text: string, fill: string, rot = 0, size = 46) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.font = `800 ${size}px ${fontFamily("sans")}`;
  const w = ctx.measureText(text).width + size * 1.1;
  const h = size * 1.6;
  brutalShape(ctx, () => {
    ctx.beginPath();
    ctx.rect(-w / 2, -h / 2, w, h);
  }, fill, 12);
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

function burstPath(ctx: Ctx, cx: number, cy: number, r: number, points = 12) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.72 : r;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
}

function paintBrutal(ctx: Ctx, bg: string, a: string, b: string, c: string) {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, POSTER_W, POSTER_H);
  ctx.fillStyle = "rgba(17,17,17,0.13)";
  for (let y = 40; y < POSTER_H; y += 56) {
    for (let x = 40; x < POSTER_W; x += 56) {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  brutalShape(ctx, () => {
    ctx.beginPath();
    ctx.arc(170, 560, 170, 0, Math.PI * 2);
  }, a);
  brutalShape(ctx, () => {
    ctx.save();
    ctx.translate(POSTER_W - 150, POSTER_H - 520);
    ctx.rotate(0.18);
    ctx.beginPath();
    ctx.rect(-170, -130, 340, 260);
    ctx.restore();
  }, b);
  brutalShape(ctx, () => burstPath(ctx, POSTER_W - 170, 560, 120), c);
  brutalShape(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(90, POSTER_H - 420);
    ctx.lineTo(330, POSTER_H - 420);
    ctx.lineTo(210, POSTER_H - 230);
    ctx.closePath();
  }, c);
  // Bottom ink bar for the brand line
  ctx.fillStyle = INK;
  ctx.fillRect(0, POSTER_H - 96, POSTER_W, 96);
}

/** Soft colour blobs via radial gradients (works even where ctx.filter is unsupported). */
function glow(ctx: Ctx, x: number, y: number, r: number, color: string) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Cheap, portable blur: shrink a copy, then scale it back up with smoothing. */
function blurredCopy(src: HTMLCanvasElement, factor = 24): HTMLCanvasElement {
  const small = document.createElement("canvas");
  small.width = Math.max(1, Math.round(src.width / factor));
  small.height = Math.max(1, Math.round(src.height / factor));
  const sctx = small.getContext("2d")!;
  sctx.imageSmoothingQuality = "high";
  sctx.drawImage(src, 0, 0, small.width, small.height);
  return small;
}

/** Frosted-glass card behind each strip, showing a blurred view of the background. */
function drawGlassPanels(ctx: Ctx, canvas: HTMLCanvasElement, strips: PlacedStrip[]) {
  const frosted = blurredCopy(canvas);
  for (const s of strips) {
    const pad = 56;
    const x = s.x - pad;
    const y = s.y - pad;
    const w = s.w + pad * 2;
    const h = s.h + pad * 2;
    ctx.save();
    ctx.shadowColor = "rgba(20, 10, 60, 0.35)";
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 24;
    drawRoundedRectPath(ctx, x, y, w, h, 56);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, 56);
    ctx.clip();
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(frosted, 0, 0, POSTER_W, POSTER_H);
    const sheen = ctx.createLinearGradient(x, y, x + w, y + h);
    sheen.addColorStop(0, "rgba(255,255,255,0.34)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0.14)");
    sheen.addColorStop(1, "rgba(255,255,255,0.22)");
    ctx.fillStyle = sheen;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    drawRoundedRectPath(ctx, x, y, w, h, 56);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.stroke();
  }
}

function glassChip(ctx: Ctx, cx: number, cy: number, text: string, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.font = `600 38px ${fontFamily("sans")}`;
  const w = ctx.measureText(text).width + 72;
  const h = 76;
  drawRoundedRectPath(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

function paintGlass(ctx: Ctx, rand: Rand, from: string, to: string, blobs: [number, number, number, string][]) {
  const g = ctx.createLinearGradient(0, 0, POSTER_W, POSTER_H);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, POSTER_W, POSTER_H);
  for (const [x, y, r, c] of blobs) glow(ctx, x, y, r, c);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.arc(rand() * POSTER_W, rand() * POSTER_H, 1.5 + rand() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export const POSTER_THEMES: PosterThemeDef[] = [
  {
    id: "brutal-pop",
    name: "Brutal Pop",
    description: "Kuning terang, garis hitam tebal, bayangan keras",
    swatch: "#FFE14D",
    defaultTitle: "BESTIE MODE",
    inkColor: INK,
    brandColor: "#FFFFFF",
    stripShadow: "rgba(0,0,0,0)",
    stripStyle: "brutal",
    title: { font: "sans", color: INK, rotation: -0.03, box: { fill: "#FF6B9A", border: INK, shadow: INK } },
    paintUnder(ctx) {
      paintBrutal(ctx, "#FFE14D", "#FF6B9A", "#4D7CFE", "#22C55E");
    },
    paintOver(ctx, _rand, strips) {
      const a = strips[0];
      const b = strips[strips.length - 1];
      brutalLabel(ctx, a.x + 40, a.y + a.h + 20, "100% FUN", "#4D7CFE", -0.08);
      brutalLabel(ctx, b.x + b.w - 40, b.y + b.h + 20, "NEW!", "#FFFFFF", 0.08, 42);
    },
  },
  {
    id: "brutal-mint",
    name: "Brutal Mint",
    description: "Mint segar, oranye & ungu, kotak tegas",
    swatch: "#A7F3D0",
    defaultTitle: "GOOD TIMES",
    inkColor: INK,
    brandColor: "#FFFFFF",
    stripShadow: "rgba(0,0,0,0)",
    stripStyle: "brutal",
    title: { font: "sans", color: INK, rotation: 0.02, box: { fill: "#FFFFFF", border: INK, shadow: INK } },
    paintUnder(ctx) {
      paintBrutal(ctx, "#A7F3D0", "#FF8A3D", "#8B5CF6", "#FDE047");
    },
    paintOver(ctx, _rand, strips) {
      const a = strips[0];
      const b = strips[strips.length - 1];
      brutalLabel(ctx, a.x + 60, a.y - 10, "★ LOL", "#FDE047", -0.1, 42);
      brutalLabel(ctx, b.x + b.w - 50, b.y + b.h + 20, "SO REAL", "#FF8A3D", 0.07);
    },
  },
  {
    id: "glass-aurora",
    name: "Glass Aurora",
    description: "Kaca buram di atas gradasi ungu-pink",
    swatch: "radial-gradient(circle at 25% 30%, #FF7EB3 0, transparent 45%), radial-gradient(circle at 75% 70%, #5EEAD4 0, transparent 45%), linear-gradient(135deg, #2B1055, #7597DE)",
    defaultTitle: "dreamy days",
    inkColor: "#FFFFFF",
    stripShadow: "rgba(30, 10, 80, 0.35)",
    stripStyle: "glass",
    title: { font: "sans", color: "#FFFFFF", glow: "rgba(255, 170, 230, 0.8)", rotation: 0 },
    paintUnder(ctx, rand) {
      paintGlass(ctx, rand, "#2B1055", "#7597DE", [
        [260, 520, 620, "rgba(255, 126, 179, 0.9)"],
        [POSTER_W - 220, 900, 640, "rgba(94, 234, 212, 0.75)"],
        [520, POSTER_H - 420, 720, "rgba(167, 139, 250, 0.85)"],
        [POSTER_W - 300, POSTER_H - 200, 480, "rgba(253, 186, 116, 0.6)"],
      ]);
    },
    paintOver(ctx, _rand, strips) {
      const a = strips[0];
      const b = strips[strips.length - 1];
      glassChip(ctx, a.x + 120, a.y + a.h + 110, "✦ memories", -0.04);
      glassChip(ctx, b.x + b.w - 90, b.y + b.h + 110, "♡ us", 0.04);
    },
  },
  {
    id: "glass-ocean",
    name: "Glass Ocean",
    description: "Kaca buram biru laut, nuansa Wynnsea",
    swatch: "radial-gradient(circle at 30% 30%, #A7D8F2 0, transparent 45%), radial-gradient(circle at 70% 75%, #FDE68A 0, transparent 40%), linear-gradient(135deg, #0E3A5B, #3B8FC4)",
    defaultTitle: "sea you soon",
    inkColor: "#FFFFFF",
    stripShadow: "rgba(5, 30, 60, 0.35)",
    stripStyle: "glass",
    title: { font: "sans", color: "#FFFFFF", glow: "rgba(167, 216, 242, 0.9)", rotation: 0 },
    paintUnder(ctx, rand) {
      paintGlass(ctx, rand, "#0E3A5B", "#3B8FC4", [
        [300, 600, 640, "rgba(167, 216, 242, 0.85)"],
        [POSTER_W - 260, 1000, 600, "rgba(125, 211, 252, 0.7)"],
        [600, POSTER_H - 380, 700, "rgba(253, 230, 138, 0.55)"],
      ]);
    },
    paintOver(ctx, _rand, strips) {
      const a = strips[0];
      const b = strips[strips.length - 1];
      glassChip(ctx, a.x + 130, a.y + a.h + 110, "≈ salty & happy", -0.03);
      glassChip(ctx, b.x + b.w - 110, b.y + b.h + 110, "☼ summer", 0.04);
    },
  },
  {
    id: "zine-blue",
    name: "Zine Biru",
    description: "Kertas buku tulis, selotip, coretan spidol",
    swatch: "linear-gradient(135deg, #3A6EA5 0 30%, #FBFBF7 30% 100%)",
    defaultTitle: "Happy Day!",
    inkColor: "#1E1E24",
    brandColor: "#FFFFFF",
    stripShadow: "rgba(0,0,0,0.25)",
    title: { font: "rounded", color: "#1E1E24", outline: "#FFFFFF", rotation: -0.04 },
    paintUnder(ctx, rand) {
      ctx.fillStyle = "#3A6EA5";
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      for (let x = 0; x < POSTER_W; x += 80) ctx.fillRect(x, 0, 40, POSTER_H);
      // Notebook sheet with torn edges
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.25)";
      ctx.shadowBlur = 30;
      tornRect(ctx, 70, 230, POSTER_W - 140, POSTER_H - 400, rand, 22);
      ctx.fillStyle = "#FBFBF7";
      ctx.fill();
      ctx.restore();
      ctx.save();
      tornRect(ctx, 70, 230, POSTER_W - 140, POSTER_H - 400, rand, 22);
      ctx.clip();
      ctx.strokeStyle = "rgba(80, 140, 200, 0.35)";
      ctx.lineWidth = 2;
      for (let y = 300; y < POSTER_H; y += 46) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(POSTER_W, y);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(216, 51, 63, 0.55)";
      ctx.lineWidth = 3;
      for (const x of [170, 180]) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, POSTER_H);
        ctx.stroke();
      }
      ctx.restore();
      // Torn white strip across the top
      tornRect(ctx, -20, 40, POSTER_W + 40, 120, rand, 26);
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fill();
      for (let i = 0; i < 14; i++) {
        wobblyStar(ctx, 120 + rand() * (POSTER_W - 240), 320 + rand() * (POSTER_H - 600), 14 + rand() * 18, "#1E1E24", rand, 4);
      }
      for (let i = 0; i < 10; i++) {
        filledHeart(ctx, 120 + rand() * (POSTER_W - 240), 320 + rand() * (POSTER_H - 600), 18 + rand() * 14, "rgba(30,30,36,0.18)", (rand() - 0.5) * 0.6);
      }
      label(ctx, 260, POSTER_H - 260, "Love", "#1E1E24", "#FFFFFF", -0.12, 40);
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) => {
        tape(ctx, s.x + s.w * 0.5, s.y + 8, s.w * 0.42, s.rot + (i ? 0.06 : -0.08), "rgba(120, 170, 225, 0.75)");
      });
      const b = strips[strips.length - 1];
      scribbleHeart(ctx, b.x + b.w * 0.15, b.y + b.h * 0.62, 90, "#D8333F", 9, -0.15);
      wobblyStar(ctx, strips[0].x - 40, strips[0].y + strips[0].h * 0.3, 34, "#1E1E24", rand, 6);
      wobblyStar(ctx, b.x + b.w + 46, b.y + b.h * 0.75, 30, "#2E5FA0", rand, 6);
      sparkle(ctx, b.x + b.w + 50, b.y + 120, 26, "#D8333F");
    },
  },
  {
    id: "love-pink",
    name: "Love Letter",
    description: "Gingham pink, amplop, perangko, hati",
    swatch: "repeating-linear-gradient(45deg, #FFD6E4 0 12px, #FFF0F5 12px 24px)",
    defaultTitle: "With Love",
    inkColor: "#8A1F3D",
    stripShadow: "rgba(160, 40, 80, 0.3)",
    title: { font: "rounded", color: "#D8333F", outline: "#FFFFFF", rotation: -0.03 },
    paintUnder(ctx, rand) {
      ctx.fillStyle = "#FFF0F5";
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      ctx.fillStyle = "rgba(244, 114, 160, 0.18)";
      for (let x = 0; x < POSTER_W; x += 64) ctx.fillRect(x, 0, 32, POSTER_H);
      for (let y = 0; y < POSTER_H; y += 64) ctx.fillRect(0, y, POSTER_W, 32);
      for (let i = 0; i < 28; i++) {
        filledHeart(ctx, rand() * POSTER_W, rand() * POSTER_H, 16 + rand() * 26, rand() > 0.5 ? "rgba(216,51,63,0.35)" : "rgba(255,255,255,0.9)", (rand() - 0.5) * 0.8);
      }
      // Envelopes in the corners
      for (const [x, y, r] of [[160, POSTER_H - 230, -0.15], [POSTER_W - 170, 330, 0.12]] as const) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(r);
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#E8A0B5";
        ctx.lineWidth = 4;
        ctx.fillRect(-110, -70, 220, 140);
        ctx.strokeRect(-110, -70, 220, 140);
        ctx.beginPath();
        ctx.moveTo(-110, -70);
        ctx.lineTo(0, 15);
        ctx.lineTo(110, -70);
        ctx.stroke();
        filledHeart(ctx, 0, 18, 26, "#D8333F");
        ctx.restore();
      }
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) => {
        tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.4, s.rot + (i ? 0.05 : -0.06), "rgba(255, 170, 200, 0.85)");
      });
      // Postage stamp
      const a = strips[0];
      ctx.save();
      ctx.translate(a.x - 30, a.y + a.h * 0.55);
      ctx.rotate(-0.12);
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      for (let i = 0; i < 40; i++) {
        const t = i / 40;
        const side = Math.floor(t * 4);
        const u = (t * 4) % 1;
        const pts = [[-60 + 120 * u, -75], [60, -75 + 150 * u], [60 - 120 * u, 75], [-60, 75 - 150 * u]][side];
        const bump = i % 2 ? 0 : 6;
        ctx.lineTo(pts[0] + (side === 1 ? bump : side === 3 ? -bump : 0), pts[1] + (side === 0 ? -bump : side === 2 ? bump : 0));
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FFB3C8";
      ctx.fillRect(-46, -60, 92, 120);
      filledHeart(ctx, 0, 0, 34, "#D8333F");
      ctx.restore();
      const b = strips[strips.length - 1];
      scribbleHeart(ctx, b.x + b.w + 30, b.y + b.h * 0.3, 70, "#D8333F", 8, 0.2);
      for (let i = 0; i < 4; i++) sparkle(ctx, b.x + b.w + 20 + rand() * 60, b.y + b.h * (0.5 + rand() * 0.4), 14 + rand() * 12, "#FF7FA3");
    },
  },
  {
    id: "newspaper",
    name: "Koran Harian",
    description: "Hitam-putih ala headline koran",
    swatch: "linear-gradient(180deg, #1E1E24 0 18%, #F4F1EA 18% 100%)",
    defaultTitle: "THE DAILY WYNNSEA",
    inkColor: "#1E1E24",
    stripShadow: "rgba(0,0,0,0.22)",
    title: { font: "serif", color: "#111111", rotation: 0 },
    paintUnder(ctx, rand) {
      ctx.fillStyle = "#F4F1EA";
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      ctx.fillStyle = "#111111";
      ctx.fillRect(80, 70, POSTER_W - 160, 6);
      ctx.fillRect(80, 300, POSTER_W - 160, 4);
      ctx.fillRect(80, 312, POSTER_W - 160, 2);
      const cols = 4;
      const colW = (POSTER_W - 160 - (cols - 1) * 40) / cols;
      for (let c = 0; c < cols; c++) {
        const x = 80 + c * (colW + 40);
        ctx.fillStyle = "#111111";
        ctx.fillRect(x, 360, colW * (0.6 + rand() * 0.3), 22);
        textBars(ctx, x, 410, colW, POSTER_H - 620, rand, "rgba(30,30,36,0.16)");
      }
      ctx.fillStyle = "#111111";
      ctx.fillRect(80, POSTER_H - 170, POSTER_W - 160, 3);
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s) => {
        ctx.save();
        ctx.translate(s.x + s.w / 2, s.y + s.h / 2);
        ctx.rotate(s.rot);
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 4;
        ctx.strokeRect(-s.w / 2 - 14, -s.h / 2 - 14, s.w + 28, s.h + 28);
        ctx.restore();
      });
      const a = strips[0];
      ctx.save();
      ctx.strokeStyle = "rgba(216, 51, 63, 0.85)";
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.ellipse(a.x + a.w / 2, a.y + a.h * 0.13, a.w * 0.62, a.h * 0.13, -0.06, 0.15, Math.PI * 2.05);
      ctx.stroke();
      ctx.restore();
      label(ctx, a.x + a.w * 0.15, a.y - 40, "EKSKLUSIF!", "#D8333F", "#FFFFFF", -0.08, 30);
      const b = strips[strips.length - 1];
      // Paper clip
      ctx.save();
      ctx.translate(b.x + b.w * 0.8, b.y - 20);
      ctx.rotate(0.2);
      ctx.strokeStyle = "#8A8F98";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(-18, -10, 36, 110, 18);
      ctx.moveTo(-8, 10);
      ctx.lineTo(-8, 80);
      ctx.stroke();
      ctx.restore();
      wobblyStar(ctx, b.x + b.w + 40, b.y + b.h * 0.85, 30, "#111111", rand, 5);
    },
  },
  {
    id: "ocean-wynnsea",
    name: "WYNNSEA Ocean",
    description: "Laut, ombak, kerang, gelembung",
    swatch: "linear-gradient(180deg, #EAF4FA, #A7D8F2 60%, #5F9CC0)",
    defaultTitle: "Sea You Soon",
    inkColor: "#2A5677",
    brandColor: "#EAF4FA",
    stripShadow: "rgba(42, 86, 119, 0.35)",
    title: { font: "serif", color: "#2A5677", outline: "#FFFFFF", rotation: -0.02 },
    paintUnder(ctx, rand) {
      const g = ctx.createLinearGradient(0, 0, 0, POSTER_H);
      g.addColorStop(0, "#F5FAFD");
      g.addColorStop(0.55, "#A7D8F2");
      g.addColorStop(1, "#4D7EA2");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      for (let i = 0; i < 40; i++) {
        ctx.beginPath();
        ctx.arc(rand() * POSTER_W, 300 + rand() * (POSTER_H - 300), 6 + rand() * 22, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.6)";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      const waves: [number, string][] = [[POSTER_H - 330, "rgba(214,232,242,0.85)"], [POSTER_H - 240, "rgba(167,216,242,0.9)"], [POSTER_H - 150, "#2A5677"]];
      for (const [baseY, color] of waves) {
        ctx.beginPath();
        ctx.moveTo(0, POSTER_H);
        ctx.lineTo(0, baseY);
        for (let x = 0; x <= POSTER_W; x += 20) ctx.lineTo(x, baseY + Math.sin(x / 90 + baseY) * 22);
        ctx.lineTo(POSTER_W, POSTER_H);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      }
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) => tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.4, s.rot + (i ? 0.05 : -0.05), "rgba(234, 244, 250, 0.85)"));
      const shells: [number, number, number][] = [[140, POSTER_H - 380, -0.3], [POSTER_W - 150, POSTER_H - 420, 0.25]];
      for (const [x, y, r] of shells) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(r);
        ctx.fillStyle = "#FFE1D2";
        ctx.strokeStyle = "#2A5677";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, 60);
        ctx.arc(0, 0, 62, Math.PI * 0.9, Math.PI * 2.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          ctx.moveTo(0, 60);
          ctx.lineTo(k * 24, -50 + Math.abs(k) * 10);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.fillStyle = "#FFB27A";
      ctx.translate(POSTER_W - 140, 360);
      ctx.rotate(0.3);
      starPath(ctx, 0, 0, 70, 30);
      ctx.fill();
      ctx.restore();
      for (let i = 0; i < 6; i++) sparkle(ctx, 100 + rand() * (POSTER_W - 200), 280 + rand() * 300, 10 + rand() * 12, "#FFFFFF");
    },
  },
  {
    id: "midnight-film",
    name: "Midnight Film",
    description: "Gelap, roll film, bintang neon",
    swatch: "linear-gradient(135deg, #14121C, #3B2350)",
    defaultTitle: "Night Out",
    inkColor: "#FFE7F3",
    stripShadow: "rgba(255, 119, 183, 0.35)",
    title: { font: "rounded", color: "#FF77B7", glow: "rgba(255, 119, 183, 0.9)", rotation: -0.03 },
    paintUnder(ctx, rand) {
      const g = ctx.createLinearGradient(0, 0, POSTER_W, POSTER_H);
      g.addColorStop(0, "#14121C");
      g.addColorStop(1, "#3B2350");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = `rgba(255, 236, 179, ${0.3 + rand() * 0.6})`;
        ctx.beginPath();
        ctx.arc(rand() * POSTER_W, rand() * POSTER_H, 1.5 + rand() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const y of [0, POSTER_H - 120]) {
        ctx.fillStyle = "#08070C";
        ctx.fillRect(0, y, POSTER_W, 120);
        ctx.fillStyle = "#3B2350";
        for (let x = 30; x < POSTER_W; x += 70) {
          drawRoundedRectPath(ctx, x, y + 38, 36, 44, 8);
          ctx.fill();
        }
      }
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) => tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.4, s.rot + (i ? 0.05 : -0.05), "rgba(253, 230, 138, 0.75)"));
      for (let i = 0; i < 10; i++) sparkle(ctx, 80 + rand() * (POSTER_W - 160), 260 + rand() * (POSTER_H - 520), 12 + rand() * 22, rand() > 0.5 ? "#FDE68A" : "#FF77B7");
      const b = strips[strips.length - 1];
      scribbleHeart(ctx, b.x + b.w + 30, b.y + b.h * 0.7, 60, "#FF77B7", 7, 0.15);
    },
  },
  {
    id: "cork-board",
    name: "Papan Gabus",
    description: "Pin, sticky note, benang merah",
    swatch: "radial-gradient(circle at 30% 30%, #D9AE78, #B5844F)",
    defaultTitle: "Our Memories",
    inkColor: "#4A3221",
    stripShadow: "rgba(60, 35, 15, 0.4)",
    title: { font: "rounded", color: "#2E2A28", rotation: -0.02 },
    paintUnder(ctx, rand) {
      ctx.fillStyle = "#7A5230";
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      ctx.fillStyle = "#C99A63";
      ctx.fillRect(50, 50, POSTER_W - 100, POSTER_H - 100);
      for (let i = 0; i < 2600; i++) {
        ctx.fillStyle = rand() > 0.5 ? "rgba(120, 80, 40, 0.35)" : "rgba(255, 230, 190, 0.3)";
        ctx.fillRect(50 + rand() * (POSTER_W - 100), 50 + rand() * (POSTER_H - 100), 3 + rand() * 4, 3 + rand() * 4);
      }
      // Paper banner behind the title
      ctx.save();
      ctx.translate(POSTER_W / 2, 175);
      ctx.rotate(-0.02);
      ctx.fillStyle = "#FFFDF6";
      ctx.shadowColor = "rgba(0,0,0,0.25)";
      ctx.shadowBlur = 16;
      ctx.fillRect(-620, -110, 1240, 200);
      ctx.restore();
      const notes: [number, number, string, number][] = [[200, POSTER_H - 300, "#FFF3A6", -0.1], [POSTER_W - 210, POSTER_H - 340, "#FFC6DA", 0.08], [POSTER_W - 190, 420, "#C8F0D8", 0.1]];
      for (const [x, y, c, r] of notes) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(r);
        ctx.shadowColor = "rgba(0,0,0,0.25)";
        ctx.shadowBlur = 12;
        ctx.fillStyle = c;
        ctx.fillRect(-100, -100, 200, 200);
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "rgba(74, 50, 33, 0.35)";
        for (let ly = -50; ly < 70; ly += 30) ctx.fillRect(-70, ly, 120 + (ly % 60 ? -40 : 0), 8);
        ctx.restore();
      }
    },
    paintOver(ctx, _rand, strips) {
      const pins = strips.map((s) => ({ x: s.x + s.w / 2, y: s.y + 16 }));
      // Red string only between side-by-side strips; stacked ones would cross the photos.
      const sideBySide = Math.abs(pins[0].y - pins[pins.length - 1].y) < 200;
      ctx.save();
      if (!sideBySide) ctx.globalAlpha = 0;
      ctx.strokeStyle = "#C0392B";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pins[0].x, pins[0].y);
      for (const p of pins.slice(1)) ctx.quadraticCurveTo((pins[0].x + p.x) / 2, Math.max(pins[0].y, p.y) + 80, p.x, p.y);
      ctx.stroke();
      ctx.restore();
      for (const p of [...pins, { x: POSTER_W / 2 - 560, y: 90 }, { x: POSTER_W / 2 + 560, y: 90 }]) {
        ctx.save();
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.beginPath();
        ctx.arc(p.x + 5, p.y + 6, 18, 0, Math.PI * 2);
        ctx.fill();
        const g = ctx.createRadialGradient(p.x - 6, p.y - 6, 2, p.x, p.y, 18);
        g.addColorStop(0, "#FF8A80");
        g.addColorStop(1, "#C0392B");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
  },
  {
    id: "y2k-chrome",
    name: "Y2K Chrome",
    description: "Chrome, kilau, bintang Y2K",
    swatch: "linear-gradient(135deg, #CDEBFF, #F6D7FF 50%, #E6E9FF)",
    defaultTitle: "Y2K Besties",
    inkColor: "#3B3A6E",
    stripShadow: "rgba(90, 80, 180, 0.3)",
    title: {
      font: "rounded",
      color: (ctx, y, size) => {
        const g = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
        g.addColorStop(0, "#FFFFFF");
        g.addColorStop(0.45, "#A9B8E8");
        g.addColorStop(0.55, "#6C7FC4");
        g.addColorStop(1, "#E3E9FF");
        return g;
      },
      outline: "#3B3A6E",
      rotation: -0.03,
    },
    paintUnder(ctx, rand) {
      const g = ctx.createLinearGradient(0, 0, POSTER_W, POSTER_H);
      g.addColorStop(0, "#CDEBFF");
      g.addColorStop(0.5, "#F6D7FF");
      g.addColorStop(1, "#E6E9FF");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      ctx.lineWidth = 2;
      for (let x = 0; x < POSTER_W; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, POSTER_H);
        ctx.stroke();
      }
      for (let y = 0; y < POSTER_H; y += 60) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(POSTER_W, y);
        ctx.stroke();
      }
      for (let i = 0; i < 24; i++) sparkle(ctx, rand() * POSTER_W, rand() * POSTER_H, 10 + rand() * 30, "rgba(255,255,255,0.9)");
      for (let i = 0; i < 10; i++) {
        ctx.save();
        ctx.fillStyle = rand() > 0.5 ? "rgba(140, 120, 230, 0.45)" : "rgba(255, 140, 210, 0.45)";
        ctx.translate(rand() * POSTER_W, rand() * POSTER_H);
        ctx.rotate(rand());
        starPath(ctx, 0, 0, 30 + rand() * 30, 14 + rand() * 8);
        ctx.fill();
        ctx.restore();
      }
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) => tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.4, s.rot + (i ? 0.05 : -0.05), "rgba(200, 190, 255, 0.75)"));
      for (let i = 0; i < 8; i++) sparkle(ctx, 80 + rand() * (POSTER_W - 160), 260 + rand() * (POSTER_H - 520), 14 + rand() * 20, "#FFFFFF");
      const b = strips[strips.length - 1];
      filledHeart(ctx, b.x + b.w + 40, b.y + b.h * 0.25, 46, "#FF8AD8", 0.2);
    },
  },
  {
    id: "matcha-cafe",
    name: "Matcha Café",
    description: "Krem hangat, gingham sage, daun teh",
    swatch: "linear-gradient(135deg, #F6FAF0 0 35%, #CBE3BA 35% 100%)",
    defaultTitle: "Matcha Date",
    inkColor: "#244A29",
    stripShadow: "rgba(36, 74, 41, 0.26)",
    title: { font: "serif", color: "#244A29", outline: "#FFFDF7", rotation: -0.02 },
    paintUnder(ctx, rand) {
      ctx.fillStyle = "#F7FBF2";
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      ctx.fillStyle = "rgba(134, 184, 114, 0.16)";
      for (let x = 0; x < POSTER_W; x += 72) ctx.fillRect(x, 0, 36, POSTER_H);
      for (let y = 0; y < POSTER_H; y += 72) ctx.fillRect(0, y, POSTER_W, 36);
      tornRect(ctx, 80, 260, POSTER_W - 160, POSTER_H - 430, rand, 18);
      ctx.fillStyle = "#FFFDF8";
      ctx.fill();
      // Botanical tea leaves around corners
      for (const [lx, ly, rot] of [
        [150, 360, -0.5],
        [POSTER_W - 150, POSTER_H - 280, 0.6],
        [170, POSTER_H - 240, 0.4],
      ] as const) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(rot);
        ctx.fillStyle = "#88BF74";
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 66, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#487A42";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, -56);
        ctx.lineTo(0, 56);
        ctx.stroke();
        ctx.restore();
      }
      label(ctx, 240, POSTER_H - 230, "MATCHA", "#4F8A47", "#FFFDF8", -0.08, 32);
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) =>
        tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.4, s.rot + (i ? 0.05 : -0.06), "rgba(154, 204, 134, 0.85)"),
      );
      for (let i = 0; i < 6; i++) {
        sparkle(ctx, 120 + rand() * (POSTER_W - 240), 320 + rand() * (POSTER_H - 600), 14 + rand() * 14, "#68A85A");
      }
    },
  },
  {
    id: "sakura-hanami",
    name: "Sakura Hanami",
    description: "Langit sakura lembut, kelopak bunga, kilau",
    swatch: "linear-gradient(160deg, #FFE4EE, #FFF5F8 55%, #FFD1E2)",
    defaultTitle: "Spring Bloom",
    inkColor: "#8A2048",
    stripShadow: "rgba(164, 48, 92, 0.25)",
    title: { font: "serif", color: "#A62858", outline: "#FFFFFF", rotation: -0.025 },
    paintUnder(ctx, rand) {
      const g = ctx.createLinearGradient(0, 0, 0, POSTER_H);
      g.addColorStop(0, "#FFDCE9");
      g.addColorStop(0.5, "#FFF6F9");
      g.addColorStop(1, "#FFD2E3");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      for (let i = 0; i < 24; i++) {
        const px = rand() * POSTER_W;
        const py = rand() * POSTER_H;
        const r = 16 + rand() * 20;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rand() * Math.PI);
        ctx.fillStyle = rand() > 0.4 ? "rgba(244, 134, 176, 0.42)" : "rgba(255, 255, 255, 0.85)";
        for (let p = 0; p < 5; p++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.7, r * 0.42, r * 0.7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#FDE68A";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) =>
        tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.4, s.rot + (i ? 0.04 : -0.05), "rgba(249, 168, 200, 0.85)"),
      );
      for (let i = 0; i < 8; i++) {
        sparkle(ctx, 100 + rand() * (POSTER_W - 200), 280 + rand() * (POSTER_H - 540), 14 + rand() * 16, "#FDE68A");
      }
      const b = strips[strips.length - 1];
      filledHeart(ctx, b.x + b.w + 34, b.y + b.h * 0.65, 36, "#F472B6", 0.2);
    },
  },
  {
    id: "retro-arcade",
    name: "Retro Arcade",
    description: "Grid neon, bintang piksel, gaya synthwave",
    swatch: "linear-gradient(135deg, #16113A, #3B125E 65%, #D926A9)",
    defaultTitle: "GAME ON!",
    inkColor: "#67E8F9",
    brandColor: "#E0E7FF",
    stripShadow: "rgba(34, 211, 238, 0.42)",
    title: { font: "rounded", color: "#22D3EE", glow: "rgba(236, 72, 153, 0.9)", rotation: -0.03 },
    paintUnder(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, POSTER_H);
      g.addColorStop(0, "#120E30");
      g.addColorStop(0.6, "#2A1250");
      g.addColorStop(1, "#4C1058");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      ctx.strokeStyle = "rgba(34, 211, 238, 0.22)";
      ctx.lineWidth = 2;
      for (let x = 0; x < POSTER_W; x += 70) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, POSTER_H);
        ctx.stroke();
      }
      for (let y = 0; y < POSTER_H; y += 70) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(POSTER_W, y);
        ctx.stroke();
      }
      label(ctx, 210, POSTER_H - 210, "1P READY", "#EC4899", "#FFFFFF", -0.06, 30);
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) =>
        tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.4, s.rot + (i ? 0.05 : -0.05), "rgba(34, 211, 238, 0.72)"),
      );
      for (let i = 0; i < 10; i++) {
        sparkle(
          ctx,
          80 + rand() * (POSTER_W - 160),
          260 + rand() * (POSTER_H - 520),
          14 + rand() * 18,
          rand() > 0.5 ? "#22D3EE" : "#F472B6",
        );
      }
    },
  },
  {
    id: "sunset-polaroid",
    name: "Sunset Glow",
    description: "Senja hangat, matahari terbenam, kilau emas",
    swatch: "linear-gradient(180deg, #FDE68A, #FB923C 55%, #EC4899)",
    defaultTitle: "Golden Hour",
    inkColor: "#7C2D12",
    brandColor: "#FFF7ED",
    stripShadow: "rgba(154, 52, 18, 0.35)",
    title: { font: "serif", color: "#9A3412", outline: "#FFF7ED", rotation: -0.02 },
    paintUnder(ctx, rand) {
      const g = ctx.createLinearGradient(0, 0, 0, POSTER_H);
      g.addColorStop(0, "#FEF3C7");
      g.addColorStop(0.45, "#FDBA74");
      g.addColorStop(0.8, "#FB7185");
      g.addColorStop(1, "#BE185D");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      // Warm sun glow disc
      ctx.save();
      ctx.fillStyle = "rgba(255, 250, 220, 0.45)";
      ctx.beginPath();
      ctx.arc(POSTER_W / 2, 740, 420, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      for (let i = 0; i < 16; i++) {
        sparkle(ctx, rand() * POSTER_W, 240 + rand() * (POSTER_H - 440), 12 + rand() * 20, "rgba(255,255,255,0.75)");
      }
    },
    paintOver(ctx, _rand, strips) {
      strips.forEach((s, i) =>
        tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.4, s.rot + (i ? 0.05 : -0.06), "rgba(253, 224, 71, 0.8)"),
      );
      const b = strips[strips.length - 1];
      scribbleHeart(ctx, b.x + b.w + 26, b.y + b.h * 0.6, 65, "#FFF7ED", 8, 0.15);
    },
  },
  {
    id: "checkered-pop",
    name: "Checkered Pop",
    description: "Papan catur kuning-biru, stiker pop art",
    swatch: "repeating-conic-gradient(#FACC15 0 25%, #2563EB 0 50%) 0 0 / 28px 28px",
    defaultTitle: "BEST DAY!",
    inkColor: "#1E3A8A",
    stripShadow: "rgba(30, 58, 138, 0.3)",
    title: { font: "rounded", color: "#2563EB", outline: "#FFFFFF", rotation: -0.03 },
    paintUnder(ctx) {
      const tile = 68;
      for (let y = 0; y < POSTER_H; y += tile) {
        for (let x = 0; x < POSTER_W; x += tile) {
          ctx.fillStyle = (Math.floor(x / tile) + Math.floor(y / tile)) % 2 === 0 ? "#FDE047" : "#3B82F6";
          ctx.fillRect(x, y, tile, tile);
        }
      }
      ctx.save();
      ctx.shadowColor = "rgba(15, 23, 42, 0.28)";
      ctx.shadowBlur = 24;
      ctx.fillStyle = "#FFFDF6";
      drawRoundedRectPath(ctx, 88, 90, POSTER_W - 176, POSTER_H - 180, 40);
      ctx.fill();
      ctx.restore();
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) =>
        tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.4, s.rot + (i ? 0.05 : -0.05), "rgba(59, 130, 246, 0.78)"),
      );
      wobblyStar(ctx, strips[0].x - 30, strips[0].y + 180, 32, "#EF4444", rand, 6);
      const b = strips[strips.length - 1];
      wobblyStar(ctx, b.x + b.w + 32, b.y + b.h * 0.7, 34, "#2563EB", rand, 6);
      label(ctx, 220, POSTER_H - 210, "POP!", "#FACC15", "#1E293B", -0.08, 34);
    },
  },
  {
    id: "scrapbook-kraft",
    name: "Kraft Diary",
    description: "Kertas kraft cokelat, sobekan krem, washi hitam",
    swatch: "linear-gradient(135deg, #C7A27C 0 65%, #F6EFE2 65% 100%)",
    defaultTitle: "Daily Log",
    inkColor: "#3D2B1F",
    stripShadow: "rgba(45, 28, 16, 0.35)",
    title: { font: "serif", color: "#3D2B1F", outline: "#FAF3E8", rotation: -0.02 },
    paintUnder(ctx, rand) {
      ctx.fillStyle = "#C59B72";
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      for (let i = 0; i < 2000; i++) {
        ctx.fillStyle = rand() > 0.5 ? "rgba(92, 60, 34, 0.2)" : "rgba(255, 240, 215, 0.22)";
        ctx.fillRect(rand() * POSTER_W, rand() * POSTER_H, 4, 4);
      }
      tornRect(ctx, 90, 240, POSTER_W - 180, POSTER_H - 410, rand, 20);
      ctx.fillStyle = "#FAF4E8";
      ctx.fill();
      label(ctx, POSTER_W - 220, POSTER_H - 220, "MEMO", "#3D2B1F", "#FAF4E8", 0.08, 30);
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) =>
        tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.42, s.rot + (i ? 0.05 : -0.06), "rgba(40, 32, 28, 0.8)"),
      );
      wobblyStar(ctx, 130, 420, 26, "#3D2B1F", rand, 5);
      scribbleHeart(ctx, POSTER_W - 140, POSTER_H - 420, 62, "#B91C1C", 8, 0.14);
    },
  },
  {
    id: "lavender-dream",
    name: "Lavender Dream",
    description: "Awan pastel, bulan sabit, langit lilac",
    swatch: "linear-gradient(160deg, #EDE9FE, #DDD6FE 50%, #FBCFE8)",
    defaultTitle: "Sweet Dreams",
    inkColor: "#4C1D95",
    stripShadow: "rgba(91, 33, 182, 0.26)",
    title: { font: "rounded", color: "#5B21B6", outline: "#FFFFFF", rotation: -0.025 },
    paintUnder(ctx, rand) {
      const g = ctx.createLinearGradient(0, 0, 0, POSTER_H);
      g.addColorStop(0, "#F3E8FF");
      g.addColorStop(0.55, "#E0E7FF");
      g.addColorStop(1, "#FCE7F3");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      // Soft clouds
      for (const [cx, cy, s] of [[240, 340, 1.1], [POSTER_W - 220, 480, 1.0], [260, POSTER_H - 260, 1.2]] as const) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(s, s);
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath();
        ctx.arc(-60, 20, 45, 0, Math.PI * 2);
        ctx.arc(0, 0, 58, 0, Math.PI * 2);
        ctx.arc(64, 22, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < 20; i++) sparkle(ctx, rand() * POSTER_W, rand() * POSTER_H, 12 + rand() * 18, "#FFFFFF");
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) =>
        tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.4, s.rot + (i ? 0.05 : -0.05), "rgba(196, 181, 253, 0.85)"),
      );
      for (let i = 0; i < 6; i++) sparkle(ctx, 100 + rand() * (POSTER_W - 200), 300 + rand() * (POSTER_H - 540), 14 + rand() * 16, "#FDE68A");
    },
  },
  {
    id: "concert-vibe",
    name: "Live Concert",
    description: "Sorot lampu panggung, confetti, VIP pass",
    swatch: "linear-gradient(135deg, #18181B, #701A75 55%, #0284C7)",
    defaultTitle: "ENCORE!",
    inkColor: "#F4F4F5",
    brandColor: "#FDE68A",
    stripShadow: "rgba(236, 72, 153, 0.36)",
    title: { font: "rounded", color: "#FDE047", glow: "rgba(236, 72, 153, 0.85)", rotation: -0.03 },
    paintUnder(ctx, rand) {
      ctx.fillStyle = "#141418";
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      // Spotlight beams
      ctx.save();
      ctx.fillStyle = "rgba(236, 72, 153, 0.16)";
      ctx.beginPath();
      ctx.moveTo(160, 0);
      ctx.lineTo(1060, POSTER_H);
      ctx.lineTo(680, POSTER_H);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
      ctx.beginPath();
      ctx.moveTo(POSTER_W - 160, 0);
      ctx.lineTo(POSTER_W - 1060, POSTER_H);
      ctx.lineTo(POSTER_W - 680, POSTER_H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      const confetti = ["#F43F5E", "#38BDF8", "#FACC15", "#C084FC"];
      for (let i = 0; i < 48; i++) {
        ctx.save();
        ctx.translate(rand() * POSTER_W, rand() * POSTER_H);
        ctx.rotate(rand() * Math.PI);
        ctx.fillStyle = confetti[i % confetti.length];
        ctx.fillRect(-10, -4, 20, 8);
        ctx.restore();
      }
      label(ctx, 210, POSTER_H - 210, "VIP PASS", "#FACC15", "#18181B", -0.08, 30);
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) =>
        tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.4, s.rot + (i ? 0.05 : -0.05), "rgba(244, 63, 94, 0.78)"),
      );
      for (let i = 0; i < 8; i++) sparkle(ctx, 80 + rand() * (POSTER_W - 160), 280 + rand() * (POSTER_H - 520), 14 + rand() * 18, "#FDE047");
    },
  },
  {
    id: "strawberry-milk",
    name: "Strawberry Milk",
    description: "Pink stroberi, polkadot putih, renda manis",
    swatch: "radial-gradient(circle at 25% 25%, #FFFFFF 0 12%, #FFD4E2 14% 100%)",
    defaultTitle: "Berry Sweet",
    inkColor: "#9F1239",
    stripShadow: "rgba(190, 24, 93, 0.25)",
    title: { font: "rounded", color: "#E11D48", outline: "#FFFFFF", rotation: -0.025 },
    paintUnder(ctx, rand) {
      ctx.fillStyle = "#FFDCE8";
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      for (let y = 40; y < POSTER_H; y += 84) {
        for (let x = 40; x < POSTER_W; x += 84) {
          ctx.beginPath();
          ctx.arc(x + ((y / 84) % 2) * 42, y, 11, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Scalloped cream lace trim top & bottom
      ctx.fillStyle = "#FFF7FA";
      for (let x = 0; x <= POSTER_W; x += 90) {
        ctx.beginPath();
        ctx.arc(x, 0, 56, 0, Math.PI);
        ctx.arc(x, POSTER_H, 56, Math.PI, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 12; i++) {
        filledHeart(ctx, 100 + rand() * (POSTER_W - 200), 300 + rand() * (POSTER_H - 560), 22 + rand() * 14, "rgba(225, 29, 72, 0.24)", (rand() - 0.5) * 0.6);
      }
    },
    paintOver(ctx, rand, strips) {
      strips.forEach((s, i) =>
        tape(ctx, s.x + s.w * 0.5, s.y + 6, s.w * 0.4, s.rot + (i ? 0.05 : -0.05), "rgba(251, 113, 133, 0.78)"),
      );
      const b = strips[strips.length - 1];
      scribbleHeart(ctx, b.x + b.w + 26, b.y + b.h * 0.68, 66, "#E11D48", 8, 0.14);
      for (let i = 0; i < 6; i++) sparkle(ctx, 100 + rand() * (POSTER_W - 200), 300 + rand() * (POSTER_H - 560), 12 + rand() * 14, "#FFFFFF");
    },
  },
];

const THEME_MAP = Object.fromEntries(POSTER_THEMES.map((t) => [t.id, t])) as Record<PosterThemeId, PosterThemeDef>;

export function getPosterTheme(id: PosterThemeId): PosterThemeDef {
  return THEME_MAP[id] ?? POSTER_THEMES[0];
}

// ── Layout + render ──────────────────────────────────────

const TOP = 380;
const BOTTOM = 220;
const SIDE = 150;
const GAP = 110;

/** Places two strips side by side (tall strips) or stacked (wide layouts), whichever is bigger. */
function placeStrips(sw: number, sh: number): PlacedStrip[] {
  const availW = POSTER_W - SIDE * 2;
  const availH = POSTER_H - TOP - BOTTOM;
  const sideScale = Math.min((availW - GAP) / 2 / sw, availH / sh);
  const stackScale = Math.min(availW / sw, (availH - GAP) / 2 / sh);

  if (sideScale >= stackScale) {
    const w = sw * sideScale;
    const h = sh * sideScale;
    const totalW = w * 2 + GAP;
    const x0 = (POSTER_W - totalW) / 2;
    const y = TOP + (availH - h) / 2;
    return [
      { x: x0, y: y + 20, w, h, rot: -0.025 },
      { x: x0 + w + GAP, y: y - 10, w, h, rot: 0.02 },
    ];
  }
  const w = sw * stackScale;
  const h = sh * stackScale;
  const totalH = h * 2 + GAP;
  const x = (POSTER_W - w) / 2;
  const y0 = TOP + (availH - totalH) / 2;
  return [
    { x: x - 20, y: y0, w, h, rot: -0.02 },
    { x: x + 20, y: y0 + h + GAP, w, h, rot: 0.02 },
  ];
}

function drawTitle(ctx: Ctx, theme: PosterThemeDef, rawText: string) {
  const family = fontFamily(theme.title.font);
  const weight = theme.title.font === "serif" ? 400 : theme.title.font === "sans" ? 800 : 700;
  const { text, size } = fitSingleLine(
    ctx,
    rawText,
    (s) => `${weight} ${s}px ${family}`,
    170,
    72,
    POSTER_W - 260,
  );
  const y = 190;
  ctx.save();
  ctx.translate(POSTER_W / 2, y);
  ctx.rotate(theme.title.rotation);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  if (theme.title.box) {
    const b = theme.title.box;
    const tw = ctx.measureText(text).width;
    const bw = tw + 110;
    const bh = size * 1.3;
    ctx.fillStyle = b.shadow;
    ctx.fillRect(-bw / 2 + 20, -bh / 2 + 20, bw, bh);
    ctx.fillStyle = b.fill;
    ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
    ctx.lineWidth = 10;
    ctx.strokeStyle = b.border;
    ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
  }
  if (theme.title.outline) {
    ctx.strokeStyle = theme.title.outline;
    ctx.lineWidth = size * 0.16;
    ctx.strokeText(text, 0, 0);
  }
  if (theme.title.glow) {
    ctx.shadowColor = theme.title.glow;
    ctx.shadowBlur = 40;
  }
  const color = theme.title.color;
  ctx.fillStyle = typeof color === "function" ? color(ctx, 0, size) : color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

export async function renderPoster(
  stripA: HTMLCanvasElement,
  stripB: HTMLCanvasElement,
  themeId: PosterThemeId,
  text: PosterTextOptions,
): Promise<HTMLCanvasElement> {
  const theme = getPosterTheme(themeId);
  if (typeof document !== "undefined" && document.fonts?.ready) await document.fonts.ready;

  const canvas = document.createElement("canvas");
  canvas.width = POSTER_W;
  canvas.height = POSTER_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not initialize 2D canvas context.");

  const seed = themeId.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  theme.paintUnder(ctx, mulberry32(seed));

  const strips = placeStrips(stripA.width, stripA.height);
  if (theme.stripStyle === "glass") drawGlassPanels(ctx, canvas, strips);
  [stripA, stripB].forEach((img, i) => {
    const s = strips[i];
    ctx.save();
    ctx.translate(s.x + s.w / 2, s.y + s.h / 2);
    ctx.rotate(s.rot);
    if (theme.stripStyle === "brutal") {
      // Hard offset shadow + thick ink border
      ctx.fillStyle = "#111111";
      ctx.fillRect(-s.w / 2 + 26, -s.h / 2 + 26, s.w, s.h);
      ctx.drawImage(img, -s.w / 2, -s.h / 2, s.w, s.h);
      ctx.lineWidth = 12;
      ctx.strokeStyle = "#111111";
      ctx.strokeRect(-s.w / 2, -s.h / 2, s.w, s.h);
    } else {
      ctx.shadowColor = theme.stripShadow;
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 16;
      ctx.drawImage(img, -s.w / 2, -s.h / 2, s.w, s.h);
    }
    ctx.restore();
  });

  theme.paintOver(ctx, mulberry32(seed + 1), strips);

  drawTitle(ctx, theme, text.title.trim() || theme.defaultTitle);

  const dateText = text.dateText.trim();
  if (text.showDate && dateText) {
    const parts = dateText.split(/[.\-/ ]/).filter(Boolean);
    if (theme.id === "newspaper") {
      ctx.save();
      ctx.fillStyle = theme.inkColor;
      ctx.font = `600 30px ${fontFamily("sans")}`;
      ctx.textAlign = "center";
      ctx.fillText(`EDISI SPESIAL  ·  ${dateText}  ·  HARGA: SATU SENYUM`, POSTER_W / 2, 280);
      ctx.restore();
    } else if (parts.length >= 3) {
      // Badges are white, so their text is always dark regardless of theme.
      badge(ctx, POSTER_W - 230, 330, 52, parts[2], "#FFFFFF", "#1E1E24");
      badge(ctx, POSTER_W - 130, 380, 44, parts[1], "#FFFFFF", "#1E1E24");
    } else {
      label(ctx, POSTER_W - 220, 340, dateText, "#FFFFFF", "#1E1E24", 0.06, 30);
    }
  }

  ctx.save();
  ctx.fillStyle = theme.brandColor ?? theme.inkColor;
  ctx.globalAlpha = 0.68;
  ctx.font = `500 20px ${fontFamily("sans")}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("photobooth.wynnsea.my.id", POSTER_W / 2, POSTER_H - 48);
  ctx.restore();

  return canvas;
}
