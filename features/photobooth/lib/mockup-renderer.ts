import { drawImageCover, loadImage } from "./canvas-renderer";

export type MockupSceneId = "original" | "jeans-pocket" | "jeans-blue";

export interface MockupSceneDef {
  id: MockupSceneId;
  name: string;
  subtitle: string;
  thumbSrc: string | null;
  supportsDouble: boolean;
}

export interface MockupRenderOptions {
  sceneId: MockupSceneId;
  doubleCopy: boolean;
  naturalCamera: boolean;
}

export const MOCKUP_W = 1200;
export const MOCKUP_H = 1600;

export const MOCKUP_SCENES: MockupSceneDef[] = [
  {
    id: "original",
    name: "Hasil Asli",
    subtitle: "PNG penuh",
    thumbSrc: null,
    supportsDouble: false,
  },
  {
    id: "jeans-pocket",
    name: "Jeans Gelap",
    subtitle: "Denim hitam",
    thumbSrc: "/mockups/jeans-pocket-v2.webp",
    supportsDouble: true,
  },
  {
    id: "jeans-blue",
    name: "Jeans Biru",
    subtitle: "Denim biru",
    thumbSrc: "/mockups/jeans-blue.webp",
    supportsDouble: true,
  },
];

interface StripPose {
  cx: number;
  cy: number;
  rot: number;
  shadowOffset: [number, number];
  glossStrength: number;
}

interface JeansSceneConfig {
  lipPoints: [number, number][];
  doubleBack: StripPose;
  doubleFront: StripPose;
  single: StripPose;
  harmonyTint: string;
}

const JEANS_CONFIGS: Record<"jeans-pocket" | "jeans-blue", JeansSceneConfig> = {
  "jeans-pocket": {
    lipPoints: [
      [0.16, 0.525],
      [0.2, 0.618],
      [0.25, 0.675],
      [0.3, 0.715],
      [0.4, 0.76],
      [0.5, 0.768],
      [0.6, 0.752],
      [0.7, 0.72],
      [0.8, 0.678],
      [0.865, 0.64],
    ],
    doubleBack: { cx: 0.575, cy: 0.455, rot: 0.2, shadowOffset: [-10, 12], glossStrength: 0.2 },
    doubleFront: { cx: 0.468, cy: 0.495, rot: 0.015, shadowOffset: [-14, 14], glossStrength: 0.25 },
    single: { cx: 0.5, cy: 0.49, rot: 0.02, shadowOffset: [-12, 12], glossStrength: 0.22 },
    harmonyTint: "rgba(255, 246, 236, 0.04)",
  },
  "jeans-blue": {
    lipPoints: [
      [0.124, 0.644],
      [0.191, 0.684],
      [0.294, 0.727],
      [0.397, 0.76],
      [0.5, 0.776],
      [0.603, 0.768],
      [0.706, 0.722],
      [0.758, 0.68],
      [0.809, 0.622],
      [0.851, 0.526],
    ],
    doubleBack: { cx: 0.425, cy: 0.455, rot: -0.2, shadowOffset: [10, 12], glossStrength: 0.2 },
    doubleFront: { cx: 0.532, cy: 0.495, rot: -0.015, shadowOffset: [14, 14], glossStrength: 0.25 },
    single: { cx: 0.5, cy: 0.49, rot: -0.02, shadowOffset: [12, 12], glossStrength: 0.22 },
    harmonyTint: "rgba(244, 249, 255, 0.045)",
  },
};

const sceneImageCache = new Map<string, Promise<HTMLImageElement>>();
let cachedGrainPatternCanvas: HTMLCanvasElement | null = null;

function loadSceneImage(src: string): Promise<HTMLImageElement> {
  const cached = sceneImageCache.get(src);
  if (cached) return cached;
  const promise = loadImage(src).catch((err) => {
    sceneImageCache.delete(src);
    throw err;
  });
  sceneImageCache.set(src, promise);
  return promise;
}

