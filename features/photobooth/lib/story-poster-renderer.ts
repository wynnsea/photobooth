import { getPosterTextConfig, getStoryTheme, parseStamp, type StoryPosterThemeId } from "../constants/story-poster";
import type { BuiltInCharacterId, CapturedShot, StripCustomization } from "../types/photobooth";
import { drawRoundedRectPath, fitSingleLine } from "./canvas-renderer";
import { drawPhoto, loadPhotos, newCanvas, rounded, sans, setTracking } from "./poster-kit";
import {
  STORY_H,
  STORY_W,
  brandLine,
  heartPath,
  longDate,
  starShape,
  type StoryArgs,
} from "./story-kit";
import { drawAlbum, drawCalendar, drawCamera, drawGingham, drawInstagram, drawNotes } from "./story-edits";

/**
 * Story posters (1080×1920) drawn from the raw photos. The phone-UI and
 * scrapbook "edits" live in story-edits.ts; recap and cute designs are here.
 * All UI is generic — no real app names or logos.
 */

export { STORY_H, STORY_W };

// ─────────────────────────── 5. recap ───────────────────────────

const RECAP = {
  "recap-pop": { bg: "#C6F432", a: "#FF5FA2", b: "#2B2BD9", ink: "#111111", card: "#FFFFFF", sub: "rgba(17,17,17,0.62)", border: "#111111" },
  "recap-night": { bg: "#14102A", a: "#7B3FF2", b: "#FF8A3D", ink: "#FFFFFF", card: "rgba(255,255,255,0.08)", sub: "rgba(255,255,255,0.62)", border: "rgba(255,255,255,0.85)" },
} as const;

const RECAP_ROWS = [
  ["Momen Juara", "paling sering dilihat"],
  ["Ketawa Bareng", "bikin senyum terus"],
  ["Candid Terbaik", "nggak sengaja, tapi bagus"],
  ["Pose Andalan", "favorit sepanjang masa"],
];

