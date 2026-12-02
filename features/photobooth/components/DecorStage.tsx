"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import {
  CheckIcon,
  EraserIcon,
  PenIcon,
  SparklesIcon,
  StickerIcon,
  TrashIcon,
  UndoIcon,
  XIcon,
} from "@/components/ui/icons";
import { paintStroke } from "../lib/decor-renderer";
import { PanZoomViewport } from "./PanZoomViewport";
import {
  DECOR_STICKERS,
  getDecorStickerPreview,
  preloadDecorStickers,
  type DecorStickerGroup,
} from "../lib/decor-stickers";
import type { DecorItem, DecorSticker, DecorStroke } from "../types/photobooth";

type Tool = "pen" | "neon" | "eraser" | "sticker";

const COLORS = ["#1E293B", "#FFFFFF", "#FF5C8A", "#F97316", "#FDE047", "#22C55E", "#3B82F6", "#A855F7"];
const SIZES = [
  { id: "s", label: "Tipis", width: 0.006, dot: 6 },
  { id: "m", label: "Sedang", width: 0.012, dot: 10 },
  { id: "l", label: "Tebal", width: 0.022, dot: 15 },
] as const;
const GROUPS: { id: DecorStickerGroup; label: string }[] = [
  { id: "lucu", label: "Lucu" },
  { id: "karakter", label: "Karakter" },
  { id: "teks", label: "Teks" },
];
const JITTER: [number, number, number][] = [
  [0, 0, -0.08],
  [-0.12, -0.08, 0.12],
  [0.12, 0.08, -0.15],
  [-0.1, 0.12, 0.06],
  [0.1, -0.12, 0.18],
];
/** Sticker previews are drawn at 78% of their image box (the rest is die-cut + shadow room). */
const PREVIEW_FILL = 0.78;

