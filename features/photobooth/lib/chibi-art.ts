/**
 * Parametric chubby chibi people, drawn with Canvas 2D paths in unit space
 * (the full figure fits roughly inside x, y ∈ [-0.5, 0.5]).
 *
 * The head is drawn in its own coordinate system (scaled and lifted) so the
 * small round body fits underneath it.
 */

type Ctx = CanvasRenderingContext2D;

const OUTLINE = "#3E3346";
const BLUSH = "rgba(255, 128, 160, 0.5)";

type BackStyle = "short" | "bob" | "long" | "twintail" | "lowtails" | "sidetail" | "buns";
type TopStyle = "smooth" | "spiky" | "fluffy" | "messy" | "owl" | "catear";
type FringeStyle = "pointed" | "spiky" | "blunt" | "sidepart" | "centerpart";
type EyeStyle = "round" | "lidded" | "wink" | "happy" | "blindfold";
type PupilStyle = "dot" | "flower" | "slit";
type MouthStyle = "open" | "grin" | "smile" | "cat" | "flat" | "smirk" | "pout" | "none";
type OutfitDetail =
  | "plain"
  | "jersey"
  | "suit"
  | "collar"
  | "sailor"
  | "checker"
  | "triangles"
  | "hemp"
  | "cape"
  | "hoodie"
  | "highcollar"
  | "frill";

type Accessory =
  | "paimon-halo"
  | "klee-hat"
  | "elf-ears"
  | "hutao-hat"
  | "venti-beret"
  | "venti-braids"
  | "nahida-leaf"
  | "anya-cones"
  | "yor-band"
  | "hanafuda"
  | "bamboo"
  | "pink-ribbon"
  | "owl-streaks"
  | "face-marks"
  | "star-clip"
  | "bow"
  | "flower"
  | "brows-angry"
  | "brows-up";

export interface ChibiSpec {
  skin?: string;
  hair: string;
  hairShade: string;
  /** Optional gradient colour toward the hair ends (or roots → ends). */
  hairTip?: string;
  tipStart?: number;
  back: BackStyle;
  top: TopStyle;
  fringe: FringeStyle;
  eye: string;
  eyeDeep: string;
  eyes?: EyeStyle;
  pupil?: PupilStyle;
  mouth?: MouthStyle;
  outfit: {
    color: string;
    trim?: string;
    detail?: OutfitDetail;
    number?: string;
    numberColor?: string;
    accent?: string;
  };
  acc?: Accessory[];
  accColor?: string;
}

// ── Small helpers ────────────────────────────────────────

function ellipse(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string | CanvasGradient,
  stroke = true,
  rotation = 0,
) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) ctx.stroke();
}

function fillStroke(ctx: Ctx, fill: string | CanvasGradient, stroke = true) {
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) ctx.stroke();
}

function flower(ctx: Ctx, x: number, y: number, r: number, petal: string, center = "#FFE066") {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 5; i++) {
    ctx.rotate((Math.PI * 2) / 5);
    ellipse(ctx, 0, -r, r * 0.7, r, petal);
  }
  ellipse(ctx, 0, 0, r * 0.55, r * 0.55, center);
  ctx.restore();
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