function drawRecap({ ctx, pick, count, c, title, subtitle, date, theme }: StoryArgs) {
  const p = RECAP[theme as "recap-pop" | "recap-night"];
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, STORY_W, STORY_H);

  // bold shapes
  ctx.save();
  ctx.fillStyle = p.a;
  ctx.beginPath();
  ctx.arc(1010, 150, 330, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = p.b;
  ctx.lineWidth = 110;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let x = -100; x <= 1180; x += 10) {
    const y = 985 + Math.sin(x / 120) * 45;
    if (x === -100) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = p.b;
  ctx.beginPath();
  ctx.arc(-30, 1965, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // header
  ctx.save();
  ctx.fillStyle = p.ink;
  ctx.font = sans(800, 30);
  setTracking(ctx, 6);
  ctx.textBaseline = "alphabetic";
  ctx.fillText("WYNNSEA RECAP", 72, 130);
  setTracking(ctx, 0);
  const t = fitSingleLine(ctx, title, (s) => sans(900, s), 140, 70, 900);
  ctx.font = sans(900, t.size);
  ctx.fillText(t.text, 66, 270);
  const s = fitSingleLine(ctx, subtitle, (sz) => sans(600, sz), 44, 28, 880);
  ctx.font = sans(600, s.size);
  ctx.fillStyle = p.sub;
  ctx.fillText(s.text, 72, 336);
  ctx.restore();

  // cover photo with hard shadow
  const cx = 72;
  const cy = 400;
  const cs = 560;
  ctx.save();
  ctx.fillStyle = p.b;
  drawRoundedRectPath(ctx, cx + 22, cy + 22, cs, cs, 28);
  ctx.fill();
  ctx.restore();
  drawPhoto(ctx, pick(0), cx, cy, cs, cs, 28, c, "#333");
  ctx.save();
  ctx.lineWidth = 8;
  ctx.strokeStyle = p.border;
  drawRoundedRectPath(ctx, cx, cy, cs, cs, 28);
  ctx.stroke();
  ctx.fillStyle = p.a;
  ctx.beginPath();
  ctx.arc(cx + cs - 20, cy + 24, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = theme === "recap-pop" ? "#111111" : "#FFFFFF";
  ctx.font = sans(900, 44);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("#1", cx + cs - 20, cy + 26);
  ctx.restore();

  // stats
  const stats: [string, string][] = [
    ["Foto", String(Math.max(1, count))],
    ["Senyum", "∞"],
    ["Vibes", "100%"],
  ];
  ctx.save();
  ctx.textBaseline = "alphabetic";
  stats.forEach(([label, value], i) => {
    const y = cy + 40 + i * 186;
    ctx.font = sans(700, 30);
    ctx.fillStyle = p.sub;
    ctx.fillText(label, 700, y + 20);
    const v = fitSingleLine(ctx, value, (sz) => sans(900, sz), 110, 60, 320);
    ctx.font = sans(900, v.size);
    ctx.fillStyle = p.ink;
    ctx.fillText(v.text, 696, y + 128);
  });
  ctx.restore();

  // top list
  ctx.save();
  ctx.font = sans(900, 64);
  ctx.fillStyle = p.ink;
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Top Momen", 72, 1145);
  ctx.restore();
  RECAP_ROWS.forEach(([name, sub], i) => {
    const y = 1180 + i * 150;
    ctx.save();
    ctx.fillStyle = p.card;
    drawRoundedRectPath(ctx, 60, y, 960, 132, 26);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = theme === "recap-pop" ? p.border : "rgba(255,255,255,0.14)";
    ctx.stroke();
    ctx.fillStyle = theme === "recap-pop" ? "#111111" : p.b;
    ctx.font = sans(900, 64);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(i + 1), 128, y + 68);
    ctx.restore();
    drawPhoto(ctx, pick(i), 186, y + 14, 104, 104, 16, c, "#333");
    ctx.save();
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = theme === "recap-pop" ? "#111111" : "#FFFFFF";
    ctx.font = sans(800, 40);
    ctx.fillText(name, 320, y + 62);
    ctx.font = sans(500, 28);
    ctx.fillStyle = theme === "recap-pop" ? "rgba(17,17,17,0.6)" : "rgba(255,255,255,0.6)";
    ctx.fillText(sub, 320, y + 104);
    ctx.restore();
  });

  // footer
  ctx.save();
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = p.ink;
  if (c.showDate) {
    ctx.font = sans(700, 30);
    ctx.fillText(longDate(date), 1010, 1820);
  }
  ctx.restore();
  brandLine(ctx, c.showBrandMark, 1010, 1868, p.sub, "right");
}

// ─────────────────────────── 6. cute characters ───────────────────────────

type CuteId = "cute-pink" | "cute-bear" | "cute-frog" | "cute-night";

interface CutePalette {
  bg: [string, string];
  pattern: "dots" | "checks" | "stars";
  patternColor: string;
  banner: string;
  accent: string;
  ink: string;
  onBg: string;
  chars: [BuiltInCharacterId, BuiltInCharacterId, BuiltInCharacterId];
}

const CUTE: Record<CuteId, CutePalette> = {
  "cute-pink": {
    bg: ["#FFF0F5", "#FFE1EC"],
    pattern: "dots",
    patternColor: "#FFD1E1",
    banner: "#FF8DB5",
    accent: "#FF7AA8",
    ink: "#C2306A",
    onBg: "#C2306A",
    chars: ["bunny", "puppy", "strawberry"],
  },
  "cute-bear": {
    bg: ["#FFF8EE", "#F8EBD8"],
    pattern: "checks",
    patternColor: "rgba(214, 170, 120, 0.22)",
    banner: "#D99A6C",
    accent: "#C98B5E",
    ink: "#7A4A2C",
    onBg: "#7A4A2C",
    chars: ["bear", "mochi", "chick"],
  },
  "cute-frog": {
    bg: ["#EEFBF2", "#DDF5E6"],
    pattern: "dots",
    patternColor: "#C6F0D6",
    banner: "#5FC28E",
    accent: "#58C08A",
    ink: "#23764A",
    onBg: "#23764A",
    chars: ["frog", "chick", "cloud"],
  },
  "cute-night": {
    bg: ["#2E2366", "#7B67D6"],
    pattern: "stars",
    patternColor: "#FFF6C9",
    banner: "#9C86FF",
    accent: "#B7A6FF",
    ink: "#4B37B8",
    onBg: "#FFFFFF",
    chars: ["ghost", "star", "cloud"],
  },
};

function drawCute({ ctx, pick, c, title, subtitle, date, theme, sticker }: StoryArgs) {
  const p = CUTE[theme as CuteId];
  const bg = ctx.createLinearGradient(0, 0, 0, STORY_H);
  bg.addColorStop(0, p.bg[0]);
  bg.addColorStop(1, p.bg[1]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, STORY_W, STORY_H);

  // background pattern
  ctx.save();
  ctx.fillStyle = p.patternColor;
  if (p.pattern === "dots") {
    for (let y = 30, row = 0; y < STORY_H; y += 64, row++) {
      for (let x = row % 2 ? 62 : 30; x < STORY_W; x += 64) {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (p.pattern === "checks") {
    for (let x = 0; x < STORY_W; x += 120) ctx.fillRect(x, 0, 60, STORY_H);
    for (let y = 0; y < STORY_H; y += 120) ctx.fillRect(0, y, STORY_W, 60);
  } else {
    let seed = 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 70; i++) {
      ctx.globalAlpha = 0.35 + rnd() * 0.6;
      starShape(ctx, rnd() * STORY_W, rnd() * STORY_H, 5 + rnd() * 10);
      ctx.fill();
    }
  }
  ctx.restore();

  // photo card
  const cardX = 70;
  const cardY = 410;
  const cardW = 940;
  const cardH = 1130;
  ctx.save();
  ctx.shadowColor = "rgba(60, 30, 60, 0.18)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "#FFFFFF";
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 60);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 6;
  ctx.setLineDash([20, 14]);
  ctx.lineCap = "round";
  drawRoundedRectPath(ctx, cardX + 22, cardY + 22, cardW - 44, cardH - 44, 44);
  ctx.stroke();
  ctx.restore();

  const gap = 30;
  const inX = cardX + 52;
  const inY = cardY + 52;
  const pw = (cardW - 104 - gap) / 2;
  const ph = (cardH - 104 - gap) / 2;
  for (let i = 0; i < 4; i++) {
    const x = inX + (i % 2) * (pw + gap);
    const y = inY + Math.floor(i / 2) * (ph + gap);
    drawPhoto(ctx, pick(i), x, y, pw, ph, 40, c, p.bg[1]);
    ctx.save();
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 5;
    drawRoundedRectPath(ctx, x, y, pw, ph, 40);
    ctx.stroke();
    ctx.restore();
  }

  // title banner
  const bx = 160;
  const by = 172;
  const bw = 800;
  const bh = 164;
  ctx.save();
  ctx.shadowColor = "rgba(60, 30, 60, 0.18)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = p.banner;
  drawRoundedRectPath(ctx, bx, by, bw, bh, bh / 2);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#FFFFFF";
  ctx.stroke();
  const t = fitSingleLine(ctx, title, (sz) => rounded(700, sz), 96, 52, bw - 260);
  ctx.font = rounded(700, t.size);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 14;
  ctx.strokeStyle = p.ink;
  ctx.strokeText(t.text, bx + bw / 2 + 40, by + bh / 2 + 4);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(t.text, bx + bw / 2 + 40, by + bh / 2 + 4);
  ctx.restore();

  // sprinkles
  ctx.save();
  ctx.fillStyle = p.accent;
  heartPath(ctx, 990, 380, 18);
  ctx.fill();
  heartPath(ctx, 70, 1590, 16);
  ctx.fill();
  starShape(ctx, 115, 125, 20);
  ctx.fill();
  starShape(ctx, 1000, 1575, 18);
  ctx.fill();
  ctx.restore();

  // characters peeking around the card
  const [a, b, d] = p.chars;
  sticker?.(a, 170, 220, 250, -0.12);
  sticker?.(b, 975, 170, 150, 0.16);
  sticker?.(d, 82, 990, 140, -0.22);
  sticker?.(a, 1000, 740, 120, 0.2);

  // speech bubble
  const qx = 320;
  const qy = 1610;
  const qw = 690;
  const qh = 150;
  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 6;
  drawRoundedRectPath(ctx, qx, qy, qw, qh, 48);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(qx + 6, qy + 60);
  ctx.lineTo(qx - 36, qy + 96);
  ctx.lineTo(qx + 6, qy + 104);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(qx, qy + 60);
  ctx.lineTo(qx - 36, qy + 96);
  ctx.lineTo(qx, qy + 104);
  ctx.stroke();
  ctx.fillRect(qx - 2, qy + 63, 10, 38);
  const n = fitSingleLine(ctx, subtitle, (sz) => rounded(600, sz), 48, 28, qw - 70);
  ctx.font = rounded(600, n.size);
  ctx.fillStyle = p.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(n.text, qx + qw / 2, qy + qh / 2 + 3);
  ctx.restore();
  sticker?.(b, 175, 1700, 230, -0.06);

  if (c.showDate) {
    ctx.save();
    ctx.font = rounded(600, 34);
    ctx.fillStyle = p.onBg;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(longDate(date), 1000, 1820);
    ctx.restore();
  }
  brandLine(ctx, c.showBrandMark, 540, 1885, p.onBg);
}

const DRAW: Record<ReturnType<typeof getStoryTheme>["look"], (a: StoryArgs) => void> = {
  album: drawAlbum,
  calendar: drawCalendar,
  camera: drawCamera,
  notes: drawNotes,
  instagram: drawInstagram,
  gingham: drawGingham,
  recap: drawRecap,
  cute: drawCute,
};

export async function renderStoryPoster(
  shots: (CapturedShot | null)[],
  customization: StripCustomization,
  themeId: StoryPosterThemeId,
): Promise<HTMLCanvasElement> {
  if (typeof document !== "undefined" && document.fonts?.ready) await document.fonts.ready;
  const meta = getStoryTheme(themeId);
  const text = getPosterTextConfig(themeId, customization.dateText);
  const { pick, count } = await loadPhotos(shots, text?.coverLabel ? customization.posterCoverIndex : 0);
  const { canvas, ctx } = newCanvas(STORY_W, STORY_H);
  let sticker: StoryArgs["sticker"];
  {
    const { drawCharacterSticker } = await import("./character-art");
    sticker = (id, cx, cy, size, rotation = 0) => drawCharacterSticker(ctx, id, cx, cy, size, rotation);
  }
  DRAW[meta.look]({
    ctx,
    pick,
    count,
    c: customization,
    title: customization.posterTitle.trim() || text?.titleDefault || "",
    subtitle: customization.posterArtist?.trim() || text?.subtitleDefault || "",
    date: parseStamp(customization.dateText),
    theme: themeId,
    sticker,
  });
  return canvas;
}
