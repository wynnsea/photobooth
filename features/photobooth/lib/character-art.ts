import { getAssetCharacter } from "../constants/asset-characters";
import type { BuiltInCharacterId, CharacterId } from "../types/photobooth";
import { drawChibi, type ChibiSpec } from "./chibi-art";
import { CHIBI_ROSTER, type ChibiId } from "./chibi-roster";

/**
 * Original chibi character stickers drawn with Canvas 2D paths.
 * Every drawer works in unit space: the character fits roughly inside
 * a 1×1 box centred on the origin (x, y ∈ [-0.5, 0.5]).
 */

type Ctx = CanvasRenderingContext2D;
type Drawer = (ctx: Ctx) => void;

const OUTLINE = "#5A3448";
const BLUSH = "rgba(255, 128, 160, 0.55)";

function ellipse(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  stroke = true,
  rotation = 0,
) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) ctx.stroke();
}

function fillStroke(ctx: Ctx, fill: string, stroke = true) {
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) ctx.stroke();
}

function blush(ctx: Ctx, y: number, gap: number, rx = 0.07, ry = 0.04) {
  ellipse(ctx, -gap, y, rx, ry, BLUSH, false);
  ellipse(ctx, gap, y, rx, ry, BLUSH, false);
}

function dotEyes(ctx: Ctx, y: number, gap: number, r = 0.034) {
  for (const side of [-1, 1]) {
    ellipse(ctx, side * gap, y, r, r * 1.2, OUTLINE, false);
    ellipse(ctx, side * gap + r * 0.35, y - r * 0.45, r * 0.38, r * 0.38, "#FFFFFF", false);
  }
}

function catMouth(ctx: Ctx, y: number, w = 0.045) {
  ctx.save();
  ctx.lineWidth = 0.018;
  ctx.beginPath();
  ctx.arc(-w / 2, y, w / 2, 0, Math.PI);
  ctx.arc(w / 2, y, w / 2, Math.PI, 0, true);
  ctx.stroke();
  ctx.restore();
}

function smile(ctx: Ctx, y: number, r = 0.04) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, y, r, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 0.018;
  ctx.stroke();
  ctx.restore();
}

function openMouth(ctx: Ctx, y: number, r = 0.04) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, y, r, 0, Math.PI);
  ctx.closePath();
  ctx.fillStyle = "#E25A7A";
  ctx.fill();
  ctx.lineWidth = 0.016;
  ctx.stroke();
  ctx.restore();
}

function starPath(ctx: Ctx, cx: number, cy: number, outer: number, inner: number, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / points) * i - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function heartPath(ctx: Ctx, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.35);
  ctx.bezierCurveTo(cx + s * 0.65, cy - s * 0.35, cx + s * 1.15, cy + s * 0.35, cx, cy + s);
  ctx.bezierCurveTo(cx - s * 1.15, cy + s * 0.35, cx - s * 0.65, cy - s * 0.35, cx, cy + s * 0.35);
  ctx.closePath();
}

function bow(ctx: Ctx, x: number, y: number, s: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * s * 0.9, -s * 0.75, side * s, 0);
    ctx.quadraticCurveTo(side * s * 0.9, s * 0.75, 0, 0);
    fillStroke(ctx, color);
  }
  ellipse(ctx, 0, 0, s * 0.22, s * 0.26, color);
  ctx.restore();
}

// ── Animals & friends ────────────────────────────────────

const drawBunny: Drawer = (ctx) => {
  for (const side of [-1, 1]) {
    ellipse(ctx, side * 0.13, -0.27, 0.085, 0.22, "#FFFFFF", true, side * 0.14);
    ellipse(ctx, side * 0.13, -0.26, 0.04, 0.15, "#FFC6D9", false, side * 0.14);
  }
  ellipse(ctx, 0, 0.12, 0.35, 0.29, "#FFFFFF");
  dotEyes(ctx, 0.1, 0.13);
  blush(ctx, 0.19, 0.21);
  catMouth(ctx, 0.17, 0.04);
  bow(ctx, 0.2, -0.13, 0.085, "#FF8FB5");
};

