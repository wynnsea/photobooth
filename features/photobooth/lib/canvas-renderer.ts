import { FILTER_MAP } from "../constants/filters";
import { FRAME_MAP, FRAME_THEMES } from "../constants/frames";
import { LAYOUT_MAP } from "../constants/layouts";
import type {
  CapturedShot,
  FrameTheme,
  LayoutTemplate,
  PhotoCrop,
  StickerPackId,
  StripCustomization,
} from "../types/photobooth";
import {
  drawCharacterSticker,
  heartPath,
  preloadCharacterAssets,
  starPath,
} from "./character-art";

const MAX_CAPTURE_WIDTH = 1440;

export function captureRawVideoFrame(
  video: HTMLVideoElement,
  mirrored: boolean,
  shotId: string,
): CapturedShot {
  const sourceWidth = video.videoWidth || 1280;
  const sourceHeight = video.videoHeight || 720;
  const scale = Math.min(1, MAX_CAPTURE_WIDTH / sourceWidth);
  const targetWidth = Math.round(sourceWidth * scale);
  const targetHeight = Math.round(sourceHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context.");
  }

  ctx.save();
  if (mirrored) {
    ctx.translate(targetWidth, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
  ctx.restore();

  return {
    id: shotId,
    dataUrl: canvas.toDataURL("image/jpeg", 0.94),
    width: targetWidth,
    height: targetHeight,
  };
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image asset."));
    img.src = src;
  });
}

export function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

export function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dWidth: number,
  dHeight: number,
  crop?: PhotoCrop | null,
) {
  if (crop && (crop.zoom !== 1 || crop.x || crop.y || crop.rot)) {
    drawImageCropped(ctx, img, dx, dy, dWidth, dHeight, crop);
    return;
  }
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = dWidth / dHeight;

  let sx = 0;
  let sy = 0;
  let sWidth = img.naturalWidth;
  let sHeight = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sWidth = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sWidth) / 2;
  } else {
    sHeight = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sHeight) / 2;
  }

  ctx.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight);
}

/**
 * Geometry of a cropped photo in a dW×dH window: the drawn image size and how far
 * (in window px, along the image's rotated axes) it can pan before a gap shows.
 */
export function getCropGeometry(imgW: number, imgH: number, dW: number, dH: number, crop: PhotoCrop) {
  const th = ((crop.rot || 0) * Math.PI) / 180;
  const c = Math.abs(Math.cos(th));
  const s = Math.abs(Math.sin(th));
  const needW = dW * c + dH * s;
  const needH = dW * s + dH * c;
  const iw0 = imgW || 1;
  const ih0 = imgH || 1;
  const scale = Math.max(needW / iw0, needH / ih0) * Math.max(1, crop.zoom || 1);
  const iw = iw0 * scale;
  const ih = ih0 * scale;
  return { th, iw, ih, maxX: Math.max(0, (iw - needW) / 2), maxY: Math.max(0, (ih - needH) / 2) };
}

/**
 * Cover-fit with the user's zoom / pan / tilt. The image is always scaled so the
 * (possibly rotated) window stays fully covered, so no empty corners appear.
 */
