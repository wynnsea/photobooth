"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { ZoomInIcon, ZoomOutIcon } from "@/components/ui/icons";

const MIN_SCALE = 0.5;
const MAX_SCALE = 6;
const STEP = 1.25;
/** Room kept free under the content for the zoom controls, so they never cover the photo at 100%. */
const CONTROLS_H = 48;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Nearest ancestor that actually scrolls vertically (the page column on phones). */
function scrollParent(el: HTMLElement | null): HTMLElement | null {
  for (let n = el?.parentElement; n; n = n.parentElement) {
    const oy = getComputedStyle(n).overflowY;
    if ((oy === "auto" || oy === "scroll") && n.scrollHeight > n.clientHeight + 1) return n;
  }
  return null;
}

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
    // One finger at 100%: scroll the page ourselves (touch-action is none here).
    | { kind: "scroll"; id: number; y: number; t: number; v: number; target: HTMLElement }
    | null
  >(null);
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null);
  const tapStart = useRef<{ id: number; t: number; x: number; y: number } | null>(null);
  const momentum = useRef(0);
  const lastPointerType = useRef("mouse");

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

  const availH = Math.max(0, size.h - CONTROLS_H);
  /** Vertical centre of the free area (above the controls). */
  const centerY = availH / 2;
  const centerYRef = useRef(0);
  useLayoutEffect(() => {
    centerYRef.current = centerY;
  }, [centerY]);
  const fitW = size.w && availH ? Math.min(size.w, availH * aspect) : 0;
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
      const py = (clientY ?? r.top + centerYRef.current) - r.top - centerYRef.current;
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
        // At 100% a plain scroll should still move the page (phones/tablets, narrow windows).
        if (viewRef.current.scale <= 1 && !e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          const sp = scrollParent(el);
          if (sp) {
            sp.scrollTop += e.deltaY * unit;
            return;
          }
        }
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
      // iOS also fires these for two-finger *touch* pinches, which the pointer
      // handlers already drive. Only use them for Safari trackpad pinches.
      if (pointers.current.size >= 2) return;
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

  useEffect(() => () => cancelAnimationFrame(momentum.current), []);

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
    cancelAnimationFrame(momentum.current);
    lastPointerType.current = e.pointerType;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && e.pointerType === "touch") {
      e.stopPropagation();
      tapStart.current = null;
      startPinch();
      return;
    }
    if (pointers.current.size !== 1) return;
    const forced = e.button === 1 || spaceRef.current;
    const onTool = (e.target as HTMLElement).closest("[data-no-pan], button, input, a");
    if (e.pointerType === "touch" && !onTool) {
      tapStart.current = { id: e.pointerId, t: e.timeStamp, x: e.clientX, y: e.clientY };
    }
    if (!forced && (e.button !== 0 || onTool)) return;
    if (e.pointerType === "touch" && viewRef.current.scale <= 1) {
      const target = scrollParent(rootRef.current);
      if (target) {
        rootRef.current?.setPointerCapture(e.pointerId);
        gesture.current = { kind: "scroll", id: e.pointerId, y: e.clientY, t: e.timeStamp, v: 0, target };
        return;
      }
    }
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
    } else if (g.kind === "scroll" && g.id === e.pointerId) {
      const dy = e.clientY - g.y;
      const dt = Math.max(1, e.timeStamp - g.t);
      g.target.scrollTop -= dy;
      g.v = 0.8 * (dy / dt) + 0.2 * g.v;
      g.y = e.clientY;
      g.t = e.timeStamp;
    }
  };

  /** Let a page flick coast a little, like native scrolling. */
  const coast = (target: HTMLElement, v0: number) => {
    let v = clamp(v0 * 16, -45, 45);
    const step = () => {
      if (Math.abs(v) < 0.5) return;
      target.scrollTop -= v;
      v *= 0.93;
      momentum.current = requestAnimationFrame(step);
    };
    momentum.current = requestAnimationFrame(step);
  };

  /** Double-tap on a phone: zoom in on that spot, or back to fit. */
  const handleTap = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = tapStart.current;
    tapStart.current = null;
    if (!s || s.id !== e.pointerId) return;
    if (e.timeStamp - s.t > 300 || Math.hypot(e.clientX - s.x, e.clientY - s.y) > 12) return;
    const prev = lastTap.current;
    if (prev && e.timeStamp - prev.t < 320 && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 30) {
      lastTap.current = null;
      if (viewRef.current.scale > 1.05) apply(FIT);
      else zoomAt(2.5, e.clientX, e.clientY);
    } else {
      lastTap.current = { t: e.timeStamp, x: e.clientX, y: e.clientY };
    }
  };

  const onPointerEndCapture = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (e.type === "pointerup") handleTap(e);
    else tapStart.current = null;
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
    } else if (g?.kind === "scroll" && g.id === e.pointerId) {
      gesture.current = null;
      if (e.type === "pointerup" && e.timeStamp - g.t < 80) coast(g.target, g.v);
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
        // Touch double-taps are handled in handleTap (zoom in / out).
        if (lastPointerType.current === "touch") return;
        if (!(e.target as HTMLElement).closest("[data-no-pan]")) apply(FIT);
      }}
      className={`relative min-h-0 w-full flex-1 overflow-hidden select-none [-webkit-touch-callout:none] ${
        isPanning || spaceHeld ? "cursor-grabbing" : "cursor-grab"
      }`}
      // Every touch is ours: pinch needs it, and a one-finger swipe at 100%
      // scrolls the page manually (see the "scroll" gesture).
      style={{ touchAction: "none" }}
    >
      {fitW > 0 && (
        <div
          className={`absolute ${contentClassName}`}
          style={{
            width: w,
            height: h,
            left: size.w / 2 - w / 2 + view.x,
            top: centerY - h / 2 + view.y,
          }}
        >
          {children}
        </div>
      )}

      {!zoomed && (
        <div className="animate-hint-fade pointer-events-none absolute left-1/2 top-2 z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/75 px-3 py-1 text-[11px] font-semibold text-white pointer-coarse:block">
          Cubit 2 jari / ketuk 2× untuk zoom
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
          className="flex h-7 w-7 items-center justify-center rounded-full text-ink transition hover:bg-sea-100 disabled:opacity-30 pointer-coarse:h-9 pointer-coarse:w-9"
        >
          <ZoomOutIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => apply(FIT)}
          title="Pas di layar (klik/ketuk 2× di area kosong)"
          className="min-w-11 rounded-full px-1 text-[11px] pointer-coarse:min-h-9 font-semibold tabular-nums text-ink-soft hover:text-ink"
        >
          {Math.round(view.scale * 100)}%
        </button>
        <button
          type="button"
          aria-label="Perbesar"
          title="Perbesar (Ctrl + scroll / cubit trackpad)"
          disabled={view.scale >= MAX_SCALE}
          onClick={() => zoomAt(STEP)}
          className="flex h-7 w-7 items-center justify-center rounded-full text-ink transition hover:bg-sea-100 disabled:opacity-30 pointer-coarse:h-9 pointer-coarse:w-9"
        >
          <ZoomInIcon className="h-4 w-4" />
        </button>
        {zoomed && (
          <button
            type="button"
            onClick={() => apply(FIT)}
            className="rounded-full bg-sea-500 px-2 py-1 text-[10px] pointer-coarse:px-3 pointer-coarse:py-2 pointer-coarse:text-xs font-semibold text-white transition hover:bg-sea-600"
          >
            Pas
          </button>
        )}
      </div>
    </div>
  );
}
