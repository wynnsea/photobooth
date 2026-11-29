import type { CharacterId } from "../types/photobooth";

/**
 * Original chibi character stickers drawn with Canvas 2D paths.
 * Every drawer works in unit space: the character fits roughly inside
 * a 1×1 box centred on the origin (x, y ∈ [-0.5, 0.5]).
 */

type Ctx = CanvasRenderingContext2D;
type Drawer = (ctx: Ctx) => void;

const OUTLINE = "#5A3448";
const BLUSH = "rgba(255, 128, 160, 0.55)";
const SKIN = "#FFE9DE";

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

// ── Anime girls ──────────────────────────────────────────

interface AnimeGirlStyle {
  hair: string;
  hairShade: string;
  eye: string;
  eyeDeep: string;
  hairstyle: "twintail" | "catear" | "buns" | "long";
  accessory: "star" | "bow" | "flower" | "none";
  accessoryColor: string;
}

function animeEye(ctx: Ctx, x: number, y: number, style: AnimeGirlStyle, flip: number) {
  ellipse(ctx, x, y, 0.072, 0.088, "#FFFFFF", false);
  const grad = ctx.createLinearGradient(0, y - 0.08, 0, y + 0.08);
  grad.addColorStop(0, style.eyeDeep);
  grad.addColorStop(1, style.eye);
  ctx.beginPath();
  ctx.ellipse(x, y + 0.006, 0.06, 0.08, 0, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ellipse(ctx, x, y + 0.012, 0.03, 0.042, "#2A1430", false);
  ellipse(ctx, x + 0.022 * flip, y - 0.03, 0.024, 0.024, "#FFFFFF", false);
  ellipse(ctx, x - 0.02 * flip, y + 0.04, 0.011, 0.011, "#FFFFFF", false);

  // Upper lash line with a little outer flick
  ctx.save();
  ctx.lineWidth = 0.024;
  ctx.strokeStyle = "#3A1A2E";
  ctx.beginPath();
  ctx.ellipse(x, y + 0.004, 0.074, 0.088, 0, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.beginPath();
  const ox = x + 0.072 * flip;
  ctx.moveTo(ox - 0.006 * flip, y - 0.03);
  ctx.lineTo(ox + 0.026 * flip, y - 0.05);
  ctx.stroke();
  ctx.restore();
}

function drawAnimeGirl(ctx: Ctx, style: AnimeGirlStyle) {
  const { hair, hairShade } = style;

  // Back hair & silhouettes
  if (style.hairstyle === "twintail") {
    for (const side of [-1, 1]) {
      ellipse(ctx, side * 0.38, 0.14, 0.11, 0.27, hair, true, side * 0.22);
      ellipse(ctx, side * 0.31, -0.13, 0.05, 0.05, style.accessoryColor);
    }
  } else if (style.hairstyle === "long") {
    ctx.beginPath();
    ctx.moveTo(-0.37, -0.05);
    ctx.lineTo(-0.4, 0.38);
    ctx.quadraticCurveTo(-0.3, 0.46, -0.18, 0.4);
    ctx.lineTo(0.18, 0.4);
    ctx.quadraticCurveTo(0.3, 0.46, 0.4, 0.38);
    ctx.lineTo(0.37, -0.05);
    ctx.closePath();
    fillStroke(ctx, hairShade);
  } else if (style.hairstyle === "buns") {
    for (const side of [-1, 1]) {
      ellipse(ctx, side * 0.25, -0.32, 0.12, 0.12, hair);
      ellipse(ctx, side * 0.27, -0.35, 0.04, 0.03, "rgba(255,255,255,0.55)", false);
    }
  } else if (style.hairstyle === "catear") {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 0.34, -0.15);
      ctx.lineTo(side * 0.3, -0.48);
      ctx.lineTo(side * 0.08, -0.32);
      ctx.closePath();
      fillStroke(ctx, hair);
      ctx.beginPath();
      ctx.moveTo(side * 0.29, -0.21);
      ctx.lineTo(side * 0.27, -0.4);
      ctx.lineTo(side * 0.14, -0.31);
      ctx.closePath();
      fillStroke(ctx, "#FFC2D6", false);
    }
  }

  ellipse(ctx, 0, -0.02, 0.37, 0.36, hair);
  if (style.hairstyle === "catear" || style.hairstyle === "long") {
    // side hair falling past the cheeks
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 0.37, -0.02);
      ctx.quadraticCurveTo(side * 0.4, 0.22, side * 0.3, 0.34);
      ctx.lineTo(side * 0.22, 0.2);
      ctx.closePath();
      fillStroke(ctx, hair);
    }
  }

  // Face
  ellipse(ctx, 0, 0.07, 0.3, 0.28, SKIN);

  // Fringe with pointed strands
  ctx.beginPath();
  ctx.moveTo(-0.37, -0.02);
  ctx.ellipse(0, -0.02, 0.37, 0.36, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(0.35, 0.18);
  ctx.quadraticCurveTo(0.31, 0.1, 0.27, 0.03);
  const strands: [number, number][] = [
    [0.17, -0.08],
    [0.08, 0.05],
    [0.0, -0.1],
    [-0.08, 0.05],
    [-0.17, -0.08],
    [-0.27, 0.03],
  ];
  let px = 0.27;
  let py = 0.03;
  for (const [nx, ny] of strands) {
    const isValley = ny < py;
    const cx = isValley ? px - 0.01 : nx + 0.04;
    const cy = isValley ? (py + ny) / 2 : ny - 0.06;
    ctx.quadraticCurveTo(cx, cy, nx, ny);
    px = nx;
    py = ny;
  }
  ctx.quadraticCurveTo(-0.31, 0.1, -0.35, 0.18);
  ctx.closePath();
  fillStroke(ctx, hair);

  // Hair shine
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = 0.03;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(0, -0.04, 0.26, 0.24, 0, Math.PI * 1.15, Math.PI * 1.45);
  ctx.stroke();
  ctx.restore();

  animeEye(ctx, -0.125, 0.12, style, -1);
  animeEye(ctx, 0.125, 0.12, style, 1);

  blush(ctx, 0.22, 0.2, 0.06, 0.032);
  openMouth(ctx, 0.245, 0.032);

  if (style.accessory === "star") {
    starPath(ctx, 0.25, -0.22, 0.085, 0.04);
    fillStroke(ctx, style.accessoryColor);
  } else if (style.accessory === "bow") {
    bow(ctx, 0.0, -0.36, 0.12, style.accessoryColor);
  } else if (style.accessory === "flower") {
    ctx.save();
    ctx.translate(-0.26, -0.2);
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      ellipse(ctx, 0, -0.045, 0.032, 0.045, style.accessoryColor);
    }
    ellipse(ctx, 0, 0, 0.025, 0.025, "#FFE066");
    ctx.restore();
  }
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