/** Tileable 256x256 ISO camera luminance sensor grain. */
function getGrainCanvas(): HTMLCanvasElement {
  if (cachedGrainPatternCanvas) return cachedGrainPatternCanvas;
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const gctx = c.getContext("2d");
  if (gctx) {
    const img = gctx.createImageData(size, size);
    const data = img.data;
    let seed = 0x5f3759df;
    for (let i = 0; i < data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const n = ((seed >>> 24) & 0xff) * 0.55 + ((seed >>> 16) & 0xff) * 0.45;
      const v = Math.max(0, Math.min(255, Math.round(128 + (n - 128) * 0.58)));
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = Math.max(0, v - 2);
      data[i + 3] = 255;
    }
    gctx.putImageData(img, 0, 0);
  }
  cachedGrainPatternCanvas = c;
  return c;
}

function fitPrintSize(
  aspect: number,
  maxW: number,
  maxH: number,
): { w: number; h: number } {
  let h = maxH;
  let w = h * aspect;
  if (w > maxW) {
    w = maxW;
    h = w / aspect;
  }
  return { w: Math.round(w), h: Math.round(h) };
}

interface PrintPlacement {
  cx: number;
  cy: number;
  w: number;
  h: number;
  rot: number;
  shadowOffset: [number, number];
  glossStrength: number;
}

/**
 * Prepares an offscreen copy of the print matched to smartphone optics & dye-sub paper gamut
 * so black bars, skin highlights, and crisp digital edges sit naturally inside a real camera shot.
 */
function prepareCameraPrint(
  sourceCanvas: HTMLCanvasElement,
  w: number,
  h: number,
  naturalCamera: boolean,
): HTMLCanvasElement {
  const buf = document.createElement("canvas");
  buf.width = w;
  buf.height = h;
  const bctx = buf.getContext("2d");
  if (!bctx) return sourceCanvas;

  if (naturalCamera && "filter" in bctx) {
    bctx.filter = "blur(0.55px) contrast(0.93) saturate(0.87) brightness(0.96)";
  }
  bctx.drawImage(sourceCanvas, 0, 0, w, h);
  if ("filter" in bctx) bctx.filter = "none";
  return buf;
}

function traceTrapezoidPrintPath(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topScale: number,
  bottomScale: number,
) {
  const tw = (w * topScale) / 2;
  const bw = (w * bottomScale) / 2;
  const hh = h / 2;
  ctx.beginPath();
  ctx.moveTo(-tw, -hh);
  ctx.lineTo(tw, -hh);
  ctx.lineTo(bw, hh);
  ctx.lineTo(-bw, hh);
  ctx.closePath();
}

