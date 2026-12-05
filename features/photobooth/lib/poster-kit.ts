import { FILTER_MAP } from "../constants/filters";
import type { StripCustomization } from "../types/photobooth";
import { drawImageCover, drawRoundedRectPath } from "./canvas-renderer";

/** Shared bits for the posters drawn straight from the photos (the music-player posters). */

export type Ctx = CanvasRenderingContext2D;
export type Photo = { img: HTMLImageElement; id: string } | null;
export type PhotoLook = Pick<StripCustomization, "filterId" | "photoCrops">;

function cssFont(name: string): string {
  if (typeof document === "undefined") return "";
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v ? `${v}, ` : "";
}

export const sans = (weight: number, size: number) =>
  `${weight} ${size}px ${cssFont("--font-inter-tight")}system-ui, sans-serif`;

/** Photo clipped to a rounded box, with the chosen filter and crop. */
export function drawPhoto(
  ctx: Ctx,
  photo: Photo,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  look: PhotoLook,
  empty = "#1B2436",
) {
  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, r);
  ctx.clip();
  if (photo) {
    const filter = FILTER_MAP[look.filterId];
    ctx.filter = filter?.cssFilter ?? "none";
    drawImageCover(ctx, photo.img, x, y, w, h, look.photoCrops?.[photo.id]);
    ctx.filter = "none";
    if (filter?.overlayColor) {
      ctx.globalCompositeOperation = filter.overlayBlend ?? "soft-light";
      ctx.fillStyle = filter.overlayColor;
      ctx.fillRect(x, y, w, h);
    }
  } else {
    ctx.fillStyle = empty;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}