function star(ctx: Ctx, cx: number, cy: number, outer: number, inner: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function hairFill(ctx: Ctx, spec: ChibiSpec): string | CanvasGradient {
  if (!spec.hairTip) return spec.hair;
  const start = spec.tipStart ?? 0.55;
  const grad = ctx.createLinearGradient(0, -0.5, 0, 0.62);
  grad.addColorStop(0, spec.hair);
  grad.addColorStop(start, spec.hair);
  grad.addColorStop(Math.min(1, start + 0.14), spec.hairTip);
  grad.addColorStop(1, spec.hairTip);
  return grad;
}

// ── Body ─────────────────────────────────────────────────

function bodyPath(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(-0.19, 0.13);
  ctx.bezierCurveTo(-0.26, 0.2, -0.29, 0.4, -0.27, 0.47);
  ctx.quadraticCurveTo(0, 0.52, 0.27, 0.47);
  ctx.bezierCurveTo(0.29, 0.4, 0.26, 0.2, 0.19, 0.13);
  ctx.closePath();
}

function drawBody(ctx: Ctx, spec: ChibiSpec) {
  const { outfit } = spec;
  const skin = spec.skin ?? "#FFE9DE";
  const trim = outfit.trim ?? "#FFFFFF";

  bodyPath(ctx);
  fillStroke(ctx, outfit.color);

  ctx.save();
  bodyPath(ctx);
  ctx.clip();

  switch (outfit.detail) {
    case "jersey": {
      ctx.fillStyle = trim;
      ctx.fillRect(-0.3, 0.13, 0.08, 0.4);
      ctx.fillRect(0.22, 0.13, 0.08, 0.4);
      ctx.beginPath();
      ctx.moveTo(-0.09, 0.13);
      ctx.lineTo(0, 0.22);
      ctx.lineTo(0.09, 0.13);
      ctx.lineWidth = 0.03;
      ctx.strokeStyle = trim;
      ctx.stroke();
      if (outfit.number) {
        ctx.save();
        ctx.scale(0.01, 0.01);
        ctx.font = "800 15px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = outfit.numberColor ?? "#FFFFFF";
        ctx.fillText(outfit.number, 0, 37);
        ctx.restore();
      }
      break;
    }
    case "suit": {
      ctx.beginPath();
      ctx.moveTo(-0.1, 0.12);
      ctx.lineTo(0, 0.33);
      ctx.lineTo(0.1, 0.12);
      ctx.closePath();
      fillStroke(ctx, trim, false);
      ctx.beginPath();
      ctx.moveTo(-0.025, 0.2);
      ctx.lineTo(0.025, 0.2);
      ctx.lineTo(0.035, 0.32);
      ctx.lineTo(0, 0.35);
      ctx.lineTo(-0.035, 0.32);
      ctx.closePath();
      fillStroke(ctx, outfit.accent ?? "#7A2E3A");
      ctx.beginPath();
      ctx.moveTo(-0.1, 0.12);
      ctx.lineTo(0, 0.33);
      ctx.lineTo(0.1, 0.12);
      ctx.lineWidth = 0.016;
      ctx.stroke();
      break;
    }
    case "collar": {
      ellipse(ctx, -0.07, 0.17, 0.08, 0.055, trim, true, 0.3);
      ellipse(ctx, 0.07, 0.17, 0.08, 0.055, trim, true, -0.3);
      for (const y of [0.29, 0.37, 0.45]) ellipse(ctx, 0, y, 0.016, 0.016, outfit.accent ?? "#E2B33C", false);
      break;
    }
    case "sailor": {
      ctx.beginPath();
      ctx.moveTo(-0.3, 0.14);
      ctx.lineTo(0, 0.32);
      ctx.lineTo(0.3, 0.14);
      ctx.lineTo(0.3, 0.24);
      ctx.lineTo(0, 0.4);
      ctx.lineTo(-0.3, 0.24);
      ctx.closePath();
      fillStroke(ctx, trim, false);
      bow(ctx, 0, 0.32, 0.06, outfit.accent ?? "#FF6F91");
      break;
    }
    case "checker": {
      const t = 0.07;
      ctx.fillStyle = trim;
      for (let y = 0.1; y < 0.55; y += t) {
        for (let x = -0.35; x < 0.35; x += t) {
          if (Math.round((x + 0.35) / t + (y - 0.1) / t) % 2 === 0) ctx.fillRect(x, y, t, t);
        }
      }
      ctx.beginPath();
      ctx.moveTo(-0.07, 0.12);
      ctx.lineTo(0, 0.5);
      ctx.lineTo(0.07, 0.12);
      ctx.closePath();
      fillStroke(ctx, "#2B2B33", false);
      break;
    }
    case "triangles": {
      ctx.fillStyle = trim;
      for (let x = -0.33; x < 0.33; x += 0.1) {
        ctx.beginPath();
        ctx.moveTo(x, 0.5);
        ctx.lineTo(x + 0.05, 0.41);
        ctx.lineTo(x + 0.1, 0.5);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case "hemp": {
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.012;
      for (let x = -0.6; x < 0.6; x += 0.08) {
        ctx.beginPath();
        ctx.moveTo(x, 0.1);
        ctx.lineTo(x + 0.45, 0.55);
        ctx.moveTo(x, 0.55);
        ctx.lineTo(x + 0.45, 0.1);
        ctx.stroke();
      }
      ctx.fillStyle = outfit.accent ?? "#7A3A55";
      ctx.fillRect(-0.3, 0.3, 0.6, 0.05);
      break;
    }
    case "cape": {
      ctx.beginPath();
      ctx.moveTo(-0.3, 0.16);
      ctx.quadraticCurveTo(0, 0.12, 0.3, 0.16);
      ctx.lineTo(0.22, 0.28);
      ctx.quadraticCurveTo(0, 0.34, -0.22, 0.28);
      ctx.closePath();
      fillStroke(ctx, trim);
      if (outfit.accent) {
        star(ctx, 0, 0.27, 0.04, 0.018);
        fillStroke(ctx, outfit.accent);
      }
      break;
    }
    case "hoodie": {
      ctx.beginPath();
      ctx.ellipse(0, 0.14, 0.17, 0.07, 0, 0, Math.PI);
      ctx.lineWidth = 0.035;
      ctx.strokeStyle = trim;
      ctx.stroke();
      ctx.lineWidth = 0.014;
      ctx.beginPath();
      ctx.moveTo(-0.05, 0.2);
      ctx.lineTo(-0.05, 0.3);
      ctx.moveTo(0.05, 0.2);
      ctx.lineTo(0.05, 0.3);
      ctx.stroke();
      break;
    }
    case "highcollar": {
      ctx.fillStyle = trim;
      ctx.fillRect(-0.16, 0.12, 0.32, 0.07);
      ellipse(ctx, 0, 0.26, 0.022, 0.022, "#E2B33C");
      ellipse(ctx, 0, 0.35, 0.018, 0.018, "#E2B33C", false);
      break;
    }
    case "frill": {
      ctx.fillStyle = trim;
      for (let x = -0.3; x < 0.32; x += 0.075) {
        ctx.beginPath();
        ctx.arc(x, 0.47, 0.045, 0, Math.PI * 2);
        ctx.fill();
      }
      if (outfit.accent) bow(ctx, 0, 0.2, 0.06, outfit.accent);
      break;
    }
    default:
      break;
  }
  ctx.restore();

  bodyPath(ctx);
  ctx.stroke();

  // Stubby arms + round hands
  for (const side of [-1, 1]) {
    ellipse(ctx, side * 0.23, 0.31, 0.065, 0.11, outfit.color, true, side * -0.35);
    ellipse(ctx, side * 0.27, 0.4, 0.045, 0.042, skin);
  }
}

// ── Hair ─────────────────────────────────────────────────

function hairSilhouette(ctx: Ctx, top: TopStyle) {
  const steps = 80;
  ctx.beginPath();
  ctx.moveTo(-0.37, 0.12);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const t = Math.PI + Math.PI * u;
    const env = Math.pow(Math.sin(Math.PI * u), 0.6);
    let f = 1;
    const zig = (n: number) => {
      const frac = (u * n) % 1;
      return 1 - Math.abs(2 * frac - 1);
    };
    const gauss = (c: number, w: number) => Math.exp(-((u - c) ** 2) / (2 * w * w));
    switch (top) {
      case "spiky":
        f = 1 + 0.2 * zig(7) * env;
        break;
      case "fluffy":
        f = 1 + 0.07 * Math.sin(Math.PI * ((u * 6) % 1)) * env;
        break;
      case "messy":
        f = 1 + (Math.floor(u * 6) % 2 ? 0.09 : 0.16) * zig(6) * env;
        break;
      case "owl":
        f = 1 + 0.06 * zig(9) * env + 0.42 * gauss(0.3, 0.05) + 0.42 * gauss(0.7, 0.05);
        break;
      default:
        f = 1;
    }
    ctx.lineTo(Math.cos(t) * 0.37 * f, -0.02 + Math.sin(t) * 0.36 * f);
  }
  ctx.lineTo(0.37, 0.12);
  ctx.quadraticCurveTo(0, 0.22, -0.37, 0.12);
  ctx.closePath();
}

function drawBackHair(ctx: Ctx, spec: ChibiSpec, fill: string | CanvasGradient) {
  switch (spec.back) {
    case "long": {
      ctx.beginPath();
      ctx.moveTo(-0.38, -0.05);
      ctx.lineTo(-0.42, 0.56);
      ctx.quadraticCurveTo(-0.3, 0.66, -0.16, 0.58);
      ctx.lineTo(0.16, 0.58);
      ctx.quadraticCurveTo(0.3, 0.66, 0.42, 0.56);
      ctx.lineTo(0.38, -0.05);
      ctx.closePath();
      fillStroke(ctx, fill);
      break;
    }
    case "twintail":
      for (const side of [-1, 1]) ellipse(ctx, side * 0.42, 0.2, 0.12, 0.32, fill, true, side * 0.2);
      break;
    case "lowtails":
      for (const side of [-1, 1]) ellipse(ctx, side * 0.34, 0.3, 0.085, 0.17, fill, true, side * 0.45);
      break;
    case "sidetail":
      ellipse(ctx, 0.43, 0.08, 0.11, 0.27, fill, true, 0.55);
      break;
    case "buns":
      for (const side of [-1, 1]) ellipse(ctx, side * 0.25, -0.33, 0.12, 0.12, fill);
      break;
    default:
      break;
  }

  if (spec.top === "catear") {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 0.34, -0.15);
      ctx.lineTo(side * 0.3, -0.5);
      ctx.lineTo(side * 0.07, -0.32);
      ctx.closePath();
      fillStroke(ctx, fill);
      ctx.beginPath();
      ctx.moveTo(side * 0.29, -0.21);
      ctx.lineTo(side * 0.27, -0.41);
      ctx.lineTo(side * 0.14, -0.31);
      ctx.closePath();
      fillStroke(ctx, "#FFC2D6", false);
    }
  }
}

