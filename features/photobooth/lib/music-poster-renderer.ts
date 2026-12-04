import { FILTER_MAP } from "../constants/filters";
import {
  MUSIC_DEFAULT_ARTIST,
  MUSIC_DEFAULT_TITLE,
  type MusicPosterThemeId,
} from "../constants/music-poster";
import type { CapturedShot, StripCustomization } from "../types/photobooth";
import { drawImageCover, drawRoundedRectPath, fitSingleLine, loadImage } from "./canvas-renderer";

/**
 * "Now playing" poster: a dark music-player screen where the photos are album
 * covers in a 3D carousel, with a mini player bar and playback controls.
 */

export const MUSIC_W = 1080;
export const MUSIC_H = 1920;

type Ctx = CanvasRenderingContext2D;

interface Palette {
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  glow: string;
  accent: string;
  cardTop: string;
  cardBottom: string;
  edge: string;
}

const PALETTES: Record<MusicPosterThemeId, Palette> = {
  "now-playing": {
    bgTop: "#22549C",
    bgMid: "#0B1A33",
    bgBottom: "#04080F",
    glow: "rgba(96, 150, 255, 0.28)",
    accent: "#7FB0FF",
    cardTop: "rgba(30, 40, 62, 0.96)",
    cardBottom: "rgba(10, 15, 27, 0.97)",
    edge: "rgba(200, 220, 255, 0.6)",
  },
  "now-playing-rose": {
    bgTop: "#9A3A72",
    bgMid: "#2A0F24",
    bgBottom: "#0D040B",
    glow: "rgba(255, 130, 200, 0.26)",
    accent: "#FF9FD0",
    cardTop: "rgba(58, 28, 52, 0.96)",
    cardBottom: "rgba(22, 9, 20, 0.97)",
    edge: "rgba(255, 215, 236, 0.6)",
  },
};

const SIDE_TITLES = ["Golden Hour", "Kita Berdua", "Happy Days", "Bestie Forever"];

function sans(weight: number, size: number): string {
  const v =
    typeof document !== "undefined"
      ? getComputedStyle(document.documentElement).getPropertyValue("--font-inter-tight").trim()
      : "";
  return `${weight} ${size}px ${v ? `${v}, ` : ""}system-ui, sans-serif`;
}

type Photo = { img: HTMLImageElement; id: string } | null;