export function drawImageCropped(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dW: number,
  dH: number,
  crop: PhotoCrop,
) {
  const { th, iw, ih, maxX, maxY } = getCropGeometry(img.naturalWidth, img.naturalHeight, dW, dH, crop);
  const px = Math.max(-1, Math.min(1, crop.x || 0));
  const py = Math.max(-1, Math.min(1, crop.y || 0));
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, dW, dH);
  ctx.clip();
  ctx.translate(dx + dW / 2, dy + dH / 2);
  ctx.rotate(th);
  ctx.drawImage(img, -iw / 2 - px * maxX, -ih / 2 - py * maxY, iw, ih);
  ctx.restore();
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.16, -size * 0.16, size, 0);
  ctx.quadraticCurveTo(size * 0.16, size * 0.16, 0, size);
  ctx.quadraticCurveTo(-size * 0.16, size * 0.16, -size, 0);
  ctx.quadraticCurveTo(-size * 0.16, -size * 0.16, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPattern(
  ctx: CanvasRenderingContext2D,
  layout: LayoutTemplate,
  frame: FrameTheme,
) {
  const { canvasWidth: width, canvasHeight: height } = layout;
  const color = frame.patternColor;
  const rand = mulberry32(width * 31 + height);

  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  switch (frame.pattern) {
    case "dots": {
      const gap = 34;
      for (let row = 0, y = 12; y < height; y += gap, row++) {
        for (let x = row % 2 ? 12 + gap / 2 : 12; x < width; x += gap) {
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "hearts": {
      const gap = 62;
      for (let row = 0, y = 18; y < height; y += gap, row++) {
        for (let x = row % 2 ? 18 + gap / 2 : 18; x < width; x += gap) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((row % 2 ? 1 : -1) * 0.25);
          heartPath(ctx, 0, -6, 11);
          ctx.fill();
          ctx.restore();
        }
      }
      break;
    }
    case "stars": {
      const count = Math.round((width * height) / 5200);
      for (let i = 0; i < count; i++) {
        const x = rand() * width;
        const y = rand() * height;
        const r = 3 + rand() * 7;
        if (rand() > 0.45) {
          drawSparkle(ctx, x, y, r, color);
        } else {
          ctx.beginPath();
          ctx.arc(x, y, r * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "sakura": {
      const count = Math.round((width * height) / 9000);
      for (let i = 0; i < count; i++) {
        const x = rand() * width;
        const y = rand() * height;
        const r = 6 + rand() * 7;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rand() * Math.PI);
        for (let p = 0; p < 5; p++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.7, r * 0.45, r * 0.7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }
    case "gingham": {
      const band = 22;
      for (let x = 0; x < width; x += band * 2) ctx.fillRect(x, 0, band, height);
      for (let y = 0; y < height; y += band * 2) ctx.fillRect(0, y, width, band);
      break;
    }
    case "stripes": {
      ctx.lineWidth = 16;
      for (let x = -height; x < width; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + height, height);
        ctx.stroke();
      }
      break;
    }
    case "clouds": {
      const count = Math.round((width * height) / 52000) + 3;
      for (let i = 0; i < count; i++) {
        const x = rand() * width;
        const y = rand() * height;
        const s = 18 + rand() * 16;
        ctx.beginPath();
        ctx.arc(x - s, y, s * 0.8, 0, Math.PI * 2);
        ctx.arc(x, y - s * 0.4, s, 0, Math.PI * 2);
        ctx.arc(x + s, y, s * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "checker": {
      const tile = 28;
      for (let y = 0; y < height; y += tile) {
        for (let x = 0; x < width; x += tile) {
          if ((x / tile + y / tile) % 2 === 0) ctx.fillRect(x, y, tile, tile);
        }
      }
      break;
    }
    case "film": {
      const holeW = 16;
      const holeH = 24;
      for (let y = 32; y < height - 48; y += 46) {
        drawRoundedRectPath(ctx, 16, y, holeW, holeH, 4);
        ctx.fill();
        drawRoundedRectPath(ctx, width - 16 - holeW, y, holeW, holeH, 4);
        ctx.fill();
      }
      ctx.fillStyle = frame.accentColor;
      ctx.globalAlpha = 0.7;
      ctx.font = "600 13px monospace";
      ctx.textAlign = "left";
      layout.slots.forEach((slot, idx) => {
        ctx.fillText(`0${idx + 1}A`, slot.x + 6, slot.y - 10);
      });
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

function renderFrameBackground(
  ctx: CanvasRenderingContext2D,
  layout: LayoutTemplate,
  frame: FrameTheme,
) {
  const { canvasWidth: width, canvasHeight: height } = layout;

  if (frame.gradientStops) {
    const grad = ctx.createLinearGradient(0, 0, width * 0.4, height);
    const stops = frame.gradientStops;
    stops.forEach((color, idx) => {
      grad.addColorStop(idx / Math.max(1, stops.length - 1), color);
    });
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = frame.background;
  }
  ctx.fillRect(0, 0, width, height);

  drawPattern(ctx, layout, frame);

  if (frame.borderColor) {
    ctx.save();
    ctx.strokeStyle = frame.borderColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, width - 3, height - 3);
    ctx.restore();
  }
}

/** Positions for the character stickers, computed from the layout geometry. */
function getCharacterSpots(layout: LayoutTemplate) {
  const { canvasWidth: width, canvasHeight: height, footerHeight, slots } = layout;
  const footerTop = height - footerHeight;
  const footerSize = Math.min(footerHeight * 0.92, width * 0.24);
  const first = slots[0];
  const peekSlot = slots[Math.min(slots.length - 1, Math.max(1, Math.floor(slots.length / 2)))];
  const cornerSize = Math.min(first.width * 0.3, 200);

  return {
    footerSize,
    footerLeft: { x: footerSize * 0.62, y: footerTop + footerHeight * 0.5, r: -0.08 },
    footerRight: { x: width - footerSize * 0.62, y: footerTop + footerHeight * 0.5, r: 0.08 },
    cornerSize,
    corner: { x: first.x + cornerSize * 0.18, y: first.y + cornerSize * 0.12, r: -0.22 },
    peek: {
      x: peekSlot.x + peekSlot.width - cornerSize * 0.12,
      y: slots.length > 1 ? peekSlot.y + cornerSize * 0.1 : peekSlot.y + peekSlot.height - cornerSize * 0.2,
      r: 0.2,
    },
  };
}

function renderCharacters(
  ctx: CanvasRenderingContext2D,
  layout: LayoutTemplate,
  frame: FrameTheme,
) {
  const chars = frame.characters;
  if (chars.length === 0) return;
  const pick = (i: number) => chars[i % chars.length];
  const spots = getCharacterSpots(layout);

  drawCharacterSticker(ctx, pick(2), spots.corner.x, spots.corner.y, spots.cornerSize, spots.corner.r);
  drawCharacterSticker(ctx, pick(3), spots.peek.x, spots.peek.y, spots.cornerSize * 0.85, spots.peek.r);
  drawCharacterSticker(ctx, pick(0), spots.footerLeft.x, spots.footerLeft.y, spots.footerSize, spots.footerLeft.r);
  drawCharacterSticker(ctx, pick(1), spots.footerRight.x, spots.footerRight.y, spots.footerSize, spots.footerRight.r);
}

/** Small accents scattered in the margins between photos. */
function renderStickerPack(
  ctx: CanvasRenderingContext2D,
  layout: LayoutTemplate,
  frame: FrameTheme,
  packId: StickerPackId,
) {
  if (packId === "none") return;

  const { canvasWidth: width, slots } = layout;
  const accent = frame.accentColor;
  const spots: { x: number; y: number; s: number; r: number }[] = [];

  const top = slots[0];
  spots.push({ x: width * 0.5, y: top.y / 2, s: 13, r: 0.2 });
  spots.push({ x: width * 0.72, y: top.y / 2 + 4, s: 9, r: -0.2 });

  const sorted = [...slots].sort((a, b) => a.y - b.y);
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (b.y <= a.y) continue;
    const gapY = (a.y + a.height + b.y) / 2;
    const leftX = a.x / 2;
    const side = i % 2 === 0 ? leftX : width - leftX;
    spots.push({ x: side, y: gapY - 18, s: 12, r: 0.3 });
    spots.push({ x: width - side, y: gapY + 22, s: 9, r: -0.3 });
  }

  if (packId === "film-stamp") {
    ctx.save();
    ctx.fillStyle = accent;
    ctx.font = "700 15px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("REC ●  ISO 400", width * 0.62, top.y / 2);
    ctx.restore();
    return;
  }

  ctx.save();
  spots.forEach((spot, idx) => {
    const color = idx % 2 === 0 ? accent : frame.textColor;
    ctx.globalAlpha = idx % 2 === 0 ? 1 : 0.55;
    ctx.fillStyle = color;
    if (packId === "sparkles") {
      drawSparkle(ctx, spot.x, spot.y, spot.s, color);
    } else if (packId === "hearts") {
      ctx.save();
      ctx.translate(spot.x, spot.y);
      ctx.rotate(spot.r);
      heartPath(ctx, 0, -spot.s * 0.55, spot.s * 1.1);
      ctx.fill();
      ctx.restore();
    } else if (packId === "y2k-stars") {
      ctx.save();
      ctx.translate(spot.x, spot.y);
      ctx.rotate(spot.r);
      starPath(ctx, 0, 0, spot.s * 1.2, spot.s * 0.52);
      ctx.fill();
      ctx.restore();
    }
  });
  ctx.restore();
}

export function getDisplayFontFamily(): string {
  if (typeof document === "undefined") return "sans-serif";
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-fredoka")
    .trim();
  return value ? `${value}, ui-rounded, sans-serif` : "ui-rounded, sans-serif";
}

/**
 * Fits one line of text into maxWidth: shrinks the font (via `fontFor`) down to
 * minSize, then trims with an ellipsis. Leaves ctx.font set to the chosen size.
 */
export function fitSingleLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontFor: (size: number) => string,
  maxSize: number,
  minSize: number,
  maxWidth: number,
): { text: string; size: number } {
  let size = maxSize;
  ctx.font = fontFor(size);
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = fontFor(size);
  }
  if (ctx.measureText(text).width <= maxWidth) return { text, size };
  const chars = Array.from(text);
  while (chars.length > 1 && ctx.measureText(`${chars.join("").trimEnd()}…`).width > maxWidth) {
    chars.pop();
  }
  return { text: `${chars.join("").trimEnd()}…`, size };
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  family: string,
  maxSize: number,
  minSize: number,
  maxWidth: number,
): number {
  let size = maxSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 1;
  }
  ctx.font = `${weight} ${size}px ${family}`;
  return size;
}

export interface RenderOptions {
  /** Output pixel scale relative to the layout's logical size. */
  scale?: number;
}

/** The subset of customization a single strip needs (poster fields are ignored). */
export type StripRenderOptions = Pick<
  StripCustomization,
  | "layoutId"
  | "frameId"
  | "filterId"
  | "stickerPackId"
  | "caption"
  | "showDate"
  | "dateText"
  | "showBrandMark"
  | "roundedSlots"
> & { photoCrops?: StripCustomization["photoCrops"] };

export async function renderPhotoStrip(
  shots: (CapturedShot | null)[],
  customization: StripRenderOptions,
  options: RenderOptions = {},
): Promise<HTMLCanvasElement> {
  const layout = LAYOUT_MAP[customization.layoutId];
  const frame = FRAME_MAP[customization.frameId] ?? FRAME_THEMES[0];
  const filter = FILTER_MAP[customization.filterId];
  const scale = options.scale ?? 1;

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(layout.canvasWidth * scale);
  canvas.height = Math.round(layout.canvasHeight * scale);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context.");
  }
  ctx.scale(scale, scale);

  renderFrameBackground(ctx, layout, frame);

  const artwork = frame.artwork?.[layout.id];
  const [artUnder, artOver] = await Promise.all([
    artwork?.under ? loadImage(artwork.under).catch(() => null) : null,
    artwork?.over ? loadImage(artwork.over).catch(() => null) : null,
  ]);
  if (artUnder) {
    ctx.drawImage(artUnder, 0, 0, layout.canvasWidth, layout.canvasHeight);
  }

  const loadedImages = await Promise.all(
    layout.slots.map(async (_, index) => {
      const shot = shots[index];
      if (!shot) return null;
      return loadImage(shot.dataUrl);
    }),
  );

  layout.slots.forEach((slot, index) => {
    const img = loadedImages[index];
    const radius = customization.roundedSlots ? (slot.radius ?? 14) + 6 : 2;

    // White photo mat + soft shadow
    if (!frame.plainSlots) {
      ctx.save();
      ctx.shadowColor = "rgba(42, 86, 119, 0.16)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = frame.slotColor;
      drawRoundedRectPath(ctx, slot.x - 6, slot.y - 6, slot.width + 12, slot.height + 12, radius + 4);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    drawRoundedRectPath(ctx, slot.x, slot.y, slot.width, slot.height, radius);
    ctx.clip();

    if (img) {
      if ("filter" in ctx) {
        ctx.filter = filter.cssFilter;
      }
      const shotId = shots[index]?.id;
      drawImageCover(
        ctx,
        img,
        slot.x,
        slot.y,
        slot.width,
        slot.height,
        shotId ? customization.photoCrops?.[shotId] : null,
      );
      if ("filter" in ctx) {
        ctx.filter = "none";
      }

      if (filter.overlayColor) {
        ctx.save();
        ctx.globalCompositeOperation = filter.overlayBlend ?? "soft-light";
        ctx.fillStyle = filter.overlayColor;
        ctx.fillRect(slot.x, slot.y, slot.width, slot.height);
        ctx.restore();
      }

      if (filter.vignetteStrength && filter.vignetteStrength > 0) {
        const cx = slot.x + slot.width / 2;
        const cy = slot.y + slot.height / 2;
        const outerRadius = Math.hypot(slot.width / 2, slot.height / 2);
        const vignette = ctx.createRadialGradient(cx, cy, outerRadius * 0.45, cx, cy, outerRadius);
        vignette.addColorStop(0, "rgba(0,0,0,0)");
        vignette.addColorStop(1, `rgba(0,0,0,${filter.vignetteStrength})`);
        ctx.fillStyle = vignette;
        ctx.fillRect(slot.x, slot.y, slot.width, slot.height);
      }
    } else {
      const placeholder = ctx.createLinearGradient(slot.x, slot.y, slot.x + slot.width, slot.y + slot.height);
      placeholder.addColorStop(0, "#F5FAFD");
      placeholder.addColorStop(1, "#D6E8F2");
      ctx.fillStyle = frame.pattern === "film" ? "#241A1E" : placeholder;
      ctx.fillRect(slot.x, slot.y, slot.width, slot.height);
      ctx.fillStyle = frame.pattern === "film" ? "rgba(255,217,230,0.35)" : "rgba(42, 86, 119, 0.35)";
      ctx.font = `600 26px ${getDisplayFontFamily()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`Foto ${index + 1}`, slot.x + slot.width / 2, slot.y + slot.height / 2);
    }

    ctx.restore();
  });

  renderStickerPack(ctx, layout, frame, customization.stickerPackId);
  await preloadCharacterAssets(frame.characters);
  renderCharacters(ctx, layout, frame);

  if (artOver) {
    ctx.drawImage(artOver, 0, 0, layout.canvasWidth, layout.canvasHeight);
  }

  // Footer caption, date stamp, and studio mark
  const footerTop = layout.canvasHeight - layout.footerHeight;
  const centerX = layout.canvasWidth / 2;
  const reserved = frame.characters.length > 0 ? getCharacterSpots(layout).footerSize * 1.2 : 48;
  const textWidth = layout.canvasWidth - reserved * 2;
  const family = getDisplayFontFamily();

  ctx.save();
  ctx.fillStyle = frame.textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const trimmedCaption = frame.hideCaption ? "" : customization.caption.trim();
  const hasCaption = trimmedCaption.length > 0;
  const hasDate =
    !frame.hideCaption && customization.showDate && customization.dateText.trim().length > 0;

  if (frame.captionPill && (hasCaption || hasDate)) {
    const pillW = textWidth + 24;
    const pillH = layout.footerHeight * (hasCaption && hasDate ? 0.56 : 0.38);
    const pillY = footerTop + layout.footerHeight * (hasCaption ? 0.2 : 0.27);
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = frame.slotColor;
    drawRoundedRectPath(ctx, centerX - pillW / 2, pillY, pillW, pillH, pillH / 2.4);
    ctx.fill();
    ctx.restore();
  }

  if (hasCaption) {
    const maxSize = layout.id === "polaroid-1" ? 46 : layout.id === "grid-4" ? 44 : 36;
    fitFontSize(ctx, trimmedCaption, 600, family, maxSize, 16, textWidth);
    ctx.fillText(trimmedCaption, centerX, footerTop + layout.footerHeight * 0.38);
  }

  if (hasDate) {
    ctx.globalAlpha = 0.7;
    fitFontSize(ctx, customization.dateText.trim(), 500, family, 19, 12, textWidth);
    const dateY = hasCaption
      ? footerTop + layout.footerHeight * 0.62
      : footerTop + layout.footerHeight * 0.46;
    ctx.fillText(customization.dateText.trim(), centerX, dateY);
  }

  if (scale >= 0.5) {
    ctx.globalAlpha = 0.58;
    ctx.font = `500 11px ${family}`;
    ctx.fillText("photobooth.wynnsea.my.id", centerX, layout.canvasHeight - 16);
  }

  ctx.restore();

  return canvas;
}

export async function downloadCanvasAsPng(
  canvas: HTMLCanvasElement,
  filename: string,
): Promise<void> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) {
    throw new Error("Could not encode PNG image.");
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyCanvasToClipboard(
  canvas: HTMLCanvasElement,
): Promise<boolean> {
  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    typeof ClipboardItem === "undefined"
  ) {
    return false;
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) return false;

  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    return true;
  } catch {
    return false;
  }
}