function drawPrintedPhoto(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  place: PrintPlacement,
  naturalCamera: boolean,
) {
  const { cx, cy, w, h, rot, shadowOffset, glossStrength } = place;
  const topScale = naturalCamera ? 1.022 : 1;
  const bottomScale = naturalCamera ? 0.972 : 1;
  const prepared = prepareCameraPrint(sourceCanvas, w, h, naturalCamera);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // 1. Wide ambient drop shadow matching room light from upper-right
  ctx.save();
  ctx.shadowColor = "rgba(8, 8, 12, 0.42)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetX = shadowOffset[0];
  ctx.shadowOffsetY = shadowOffset[1];
  ctx.fillStyle = "rgba(20, 20, 24, 0.9)";
  traceTrapezoidPrintPath(ctx, w, h, topScale, bottomScale);
  ctx.fill();
  ctx.restore();

  // 2. Tight contact shadow right under the paper edge
  ctx.save();
  ctx.shadowColor = "rgba(6, 6, 10, 0.38)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = Math.round(shadowOffset[0] * 0.35);
  ctx.shadowOffsetY = Math.round(shadowOffset[1] * 0.35);
  ctx.fillStyle = "#F4F1EA";
  traceTrapezoidPrintPath(ctx, w + 2, h + 2, topScale, bottomScale);
  ctx.fill();
  ctx.restore();

  // 3. Sliced draw with subtle trapezoidal perspective taper & natural paper flex
  ctx.save();
  traceTrapezoidPrintPath(ctx, w, h, topScale, bottomScale);
  ctx.clip();

  const slices = 36;
  const srcSliceH = prepared.height / slices;
  const dstSliceH = h / slices;
  for (let i = 0; i < slices; i++) {
    const t = (i + 0.5) / slices;
    const rowScale = topScale + (bottomScale - topScale) * t;
    const rw = w * rowScale;
    const bowY = naturalCamera ? Math.sin(t * Math.PI) * 2.2 : 0;
    ctx.drawImage(
      prepared,
      0,
      i * srcSliceH,
      prepared.width,
      srcSliceH + 0.5,
      -rw / 2,
      -h / 2 + i * dstSliceH + bowY,
      rw,
      dstSliceH + 0.8,
    );
  }

  if (naturalCamera) {
    // Ambient black-point lift so deep blacks reflect room light like glossy photo paper
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = "rgba(28, 26, 25, 0.10)";
    ctx.fillRect(-w * 0.6, -h * 0.6, w * 1.2, h * 1.2);
    ctx.restore();

    // Soft warm-neutral indoor tint
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "rgba(255, 249, 242, 0.045)";
    ctx.fillRect(-w * 0.6, -h * 0.6, w * 1.2, h * 1.2);
    ctx.restore();

    // Diagonal overhead indoor specular sheen aligned with window light direction
    const gxStart = shadowOffset[0] > 0 ? w * 0.55 : -w * 0.55;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const sheen = ctx.createLinearGradient(gxStart, -h * 0.52, -gxStart, h * 0.35);
    sheen.addColorStop(0, `rgba(255, 252, 248, ${(glossStrength * 0.95).toFixed(3)})`);
    sheen.addColorStop(0.24, `rgba(255, 252, 246, ${(glossStrength * 0.35).toFixed(3)})`);
    sheen.addColorStop(0.55, "rgba(255, 255, 255, 0)");
    sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(-w * 0.6, -h * 0.6, w * 1.2, h * 1.2);
    ctx.restore();
  }

  // Crisp paper-cut edge rim highlight along lit upper & side borders
  const tw = (w * topScale) / 2;
  const bw = (w * bottomScale) / 2;
  const hh = h / 2;
  ctx.strokeStyle = "rgba(255, 252, 246, 0.58)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  if (shadowOffset[0] > 0) {
    ctx.moveTo(tw, -hh + 0.7);
    ctx.lineTo(-tw + 0.7, -hh + 0.7);
    ctx.lineTo(-bw + 0.7, hh);
  } else {
    ctx.moveTo(-tw, -hh + 0.7);
    ctx.lineTo(tw - 0.7, -hh + 0.7);
    ctx.lineTo(bw - 0.7, hh);
  }
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function traceAbovePocketPath(
  ctx: CanvasRenderingContext2D,
  lipPoints: [number, number][],
) {
  const pts = lipPoints.map(([nx, ny]) => [nx * MOCKUP_W, ny * MOCKUP_H] as const);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(MOCKUP_W, 0);
  ctx.lineTo(MOCKUP_W, pts[pts.length - 1][1]);
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  for (let i = pts.length - 2; i >= 1; i--) {
    const xc = (pts[i][0] + pts[i - 1][0]) / 2;
    const yc = (pts[i][1] + pts[i - 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc);
  }
  ctx.lineTo(pts[0][0], pts[0][1]);
  ctx.lineTo(0, pts[0][1]);
  ctx.closePath();
}

function applyPocketOcclusionOnStrips(
  sctx: CanvasRenderingContext2D,
  lipPoints: [number, number][],
) {
  const pts = lipPoints.map(([nx, ny]) => [nx * MOCKUP_W, ny * MOCKUP_H] as const);
  const buildLip = (yOffset: number) => {
    sctx.beginPath();
    sctx.moveTo(pts[0][0], pts[0][1] + yOffset);
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i][0] + pts[i + 1][0]) / 2;
      const yc = (pts[i][1] + pts[i + 1][1]) / 2;
      sctx.quadraticCurveTo(pts[i][0], pts[i][1] + yOffset, xc, yc + yOffset);
    }
    sctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1] + yOffset);
  };

  sctx.save();
  // Restrict pocket-lip shadow strictly to the tucked strips canvas (never paint onto wall/jeans)
  sctx.globalCompositeOperation = "source-atop";

  // Soft upward shadow spill where denim pinches the photo paper
  sctx.save();
  sctx.shadowColor = "rgba(6, 7, 10, 0.72)";
  sctx.shadowBlur = 26;
  sctx.shadowOffsetY = -10;
  sctx.strokeStyle = "rgba(6, 7, 10, 0.55)";
  sctx.lineWidth = 14;
  buildLip(6);
  sctx.stroke();
  sctx.restore();

  // Tight dark crease right along the stitched pocket lip
  sctx.save();
  sctx.shadowColor = "rgba(4, 4, 6, 0.85)";
  sctx.shadowBlur = 8;
  sctx.shadowOffsetY = -2;
  sctx.strokeStyle = "rgba(4, 4, 6, 0.72)";
  sctx.lineWidth = 6;
  buildLip(2);
  sctx.stroke();
  sctx.restore();

  sctx.restore();
}

