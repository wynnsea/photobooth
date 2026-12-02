"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { ZoomInIcon, ZoomOutIcon } from "@/components/ui/icons";

const MIN_SCALE = 0.5;
const MAX_SCALE = 6;
const STEP = 1.25;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

interface View {
  scale: number;
  /** Offset of the content centre from the viewport centre, in px. */
  x: number;
  y: number;
}

const FIT: View = { scale: 1, x: 0, y: 0 };

interface PanZoomViewportProps {
  /** Width / height of the content. It is laid out to fit the viewport at 100%. */
  aspect: number;
  children: ReactNode;
  /** Extra classes on the content box (e.g. shadow / rounding). */
  contentClassName?: string;
  /** Called when a two-finger pinch takes over (e.g. to drop a half-drawn line). */
  onGestureStart?: () => void;
}

/**
 * Figma-style canvas: trackpad pinch / ctrl+scroll zooms toward the cursor,
 * two-finger scroll pans, drag on empty space (or Space+drag / middle mouse
 * anywhere) pans, and two-finger touch pinches. Elements marked `data-no-pan`
 * keep their own single-pointer dragging (stickers, frame handles, the pen).
 *
 * The content box is resized (not CSS-scaled), so images stay sharp and
 * children can keep using getBoundingClientRect + percentages.
 */