function drawSideHair(ctx: Ctx, spec: ChibiSpec, fill: string | CanvasGradient) {
  if (spec.back === "short" || spec.back === "buns") return;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 0.37, -0.02);
    ctx.quadraticCurveTo(side * 0.42, 0.24, side * 0.32, spec.back === "bob" ? 0.3 : 0.38);
    ctx.lineTo(side * 0.24, 0.2);
    ctx.closePath();
    fillStroke(ctx, fill);
  }
}

type Seg = { q?: [number, number]; to: [number, number] };

const FRINGES: Record<FringeStyle, Seg[]> = {
  pointed: [
    { q: [0.31, 0.1], to: [0.27, 0.03] },
    { q: [0.26, -0.03], to: [0.17, -0.08] },
    { q: [0.12, -0.01], to: [0.08, 0.05] },
    { q: [0.07, -0.03], to: [0.0, -0.1] },
    { q: [-0.04, -0.01], to: [-0.08, 0.05] },
    { q: [-0.12, -0.01], to: [-0.17, -0.08] },
    { q: [-0.23, -0.01], to: [-0.27, 0.03] },
    { q: [-0.31, 0.1], to: [-0.35, 0.18] },
  ],
  spiky: [
    { to: [0.29, 0.07] },
    { to: [0.22, -0.06] },
    { to: [0.15, 0.08] },
    { to: [0.07, -0.08] },
    { to: [0.0, 0.07] },
    { to: [-0.07, -0.08] },
    { to: [-0.15, 0.08] },
    { to: [-0.22, -0.06] },
    { to: [-0.29, 0.07] },
    { to: [-0.35, 0.16] },
  ],
  blunt: [
    { q: [0.32, 0.08], to: [0.29, 0.03] },
    { to: [0.15, 0.035] },
    { to: [0.13, -0.01] },
    { to: [0.11, 0.035] },
    { to: [-0.11, 0.035] },
    { to: [-0.13, -0.01] },
    { to: [-0.15, 0.035] },
    { to: [-0.29, 0.03] },
    { q: [-0.32, 0.08], to: [-0.35, 0.18] },
  ],
  sidepart: [
    { q: [0.31, 0.06], to: [0.27, -0.02] },
    { q: [0.24, -0.1], to: [0.17, -0.15] },
    { q: [0.0, -0.12], to: [-0.14, 0.05] },
    { q: [-0.16, -0.02], to: [-0.21, -0.04] },
    { q: [-0.24, 0.02], to: [-0.28, 0.06] },
    { q: [-0.32, 0.1], to: [-0.35, 0.18] },
  ],
  centerpart: [
    { q: [0.3, 0.1], to: [0.25, 0.02] },
    { q: [0.14, -0.06], to: [0.02, -0.17] },
    { to: [-0.02, -0.17] },
    { q: [-0.14, -0.06], to: [-0.25, 0.02] },
    { q: [-0.3, 0.1], to: [-0.35, 0.2] },
  ],
};