const DRAWERS: Record<CharacterId, Drawer> = {
  "magical-girl": (ctx) =>
    drawAnimeGirl(ctx, {
      hair: "#FF9FC4",
      hairShade: "#F27AAA",
      eye: "#FF7DB0",
      eyeDeep: "#B0306D",
      hairstyle: "twintail",
      accessory: "star",
      accessoryColor: "#FFE066",
    }),
  "neko-girl": (ctx) =>
    drawAnimeGirl(ctx, {
      hair: "#C9B3FF",
      hairShade: "#A88BF0",
      eye: "#B794F6",
      eyeDeep: "#5B3AA6",
      hairstyle: "catear",
      accessory: "bow",
      accessoryColor: "#FF8FB5",
    }),
  "idol-girl": (ctx) =>
    drawAnimeGirl(ctx, {
      hair: "#FFD9A0",
      hairShade: "#F5BF73",
      eye: "#FF8FA3",
      eyeDeep: "#A8324F",
      hairstyle: "buns",
      accessory: "bow",
      accessoryColor: "#FF6F9C",
    }),
  "sky-girl": (ctx) =>
    drawAnimeGirl(ctx, {
      hair: "#9CC8FF",
      hairShade: "#73A9F0",
      eye: "#6FB2FF",
      eyeDeep: "#264F9E",
      hairstyle: "long",
      accessory: "flower",
      accessoryColor: "#FFB3CF",
    }),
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

function buildSticker(id: CharacterId, px: number): HTMLCanvasElement {
  const key = `${id}@${px}`;
  const cached = stickerCache.get(key);
  if (cached) return cached;

  const pad = Math.ceil(px * 0.12);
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
  DRAWERS[id](actx);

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
  const transform = ctx.getTransform();
  const deviceScale = Math.hypot(transform.a, transform.b) || 1;
  const px = Math.max(12, Math.round(size * deviceScale));
  const sticker = buildSticker(id, px);
  const logical = sticker.width / deviceScale;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.shadowColor = "rgba(120, 40, 80, 0.18)";
  ctx.shadowBlur = size * 0.08;
  ctx.shadowOffsetY = size * 0.03;
  ctx.drawImage(sticker, -logical / 2, -logical / 2, logical, logical);
  ctx.restore();
}

export { heartPath, starPath };