export function PanZoomViewport({ aspect, children, contentClassName = "", onGestureStart }: PanZoomViewportProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<View>(FIT);
  const viewRef = useRef(view);
  const [isPanning, setIsPanning] = useState(false);
  const [spaceHeld, setSpaceHeld] = useState(false);
  const spaceRef = useRef(false);

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<
    | { kind: "pan"; id: number; x: number; y: number; view: View }
    | { kind: "pinch"; dist: number; mx: number; my: number; view: View }
    | null
  >(null);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const r = entry.contentRect;
      setSize({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fitW = size.w && size.h ? Math.min(size.w, size.h * aspect) : 0;
  const fitH = fitW / (aspect || 1);

  /** Keep at least a sliver of the content on screen. */
  const clampView = useCallback(
    (v: View): View => {
      const w = fitW * v.scale;
      const h = fitH * v.scale;
      const mx = Math.max(0, (w + size.w) / 2 - 56);
      const my = Math.max(0, (h + size.h) / 2 - 56);
      return { scale: v.scale, x: clamp(v.x, -mx, mx), y: clamp(v.y, -my, my) };
    },
    [fitW, fitH, size.w, size.h],
  );

  const apply = useCallback(
    (next: View) => {
      const v = clampView(next);
      viewRef.current = v;
      setView(v);
    },
    [clampView],
  );

  /** Zoom by `factor` keeping the point under (clientX, clientY) fixed. */
  const zoomAt = useCallback(
    (factor: number, clientX?: number, clientY?: number, base: View = viewRef.current) => {
      const el = rootRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (clientX ?? r.left + r.width / 2) - r.left - r.width / 2;
      const py = (clientY ?? r.top + r.height / 2) - r.top - r.height / 2;
      const scale = clamp(base.scale * factor, MIN_SCALE, MAX_SCALE);
      const k = scale / base.scale;
      apply({ scale, x: px - (px - base.x) * k, y: py - (py - base.y) * k });
    },
    [apply],
  );

  // Wheel / trackpad: must be a non-passive native listener to stop page zoom/scroll.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1;
      if (e.ctrlKey || e.metaKey) {
        // Trackpad pinch arrives as ctrl+wheel with small deltas.
        // Mouse wheels jump ~100px per notch, trackpads send many tiny steps; cap each step.
        zoomAt(Math.exp(-clamp(e.deltaY * unit, -50, 50) * 0.01), e.clientX, e.clientY);
      } else {
        const dx = (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * unit;
        const dy = (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * unit;
        const v = viewRef.current;
        apply({ ...v, x: v.x - dx, y: v.y - dy });
      }
    };
    // Safari trackpad pinch
    let gestureBase = 1;
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      gestureBase = 1;
    };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      const ge = e as Event & { scale: number; clientX: number; clientY: number };
      zoomAt(ge.scale / gestureBase, ge.clientX, ge.clientY);
      gestureBase = ge.scale;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("gesturestart", onGestureStart);
    el.addEventListener("gesturechange", onGestureChange);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("gesturestart", onGestureStart);
      el.removeEventListener("gesturechange", onGestureChange);
    };
  }, [apply, zoomAt]);

  // Space = temporary hand tool (like Figma).
  useEffect(() => {
    const typing = (t: EventTarget | null) =>
      t instanceof HTMLElement && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
    const down = (e: KeyboardEvent) => {
      if (e.code === "Space" && !typing(e.target) && rootRef.current?.matches(":hover")) {
        e.preventDefault();
        spaceRef.current = true;
        setSpaceHeld(true);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        spaceRef.current = false;
        setSpaceHeld(false);
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const startPinch = () => {
    const [a, b] = [...pointers.current.values()];
    gesture.current = {
      kind: "pinch",
      dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      mx: (a.x + b.x) / 2,
      my: (a.y + b.y) / 2,
      view: viewRef.current,
    };
    setIsPanning(true);
    onGestureStart?.();
  };

  const onPointerDownCapture = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && e.pointerType === "touch") {
      e.stopPropagation();
      startPinch();
      return;
    }
    if (pointers.current.size !== 1) return;
    const forced = e.button === 1 || spaceRef.current;
    const onTool = (e.target as HTMLElement).closest("[data-no-pan]");
    if (!forced && (e.button !== 0 || onTool)) return;
    if (forced) {
      e.preventDefault();
      e.stopPropagation();
    }
    rootRef.current?.setPointerCapture(e.pointerId);
    gesture.current = { kind: "pan", id: e.pointerId, x: e.clientX, y: e.clientY, view: viewRef.current };
    setIsPanning(true);
  };

  const onPointerMoveCapture = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;
    if (g.kind === "pinch" && pointers.current.size >= 2) {
      e.stopPropagation();
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const moved = { ...g.view, x: g.view.x + (mx - g.mx), y: g.view.y + (my - g.my) };
      zoomAt(dist / g.dist, mx, my, moved);
    } else if (g.kind === "pan" && g.id === e.pointerId) {
      apply({ ...g.view, x: g.view.x + (e.clientX - g.x), y: g.view.y + (e.clientY - g.y) });
    }
  };

  const onPointerEndCapture = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (g?.kind === "pinch") {
      e.stopPropagation();
      if (pointers.current.size < 2) {
        gesture.current = null;
        setIsPanning(false);
      }
    } else if (g?.kind === "pan" && g.id === e.pointerId) {
      gesture.current = null;
      setIsPanning(false);
    }
  };

  const w = fitW * view.scale;
  const h = fitH * view.scale;
  const zoomed = view.scale !== 1 || view.x !== 0 || view.y !== 0;

  return (
    <div
      ref={rootRef}
      onPointerDownCapture={onPointerDownCapture}
      onPointerMoveCapture={onPointerMoveCapture}
      onPointerUpCapture={onPointerEndCapture}
      onPointerCancelCapture={onPointerEndCapture}
      onDoubleClick={(e) => {
        if (!(e.target as HTMLElement).closest("[data-no-pan]")) apply(FIT);
      }}
      className={`relative min-h-0 w-full flex-1 overflow-hidden ${
        isPanning || spaceHeld ? "cursor-grabbing" : "cursor-grab"
      }`}
      // At 100% a one-finger vertical swipe still scrolls the page on phones.
      style={{ touchAction: view.scale === 1 ? "pan-y" : "none" }}
    >
      {fitW > 0 && (
        <div
          className={`absolute ${contentClassName}`}
          style={{
            width: w,
            height: h,
            left: size.w / 2 - w / 2 + view.x,
            top: size.h / 2 - h / 2 + view.y,
          }}
        >
          {children}
        </div>
      )}

      <div
        data-no-pan
        className="absolute bottom-1.5 right-1.5 z-20 flex cursor-default items-center gap-0.5 rounded-full bg-white/95 p-1 shadow-md ring-1 ring-sea-100"
      >
        <button
          type="button"
          aria-label="Perkecil"
          title="Perkecil (Ctrl + scroll)"
          disabled={view.scale <= MIN_SCALE}
          onClick={() => zoomAt(1 / STEP)}
          className="flex h-7 w-7 items-center justify-center rounded-full text-ink transition hover:bg-sea-100 disabled:opacity-30"
        >
          <ZoomOutIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => apply(FIT)}
          title="Pas di layar (klik 2× di area kosong)"
          className="min-w-11 rounded-full px-1 text-[11px] font-semibold tabular-nums text-ink-soft hover:text-ink"
        >
          {Math.round(view.scale * 100)}%
        </button>
        <button
          type="button"
          aria-label="Perbesar"
          title="Perbesar (Ctrl + scroll / cubit trackpad)"
          disabled={view.scale >= MAX_SCALE}
          onClick={() => zoomAt(STEP)}
          className="flex h-7 w-7 items-center justify-center rounded-full text-ink transition hover:bg-sea-100 disabled:opacity-30"
        >
          <ZoomInIcon className="h-4 w-4" />
        </button>
        {zoomed && (
          <button
            type="button"
            onClick={() => apply(FIT)}
            className="rounded-full bg-sea-500 px-2 py-1 text-[10px] font-semibold text-white transition hover:bg-sea-600"
          >
            Pas
          </button>
        )}
      </div>
    </div>
  );
}