const drawKitty: Drawer = (ctx) => {
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 0.34, -0.02);
    ctx.lineTo(side * 0.3, -0.36);
    ctx.lineTo(side * 0.06, -0.2);
    ctx.closePath();
    fillStroke(ctx, "#FFF3E6");
    ctx.beginPath();
    ctx.moveTo(side * 0.28, -0.08);
    ctx.lineTo(side * 0.27, -0.27);
    ctx.lineTo(side * 0.13, -0.19);
    ctx.closePath();
    fillStroke(ctx, "#FFC2D6", false);
  }
  ellipse(ctx, 0, 0.07, 0.37, 0.3, "#FFF3E6");
  // tabby stripes
  ctx.save();
  ctx.lineWidth = 0.022;
  ctx.strokeStyle = "#F2B38A";
  for (const dx of [-0.06, 0, 0.06]) {
    ctx.beginPath();
    ctx.moveTo(dx, -0.22);
    ctx.lineTo(dx, -0.14);
    ctx.stroke();
  }
  ctx.restore();
  dotEyes(ctx, 0.06, 0.14);
  ellipse(ctx, 0, 0.12, 0.025, 0.018, "#FF8FB5", false);
  catMouth(ctx, 0.15, 0.045);
  blush(ctx, 0.17, 0.23);
  ctx.save();
  ctx.lineWidth = 0.014;
  for (const side of [-1, 1]) {
    for (const dy of [-0.025, 0.025]) {
      ctx.beginPath();
      ctx.moveTo(side * 0.3, 0.13 + dy);
      ctx.lineTo(side * 0.44, 0.11 + dy * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
  bow(ctx, -0.2, -0.17, 0.08, "#FF6F9C");
};

const drawBear: Drawer = (ctx) => {
  for (const side of [-1, 1]) {
    ellipse(ctx, side * 0.26, -0.2, 0.11, 0.11, "#D29B74");
    ellipse(ctx, side * 0.26, -0.2, 0.055, 0.055, "#F6CDB6", false);
  }
  ellipse(ctx, 0, 0.06, 0.36, 0.31, "#D29B74");
  ellipse(ctx, 0, 0.16, 0.14, 0.1, "#F8E1CF");
  ellipse(ctx, 0, 0.12, 0.045, 0.03, OUTLINE, false);
  catMouth(ctx, 0.16, 0.04);
  dotEyes(ctx, 0.04, 0.15);
  blush(ctx, 0.14, 0.23);
  heartPath(ctx, 0.22, -0.08, 0.07);
  fillStroke(ctx, "#FF6F9C");
};

const drawPanda: Drawer = (ctx) => {
  for (const side of [-1, 1]) ellipse(ctx, side * 0.26, -0.19, 0.1, 0.1, "#3A2E36");
  ellipse(ctx, 0, 0.06, 0.37, 0.31, "#FFFFFF");
  for (const side of [-1, 1]) {
    ellipse(ctx, side * 0.14, 0.05, 0.08, 0.1, "#3A2E36", false, side * -0.5);
    ellipse(ctx, side * 0.13, 0.05, 0.03, 0.034, "#FFFFFF", false);
    ellipse(ctx, side * 0.13, 0.055, 0.016, 0.018, "#3A2E36", false);
  }
  ellipse(ctx, 0, 0.15, 0.035, 0.024, "#3A2E36", false);
  smile(ctx, 0.17, 0.035);
  blush(ctx, 0.19, 0.25, 0.055, 0.032);
  // bamboo leaf
  ellipse(ctx, 0.27, -0.03, 0.03, 0.1, "#8BD47A", true, 0.9);
};

const drawPuppy: Drawer = (ctx) => {
  ellipse(ctx, 0, 0.06, 0.34, 0.3, "#F8E6CC");
  ellipse(ctx, 0.13, 0.02, 0.1, 0.09, "#E6B98D", false);
  for (const side of [-1, 1]) {
    ellipse(ctx, side * 0.33, 0.04, 0.1, 0.21, "#B98157", true, side * 0.35);
  }
  ellipse(ctx, 0, 0.16, 0.13, 0.09, "#FFF6EA");
  ellipse(ctx, 0, 0.11, 0.05, 0.034, OUTLINE, false);
  ctx.beginPath();
  ctx.ellipse(0, 0.2, 0.03, 0.045, 0, 0, Math.PI);
  fillStroke(ctx, "#FF8FA8");
  catMouth(ctx, 0.16, 0.04);
  dotEyes(ctx, 0.03, 0.14);
  blush(ctx, 0.14, 0.22);
};

const drawFrog: Drawer = (ctx) => {
  for (const side of [-1, 1]) ellipse(ctx, side * 0.18, -0.13, 0.13, 0.13, "#9EDD8F");
  ellipse(ctx, 0, 0.1, 0.39, 0.26, "#9EDD8F");
  for (const side of [-1, 1]) {
    ellipse(ctx, side * 0.18, -0.13, 0.085, 0.085, "#FFFFFF");
    ellipse(ctx, side * 0.19, -0.12, 0.045, 0.05, OUTLINE, false);
    ellipse(ctx, side * 0.2 + 0.015, -0.14, 0.016, 0.016, "#FFFFFF", false);
  }
  ctx.save();
  ctx.lineWidth = 0.02;
  ctx.beginPath();
  ctx.arc(0, 0.06, 0.15, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
  blush(ctx, 0.15, 0.25, 0.065, 0.04);
};

const drawChick: Drawer = (ctx) => {
  ctx.save();
  ctx.lineWidth = 0.022;
  ctx.beginPath();
  ctx.moveTo(-0.02, -0.3);
  ctx.quadraticCurveTo(-0.08, -0.44, 0.0, -0.42);
  ctx.moveTo(0.02, -0.3);
  ctx.quadraticCurveTo(0.08, -0.46, 0.12, -0.38);
  ctx.stroke();
  ctx.restore();
  for (const side of [-1, 1]) ellipse(ctx, side * 0.36, 0.12, 0.08, 0.13, "#FFD54F", true, side * -0.5);
  ellipse(ctx, 0, 0.05, 0.36, 0.36, "#FFE27A");
  ctx.beginPath();
  ctx.moveTo(-0.06, 0.08);
  ctx.lineTo(0, 0.03);
  ctx.lineTo(0.06, 0.08);
  ctx.lineTo(0, 0.14);
  ctx.closePath();
  fillStroke(ctx, "#FF9F43");
  dotEyes(ctx, 0.0, 0.13);
  blush(ctx, 0.11, 0.22);
};

const drawStrawberry: Drawer = (ctx) => {
  ctx.beginPath();
  ctx.moveTo(0, 0.44);
  ctx.bezierCurveTo(-0.32, 0.3, -0.44, 0.0, -0.32, -0.18);
  ctx.quadraticCurveTo(0, -0.3, 0.32, -0.18);
  ctx.bezierCurveTo(0.44, 0.0, 0.32, 0.3, 0, 0.44);
  ctx.closePath();
  fillStroke(ctx, "#FF6B8A");
  const seeds: [number, number][] = [
    [-0.22, -0.06], [0.22, -0.06], [-0.18, 0.2], [0.18, 0.2], [0, 0.32], [-0.08, -0.14], [0.1, -0.14],
  ];
  for (const [x, y] of seeds) ellipse(ctx, x, y, 0.016, 0.024, "#FFE7A3", false);
  ctx.save();
  ctx.translate(0, -0.22);
  for (let i = 0; i < 5; i++) {
    ctx.rotate((Math.PI * 2) / 5);
    ellipse(ctx, 0, -0.08, 0.05, 0.1, "#6FCF7F");
  }
  ctx.restore();
  dotEyes(ctx, 0.06, 0.12, 0.03);
  blush(ctx, 0.14, 0.2, 0.055, 0.032);
  openMouth(ctx, 0.12, 0.03);
};

const drawCloud: Drawer = (ctx) => {
  ctx.beginPath();
  ctx.arc(-0.22, 0.08, 0.17, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(-0.08, -0.1, 0.17, Math.PI, Math.PI * 1.85);
  ctx.arc(0.13, -0.08, 0.19, Math.PI * 1.2, Math.PI * 1.95);
  ctx.arc(0.25, 0.1, 0.15, Math.PI * 1.5, Math.PI * 0.5);
  ctx.closePath();
  fillStroke(ctx, "#FFFFFF");
  dotEyes(ctx, 0.07, 0.11, 0.03);
  blush(ctx, 0.14, 0.2, 0.055, 0.032);
  smile(ctx, 0.11, 0.035);
};

const drawGhost: Drawer = (ctx) => {
  ctx.beginPath();
  ctx.moveTo(-0.3, 0.32);
  ctx.lineTo(-0.3, -0.06);
  ctx.arc(0, -0.06, 0.3, Math.PI, 0);
  ctx.lineTo(0.3, 0.32);
  for (let i = 0; i < 3; i++) {
    const x0 = 0.3 - i * 0.2;
    ctx.quadraticCurveTo(x0 - 0.05, 0.42, x0 - 0.1, 0.34);
    ctx.quadraticCurveTo(x0 - 0.15, 0.26, x0 - 0.2, 0.32);
  }
  ctx.closePath();
  fillStroke(ctx, "#FFFFFF");
  for (const side of [-1, 1]) ellipse(ctx, side * 0.11, -0.02, 0.04, 0.06, OUTLINE, false);
  for (const side of [-1, 1]) ellipse(ctx, side * 0.11 + 0.012, -0.04, 0.014, 0.014, "#FFFFFF", false);
  blush(ctx, 0.07, 0.19, 0.06, 0.032);
  openMouth(ctx, 0.06, 0.035);
  ellipse(ctx, -0.34, 0.1, 0.06, 0.04, "#FFFFFF", true, 0.6);
  ellipse(ctx, 0.34, 0.1, 0.06, 0.04, "#FFFFFF", true, -0.6);
};

const drawMochi: Drawer = (ctx) => {
  ctx.beginPath();
  ctx.moveTo(-0.42, 0.24);
  ctx.bezierCurveTo(-0.44, -0.24, 0.44, -0.24, 0.42, 0.24);
  ctx.quadraticCurveTo(0, 0.34, -0.42, 0.24);
  ctx.closePath();
  fillStroke(ctx, "#FFD3E2");
  ellipse(ctx, -0.18, -0.04, 0.08, 0.04, "rgba(255,255,255,0.7)", false, -0.4);
  ellipse(ctx, 0.08, -0.2, 0.06, 0.12, "#8BD47A", true, 0.9);
  ellipse(ctx, -0.04, -0.2, 0.05, 0.05, "#FF8FB5");
  dotEyes(ctx, 0.08, 0.12, 0.03);
  blush(ctx, 0.15, 0.22, 0.06, 0.032);
  catMouth(ctx, 0.14, 0.04);
};

const drawStar: Drawer = (ctx) => {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineWidth = 0.05;
  starPath(ctx, 0, 0.04, 0.46, 0.22);
  ctx.strokeStyle = "#FFE066";
  ctx.stroke();
  ctx.restore();
  starPath(ctx, 0, 0.04, 0.46, 0.22);
  fillStroke(ctx, "#FFE066");
  dotEyes(ctx, 0.06, 0.09, 0.03);
  blush(ctx, 0.13, 0.17, 0.05, 0.03);
  smile(ctx, 0.11, 0.03);
};

const drawBond: Drawer = (ctx) => {
  // Big fluffy white dog with droopy ears
  ctx.beginPath();
  const puffs = 11;
  for (let i = 0; i <= puffs; i++) {
    const a = (Math.PI * 2 * i) / puffs;
    const r = 0.36 + (i % 2 ? 0.03 : 0);
    const x = Math.cos(a) * r;
    const y = 0.05 + Math.sin(a) * r * 0.92;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.quadraticCurveTo(Math.cos(a - 0.3) * 0.44, 0.05 + Math.sin(a - 0.3) * 0.42, x, y);
  }
  ctx.closePath();
  fillStroke(ctx, "#FFFFFF");
  for (const side of [-1, 1]) ellipse(ctx, side * 0.3, 0.02, 0.1, 0.2, "#F1ECE6", true, side * 0.25);
  ellipse(ctx, -0.13, -0.02, 0.07, 0.06, "#F1E6DA", false);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.lineWidth = 0.022;
    ctx.beginPath();
    ctx.arc(side * 0.12, 0.02, 0.04, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
    ctx.restore();
  }
  ellipse(ctx, 0, 0.12, 0.06, 0.042, "#2A2430", false);
  ellipse(ctx, 0.015, 0.105, 0.015, 0.01, "#FFFFFF", false);
  catMouth(ctx, 0.18, 0.045);
  ctx.beginPath();
  ctx.ellipse(0, 0.22, 0.035, 0.05, 0, 0, Math.PI);
  fillStroke(ctx, "#FF8FA8");
  blush(ctx, 0.15, 0.22);
};

const drawVolleyball: Drawer = (ctx) => {
  ellipse(ctx, 0, 0, 0.4, 0.4, "#FFFFFF");
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 0.4, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#FFD23F";
  ctx.beginPath();
  ctx.ellipse(-0.25, -0.2, 0.45, 0.18, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2E6BD8";
  ctx.beginPath();
  ctx.ellipse(0.28, 0.18, 0.45, 0.17, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(0, 0, 0.4, 0, Math.PI * 2);
  ctx.stroke();
  dotEyes(ctx, 0.0, 0.11, 0.03);
  blush(ctx, 0.08, 0.2, 0.05, 0.03);
  smile(ctx, 0.05, 0.035);
};

const drawPeanut: Drawer = (ctx) => {
  ctx.save();
  ctx.rotate(-0.35);
  ctx.beginPath();
  ctx.ellipse(0, -0.17, 0.2, 0.2, 0, Math.PI * 0.8, Math.PI * 2.2);
  ctx.ellipse(0, 0.17, 0.21, 0.21, 0, Math.PI * 1.8, Math.PI * 3.2);
  ctx.closePath();
  fillStroke(ctx, "#E8C48E");
  ctx.fillStyle = "rgba(160, 110, 50, 0.35)";
  for (const [x, y] of [[-0.08, -0.25], [0.07, -0.12], [-0.06, 0.12], [0.08, 0.24], [0.0, -0.32]]) {
    ctx.beginPath();
    ctx.arc(x, y, 0.018, 0, Math.PI * 2);
    ctx.fill();
  }
  dotEyes(ctx, 0.15, 0.08, 0.026);
  blush(ctx, 0.22, 0.14, 0.045, 0.028);
  catMouth(ctx, 0.22, 0.035);
  ctx.restore();
};

const chibiDrawers = Object.fromEntries(
  (Object.keys(CHIBI_ROSTER) as ChibiId[]).map((id) => [
    id,
    (ctx: Ctx) => drawChibi(ctx, CHIBI_ROSTER[id] as ChibiSpec),
  ]),
) as Record<ChibiId, Drawer>;

const DRAWERS: Record<BuiltInCharacterId, Drawer> = {
  ...chibiDrawers,
  bond: drawBond,
  volleyball: drawVolleyball,
  peanut: drawPeanut,
  bunny: drawBunny,
  kitty: drawKitty,
  bear: drawBear,
  panda: drawPanda,
  puppy: drawPuppy,
  frog: drawFrog,
  chick: drawChick,
  strawberry: drawStrawberry,
  cloud: drawCloud,
  ghost: drawGhost,
  mochi: drawMochi,
  star: drawStar,
};

const stickerCache = new Map<string, HTMLCanvasElement>();
const assetImages = new Map<string, HTMLImageElement>();

function loadAssetImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load character asset: ${src}`));
    img.src = src;
  });
}

/** Loads any SVG/image characters used by a frame. Missing files are skipped. */
export async function preloadCharacterAssets(ids: CharacterId[]) {
  await Promise.all(
    ids.map(async (id) => {
      const asset = getAssetCharacter(id);
      if (!asset || assetImages.has(id)) return;
      try {
        assetImages.set(id, await loadAssetImage(asset.src));
      } catch {
        // Leave it out; drawCharacterSticker skips characters without art.
      }
    }),
  );
}

function hasArt(id: CharacterId): boolean {
  return getAssetCharacter(id) ? assetImages.has(id) : id in DRAWERS;
}

function paintArt(ctx: Ctx, id: CharacterId) {
  const img = assetImages.get(id);
  if (img) {
    // Fit the image into the unit box, preserving its aspect ratio.
    const w = img.naturalWidth || 512;
    const h = img.naturalHeight || 512;
    const k = 1 / Math.max(w, h);
    ctx.drawImage(img, -(w * k) / 2, -(h * k) / 2, w * k, h * k);
    return;
  }
  DRAWERS[id as BuiltInCharacterId]?.(ctx);
}

function buildSticker(id: CharacterId, px: number): HTMLCanvasElement {
  const key = `${id}@${px}`;
  const cached = stickerCache.get(key);
  if (cached) return cached;

  const pad = Math.ceil(px * 0.16);
  const dim = px + pad * 2;

  const art = document.createElement("canvas");
  art.width = dim;
  art.height = dim;
  const actx = art.getContext("2d");
  if (!actx) return art;
  actx.translate(dim / 2, dim / 2);
  actx.scale(px, px);
  actx.lineWidth = 0.022;
  actx.lineJoin = "round";
  actx.lineCap = "round";
  actx.strokeStyle = OUTLINE;
  paintArt(actx, id);

  // White die-cut border: stamp a white silhouette in a ring, then the art on top.
  const silhouette = document.createElement("canvas");
  silhouette.width = dim;
  silhouette.height = dim;
  const sctx = silhouette.getContext("2d");
  const sticker = document.createElement("canvas");
  sticker.width = dim;
  sticker.height = dim;
  const kctx = sticker.getContext("2d");
  if (!sctx || !kctx) return art;

  sctx.drawImage(art, 0, 0);
  sctx.globalCompositeOperation = "source-in";
  sctx.fillStyle = "#FFFFFF";
  sctx.fillRect(0, 0, dim, dim);

  const ring = Math.max(1.5, px * 0.045);
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * 2 * i) / 16;
    kctx.drawImage(silhouette, Math.cos(a) * ring, Math.sin(a) * ring);
  }
  kctx.drawImage(art, 0, 0);

  if (stickerCache.size > 200) stickerCache.clear();
  stickerCache.set(key, sticker);
  return sticker;
}

/** Draws a character sticker centred on (cx, cy) with the given logical size. */
export function drawCharacterSticker(
  ctx: Ctx,
  id: CharacterId,
  cx: number,
  cy: number,
  size: number,
  rotation = 0,
) {
  if (!hasArt(id)) return;
  const transform = ctx.getTransform();
  const deviceScale = Math.hypot(transform.a, transform.b) || 1;
  const px = Math.max(12, Math.round(size * deviceScale));
  const sticker = buildSticker(id, px);
  const logical = sticker.width / deviceScale;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.shadowColor = "rgba(42, 86, 119, 0.2)";
  ctx.shadowBlur = size * 0.08;
  ctx.shadowOffsetY = size * 0.03;
  ctx.drawImage(sticker, -logical / 2, -logical / 2, logical, logical);
  ctx.restore();
}

export { heartPath, starPath };