function traceFringe(ctx: Ctx, style: FringeStyle) {
  for (const seg of FRINGES[style]) {
    if (seg.q) ctx.quadraticCurveTo(seg.q[0], seg.q[1], seg.to[0], seg.to[1]);
    else ctx.lineTo(seg.to[0], seg.to[1]);
  }
}

function drawFringe(ctx: Ctx, spec: ChibiSpec, fill: string | CanvasGradient) {
  // Fill: top of head + strands (no stroke, so no seam across the hair).
  ctx.beginPath();
  ctx.moveTo(-0.36, -0.02);
  ctx.ellipse(0, -0.02, 0.36, 0.35, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(0.35, 0.18);
  traceFringe(ctx, spec.fringe);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  // Outline only the strand edge.
  ctx.beginPath();
  ctx.moveTo(0.35, 0.18);
  traceFringe(ctx, spec.fringe);
  ctx.stroke();

  // Shine
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 0.028;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(0, -0.04, 0.26, 0.24, 0, Math.PI * 1.15, Math.PI * 1.42);
  ctx.stroke();
  ctx.restore();
}

// ── Face ─────────────────────────────────────────────────

function facePath(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(0, -0.21);
  ctx.bezierCurveTo(0.2, -0.21, 0.31, -0.08, 0.31, 0.06);
  ctx.bezierCurveTo(0.31, 0.21, 0.25, 0.33, 0, 0.34);
  ctx.bezierCurveTo(-0.25, 0.33, -0.31, 0.21, -0.31, 0.06);
  ctx.bezierCurveTo(-0.31, -0.08, -0.2, -0.21, 0, -0.21);
  ctx.closePath();
}

function drawEye(ctx: Ctx, spec: ChibiSpec, x: number, y: number, side: number, skin: string) {
  const style = spec.eyes ?? "round";
  const closed = style === "happy" || (style === "wink" && side < 0);

  if (closed) {
    ctx.save();
    ctx.lineWidth = 0.026;
    ctx.beginPath();
    ctx.arc(x, y + 0.03, 0.055, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();
    return;
  }

  ellipse(ctx, x, y, 0.07, 0.086, "#FFFFFF", false);
  const grad = ctx.createLinearGradient(0, y - 0.08, 0, y + 0.08);
  grad.addColorStop(0, spec.eyeDeep);
  grad.addColorStop(1, spec.eye);
  ellipse(ctx, x, y + 0.006, 0.058, 0.078, grad, false);

  const pupil = spec.pupil ?? "dot";
  if (pupil === "slit") {
    ellipse(ctx, x, y + 0.01, 0.012, 0.055, "#2A1430", false);
  } else if (pupil === "flower") {
    ctx.save();
    ctx.translate(x, y + 0.012);
    ctx.fillStyle = "#4A0E16";
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.arc(0, -0.018, 0.013, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else {
    ellipse(ctx, x, y + 0.012, 0.028, 0.04, "#2A1430", false);
  }
  ellipse(ctx, x + 0.022 * side, y - 0.03, 0.022, 0.022, "#FFFFFF", false);
  ellipse(ctx, x - 0.02 * side, y + 0.04, 0.01, 0.01, "#FFFFFF", false);

  if (style === "lidded") {
    ctx.save();
    ctx.fillStyle = skin;
    ctx.fillRect(x - 0.085, y - 0.11, 0.17, 0.085);
    ctx.lineWidth = 0.026;
    ctx.beginPath();
    ctx.moveTo(x - 0.075, y - 0.022);
    ctx.lineTo(x + 0.075, y - 0.03);
    ctx.stroke();
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.lineWidth = 0.024;
  ctx.beginPath();
  ctx.ellipse(x, y + 0.004, 0.072, 0.086, 0, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.beginPath();
  const ox = x + 0.07 * side;
  ctx.moveTo(ox - 0.006 * side, y - 0.03);
  ctx.lineTo(ox + 0.024 * side, y - 0.05);
  ctx.stroke();
  ctx.restore();
}

function drawMouth(ctx: Ctx, style: MouthStyle) {
  const y = 0.25;
  ctx.save();
  ctx.lineWidth = 0.018;
  switch (style) {
    case "open":
      ctx.beginPath();
      ctx.arc(0, y - 0.005, 0.034, 0, Math.PI);
      ctx.closePath();
      fillStroke(ctx, "#E25A7A");
      break;
    case "grin":
      ctx.beginPath();
      ctx.moveTo(-0.065, y - 0.02);
      ctx.quadraticCurveTo(0, y - 0.03, 0.065, y - 0.02);
      ctx.quadraticCurveTo(0.05, y + 0.07, 0, y + 0.07);
      ctx.quadraticCurveTo(-0.05, y + 0.07, -0.065, y - 0.02);
      ctx.closePath();
      fillStroke(ctx, "#C8405F");
      ellipse(ctx, 0, y + 0.045, 0.03, 0.018, "#FF8FA8", false);
      break;
    case "smile":
      ctx.beginPath();
      ctx.arc(0, y - 0.025, 0.04, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
      break;
    case "cat":
      ctx.beginPath();
      ctx.arc(-0.02, y - 0.01, 0.02, 0, Math.PI);
      ctx.arc(0.02, y - 0.01, 0.02, Math.PI, 0, true);
      ctx.stroke();
      break;
    case "flat":
      ctx.beginPath();
      ctx.moveTo(-0.025, y);
      ctx.lineTo(0.025, y);
      ctx.stroke();
      break;
    case "smirk":
      ctx.beginPath();
      ctx.moveTo(-0.035, y);
      ctx.quadraticCurveTo(0.01, y + 0.025, 0.045, y - 0.02);
      ctx.stroke();
      break;
    case "pout":
      ctx.beginPath();
      ctx.arc(0, y + 0.03, 0.03, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
      break;
    default:
      break;
  }
  ctx.restore();
}

// ── Accessories ──────────────────────────────────────────

function drawAccessory(ctx: Ctx, acc: Accessory, phase: "hair" | "front", spec: ChibiSpec) {
  const color = spec.accColor ?? "#FF8FB5";
  if (phase === "hair") {
    if (acc === "elf-ears") {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 0.28, 0.0);
        ctx.lineTo(side * 0.47, -0.06);
        ctx.lineTo(side * 0.3, 0.17);
        ctx.closePath();
        fillStroke(ctx, spec.skin ?? "#FFE9DE");
      }
    } else if (acc === "owl-streaks") {
      ctx.save();
      ctx.strokeStyle = "#2A2A33";
      ctx.lineWidth = 0.035;
      ctx.lineCap = "round";
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 0.08, -0.24);
        ctx.quadraticCurveTo(side * 0.2, -0.32, side * 0.3, -0.44);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(side * 0.16, -0.2);
        ctx.lineTo(side * 0.27, -0.33);
        ctx.stroke();
      }
      ctx.restore();
    }
    return;
  }

  switch (acc) {
    case "paimon-halo": {
      ctx.save();
      ctx.lineWidth = 0.045;
      ctx.strokeStyle = "#2E2F5E";
      ctx.beginPath();
      ctx.ellipse(0.02, -0.46, 0.2, 0.055, -0.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      star(ctx, -0.26, -0.3, 0.07, 0.03);
      fillStroke(ctx, "#2E2F5E");
      break;
    }
    case "klee-hat": {
      for (const side of [-1, 1]) ellipse(ctx, side * 0.34, -0.1, 0.055, 0.13, "#B8323A", true, side * -0.2);
      ctx.beginPath();
      ctx.ellipse(0, -0.24, 0.29, 0.22, 0, Math.PI, Math.PI * 2);
      ctx.closePath();
      fillStroke(ctx, "#B8323A");
      ellipse(ctx, 0, -0.24, 0.34, 0.06, "#8E1F27");
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 2) * i + Math.PI / 4;
        ellipse(ctx, 0.15 + Math.cos(a) * 0.025, -0.34 + Math.sin(a) * 0.025, 0.022, 0.022, "#6FCF7F");
      }
      ellipse(ctx, -0.2, -0.36, 0.025, 0.08, "#F4E1B5", true, -0.6);
      break;
    }
    case "hutao-hat": {
      ctx.save();
      ctx.translate(0, -0.33);
      ctx.rotate(-0.12);
      ctx.beginPath();
      ctx.moveTo(-0.19, 0.0);
      ctx.lineTo(-0.17, -0.15);
      ctx.quadraticCurveTo(0, -0.19, 0.17, -0.15);
      ctx.lineTo(0.19, 0.0);
      ctx.closePath();
      fillStroke(ctx, "#3A2724");
      ellipse(ctx, 0, 0.01, 0.33, 0.06, "#2A1B19");
      ctx.fillStyle = "#C9A227";
      ctx.fillRect(-0.19, -0.04, 0.38, 0.03);
      flower(ctx, 0.2, -0.08, 0.04, "#D8333F", "#3A2724");
      flower(ctx, 0.27, -0.01, 0.03, "#D8333F", "#3A2724");
      ctx.restore();
      break;
    }
    case "venti-beret": {
      ellipse(ctx, 0.02, -0.36, 0.33, 0.13, "#2F6E52", true, -0.18);
      ellipse(ctx, 0.0, -0.3, 0.26, 0.04, "#245540", false, -0.18);
      flower(ctx, 0.28, -0.4, 0.035, "#FFFFFF", "#FFE066");
      ellipse(ctx, 0.34, -0.48, 0.02, 0.07, "#F4E1B5", true, 0.5);
      break;
    }
    case "venti-braids": {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          ellipse(ctx, side * (0.3 + i * 0.005), 0.1 + i * 0.065, 0.035, 0.04, i > 1 ? "#3FC1C9" : spec.hair);
        }
      }
      break;
    }
    case "nahida-leaf": {
      ellipse(ctx, 0.22, -0.24, 0.045, 0.09, "#6FCF7F", true, 0.8);
      ctx.save();
      ctx.lineWidth = 0.01;
      ctx.beginPath();
      ctx.moveTo(0.16, -0.28);
      ctx.lineTo(0.28, -0.2);
      ctx.stroke();
      ctx.restore();
      ellipse(ctx, 0.15, -0.3, 0.025, 0.025, "#E2B33C");
      break;
    }
    case "anya-cones": {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 0.24, -0.27);
        ctx.rotate(side * 0.45);
        ctx.beginPath();
        ctx.moveTo(-0.055, 0);
        ctx.lineTo(0, -0.2);
        ctx.lineTo(0.055, 0);
        ctx.closePath();
        fillStroke(ctx, "#26232B");
        ellipse(ctx, 0, 0, 0.06, 0.025, "#E2B33C");
        ctx.restore();
      }
      break;
    }
    case "yor-band": {
      ctx.save();
      ctx.lineWidth = 0.035;
      ctx.strokeStyle = "#C9A227";
      ctx.beginPath();
      ctx.ellipse(0, -0.04, 0.35, 0.33, 0, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();
      for (const side of [-1, 1]) {
        ellipse(ctx, side * 0.31, -0.16, 0.055, 0.055, "#C9A227");
        ctx.save();
        ctx.lineWidth = 0.01;
        ctx.beginPath();
        ctx.arc(side * 0.31, -0.16, 0.025, 0, Math.PI * 1.5);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case "hanafuda": {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 0.33, 0.27);
        ctx.beginPath();
        ctx.rect(-0.035, -0.02, 0.07, 0.11);
        fillStroke(ctx, "#FFFFFF");
        ellipse(ctx, 0, 0.03, 0.022, 0.022, "#D8333F", false);
        ctx.fillStyle = "#3E3346";
        ctx.fillRect(-0.035, 0.065, 0.07, 0.025);
        ctx.restore();
      }
      break;
    }
    case "bamboo": {
      ctx.save();
      ctx.lineWidth = 0.012;
      ctx.beginPath();
      ctx.moveTo(-0.23, 0.25);
      ctx.lineTo(-0.31, 0.16);
      ctx.moveTo(0.23, 0.25);
      ctx.lineTo(0.31, 0.16);
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.roundRect(-0.23, 0.215, 0.46, 0.07, 0.035);
      fillStroke(ctx, "#86B85E");
      ctx.save();
      ctx.lineWidth = 0.012;
      for (const x of [-0.1, 0.1]) {
        ctx.beginPath();
        ctx.moveTo(x, 0.215);
        ctx.lineTo(x, 0.285);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case "pink-ribbon":
      bow(ctx, 0.27, -0.26, 0.11, "#F49BB5");
      break;
    case "face-marks": {
      ctx.save();
      ctx.lineWidth = 0.014;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 0.17, 0.19);
        ctx.lineTo(side * 0.21, 0.2);
        ctx.moveTo(side * 0.18, 0.215);
        ctx.lineTo(side * 0.22, 0.225);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case "star-clip":
      star(ctx, 0.25, -0.22, 0.085, 0.04);
      fillStroke(ctx, color);
      break;
    case "bow":
      bow(ctx, 0.0, -0.37, 0.12, color);
      break;
    case "flower":
      flower(ctx, -0.26, -0.2, 0.04, color);
      break;
    case "brows-angry":
    case "brows-up": {
      ctx.save();
      ctx.lineWidth = 0.028;
      ctx.lineCap = "round";
      ctx.strokeStyle = spec.hairShade;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        if (acc === "brows-angry") {
          ctx.moveTo(side * 0.06, 0.045);
          ctx.lineTo(side * 0.19, 0.005);
        } else {
          ctx.arc(side * 0.125, 0.04, 0.05, Math.PI * 1.2, Math.PI * 1.8);
        }
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    default:
      break;
  }
}

// ── Main ─────────────────────────────────────────────────

const HEAD_LIFT = -0.12;
const HEAD_SCALE = 0.9;

function withHead(ctx: Ctx, fn: () => void) {
  ctx.save();
  ctx.translate(0, HEAD_LIFT);
  ctx.scale(HEAD_SCALE, HEAD_SCALE);
  ctx.lineWidth = 0.022 / (HEAD_SCALE * 0.84);
  fn();
  ctx.restore();
}

export function drawChibi(ctx: Ctx, spec: ChibiSpec) {
  // Fit hats, halos and spiky hair inside the sticker box.
  ctx.save();
  ctx.translate(0, 0.045);
  ctx.scale(0.84, 0.84);
  ctx.lineWidth = 0.022 / 0.84;
  drawChibiInner(ctx, spec);
  ctx.restore();
}

function drawChibiInner(ctx: Ctx, spec: ChibiSpec) {
  const skin = spec.skin ?? "#FFE9DE";
  const acc = spec.acc ?? [];

  withHead(ctx, () => drawBackHair(ctx, spec, hairFill(ctx, spec)));
  drawBody(ctx, spec);

  withHead(ctx, () => {
    const fill = hairFill(ctx, spec);
    hairSilhouette(ctx, spec.top);
    fillStroke(ctx, fill);
    acc.forEach((a) => drawAccessory(ctx, a, "hair", spec));

    facePath(ctx);
    fillStroke(ctx, skin);
    drawSideHair(ctx, spec, fill);

    if (spec.eyes === "blindfold") {
      ctx.beginPath();
      ctx.moveTo(-0.33, 0.05);
      ctx.quadraticCurveTo(0, 0.03, 0.33, 0.05);
      ctx.lineTo(0.33, 0.17);
      ctx.quadraticCurveTo(0, 0.15, -0.33, 0.17);
      ctx.closePath();
      fillStroke(ctx, "#1C1C24");
    } else {
      drawEye(ctx, spec, -0.125, 0.12, -1, skin);
      drawEye(ctx, spec, 0.125, 0.12, 1, skin);
    }

    ellipse(ctx, -0.2, 0.21, 0.065, 0.036, BLUSH, false);
    ellipse(ctx, 0.2, 0.21, 0.065, 0.036, BLUSH, false);
    drawMouth(ctx, spec.mouth ?? "open");

    drawFringe(ctx, spec, fill);
    acc.forEach((a) => drawAccessory(ctx, a, "front", spec));
  });
}

export { OUTLINE as CHIBI_OUTLINE };
