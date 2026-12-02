"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { PointerEvent as ReactPointerEvent } from "react";
import { CropIcon, RefreshIcon, XIcon, ZoomInIcon, ZoomOutIcon } from "@/components/ui/icons";
import { drawImageCropped, getCropGeometry, loadImage } from "../lib/canvas-renderer";
import type { CapturedShot, PhotoCrop } from "../types/photobooth";

export const DEFAULT_CROP: PhotoCrop = { zoom: 1, x: 0, y: 0, rot: 0 };
const MAX_ZOOM = 3;
const MAX_TILT = 20;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

interface PhotoCropEditorProps {
  shot: CapturedShot;
  shotNumber: number;
  /** Width / height of the frame window the photo sits in. */
  aspect: number;
  initial: PhotoCrop | undefined;
  filterCss: string;
  onSave: (crop: PhotoCrop) => void;
  onClose: () => void;
}

/** Full-screen sheet to pan / zoom / tilt one photo inside its frame window. */
export function PhotoCropEditor({ shot, shotNumber, aspect, initial, filterCss, onSave, onClose }: PhotoCropEditorProps) {
  const [crop, setCrop] = useState<PhotoCrop>(initial ?? DEFAULT_CROP);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const windowRef = useRef<HTMLDivElement | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ crop: PhotoCrop; x: number; y: number; dist: number } | null>(null);

  useEffect(() => {
    let alive = true;
    void loadImage(shot.dataUrl).then((loaded) => alive && setImg(loaded));
    return () => {
      alive = false;
    };
  }, [shot.dataUrl]);

  // Redraw the window whenever the crop changes (exactly what the final render does).
  useEffect(() => {
    const canvas = canvasRef.current;
    const win = windowRef.current;
    if (!canvas || !win || !img) return;
    const r = win.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.filter = filterCss || "none";
    drawImageCropped(ctx, img, 0, 0, canvas.width, canvas.height, crop);
  }, [crop, img, filterCss]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const pointerDist = () => {
    const [a, b] = [...pointers.current.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  const pointerMid = () => {
    const pts = [...pointers.current.values()];
    return {
      x: pts.reduce((s, p) => s + p.x, 0) / pts.length,
      y: pts.reduce((s, p) => s + p.y, 0) / pts.length,
    };
  };

  const beginGesture = (current: PhotoCrop) => {
    const mid = pointerMid();
    gesture.current = { crop: current, x: mid.x, y: mid.y, dist: pointerDist() };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    beginGesture(crop);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current || !img || !windowRef.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    const mid = pointerMid();
    const r = windowRef.current.getBoundingClientRect();

    let zoom = g.crop.zoom;
    if (pointers.current.size >= 2 && g.dist > 0) {
      zoom = clamp(g.crop.zoom * (pointerDist() / g.dist), 1, MAX_ZOOM);
    }
    const geo = getCropGeometry(img.naturalWidth, img.naturalHeight, r.width, r.height, { ...g.crop, zoom });
    // Finger movement, turned into the photo's own (tilted) axes.
    const dx = mid.x - g.x;
    const dy = mid.y - g.y;
    const ux = dx * Math.cos(-geo.th) - dy * Math.sin(-geo.th);
    const uy = dx * Math.sin(-geo.th) + dy * Math.cos(-geo.th);
    setCrop({
      ...g.crop,
      zoom,
      x: geo.maxX ? clamp(g.crop.x - ux / geo.maxX, -1, 1) : 0,
      y: geo.maxY ? clamp(g.crop.y - uy / geo.maxY, -1, 1) : 0,
    });
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    // Re-anchor so lifting one finger of a pinch doesn't make the photo jump.
    if (pointers.current.size > 0) beginGesture(crop);
    else gesture.current = null;
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    setCrop((c) => ({ ...c, zoom: clamp(c.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08), 1, MAX_ZOOM) }));
  };

  const isDefault = crop.zoom === 1 && crop.x === 0 && crop.y === 0 && crop.rot === 0;

  // Portal to <body>: the preview card uses backdrop-filter, which would trap a fixed overlay.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-title"
      onClick={onClose}
    >
      <div
        className="glass-card animate-panel-in flex max-h-[96dvh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-t-[32px] p-5 sm:rounded-[32px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-ink-soft">
              <CropIcon className="h-3.5 w-3.5" /> Pangkas foto
            </p>
            <h2 id="crop-title" className="mt-1 font-display text-xl text-ink">
              Atur foto {shotNumber}
            </h2>
            <p className="mt-0.5 text-xs text-ink-soft">
              Geser foto untuk atur posisi. Cubit atau scroll untuk zoom.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink-soft shadow-sm transition hover:text-ink"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex justify-center rounded-2xl bg-[repeating-conic-gradient(#E2E8F0_0_25%,#F8FAFC_0_50%)] bg-[length:18px_18px] p-3">
          <div
            ref={windowRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onWheel={onWheel}
            className="relative cursor-grab touch-none overflow-hidden rounded-xl shadow-lg ring-2 ring-white active:cursor-grabbing"
            style={{
              aspectRatio: String(aspect),
              width: `min(100%, calc(46dvh * ${aspect}))`,
            }}
          >
            <canvas ref={canvasRef} className="h-full w-full" />
            {/* Rule-of-thirds guide */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className="border border-white/35" />
              ))}
            </div>
            {!img && <div className="absolute inset-0 animate-pulse bg-sea-100" />}
          </div>
        </div>

        <label className="flex items-center gap-3">
          <span className="w-12 shrink-0 text-xs font-semibold text-ink">Zoom</span>
          <ZoomOutIcon className="h-4 w-4 shrink-0 text-ink-soft" />
          <input
            type="range"
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={crop.zoom}
            onChange={(e) => setCrop((c) => ({ ...c, zoom: Number(e.target.value) }))}
            className="h-2 w-full cursor-pointer accent-sea-500"
            aria-label="Zoom foto"
          />
          <ZoomInIcon className="h-4 w-4 shrink-0 text-ink-soft" />
        </label>
        <label className="flex items-center gap-3">
          <span className="w-12 shrink-0 text-xs font-semibold text-ink">Miring</span>
          <input
            type="range"
            min={-MAX_TILT}
            max={MAX_TILT}
            step={0.5}
            value={crop.rot}
            onChange={(e) => setCrop((c) => ({ ...c, rot: Number(e.target.value) }))}
            onDoubleClick={() => setCrop((c) => ({ ...c, rot: 0 }))}
            className="h-2 w-full cursor-pointer accent-sea-500"
            aria-label="Kemiringan foto"
          />
          <span className="w-10 shrink-0 text-right text-xs tabular-nums text-ink-soft">{crop.rot}°</span>
        </label>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={isDefault}
            onClick={() => setCrop(DEFAULT_CROP)}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl border border-sea-200 bg-white px-4 text-sm font-semibold text-ink transition hover:border-sea-400 disabled:opacity-40"
          >
            <RefreshIcon className="h-4 w-4" />
            Default
          </button>
          <button
            type="button"
            onClick={() => onSave(crop)}
            className="h-11 flex-1 rounded-2xl bg-sea-500 text-sm font-semibold text-white shadow-lg shadow-sea-500/25 transition hover:bg-sea-600"
          >
            Simpan
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