function drawPhoto(
  ctx: Ctx,
  photo: Photo,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  customization: Pick<StripCustomization, "filterId" | "photoCrops">,
) {
  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, r);
  ctx.clip();
  if (photo) {
    const filter = FILTER_MAP[customization.filterId];
    ctx.filter = filter?.cssFilter ?? "none";
    drawImageCover(ctx, photo.img, x, y, w, h, customization.photoCrops?.[photo.id]);
    ctx.filter = "none";
    if (filter?.overlayColor) {
      ctx.globalCompositeOperation = filter.overlayBlend ?? "soft-light";
      ctx.fillStyle = filter.overlayColor;
      ctx.fillRect(x, y, w, h);
    }
  } else {
    ctx.fillStyle = "#1B2436";
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

/** Small round badge with sound bars: our own "music app" mark. */
function drawMark(ctx: Ctx, cx: number, cy: number, r: number, fg: string, bg: string) {
  ctx.save();
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bg;
  const bars = [0.35, 0.7, 1, 0.6, 0.4];
  const bw = r * 0.16;
  bars.forEach((hgt, i) => {
    const bx = cx + (i - 2) * bw * 1.7 - bw / 2;
    const bh = r * 1.05 * hgt;
    drawRoundedRectPath(ctx, bx, cy - bh / 2, bw, bh, bw / 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawBrand(ctx: Ctx, cx: number, cy: number, size: number, label: string, color: string, bg: string, align: "center" | "left" = "center") {
  ctx.save();
  ctx.font = sans(600, size);
  const tw = ctx.measureText(label).width;
  const r = size * 0.62;
  const total = r * 2 + size * 0.35 + tw;
  const startX = align === "center" ? cx - total / 2 : cx;
  drawMark(ctx, startX + r, cy, r, color, bg);
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(label, startX + r * 2 + size * 0.35, cy + size * 0.04);
  ctx.restore();
}

/** One track card, drawn flat on its own canvas so it can be warped for the carousel. */
function makeCard(
  w: number,
  h: number,
  photo: Photo,
  title: string,
  artist: string,
  p: Palette,
  customization: Pick<StripCustomization, "filterId" | "photoCrops">,
  dim = 0,
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const r = w * 0.075;
  const bw = Math.max(2, w * 0.006);

  drawRoundedRectPath(ctx, bw, bw, w - bw * 2, h - bw * 2, r);
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, p.cardTop);
  bg.addColorStop(1, p.cardBottom);
  ctx.fillStyle = bg;
  ctx.fill();
  const edge = ctx.createLinearGradient(0, 0, w, h);
  edge.addColorStop(0, p.edge);
  edge.addColorStop(0.45, "rgba(255,255,255,0.12)");
  edge.addColorStop(1, "rgba(255,255,255,0.32)");
  ctx.strokeStyle = edge;
  ctx.lineWidth = bw * 1.6;
  ctx.stroke();

  const pad = w * 0.075;
  const pw = w - pad * 2;
  const ph = pw * 1.02;
  drawPhoto(ctx, photo, pad, pad, pw, ph, w * 0.035, customization);

  const titleFit = fitSingleLine(ctx, title, (s) => sans(700, s), w * 0.08, w * 0.05, pw);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = sans(700, titleFit.size);
  ctx.textBaseline = "alphabetic";
  ctx.fillText(titleFit.text, pad, pad + ph + w * 0.14);

  const artistFit = fitSingleLine(ctx, artist, (s) => sans(500, s), w * 0.058, w * 0.04, pw);
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.font = sans(500, artistFit.size);
  ctx.fillText(artistFit.text, pad, pad + ph + w * 0.225);

  drawBrand(ctx, pad, h - pad - w * 0.02, w * 0.055, "Wynnsea", "rgba(255,255,255,0.85)", p.cardBottom, "left");

  if (dim > 0) {
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = `rgba(3, 6, 14, ${dim})`;
    ctx.fillRect(0, 0, w, h);
  }
  return c;
}

/**
 * Draw `card` into the box (x, y, w, h) as if turned toward the centre:
 * each vertical slice is scaled between `leftScale` and `rightScale`.
 */
function drawWarped(ctx: Ctx, card: HTMLCanvasElement, x: number, y: number, w: number, h: number, leftScale: number, rightScale: number) {
  const slices = 90;
  const sw = card.width / slices;
  const dw = w / slices;
  for (let i = 0; i < slices; i++) {
    const t = (i + 0.5) / slices;
    const s = leftScale + (rightScale - leftScale) * t;
    const dh = h * s;
    ctx.drawImage(card, i * sw, 0, sw + 0.5, card.height, x + i * dw, y + (h - dh) / 2, dw + 0.6, dh);
  }
}

function drawShuffle(ctx: Ctx, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx - s, cy - s * 0.55);
  ctx.bezierCurveTo(cx - s * 0.2, cy - s * 0.55, cx + s * 0.1, cy + s * 0.55, cx + s * 0.85, cy + s * 0.55);
  ctx.moveTo(cx - s, cy + s * 0.55);
  ctx.bezierCurveTo(cx - s * 0.2, cy + s * 0.55, cx + s * 0.1, cy - s * 0.55, cx + s * 0.85, cy - s * 0.55);
  ctx.stroke();
  for (const dy of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.55, cy + dy * s * 0.55 - s * 0.3);
    ctx.lineTo(cx + s * 0.9, cy + dy * s * 0.55);
    ctx.lineTo(cx + s * 0.55, cy + dy * s * 0.55 + s * 0.3);
    ctx.stroke();
  }
}

function drawSkip(ctx: Ctx, cx: number, cy: number, s: number, dir: 1 | -1) {
  ctx.beginPath();
  ctx.moveTo(cx - dir * s * 0.55, cy - s * 0.7);
  ctx.lineTo(cx + dir * s * 0.6, cy);
  ctx.lineTo(cx - dir * s * 0.55, cy + s * 0.7);
  ctx.closePath();
  ctx.fill();
  drawRoundedRectPath(ctx, cx + dir * s * 0.62 - (dir > 0 ? 0 : s * 0.22), cy - s * 0.72, s * 0.22, s * 1.44, s * 0.08);
  ctx.fill();
}

function drawRepeat(ctx: Ctx, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.9, cy + s * 0.15);
  ctx.lineTo(cx - s * 0.9, cy - s * 0.1);
  ctx.quadraticCurveTo(cx - s * 0.9, cy - s * 0.55, cx - s * 0.45, cy - s * 0.55);
  ctx.lineTo(cx + s * 0.75, cy - s * 0.55);
  ctx.moveTo(cx + s * 0.9, cy - s * 0.15);
  ctx.lineTo(cx + s * 0.9, cy + s * 0.1);
  ctx.quadraticCurveTo(cx + s * 0.9, cy + s * 0.55, cx + s * 0.45, cy + s * 0.55);
  ctx.lineTo(cx - s * 0.75, cy + s * 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + s * 0.45, cy - s * 0.85);
  ctx.lineTo(cx + s * 0.78, cy - s * 0.55);
  ctx.lineTo(cx + s * 0.45, cy - s * 0.25);
  ctx.moveTo(cx - s * 0.45, cy + s * 0.25);
  ctx.lineTo(cx - s * 0.78, cy + s * 0.55);
  ctx.lineTo(cx - s * 0.45, cy + s * 0.85);
  ctx.stroke();
}

function formatTime(sec: number) {
  return `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, "0")}`;
}

export async function renderMusicPoster(
  shots: (CapturedShot | null)[],
  customization: StripCustomization,
  themeId: MusicPosterThemeId,
): Promise<HTMLCanvasElement> {
  const p = PALETTES[themeId];
  if (typeof document !== "undefined" && document.fonts?.ready) await document.fonts.ready;

  const real = shots.filter((s): s is CapturedShot => !!s);
  const loaded: Photo[] = await Promise.all(
    real.map(async (s) => ({ img: await loadImage(s.dataUrl), id: s.id })),
  );
  const count = Math.max(1, loaded.length);
  const coverIdx = Math.min(Math.max(0, customization.posterCoverIndex ?? 0), count - 1);
  const pick = (offset: number): Photo => loaded[(coverIdx + offset + count * 4) % count] ?? null;

  const title = customization.posterTitle.trim() || MUSIC_DEFAULT_TITLE;
  const artist = customization.posterArtist?.trim() || MUSIC_DEFAULT_ARTIST;

  const canvas = document.createElement("canvas");
  canvas.width = MUSIC_W;
  canvas.height = MUSIC_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not initialize 2D canvas context.");

  // Background: deep radial glow
  const bg = ctx.createRadialGradient(540, 420, 40, 540, 760, 1250);
  bg.addColorStop(0, p.bgTop);
  bg.addColorStop(0.42, p.bgMid);
  bg.addColorStop(1, p.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, MUSIC_W, MUSIC_H);
  const halo = ctx.createRadialGradient(540, 820, 60, 540, 820, 620);
  halo.addColorStop(0, p.glow);
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, MUSIC_W, MUSIC_H);

  // Brand on top
  drawBrand(ctx, 540, 345, 40, "Wynnsea Music", "#FFFFFF", p.bgMid);

  // Carousel: outer cards → inner cards → centre card
  const cardCy = 835;
  const side = (offset: number, i: number) =>
    makeCard(300, 520, pick(offset), SIDE_TITLES[i % SIDE_TITLES.length], artist, p, customization, offset === -2 || offset === 2 ? 0.45 : 0.25);

  const outerH = 520;
  const innerH = 600;
  drawWarped(ctx, side(-2, 0), 12, cardCy - outerH / 2, 160, outerH, 0.86, 1);
  drawWarped(ctx, side(2, 3), MUSIC_W - 12 - 160, cardCy - outerH / 2, 160, outerH, 1, 0.86);
  drawWarped(ctx, side(-1, 1), 150, cardCy - innerH / 2, 200, innerH, 0.88, 1);
  drawWarped(ctx, side(1, 2), MUSIC_W - 150 - 200, cardCy - innerH / 2, 200, innerH, 1, 0.88);

  const cw = 430;
  const ch = 740;
  const cx = (MUSIC_W - cw) / 2;
  const cy = cardCy - ch / 2;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 70;
  ctx.shadowOffsetY = 40;
  ctx.fillStyle = "rgba(0,0,0,0.5)";
  drawRoundedRectPath(ctx, cx + 10, cy + 20, cw - 20, ch - 20, 32);
  ctx.fill();
  ctx.restore();
  ctx.drawImage(makeCard(cw, ch, pick(0), title, artist, p, customization), cx, cy);

  // Mini player bar
  const barX = 105;
  const barY = 1345;
  const barW = 870;
  const barH = 118;
  ctx.save();
  drawRoundedRectPath(ctx, barX, barY, barW, barH, barH / 2);
  ctx.fillStyle = "rgba(14, 20, 34, 0.82)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  const total = 120 + count * 21;
  const elapsed = Math.round(total * 0.3);
  // progress line along the top edge
  const trackX0 = barX + 150;
  const trackX1 = barX + barW - 150;
  const progX = trackX0 + (trackX1 - trackX0) * (elapsed / total);
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.moveTo(trackX0, barY);
  ctx.lineTo(trackX1, barY);
  ctx.stroke();
  const prog = ctx.createLinearGradient(trackX0, 0, progX, 0);
  prog.addColorStop(0, "rgba(255,255,255,0.15)");
  prog.addColorStop(1, p.accent);
  ctx.strokeStyle = prog;
  ctx.beginPath();
  ctx.moveTo(trackX0, barY);
  ctx.lineTo(progX, barY);
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.shadowColor = p.accent;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(progX, barY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawPhoto(ctx, pick(0), barX + 52, barY + 21, 76, 76, 12, customization);
  const textX = barX + 152;
  const textW = 400;
  ctx.save();
  ctx.textBaseline = "alphabetic";
  const t1 = fitSingleLine(ctx, title, (s) => sans(600, s), 30, 22, textW);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = sans(600, t1.size);
  ctx.fillText(t1.text, textX, barY + 54);
  const t2 = fitSingleLine(ctx, artist, (s) => sans(500, s), 24, 18, textW);
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.font = sans(500, t2.size);
  ctx.fillText(t2.text, textX, barY + 88);

  // waveform
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  const wave = [0.3, 0.6, 0.45, 0.9, 0.55, 1, 0.5, 0.75, 0.35];
  wave.forEach((hgt, i) => {
    const bh = 44 * hgt;
    drawRoundedRectPath(ctx, barX + 590 + i * 9, barY + barH / 2 - bh / 2, 4, bh, 2);
    ctx.fill();
  });

  ctx.textAlign = "right";
  ctx.font = sans(500, 26);
  const totalText = ` / ${formatTime(total)}`;
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillText(totalText, barX + barW - 50, barY + barH / 2 + 9);
  const tw = ctx.measureText(totalText).width;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(formatTime(elapsed), barX + barW - 50 - tw, barY + barH / 2 + 9);
  ctx.restore();

  // Controls
  const cyc = 1600;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 6;
  ctx.strokeStyle = p.accent;
  drawShuffle(ctx, 235, cyc, 26);
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#FFFFFF";
  drawSkip(ctx, 385, cyc, 26, -1);
  drawSkip(ctx, 695, cyc, 26, 1);
  drawRepeat(ctx, 845, cyc, 26);

  const play = ctx.createRadialGradient(540, cyc - 30, 10, 540, cyc, 80);
  play.addColorStop(0, "rgba(255,255,255,0.16)");
  play.addColorStop(1, "rgba(255,255,255,0.04)");
  ctx.fillStyle = play;
  ctx.beginPath();
  ctx.arc(540, cyc, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  for (const dx of [-17, 17]) {
    drawRoundedRectPath(ctx, 540 + dx - 8, cyc - 30, 16, 60, 5);
    ctx.fill();
  }
  ctx.restore();

  // Footer: date + credit
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  const dateText = customization.dateText.trim();
  if (customization.showDate && dateText) {
    ctx.font = sans(600, 26);
    ctx.fillText(dateText, 540, 1800);
  }
  if (customization.showBrandMark) {
    ctx.font = sans(500, 20);
    ctx.globalAlpha = 0.75;
    ctx.fillText("photobooth by wynnsea", 540, 1860);
  }
  ctx.restore();

  return canvas;
}
