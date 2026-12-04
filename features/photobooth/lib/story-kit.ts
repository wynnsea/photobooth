import type { BuiltInCharacterId, StripCustomization } from "../types/photobooth";
import { MONTHS_ID, type StoryPosterThemeId } from "../constants/story-poster";
import { drawRoundedRectPath, fitSingleLine } from "./canvas-renderer";
import { drawPhoto, sans, type Ctx, type Photo } from "./poster-kit";

/** Shared canvas pieces for the 9:16 story templates. */

export const STORY_W = 1080;
export const STORY_H = 1920;

export interface StoryArgs {
  ctx: Ctx;
  pick: (offset: number) => Photo;
  count: number;
  c: StripCustomization;
  title: string;
  subtitle: string;
  date: Date;
  theme: StoryPosterThemeId;
  /** Character sticker painter (original chibi animals). */
  sticker?: (id: BuiltInCharacterId, cx: number, cy: number, size: number, rotation?: number) => void;
}

export function longDate(d: Date) {
  return `${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
}

export function brandLine(ctx: Ctx, show: boolean, x: number, y: number, color: string, align: CanvasTextAlign = "center") {
  if (!show) return;
  ctx.save();
  ctx.font = sans(500, 22);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText("photobooth by wynnsea", x, y);
  ctx.restore();
}

// ─────────────────────────── phone chrome ───────────────────────────

export function statusBar(ctx: Ctx, color: string, y = 62) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.font = sans(600, 38);
  ctx.textBaseline = "middle";
  ctx.fillText("9:41", 92, y);
  // signal
  for (let i = 0; i < 4; i++) {
    const h = 10 + i * 6;
    drawRoundedRectPath(ctx, 826 + i * 12, y + 14 - h, 8, h, 2);
    ctx.fill();
  }
  // wifi
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(900, y + 14, 8 + i * 9, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();
  }
  // battery
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.45;
  drawRoundedRectPath(ctx, 938, y - 13, 52, 26, 8);
  ctx.stroke();
  drawRoundedRectPath(ctx, 993, y - 5, 4, 10, 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  drawRoundedRectPath(ctx, 942, y - 9, 40, 18, 5);
  ctx.fill();
  ctx.restore();
}

export function heartPath(ctx: Ctx, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.9);
  ctx.bezierCurveTo(cx - s * 1.3, cy + 0.1 * s, cx - s * 0.9, cy - s * 1.05, cx, cy - s * 0.35);
  ctx.bezierCurveTo(cx + s * 0.9, cy - s * 1.05, cx + s * 1.3, cy + 0.1 * s, cx, cy + s * 0.9);
  ctx.closePath();
}

export function cherries(ctx: Ctx, x: number, y: number, s: number, red: string) {
  ctx.save();
  ctx.strokeStyle = "#3E7A2E";
  ctx.lineWidth = s * 0.08;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - s * 0.45, y + s * 0.4);
  ctx.quadraticCurveTo(x - s * 0.2, y - s * 0.3, x + s * 0.1, y - s * 0.7);
  ctx.moveTo(x + s * 0.4, y + s * 0.5);
  ctx.quadraticCurveTo(x + s * 0.35, y - s * 0.2, x + s * 0.1, y - s * 0.7);
  ctx.stroke();
  ctx.fillStyle = "#4C9A3A";
  ctx.beginPath();
  ctx.ellipse(x + s * 0.38, y - s * 0.75, s * 0.32, s * 0.14, -0.4, 0, Math.PI * 2);
  ctx.fill();
  for (const [cx, cy] of [
    [x - s * 0.45, y + s * 0.55],
    [x + s * 0.4, y + s * 0.65],
  ]) {
    ctx.fillStyle = red;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.arc(cx - s * 0.1, cy - s * 0.1, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function bow(ctx: Ctx, x: number, y: number, s: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 3;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(dir * s * 0.9, -s * 0.7, dir * s * 1.2, s * 0.1, dir * s * 0.95, s * 0.35);
    ctx.bezierCurveTo(dir * s * 0.7, s * 0.55, dir * s * 0.3, s * 0.2, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dir * s * 0.08, s * 0.1);
    ctx.lineTo(dir * s * 0.5, s * 1.1);
    ctx.lineTo(dir * s * 0.28, s * 1.0);
    ctx.lineTo(dir * s * 0.16, s * 1.15);
    ctx.lineTo(0, s * 0.15);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, s * 0.05, s * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function sparkle(ctx: Ctx, x: number, y: number, s: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x, y, x + s, y);
  ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s, y);
  ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fill();
  ctx.restore();
}

export function starShape(ctx: Ctx, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
}

// ─────────────────────────── edit-style pieces ───────────────────────────

export const IOS_BLUE = "#0A84FF";

/** Tiny deterministic random (same layout every render). */
export function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}

/** White rounded card with a soft drop shadow (iOS widget / app window). */
export function card(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, fill = "#FFFFFF", shadow = 0.18) {
  ctx.save();
  ctx.shadowColor = `rgba(0,0,0,${shadow})`;
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = fill;
  drawRoundedRectPath(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.restore();
}

/** Photo "pasted" on the page: white border, rotation, drop shadow. */
export function pastedPhoto(
  ctx: Ctx,
  photo: Photo,
  cx: number,
  cy: number,
  w: number,
  h: number,
  rotation: number,
  look: Pick<StripCustomization, "filterId" | "photoCrops">,
  { border = 14, radius = 6, bottom = 0 }: { border?: number; radius?: number; bottom?: number } = {},
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.shadowColor = "rgba(0,0,0,0.28)";
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = "#FFFFFF";
  drawRoundedRectPath(ctx, -w / 2 - border, -h / 2 - border, w + border * 2, h + border * 2 + bottom, radius + border / 2);
  ctx.fill();
  ctx.shadowColor = "transparent";
  drawPhoto(ctx, photo, -w / 2, -h / 2, w, h, radius, look, "#D9D9DE");
  ctx.restore();
}

/** iMessage-style bubble. `x` is the left edge (align left) or right edge (align right). */
export function chatBubble(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  { align = "left", bg = "#E9E9EB", fg = "#111111", size = 34, maxW = 520 }: {
    align?: "left" | "right";
    bg?: string;
    fg?: string;
    size?: number;
    maxW?: number;
  } = {},
) {
  ctx.save();
  const padX = size * 0.75;
  const fit = fitSingleLine(ctx, text, (s) => sans(500, s), size, Math.round(size * 0.7), maxW - padX * 2);
  ctx.font = sans(500, fit.size);
  const w = ctx.measureText(fit.text).width + padX * 2;
  const h = size * 1.9;
  const bx = align === "left" ? x : x - w;
  ctx.shadowColor = "rgba(0,0,0,0.14)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = bg;
  drawRoundedRectPath(ctx, bx, y, w, h, h / 2);
  ctx.fill();
  // tail
  const tx = align === "left" ? bx + 6 : bx + w - 6;
  const d = align === "left" ? -1 : 1;
  ctx.beginPath();
  ctx.moveTo(tx, y + h - 22);
  ctx.quadraticCurveTo(tx + d * 4, y + h, tx + d * 18, y + h + 2);
  ctx.quadraticCurveTo(tx - d * 6, y + h - 2, tx - d * 14, y + h - 10);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = fg;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(fit.text, bx + padX, y + h / 2 + 1);
  ctx.restore();
  return h;
}

/** Blue selection badge from the photo picker, with a check or a number. */
export function checkBadge(ctx: Ctx, cx: number, cy: number, r: number, label?: string) {
  ctx.save();
  ctx.fillStyle = IOS_BLUE;
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = r * 0.16;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#FFFFFF";
  if (label) {
    ctx.font = sans(700, r * 1.05);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, cx, cy + 1);
  } else {
    ctx.lineWidth = r * 0.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.42, cy + r * 0.02);
    ctx.lineTo(cx - r * 0.1, cy + r * 0.34);
    ctx.lineTo(cx + r * 0.45, cy - r * 0.3);
    ctx.stroke();
  }
  ctx.restore();
}

export function strawberry(ctx: Ctx, cx: number, cy: number, s: number, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = "#E8303A";
  ctx.beginPath();
  ctx.moveTo(0, s * 0.62);
  ctx.bezierCurveTo(-s * 0.62, s * 0.25, -s * 0.55, -s * 0.38, 0, -s * 0.32);
  ctx.bezierCurveTo(s * 0.55, -s * 0.38, s * 0.62, s * 0.25, 0, s * 0.62);
  ctx.fill();
  ctx.fillStyle = "#FFE7A8";
  const r = rng(3);
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse((r() - 0.5) * s * 0.6, (r() - 0.25) * s * 0.7, s * 0.028, s * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#3E9A45";
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(0, -s * 0.32);
    ctx.rotate(-Math.PI / 2 + ((i - 2) * Math.PI) / 5);
    ctx.beginPath();
    ctx.ellipse(s * 0.17, 0, s * 0.19, s * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function flower(ctx: Ctx, cx: number, cy: number, r: number, petal: string, mid = "#FFD45E") {
  ctx.save();
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = mid;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Path of a paper strip with ripped top and bottom edges. */
export function tornPath(ctx: Ctx, x: number, y: number, w: number, h: number, seed = 1, rip = 14) {
  const r = rng(seed);
  ctx.beginPath();
  ctx.moveTo(x, y + r() * rip);
  for (let px = x; px <= x + w; px += 18) ctx.lineTo(px, y + r() * rip);
  ctx.lineTo(x + w, y + h - r() * rip);
  for (let px = x + w; px >= x; px -= 18) ctx.lineTo(px, y + h - r() * rip);
  ctx.closePath();
}