const newId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `d-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

interface DecorStageProps {
  previewUrl: string;
  previewSize: { w: number; h: number };
  items: DecorItem[];
  exiting?: boolean;
  onChange: (items: DecorItem[]) => void;
  onDone: () => void;
}

type StickerDrag =
  | { mode: "move"; id: string; startX: number; startY: number; orig: DecorSticker }
  | { mode: "transform"; id: string; cx: number; cy: number; startDist: number; startAngle: number; orig: DecorSticker };

export function DecorStage({
  previewUrl,
  previewSize,
  items,
  exiting = false,
  onChange,
  onDone,
}: DecorStageProps) {
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(COLORS[2]);
  const [sizeId, setSizeId] = useState<(typeof SIZES)[number]["id"]>("m");
  const [group, setGroup] = useState<DecorStickerGroup>("lucu");
  const [stickersReady, setStickersReady] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DecorSticker | null>(null);
  const [history, setHistory] = useState<DecorItem[][]>([]);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setEntered(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const toolbarOpen = entered && !exiting;

  const boxRef = useRef<HTMLDivElement | null>(null);
  const liveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokeRef = useRef<DecorStroke | null>(null);
  const dragRef = useRef<StickerDrag | null>(null);
  const itemsRef = useRef(items);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Character art (incl. Genshin PNGs) must be loaded before tray previews are drawn.
  useEffect(() => {
    let alive = true;
    void preloadDecorStickers(DECOR_STICKERS.map((s) => s.id)).then(() => {
      if (alive) setStickersReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const commit = useCallback(
    (next: DecorItem[]) => {
      setHistory((h) => [...h.slice(-29), itemsRef.current]);
      itemsRef.current = next;
      onChange(next);
    },
    [onChange],
  );

  const undo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    setSelectedId(null);
    itemsRef.current = prev;
    onChange(prev);
  };

  // Keep the live-ink canvas pixel-matched to the preview box.
  useEffect(() => {
    const box = boxRef.current;
    const canvas = liveCanvasRef.current;
    if (!box || !canvas) return;
    const ro = new ResizeObserver(() => {
      const r = box.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
    });
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  // A fresh render already contains the committed stroke: clear the live ink.
  useEffect(() => {
    const canvas = liveCanvasRef.current;
    if (!canvas || strokeRef.current) return;
    canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  }, [previewUrl]);

  const toNorm = (e: { clientX: number; clientY: number }) => {
    const r = boxRef.current!.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
      r,
    };
  };

  const drawLive = () => {
    const canvas = liveCanvasRef.current;
    const s = strokeRef.current;
    if (!canvas || !s) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paintStroke(ctx, s, canvas.width, canvas.height);
  };

  const eraseAt = (x: number, y: number, r: DOMRect) => {
    const px = x * r.width;
    const py = y * r.height;
    const current = itemsRef.current;
    const hit = [...current].reverse().find((it) => {
      if (it.kind !== "stroke") return false;
      const tol = (it.width * r.width) / 2 + 12;
      const p = it.points;
      if (p.length === 2) return Math.hypot(p[0] * r.width - px, p[1] * r.height - py) < tol;
      for (let i = 0; i < p.length - 2; i += 2) {
        if (distToSegment(px, py, p[i] * r.width, p[i + 1] * r.height, p[i + 2] * r.width, p[i + 3] * r.height) < tol) {
          return true;
        }
      }
      return false;
    });
    if (hit) commit(current.filter((it) => it !== hit));
  };

  const onBoxPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (tool === "sticker") {
      setSelectedId(null);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y, r } = toNorm(e);
    if (tool === "eraser") {
      eraseAt(x, y, r);
      return;
    }
    const width = SIZES.find((s) => s.id === sizeId)!.width;
    strokeRef.current = { kind: "stroke", id: newId(), style: tool === "neon" ? "neon" : "pen", color, width, points: [x, y] };
    drawLive();
  };

  const onBoxPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (tool === "eraser" && e.buttons) {
      const { x, y, r } = toNorm(e);
      eraseAt(x, y, r);
      return;
    }
    const s = strokeRef.current;
    if (!s) return;
    const { x, y, r } = toNorm(e);
    const lx = s.points[s.points.length - 2];
    const ly = s.points[s.points.length - 1];
    if (Math.hypot((x - lx) * r.width, (y - ly) * r.height) < 2) return;
    s.points.push(x, y);
    drawLive();
  };

  /** A pinch started: drop the half-drawn line instead of committing a stray mark. */
  const cancelStroke = () => {
    strokeRef.current = null;
    const canvas = liveCanvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const onBoxPointerUp = () => {
    const s = strokeRef.current;
    if (!s) return;
    strokeRef.current = null;
    // Round to keep saved data small.
    const stroke = { ...s, points: s.points.map((v) => Math.round(v * 10000) / 10000) };
    commit([...itemsRef.current, stroke]);
  };

  const addSticker = (stickerId: string) => {
    const n = itemsRef.current.length;
    const aspect = previewSize.w / previewSize.h;
    const sticker: DecorSticker = {
      kind: "sticker",
      id: newId(),
      stickerId,
      // Fan new stickers out a little so they don't stack exactly on top of each other.
      x: 0.5 + JITTER[n % JITTER.length][0],
      y: 0.5 + JITTER[n % JITTER.length][1],
      // Roughly the same on-screen size whether the output is tall or wide.
      size: Math.min(0.42, 0.22 / Math.max(0.6, aspect * 1.4)),
      rot: JITTER[n % JITTER.length][2],
    };
    commit([...itemsRef.current, sticker]);
    setSelectedId(sticker.id);
  };

  const removeSticker = (id: string) => {
    commit(itemsRef.current.filter((it) => it.id !== id));
    setSelectedId(null);
  };

  const startStickerDrag = (e: ReactPointerEvent, sticker: DecorSticker, mode: "move" | "transform") => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setSelectedId(sticker.id);
    if (mode === "move") {
      dragRef.current = { mode, id: sticker.id, startX: e.clientX, startY: e.clientY, orig: sticker };
    } else {
      const r = boxRef.current!.getBoundingClientRect();
      const cx = r.left + sticker.x * r.width;
      const cy = r.top + sticker.y * r.height;
      dragRef.current = {
        mode,
        id: sticker.id,
        cx,
        cy,
        startDist: Math.hypot(e.clientX - cx, e.clientY - cy) || 1,
        startAngle: Math.atan2(e.clientY - cy, e.clientX - cx),
        orig: sticker,
      };
    }
    setDraft(sticker);
  };

  const moveStickerDrag = (e: ReactPointerEvent) => {
    const d = dragRef.current;
    if (!d || !boxRef.current) return;
    const r = boxRef.current.getBoundingClientRect();
    if (d.mode === "move") {
      setDraft({
        ...d.orig,
        x: Math.min(1, Math.max(0, d.orig.x + (e.clientX - d.startX) / r.width)),
        y: Math.min(1, Math.max(0, d.orig.y + (e.clientY - d.startY) / r.height)),
      });
    } else {
      const dist = Math.hypot(e.clientX - d.cx, e.clientY - d.cy);
      const angle = Math.atan2(e.clientY - d.cy, e.clientX - d.cx);
      setDraft({
        ...d.orig,
        size: Math.min(0.9, Math.max(0.05, d.orig.size * (dist / d.startDist))),
        rot: d.orig.rot + (angle - d.startAngle),
      });
    }
  };

  const endStickerDrag = () => {
    const d = dragRef.current;
    dragRef.current = null;
    if (d && draft && draft.id === d.id) {
      const changed = draft.x !== d.orig.x || draft.y !== d.orig.y || draft.size !== d.orig.size || draft.rot !== d.orig.rot;
      if (changed) commit(itemsRef.current.map((it) => (it.id === draft.id ? draft : it)));
    }
    setDraft(null);
  };

  const aspect = previewSize.w / previewSize.h;
  const stickers = items.filter((it): it is DecorSticker => it.kind === "sticker");
  const hasItems = items.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      {/* Toolbar & tool options (animated in/out) */}
      <div
        className={`grid shrink-0 transition-all duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          toolbarOpen
            ? "translate-y-0 grid-rows-[1fr] opacity-100"
            : "pointer-events-none -translate-y-2 grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-2 px-1 pb-1 pt-0.5">
            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
              <div className="flex rounded-full bg-white/90 p-1 shadow-sm ring-1 ring-sea-100" role="group" aria-label="Alat">
                {([
                  { id: "pen", label: "Pena", Icon: PenIcon },
                  { id: "neon", label: "Neon", Icon: SparklesIcon },
                  { id: "eraser", label: "Hapus", Icon: EraserIcon },
                  { id: "sticker", label: "Stiker", Icon: StickerIcon },
                ] as const).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={tool === id}
                    aria-label={label}
                    title={label}
                    onClick={() => {
                      setTool(id);
                      if (id !== "sticker") setSelectedId(null);
                    }}
                    className={`flex items-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-semibold transition pointer-coarse:py-2 min-[400px]:px-2.5 sm:text-xs ${
                      tool === id ? "bg-sea-500 text-white shadow-sm" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className={tool === id ? "hidden min-[400px]:inline" : "hidden min-[440px]:inline"}>{label}</span>
                  </button>
                ))}
              </div>
              <div className="ml-auto flex items-center gap-1">
                <button
                  type="button"
                  onClick={undo}
                  disabled={history.length === 0}
                  aria-label="Urungkan"
                  title="Urungkan"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm ring-1 ring-sea-100 transition hover:text-sea-500 disabled:opacity-40"
                >
                  <UndoIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    commit([]);
                    setSelectedId(null);
                  }}
                  disabled={!hasItems}
                  aria-label="Hapus semua coretan & stiker"
                  title="Hapus semua"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-rose-500 shadow-sm ring-1 ring-sea-100 transition hover:bg-rose-50 disabled:opacity-40"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onDone}
                  className="flex h-8 items-center gap-1 rounded-full bg-sea-500 px-2.5 text-xs font-semibold min-[400px]:px-3 text-white shadow-sm transition hover:bg-sea-600"
                >
                  <CheckIcon className="h-3.5 w-3.5" />
                  Selesai
                </button>
              </div>
            </div>

            {/* Tool options */}
            <div key={tool === "pen" || tool === "neon" ? "draw" : tool} className="animate-panel-in">
              {tool === "pen" || tool === "neon" ? (
                <div className="fade-x -mx-1 flex shrink-0 items-center gap-2 overflow-x-auto px-4 py-2">
                  <div className="flex shrink-0 items-center gap-1.5">
                    {SIZES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-label={`Ukuran ${s.label}`}
                        aria-pressed={sizeId === s.id}
                        onClick={() => setSizeId(s.id)}
                        className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                          sizeId === s.id ? "bg-sea-500" : "bg-white ring-1 ring-sea-100"
                        }`}
                      >
                        <span
                          className="rounded-full"
                          style={{ width: s.dot, height: s.dot, background: sizeId === s.id ? "#fff" : color }}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="h-5 w-px shrink-0 bg-sea-200" />
                  <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                    {COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Warna ${c}`}
                        aria-pressed={color === c}
                        onClick={() => setColor(c)}
                        className={`h-6 w-6 shrink-0 rounded-full ring-offset-2 transition ${
                          color === c ? "scale-105 ring-2 ring-sea-500" : "ring-1 ring-slate-300 hover:scale-105"
                        }`}
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                </div>
              ) : tool === "sticker" ? (
                <div className="flex shrink-0 flex-col gap-1.5">
                  <div className="flex items-center gap-1 px-1">
                    {GROUPS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        aria-pressed={group === g.id}
                        onClick={() => setGroup(g.id)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                          group === g.id ? "bg-sea-500 text-white" : "bg-white text-ink-soft ring-1 ring-sea-100"
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                    <span className="ml-auto hidden text-[11px] text-ink-soft sm:inline">
                      Ketuk stiker, lalu geser · tarik bulatan biru untuk putar & ubah ukuran
                    </span>
                  </div>
                  <div className="fade-x -mx-1 flex gap-2 overflow-x-auto px-4 py-1.5">
                    {DECOR_STICKERS.filter((s) => s.group === group).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        title={s.label}
                        aria-label={`Tempel stiker ${s.label}`}
                        onClick={() => addSticker(s.id)}
                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-sea-100 transition hover:-translate-y-0.5 hover:ring-sea-300"
                      >
                        {stickersReady ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={getDecorStickerPreview(s.id)} alt="" className="h-12 w-12" draggable={false} />
                        ) : (
                          <span className="h-6 w-6 animate-pulse rounded-full bg-sea-100" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="shrink-0 px-1 py-1.5 text-[11px] text-ink-soft">
                  Gosok coretan yang mau dihapus.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <PanZoomViewport aspect={aspect} onGestureStart={cancelStroke}>
        <div
          ref={boxRef}
          onPointerDown={onBoxPointerDown}
          onPointerMove={onBoxPointerMove}
          onPointerUp={onBoxPointerUp}
          onPointerCancel={onBoxPointerUp}
          // Drawing tools own the pointer; in sticker mode empty space pans the canvas.
          data-no-pan={tool === "sticker" ? undefined : true}
          className={`relative h-full w-full select-none overflow-hidden rounded-xl shadow-[0_24px_60px_-12px_rgba(42,86,119,0.3)] ${
            tool === "sticker" ? "" : "cursor-crosshair touch-none"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Preview hasil" draggable={false} className="pointer-events-none h-full w-full" />
          <canvas ref={liveCanvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

          {stickersReady &&
            stickers.map((base) => {
              const s = draft && draft.id === base.id ? draft : base;
              const selected = selectedId === s.id && tool === "sticker";
              return (
                <div
                  key={s.id}
                  onPointerDown={(e) => tool === "sticker" && startStickerDrag(e, base, "move")}
                  onPointerMove={moveStickerDrag}
                  onPointerUp={endStickerDrag}
                  onPointerCancel={endStickerDrag}
                  data-no-pan
                  className={`absolute ${tool === "sticker" ? "touch-none cursor-grab active:cursor-grabbing" : "pointer-events-none"}`}
                  style={{
                    left: `${s.x * 100}%`,
                    top: `${s.y * 100}%`,
                    width: `${(s.size / PREVIEW_FILL) * 100}%`,
                    aspectRatio: "1",
                    transform: `translate(-50%, -50%) rotate(${s.rot}rad)`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={getDecorStickerPreview(s.stickerId, 256)} alt="" draggable={false} className="pointer-events-none h-full w-full" />
                  {selected && (
                    <>
                      <span className="pointer-events-none absolute inset-[8%] rounded-lg border-2 border-dashed border-sea-500" />
                      <button
                        type="button"
                        aria-label="Hapus stiker"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => removeSticker(s.id)}
                        className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-rose-500 text-white shadow-md"
                      >
                        <XIcon className="h-3.5 w-3.5" />
                      </button>
                      <span
                        role="button"
                        aria-label="Putar & ubah ukuran"
                        onPointerDown={(e) => startStickerDrag(e, base, "transform")}
                        onPointerMove={moveStickerDrag}
                        onPointerUp={endStickerDrag}
                        onPointerCancel={endStickerDrag}
                        className="absolute -bottom-1 -right-1 h-7 w-7 cursor-nwse-resize rounded-full border-[3px] border-white bg-sea-500 shadow-md"
                      />
                    </>
                  )}
                </div>
              );
            })}
        </div>
      </PanZoomViewport>
    </div>
  );
}
