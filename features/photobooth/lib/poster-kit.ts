import { FILTER_MAP } from "../constants/filters";
import type { CapturedShot, StripCustomization } from "../types/photobooth";
import { drawImageCover, drawRoundedRectPath, loadImage } from "./canvas-renderer";

/** Shared bits for the photo-based story posters (music player, phone UIs, recap…). */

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
export const serif = (size: number) => `400 ${size}px ${cssFont("--font-young-serif")}Georgia, serif`;
export const rounded = (weight: number, size: number) =>
  `${weight} ${size}px ${cssFont("--font-fredoka")}ui-rounded, sans-serif`;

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

/** Loads the photos and returns a picker that cycles from the chosen cover photo. */
export async function loadPhotos(shots: (CapturedShot | null)[], coverIndex = 0) {
  const real = shots.filter((s): s is CapturedShot => !!s);
  const loaded: Photo[] = await Promise.all(real.map(async (s) => ({ img: await loadImage(s.dataUrl), id: s.id })));
  const count = Math.max(1, loaded.length);
  const cover = Math.min(Math.max(0, coverIndex), count - 1);
  const pick = (offset: number): Photo => loaded[(cover + offset + count * 4) % count] ?? null;
  return { pick, count: loaded.length };
}

export function newCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not initialize 2D canvas context.");
  return { canvas, ctx };
}

export function setTracking(ctx: Ctx, px: number) {
  if ("letterSpacing" in ctx) (ctx as Ctx & { letterSpacing: string }).letterSpacing = `${px}px`;
}
