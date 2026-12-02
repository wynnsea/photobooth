import type { CharacterId } from "../types/photobooth";
import { drawCharacterSticker, heartPath, preloadCharacterAssets, starPath } from "./character-art";

/**
 * Stickers people can stick anywhere on the finished photo ("Coret & Stiker").
 * Character stickers reuse the chibi art; the rest are drawn here with the same
 * white die-cut border so everything looks like one sticker sheet.
 */

type Ctx = CanvasRenderingContext2D;

export type DecorStickerGroup = "lucu" | "teks" | "karakter";

export interface DecorStickerDef {
  id: string;
  label: string;
  group: DecorStickerGroup;
}

type ShapeDrawer = (ctx: Ctx) => void;

function roundedFont(weight: number, px: number) {
  if (typeof document === "undefined") return `${weight} ${px}px sans-serif`;
  const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-fredoka").trim();
  return `${weight} ${px}px ${fam ? `${fam}, ` : ""}ui-rounded, sans-serif`;
}

/** Shapes paint into a unit box centred on 0,0 (roughly -0.5…0.5). */
const SHAPES: Record<string, { label: string; draw: ShapeDrawer }> = {
  heart: {
    label: "Hati",
    draw: (ctx) => {
      heartPath(ctx, 0, -0.46, 0.86);
      ctx.fillStyle = "#FF5C8A";
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      ctx.ellipse(-0.17, -0.12, 0.08, 0.05, -0.6, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  "heart-pastel": {
    label: "Hati pastel",
    draw: (ctx) => {
      heartPath(ctx, 0, -0.46, 0.86);
      ctx.fillStyle = "#FBCFE8";
      ctx.fill();
      ctx.strokeStyle = "#F472B6";
      ctx.lineWidth = 0.05;
      ctx.stroke();
    },
  },
  star: {
    label: "Bintang",
    draw: (ctx) => {
      starPath(ctx, 0, 0.02, 0.48, 0.22, 5);
      ctx.fillStyle = "#FFD43B";
      ctx.fill();
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 0.04;
      ctx.lineJoin = "round";
      ctx.stroke();
    },
  },
  sparkle: {
    label: "Kilau",
    draw: (ctx) => {
      const sp = (x: number, y: number, s: number, c: string) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(x, y - s);
        ctx.quadraticCurveTo(x + s * 0.18, y - s * 0.18, x + s, y);
        ctx.quadraticCurveTo(x + s * 0.18, y + s * 0.18, x, y + s);
        ctx.quadraticCurveTo(x - s * 0.18, y + s * 0.18, x - s, y);
        ctx.quadraticCurveTo(x - s * 0.18, y - s * 0.18, x, y - s);
        ctx.fill();
      };
      sp(-0.08, 0.04, 0.4, "#A78BFA");
      sp(0.3, -0.28, 0.17, "#F9A8D4");
      sp(0.28, 0.32, 0.12, "#7DD3FC");
    },
  },
  bow: {
    label: "Pita",
    draw: (ctx) => {
      ctx.fillStyle = "#F472B6";
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(dir * 0.2, -0.38, dir * 0.52, -0.3, dir * 0.48, 0);
        ctx.bezierCurveTo(dir * 0.52, 0.3, dir * 0.2, 0.36, 0, 0);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(dir * 0.04, 0.04);
        ctx.lineTo(dir * 0.22, 0.46);
        ctx.lineTo(dir * 0.3, 0.36);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#DB2777";
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.1, 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  crown: {
    label: "Mahkota",
    draw: (ctx) => {
      ctx.fillStyle = "#FACC15";
      ctx.beginPath();
      ctx.moveTo(-0.44, 0.28);
      ctx.lineTo(-0.44, -0.22);
      ctx.lineTo(-0.2, 0.02);
      ctx.lineTo(0, -0.34);
      ctx.lineTo(0.2, 0.02);
      ctx.lineTo(0.44, -0.22);
      ctx.lineTo(0.44, 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#CA8A04";
      ctx.lineWidth = 0.035;
      ctx.lineJoin = "round";
      ctx.stroke();
      for (const [x, c] of [[-0.24, "#F472B6"], [0, "#60A5FA"], [0.24, "#F472B6"]] as const) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(x, 0.16, 0.055, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  },
  flower: {
    label: "Bunga",
    draw: (ctx) => {
      ctx.fillStyle = "#FDA4AF";
      for (let i = 0; i < 5; i++) {
        const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#FDE047";
      ctx.beginPath();
      ctx.arc(0, 0, 0.14, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  cloud: {
    label: "Awan",
    draw: (ctx) => {
      ctx.fillStyle = "#E0F2FE";
      ctx.beginPath();
      ctx.arc(-0.2, 0.06, 0.2, 0, Math.PI * 2);
      ctx.arc(0.04, -0.08, 0.26, 0, Math.PI * 2);
      ctx.arc(0.26, 0.08, 0.18, 0, Math.PI * 2);
      ctx.rect(-0.2, 0.06, 0.46, 0.2);
      ctx.fill();
      ctx.fillStyle = "#1E293B";
      ctx.beginPath();
      ctx.arc(-0.06, 0.06, 0.03, 0, Math.PI * 2);
      ctx.arc(0.14, 0.06, 0.03, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FDA4AF";
      ctx.beginPath();
      ctx.ellipse(-0.14, 0.13, 0.04, 0.025, 0, 0, Math.PI * 2);
      ctx.ellipse(0.22, 0.13, 0.04, 0.025, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  paw: {
    label: "Tapak",
    draw: (ctx) => {
      ctx.fillStyle = "#A16207";
      ctx.beginPath();
      ctx.ellipse(0, 0.12, 0.24, 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [x, y] of [[-0.28, -0.12], [-0.1, -0.3], [0.1, -0.3], [0.28, -0.12]] as const) {
        ctx.beginPath();
        ctx.ellipse(x, y, 0.09, 0.11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#FBCFE8";
      ctx.beginPath();
      ctx.ellipse(0, 0.14, 0.13, 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  bolt: {
    label: "Petir",
    draw: (ctx) => {
      ctx.fillStyle = "#FDE047";
      ctx.beginPath();
      ctx.moveTo(0.08, -0.48);
      ctx.lineTo(-0.28, 0.06);
      ctx.lineTo(-0.02, 0.06);
      ctx.lineTo(-0.1, 0.48);
      ctx.lineTo(0.28, -0.08);
      ctx.lineTo(0.02, -0.08);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#EAB308";
      ctx.lineWidth = 0.035;
      ctx.lineJoin = "round";
      ctx.stroke();
    },
  },
  cherry: {
    label: "Ceri",
    draw: (ctx) => {
      ctx.strokeStyle = "#15803D";
      ctx.lineWidth = 0.04;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-0.18, 0.12);
      ctx.quadraticCurveTo(-0.05, -0.3, 0.12, -0.4);
      ctx.moveTo(0.2, 0.16);
      ctx.quadraticCurveTo(0.16, -0.2, 0.12, -0.4);
      ctx.stroke();
      ctx.fillStyle = "#22C55E";
      ctx.beginPath();
      ctx.ellipse(0.24, -0.38, 0.12, 0.06, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E11D48";
      ctx.beginPath();
      ctx.arc(-0.18, 0.24, 0.17, 0, Math.PI * 2);
      ctx.arc(0.2, 0.28, 0.17, 0, Math.PI * 2);
      ctx.fill();
    },
  },
};

const TEXT_STICKERS: Record<string, { text: string; bg: string; fg: string; rot: number }> = {
  "txt-omg": { text: "OMG!", bg: "#FDE047", fg: "#1E293B", rot: -0.08 },
  "txt-cute": { text: "cute!", bg: "#F9A8D4", fg: "#831843", rot: 0.06 },
  "txt-bestie": { text: "bestie ♡", bg: "#BFDBFE", fg: "#1E3A8A", rot: -0.05 },
  "txt-slay": { text: "SLAY", bg: "#1E293B", fg: "#FDE047", rot: 0.05 },
  "txt-yay": { text: "yay!!", bg: "#BBF7D0", fg: "#14532D", rot: -0.06 },
  "txt-love": { text: "love u", bg: "#FFFFFF", fg: "#E11D48", rot: 0.04 },
  "txt-gemes": { text: "gemes", bg: "#FED7AA", fg: "#9A3412", rot: -0.04 },
  "txt-wkwk": { text: "wkwkwk", bg: "#E9D5FF", fg: "#581C87", rot: 0.07 },
};

/** Text badges draw in pixel space (tiny fractional font sizes measure badly). */
function drawTextBadge(ctx: Ctx, id: string, px: number) {
  const def = TEXT_STICKERS[id];
  if (!def) return;
  ctx.save();
  ctx.rotate(def.rot);
  ctx.font = roundedFont(800, Math.round(px * 0.2));
  const w = Math.min(px * 0.92, ctx.measureText(def.text).width + px * 0.16);
  const h = px * 0.3;
  ctx.fillStyle = def.bg;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = def.fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(def.text, 0, px * 0.01, w - px * 0.08);
  ctx.restore();
}

/** Built-in chibis plus the Genshin assets offered in the sticker tray. */
const CHARACTER_STICKERS: { id: CharacterId; label: string }[] = [
  { id: "anya", label: "Anya" },
  { id: "bond", label: "Bond" },
  { id: "yor", label: "Yor" },
  { id: "loid", label: "Loid" },
  { id: "paimon", label: "Paimon" },
  { id: "gi-klee", label: "Klee" },
  { id: "gi-furina", label: "Furina" },
  { id: "gi-nahida", label: "Nahida" },
  { id: "gi-nahida-cat", label: "Kucing Nahida" },
  { id: "gi-nahida-slime", label: "Nahida Slime" },
  { id: "gi-hu-tao", label: "Hu Tao" },
  { id: "gi-raiden-shogun", label: "Raiden" },
  { id: "gi-raiden-dango", label: "Raiden Dango" },
  { id: "gi-wanderer", label: "Wanderer" },
  { id: "gi-wanderer-cat", label: "Scarameow" },
  { id: "gi-arlecchino", label: "Arlecchino" },
  { id: "gi-clorinde", label: "Clorinde" },
  { id: "gi-neuvillette", label: "Neuvillette" },
  { id: "gi-navia", label: "Navia" },
  { id: "gi-columbina", label: "Columbina" },
  { id: "gi-skirk", label: "Skirk" },
  { id: "gi-kinich-ajaw", label: "Kinich" },
  { id: "gi-citlali", label: "Citlali" },
  { id: "gi-itzpapa", label: "Itzpapa" },
  { id: "gi-mavuika", label: "Mavuika" },
  { id: "gi-xilonen", label: "Xilonen" },
  { id: "gi-kirara", label: "Kirara" },
  { id: "gi-varka", label: "Varka" },
  { id: "gi-ineffa", label: "Ineffa" },
  { id: "gi-nefer-cat", label: "Nefer" },
  { id: "gi-flins-2", label: "Flins" },
  { id: "hinata", label: "Hinata" },
  { id: "kageyama", label: "Kageyama" },
  { id: "kenma", label: "Kenma" },
  { id: "bokuto", label: "Bokuto" },
  { id: "tanjiro", label: "Tanjiro" },
  { id: "nezuko", label: "Nezuko" },
  { id: "zenitsu", label: "Zenitsu" },
  { id: "gojo", label: "Gojo" },
  { id: "yuji", label: "Yuji" },
  { id: "magical-girl", label: "Magical girl" },
  { id: "neko-girl", label: "Neko" },
  { id: "bunny", label: "Kelinci" },
  { id: "kitty", label: "Kucing" },
  { id: "bear", label: "Beruang" },
  { id: "panda", label: "Panda" },
  { id: "puppy", label: "Anjing" },
  { id: "frog", label: "Kodok" },
  { id: "chick", label: "Anak ayam" },
  { id: "mochi", label: "Mochi" },
  { id: "ghost", label: "Hantu lucu" },
  { id: "strawberry", label: "Stroberi" },
];

const CHARACTER_IDS = new Set<string>(CHARACTER_STICKERS.map((c) => c.id));

export const DECOR_STICKERS: DecorStickerDef[] = [
  ...Object.entries(SHAPES).map(([id, s]) => ({ id, label: s.label, group: "lucu" as const })),
  ...Object.entries(TEXT_STICKERS).map(([id, t]) => ({ id, label: t.text, group: "teks" as const })),
  ...CHARACTER_STICKERS.map((c) => ({ id: c.id, label: c.label, group: "karakter" as const })),
];

export async function preloadDecorStickers(ids: string[]) {
  const chars = ids.filter((id) => CHARACTER_IDS.has(id)) as CharacterId[];
  if (chars.length) await preloadCharacterAssets(chars);
}

const dieCutCache = new Map<string, HTMLCanvasElement>();

/** Paints a shape/text sticker with a white die-cut border at `px` pixels. */
function buildDieCut(id: string, px: number): HTMLCanvasElement | null {
  const key = `${id}@${px}`;
  const hit = dieCutCache.get(key);
  if (hit) return hit;
  const shape = SHAPES[id]?.draw;
  if (!shape && !TEXT_STICKERS[id]) return null;

  const pad = Math.ceil(px * 0.14);
  const dim = px + pad * 2;
  const art = document.createElement("canvas");
  art.width = dim;
  art.height = dim;
  const actx = art.getContext("2d");
  if (!actx) return null;
  actx.translate(dim / 2, dim / 2);
  if (shape) {
    actx.scale(px, px);
    shape(actx);
  } else {
    drawTextBadge(actx, id, px);
  }

  const silhouette = document.createElement("canvas");
  silhouette.width = dim;
  silhouette.height = dim;
  const sctx = silhouette.getContext("2d");
  const out = document.createElement("canvas");
  out.width = dim;
  out.height = dim;
  const octx = out.getContext("2d");
  if (!sctx || !octx) return art;
  sctx.drawImage(art, 0, 0);
  sctx.globalCompositeOperation = "source-in";
  sctx.fillStyle = "#FFFFFF";
  sctx.fillRect(0, 0, dim, dim);
  const ring = Math.max(2, px * 0.05);
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * 2 * i) / 16;
    octx.drawImage(silhouette, Math.cos(a) * ring, Math.sin(a) * ring);
  }
  octx.drawImage(art, 0, 0);

  if (dieCutCache.size > 120) dieCutCache.clear();
  dieCutCache.set(key, out);
  return out;
}

/** Draws any decor sticker centred on (cx, cy), `size` logical px wide. */
export function drawDecorSticker(ctx: Ctx, id: string, cx: number, cy: number, size: number, rot = 0) {
  if (CHARACTER_IDS.has(id)) {
    drawCharacterSticker(ctx, id as CharacterId, cx, cy, size, rot);
    return;
  }
  const t = ctx.getTransform();
  const deviceScale = Math.hypot(t.a, t.b) || 1;
  const px = Math.max(16, Math.round(size * deviceScale));
  const img = buildDieCut(id, px);
  if (!img) return;
  const logical = img.width / deviceScale;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
  ctx.shadowBlur = size * 0.08;
  ctx.shadowOffsetY = size * 0.03;
  ctx.drawImage(img, -logical / 2, -logical / 2, logical, logical);
  ctx.restore();
}

const previewCache = new Map<string, string>();

/** Small PNG of a sticker for the tray and for dragging on top of the preview. */
export function getDecorStickerPreview(id: string, px = 160): string {
  const key = `${id}@${px}`;
  const hit = previewCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = px;
  c.height = px;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  drawDecorSticker(ctx, id, px / 2, px / 2, px * 0.78, 0);
  const url = c.toDataURL("image/png");
  previewCache.set(key, url);
  return url;
}
