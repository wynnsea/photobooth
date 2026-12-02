import type { DecorItem, DecorStroke, StripCustomization } from "../types/photobooth";
import { drawDecorSticker, preloadDecorStickers } from "./decor-stickers";

/**
 * Doodles and stickers live in normalised (0–1) coordinates of the output, so a
 * separate set is kept for each output shape: every strip layout, the collage and
 * the poster each have their own aspect ratio.
 */
export function getDecorKey(c: Pick<StripCustomization, "outputMode" | "layoutId">): string {
  return c.outputMode === "strip" ? `strip:${c.layoutId}` : c.outputMode;
}

export function getDecorItems(c: Pick<StripCustomization, "outputMode" | "layoutId" | "decorations">): DecorItem[] {
  return c.decorations?.[getDecorKey(c)] ?? [];
}

/** Traces a smooth line through the points (midpoint quadratic curves). */
export function traceStroke(ctx: CanvasRenderingContext2D, pts: number[], w: number, h: number) {
  ctx.beginPath();
  if (pts.length < 2) return;
  ctx.moveTo(pts[0] * w, pts[1] * h);
  if (pts.length === 2) {
    ctx.lineTo(pts[0] * w + 0.01, pts[1] * h);
    return;
  }
  for (let i = 2; i < pts.length - 2; i += 2) {
    const mx = ((pts[i] + pts[i + 2]) / 2) * w;
    const my = ((pts[i + 1] + pts[i + 3]) / 2) * h;
    ctx.quadraticCurveTo(pts[i] * w, pts[i + 1] * h, mx, my);
  }
  ctx.lineTo(pts[pts.length - 2] * w, pts[pts.length - 1] * h);
}

export function paintStroke(ctx: CanvasRenderingContext2D, s: Pick<DecorStroke, "style" | "color" | "width" | "points">, w: number, h: number) {
  const lw = Math.max(1, s.width * w);
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  traceStroke(ctx, s.points, w, h);
  if (s.style === "neon") {
    ctx.shadowColor = s.color;
    ctx.shadowBlur = lw * 1.6;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
    ctx.lineWidth = lw * 0.38;
    ctx.stroke();
  } else {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  ctx.restore();
}

/** Paints doodles + stickers onto a finished output canvas (in place). */
export async function paintDecorations(
  canvas: HTMLCanvasElement,
  items: DecorItem[],
  opts: { skipStickers?: boolean } = {},
): Promise<HTMLCanvasElement> {
  if (items.length === 0) return canvas;
  const stickerIds = items.filter((i) => i.kind === "sticker").map((i) => (i as { stickerId: string }).stickerId);
  if (stickerIds.length && !opts.skipStickers) await preloadDecorStickers(stickerIds);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const w = canvas.width;
  const h = canvas.height;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const item of items) {
    if (item.kind === "stroke") {
      paintStroke(ctx, item, w, h);
    } else if (!opts.skipStickers) {
      drawDecorSticker(ctx, item.stickerId, item.x * w, item.y * h, item.size * w, item.rot);
    }
  }
  ctx.restore();
  return canvas;
}