export async function renderMockup(
  sourceCanvas: HTMLCanvasElement,
  options: MockupRenderOptions,
): Promise<HTMLCanvasElement> {
  const scene = MOCKUP_SCENES.find((s) => s.id === options.sceneId) ?? MOCKUP_SCENES[0];
  if (scene.id === "original" || !scene.thumbSrc) {
    return sourceCanvas;
  }

  const config = JEANS_CONFIGS[scene.id];
  const bgImg = await loadSceneImage(scene.thumbSrc);
  const out = document.createElement("canvas");
  out.width = MOCKUP_W;
  out.height = MOCKUP_H;
  const ctx = out.getContext("2d");
  if (!ctx) throw new Error("Could not initialize 2D canvas context.");

  drawImageCover(ctx, bgImg, 0, 0, MOCKUP_W, MOCKUP_H);

  const aspect = sourceCanvas.width / sourceCanvas.height;
  const isNarrowStrip = aspect < 0.65;
  const renderDouble = options.doubleCopy && isNarrowStrip;

  const stripsCanvas = document.createElement("canvas");
  stripsCanvas.width = MOCKUP_W;
  stripsCanvas.height = MOCKUP_H;
  const sctx = stripsCanvas.getContext("2d");

  if (sctx) {
    if (renderDouble) {
      const size = fitPrintSize(aspect, 0.34 * MOCKUP_W, 0.64 * MOCKUP_H);
      for (const pose of [config.doubleBack, config.doubleFront]) {
        drawPrintedPhoto(
          sctx,
          sourceCanvas,
          {
            cx: pose.cx * MOCKUP_W,
            cy: pose.cy * MOCKUP_H,
            w: size.w,
            h: size.h,
            rot: pose.rot,
            shadowOffset: pose.shadowOffset,
            glossStrength: pose.glossStrength,
          },
          options.naturalCamera,
        );
      }
    } else {
      const size = fitPrintSize(aspect, 0.52 * MOCKUP_W, 0.62 * MOCKUP_H);
      const pose = config.single;
      drawPrintedPhoto(
        sctx,
        sourceCanvas,
        {
          cx: pose.cx * MOCKUP_W,
          cy: pose.cy * MOCKUP_H,
          w: size.w,
          h: size.h,
          rot: pose.rot,
          shadowOffset: pose.shadowOffset,
          glossStrength: pose.glossStrength,
        },
        options.naturalCamera,
      );
    }

    applyPocketOcclusionOnStrips(sctx, config.lipPoints);

    ctx.save();
    traceAbovePocketPath(ctx, config.lipPoints);
    ctx.clip();
    ctx.drawImage(stripsCanvas, 0, 0);
    ctx.restore();
  }

  if (options.naturalCamera) {
    // Subtle indoor color harmony wash so prints & fabric share white balance
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = config.harmonyTint;
    ctx.fillRect(0, 0, MOCKUP_W, MOCKUP_H);
    ctx.restore();

    // Unified camera sensor ISO grain across both denim and photobooth print
    ctx.save();
    const grain = getGrainCanvas();
    const pat = ctx.createPattern(grain, "repeat");
    if (pat) {
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = 0.15;
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, MOCKUP_W, MOCKUP_H);
    }
    ctx.restore();

    // Subtle organic smartphone lens falloff
    ctx.save();
    const r = Math.hypot(MOCKUP_W / 2, MOCKUP_H / 2);
    const vig = ctx.createRadialGradient(
      MOCKUP_W / 2,
      MOCKUP_H / 2,
      r * 0.54,
      MOCKUP_W / 2,
      MOCKUP_H / 2,
      r,
    );
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(18, 14, 10, 0.10)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, MOCKUP_W, MOCKUP_H);
    ctx.restore();
  }

  return out;
}
