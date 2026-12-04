/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeftIcon,
  CheckIcon,
  DownloadIcon,
  FrameIcon,
  GalleryIcon,
  GridIcon,
  PaletteIcon,
  SlidersIcon,
  SparklesIcon,
  CameraIcon,
  UploadIcon,
  PenIcon,
} from "@/components/ui/icons";
import { FRAME_CATEGORIES, FRAME_THEMES } from "../constants/frames";
import { FILTER_MAP } from "../constants/filters";
import { LAYOUT_MAP, LAYOUT_TEMPLATES } from "../constants/layouts";
import { STICKER_PACKS } from "../constants/stickers";
import { useFrameThumbnails } from "../hooks/use-frame-thumbnails";
import {
  COLLAGE_BG_OVERRIDES,
  COLLAGE_H,
  COLLAGE_LAYOUTS,
  COLLAGE_PHOTO_STYLES,
  COLLAGE_THEMES,
  COLLAGE_W,
  DEFAULT_CHAT_1,
  DEFAULT_CHAT_2,
  DEFAULT_CHAT_POS_1,
  DEFAULT_CHAT_POS_2,
  DEFAULT_CHAT_TIME_1,
  DEFAULT_CHAT_TIME_2,
  getCollageTheme,
  getResolvedCollageSlots,
} from "../lib/collage-renderer";
import { downloadCanvasAsPng } from "../lib/canvas-renderer";
import { getDecorItems, getDecorKey } from "../lib/decor-renderer";
import { POSTER_THEMES, getPosterTheme } from "../lib/poster-renderer";
import { MUSIC_POSTER_THEMES } from "../constants/music-poster";
import { getPosterTextConfig, isPhotoPosterTheme } from "../constants/story-poster";
import { POSTER_CATEGORIES, POSTER_CATEGORY, type PosterCategory } from "../constants/poster-categories";
import type {
  CapturedShot,
  PosterThemeId,
  CollageDecorLevel,
  CollageLayoutId,
  CollagePoint,
  CollageSlotOverride,
  CollageThemeId,
  FrameCategory,
  FrameId,
  OutputMode,
  StripCustomization,
} from "../types/photobooth";
import { FilterBar } from "./FilterBar";
import { PanZoomViewport } from "./PanZoomViewport";

// Heavy, on-demand panels: only downloaded when the user opens them.
const DecorStage = dynamic(() => import("./DecorStage").then((m) => m.DecorStage), { ssr: false });
const PhotoCropEditor = dynamic(() => import("./PhotoCropEditor").then((m) => m.PhotoCropEditor), { ssr: false });
const DownloadModal = dynamic(() => import("./DownloadModal").then((m) => m.DownloadModal), { ssr: false });

interface CollageThemeSnapshot {
  collageLayoutId: StripCustomization["collageLayoutId"];
  collagePhotoStyle: StripCustomization["collagePhotoStyle"];
  collageBgOverride: StripCustomization["collageBgOverride"];
  collageBgImage: string | null;
  collageUseShotAsBg: boolean;
  collageDecor: CollageDecorLevel;
  collageShowTitle: boolean;
  collageShowSubtitle: boolean;
  collageShowChat: boolean;
  collageTitle: string;
  collageSubtitle: string;
  collageChat1: string;
  collageChat2: string;
  collageChatTime1: string;
  collageChatTime2: string;
  collageChatPos1: CollagePoint | null;
  collageChatPos2: CollagePoint | null;
  collageSlotOverrides: Record<number, CollageSlotOverride>;
  collagePhotoOrder: number[];
}

function pickCollageSnapshot(c: StripCustomization): CollageThemeSnapshot {
  return {
    collageLayoutId: c.collageLayoutId,
    collagePhotoStyle: c.collagePhotoStyle,
    collageBgOverride: c.collageBgOverride,
    collageBgImage: c.collageBgImage,
    collageUseShotAsBg: c.collageUseShotAsBg,
    collageDecor: c.collageDecor,
    collageShowTitle: c.collageShowTitle,
    collageShowSubtitle: c.collageShowSubtitle,
    collageShowChat: c.collageShowChat,
    collageTitle: c.collageTitle,
    collageSubtitle: c.collageSubtitle,
    collageChat1: c.collageChat1,
    collageChat2: c.collageChat2,
    collageChatTime1: c.collageChatTime1,
    collageChatTime2: c.collageChatTime2,
    collageChatPos1: c.collageChatPos1,
    collageChatPos2: c.collageChatPos2,
    collageSlotOverrides: c.collageSlotOverrides,
    collagePhotoOrder: c.collagePhotoOrder,
  };
}

function getDefaultThemeSnapshot(themeId: CollageThemeId): CollageThemeSnapshot {
  return {
    collageLayoutId: "theme-default",
    collagePhotoStyle: "theme-default",
    collageBgOverride: "theme",
    collageBgImage: null,
    collageUseShotAsBg: false,
    collageDecor: "full",
    collageShowTitle: true,
    collageShowSubtitle: true,
    collageShowChat: themeId === "chat-stamp",
    collageTitle: "",
    collageSubtitle: "",
    collageChat1: DEFAULT_CHAT_1,
    collageChat2: DEFAULT_CHAT_2,
    collageChatTime1: DEFAULT_CHAT_TIME_1,
    collageChatTime2: DEFAULT_CHAT_TIME_2,
    collageChatPos1: null,
    collageChatPos2: null,
    collageSlotOverrides: {},
    collagePhotoOrder: [0, 1, 2, 3],
  };
}

interface CustomizeStudioProps {
  /** Label of the back button ("Kamera" in photobooth mode, "Foto" in template mode). */
  backLabel?: string;
  shots: (CapturedShot | null)[];
  previewUrl: string | null;
  isRendering: boolean;
  previewSize: { w: number; h: number } | null;
  /** "Coret & Stiker" editing mode (doodles + stickers on top of the result). */
  isDecorating: boolean;
  onDecoratingChange: (on: boolean) => void;
  customization: StripCustomization;
  onUpdateCustomization: (patch: Partial<StripCustomization>) => void;
  getFinalCanvas: () => Promise<HTMLCanvasElement>;
  onSaveToGallery: (customDataUrl?: string) => Promise<void>;
  onBackToCamera: () => void;
  /** Fills empty photo slots (used for the extra frames of 5–6 photo collages). */
  onUploadFiles: (files: FileList) => void;
}

type InspectorTab = "poster" | "frame" | "layout" | "filter" | "details";

const TABS: { id: InspectorTab; label: string; icon: typeof FrameIcon; hint: string }[] = [
  { id: "poster", label: "Tema", icon: SparklesIcon, hint: "Pilih tema favoritmu, lalu ubah susunan, bingkai, atau warna sesuka hati." },
  { id: "frame", label: "Frame", icon: FrameIcon, hint: "Ketuk salah satu frame. Preview di kiri langsung berubah." },
  { id: "details", label: "Tulisan", icon: SlidersIcon, hint: "Tulis caption, judul, atau quote dan tanggal di hasil fotomu." },
  { id: "filter", label: "Filter", icon: PaletteIcon, hint: "Ganti warna foto kapan aja, tanpa harus foto ulang." },
  { id: "layout", label: "Susunan", icon: GridIcon, hint: "Atur susunan foto dan gaya bingkainya sesuka hati." },
];

export function CustomizeStudio({
  shots,
  previewUrl,
  previewSize,
  isDecorating,
  onDecoratingChange,
  customization,
  onUpdateCustomization,
  getFinalCanvas,
  onSaveToGallery,
  onBackToCamera,
  onUploadFiles,
  backLabel = "Kamera",
}: CustomizeStudioProps) {
  const extraUploadRef = useRef<HTMLInputElement | null>(null);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<InspectorTab>("frame");
  const [category, setCategory] = useState<FrameCategory | "all">("all");
  const [frameTarget, setFrameTarget] = useState<"left" | "right">("left");
  const [cropShotIdx, setCropShotIdx] = useState<number | null>(null);
  const [collageCategory, setCollageCategory] = useState<"all" | "aesthetic" | "anime">("all");
  const [posterCategory, setPosterCategory] = useState<PosterCategory | "all">("all");
  const inPosterCategory = (id: PosterThemeId) => posterCategory === "all" || POSTER_CATEGORY[id] === posterCategory;
  const [decorExiting, setDecorExiting] = useState(false);
  const decorExitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (decorExitTimerRef.current !== null) {
        window.clearTimeout(decorExitTimerRef.current);
      }
    };
  }, []);

  const decorVisualActive = isDecorating && !decorExiting;

  const handleToggleDecorating = (next: boolean) => {
    if (decorExitTimerRef.current !== null) {
      window.clearTimeout(decorExitTimerRef.current);
      decorExitTimerRef.current = null;
    }
    if (next) {
      setDecorExiting(false);
      onDecoratingChange(true);
      return;
    }
    if (!isDecorating) return;
    setDecorExiting(true);
    decorExitTimerRef.current = window.setTimeout(() => {
      decorExitTimerRef.current = null;
      onDecoratingChange(false);
      setDecorExiting(false);
    }, 260);
  };

  const isPoster = customization.outputMode === "poster";
  const isCollage = customization.outputMode === "collage";
  // Posters drawn from the raw photos (music player, phone UI, recap…) have no strips → no frames.
  const isPhotoPoster = isPoster && isPhotoPosterTheme(customization.posterThemeId);
  const tabs = TABS.filter((tab) => {
    if (isCollage) return tab.id !== "frame";
    if (isPoster) return isPhotoPoster ? tab.id !== "frame" : true;
    return tab.id !== "poster";
  });
  const currentTab: InspectorTab = tabs.some((tab) => tab.id === activeTab)
    ? activeTab
    : isCollage || isPoster
      ? "poster"
      : "frame";

  const rightFrameId = customization.secondFrameId ?? customization.frameId;
  const selectedFrameId: FrameId =
    isPoster && frameTarget === "right" ? rightFrameId : customization.frameId;

  const selectFrame = (id: FrameId) => {
    if (isPoster && frameTarget === "right") {
      onUpdateCustomization({ secondFrameId: id === customization.frameId ? null : id });
    } else {
      onUpdateCustomization({ frameId: id });
    }
  };

  const setMode = (mode: OutputMode) => {
    onUpdateCustomization({ outputMode: mode });
    setActiveTab(mode === "strip" ? "frame" : "poster");
  };

  const rotateCollageOrder = () => {
    const cur = customization.collagePhotoOrder.length
      ? customization.collagePhotoOrder
      : [0, 1, 2, 3];
    const next = [...cur.slice(1), cur[0]];
    onUpdateCustomization({ collagePhotoOrder: next });
  };
  const [saved, setSaved] = useState(false);
  const bgUploadRef = useRef<HTMLInputElement | null>(null);
  const collageBoxRef = useRef<HTMLDivElement | null>(null);
  const themeMemoryRef = useRef<Partial<Record<CollageThemeId, CollageThemeSnapshot>>>({});
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number | null>(null);
  const [showDragGuides, setShowDragGuides] = useState(true);
  const [dragState, setDragState] = useState<
    | {
        kind: "slot";
        index: number;
        startX: number;
        startY: number;
        dxPx: number;
        dyPx: number;
      }
    | {
        kind: "chat1" | "chat2";
        startX: number;
        startY: number;
        dxPx: number;
        dyPx: number;
      }
    | null
  >(null);

  const selectCollageTheme = (nextId: CollageThemeId) => {
    if (nextId === customization.collageThemeId) return;
    themeMemoryRef.current[customization.collageThemeId] = pickCollageSnapshot(customization);
    const restored = themeMemoryRef.current[nextId] ?? getDefaultThemeSnapshot(nextId);
    onUpdateCustomization({ collageThemeId: nextId, ...restored });
    setSelectedSlotIdx(null);
  };

  const resetCurrentCollageTheme = () => {
    delete themeMemoryRef.current[customization.collageThemeId];
    onUpdateCustomization(getDefaultThemeSnapshot(customization.collageThemeId));
    setSelectedSlotIdx(null);
  };

  const resolvedSlots = useMemo(
    () =>
      getResolvedCollageSlots({
        collageThemeId: customization.collageThemeId,
        collageLayoutId: customization.collageLayoutId,
        collageSlotOverrides: customization.collageSlotOverrides,
      }),
    [
      customization.collageThemeId,
      customization.collageLayoutId,
      customization.collageSlotOverrides,
    ],
  );
  const visibleCollageSlots = useMemo(
    () => resolvedSlots.filter((s) => !s.hidden),
    [resolvedSlots],
  );
  const filledShotCount = shots.filter(Boolean).length;
  /** Shape of the frame window photo `idx` lands in, so the crop editor matches it. */
  const cropAspectFor = (idx: number) => {
    if (isCollage) {
      const slot = visibleCollageSlots.find((s) => s.index === idx) ?? visibleCollageSlots[0];
      return slot ? slot.w / slot.h : 1;
    }
    const strip = LAYOUT_MAP[customization.layoutId];
    const slot = strip.slots[idx] ?? strip.slots[0];
    return slot ? slot.width / slot.height : 4 / 3;
  };
  const missingCollageShots = isCollage
    ? Math.max(0, visibleCollageSlots.length - filledShotCount)
    : 0;
  const activeSlotIdx =
    selectedSlotIdx !== null && selectedSlotIdx < resolvedSlots.length ? selectedSlotIdx : 0;
  const activeSlotOverride = customization.collageSlotOverrides[activeSlotIdx];
  const hasCustomPositions =
    Object.keys(customization.collageSlotOverrides).length > 0 ||
    Boolean(customization.collageChatPos1) ||
    Boolean(customization.collageChatPos2);

  const validShotIndices = useMemo(
    () => shots.map((s, idx) => (s ? idx : -1)).filter((idx) => idx >= 0),
    [shots],
  );

  const updateSlotOverride = (index: number, patch: Partial<CollageSlotOverride>) => {
    const prevMap = customization.collageSlotOverrides;
    const prev = prevMap[index] ?? { dx: 0, dy: 0, scale: 1, dRot: 0 };
    onUpdateCustomization({
      collageSlotOverrides: {
        ...prevMap,
        [index]: { ...prev, ...patch },
      },
    });
  };

  const resetSingleSlot = (index: number) => {
    const nextMap = { ...customization.collageSlotOverrides };
    delete nextMap[index];
    onUpdateCustomization({ collageSlotOverrides: nextMap });
  };

  const resetSlotOverrides = () => {
    onUpdateCustomization({
      collageSlotOverrides: {},
      collageChatPos1: null,
      collageChatPos2: null,
    });
    setSelectedSlotIdx(null);
  };

  const openChatEditor = (target: "chat1" | "chat2") => {
    setActiveTab("details");
    window.requestAnimationFrame(() => {
      const el = document.getElementById(target === "chat1" ? "collage-chat-1" : "collage-chat-2");
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus();
    });
  };

  const supportsPrintMockup =
    customization.outputMode === "strip" &&
    (customization.layoutId === "strip-3" || customization.layoutId === "strip-4");
  const downloadSlug = isPoster
    ? `poster-${customization.posterThemeId}`
    : isCollage
      ? `collage-${customization.collageThemeId}`
      : customization.layoutId;

  const handlePrimaryDownload = async () => {
    if (supportsPrintMockup) {
      setDownloadModalOpen(true);
      return;
    }
    const canvas = await getFinalCanvas();
    await downloadCanvasAsPng(canvas, `wynnsea-${downloadSlug}-${Date.now()}.png`);
  };

  const handleBgUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdateCustomization({ collageBgImage: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const layout = LAYOUT_MAP[customization.layoutId];
  const thumbs = useFrameThumbnails(
    shots,
    customization.layoutId,
    customization.filterId,
    customization.stickerPackId,
    customization.roundedSlots,
    currentTab === "frame",
    customization.photoCrops,
  );

  const visibleFrames = useMemo(
    () =>
      category === "all"
        ? FRAME_THEMES
        : FRAME_THEMES.filter((frame) => frame.category === category),
    [category],
  );

  const isTall = layout.canvasHeight / layout.canvasWidth > 1.6;

  const handleSave = async () => {
    await onSaveToGallery();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:h-full lg:grid-cols-12 lg:gap-5">
      {/* Preview */}
      <section className="glass-card flex flex-col rounded-[28px] p-3 sm:rounded-[32px] sm:p-4 lg:col-span-6 lg:min-h-0 xl:col-span-7">
        <div className="flex shrink-0 items-center justify-between gap-1.5 min-[360px]:gap-2">
          <div className="flex items-center gap-1.5 min-[360px]:gap-2">
            <button
              type="button"
              onClick={onBackToCamera}
              aria-label="Kembali ke kamera"
              className="inline-flex items-center gap-1.5 rounded-full border border-sea-100 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:border-sea-300 sm:px-3.5 sm:text-sm"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span className="hidden min-[360px]:inline">{backLabel}</span>
            </button>
            <button
              type="button"
              disabled={!previewUrl}
              aria-pressed={decorVisualActive}
              onClick={() => handleToggleDecorating(!decorVisualActive)}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-[0.97] disabled:opacity-40 sm:px-3.5 sm:text-sm ${
                decorVisualActive
                  ? "bg-sea-600 text-white shadow-md shadow-sea-500/30 ring-2 ring-sea-300 ring-offset-1"
                  : "bg-sea-500 text-white shadow-sm shadow-sea-500/25 hover:bg-sea-600"
              }`}
            >
              <PenIcon className="h-4 w-4" />
              <span className="hidden min-[400px]:inline">Coret & Stiker</span>
              <span className="min-[400px]:hidden">Hias</span>
            </button>
          </div>

          <div className="flex rounded-full bg-sea-100 p-1" role="group" aria-label="Jenis hasil">
            {(["strip", "collage", "poster"] as const).map((mode) => {
              const active = customization.outputMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMode(mode)}
                  className={`rounded-full px-2 py-1 text-xs font-semibold transition min-[360px]:px-2.5 sm:px-3.5 sm:text-sm ${
                    active ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:text-ink"
                  }`}
                >
                  {mode === "strip" ? "Strip" : mode === "collage" ? "Kolase" : "Poster"}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`relative my-3 flex min-h-[280px] flex-col gap-2 overflow-hidden rounded-3xl bg-gradient-to-br from-sea-50 via-white to-sea-300/50 p-2 transition-[height] min-[400px]:p-3 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-4 lg:h-auto lg:min-h-0 lg:flex-1 ${
            decorVisualActive ? "h-[72dvh] sm:h-[70dvh]" : "h-[56dvh] sm:h-[52dvh]"
          }`}
        >
          {isDecorating && previewUrl && previewSize ? (
            <DecorStage
              previewUrl={previewUrl}
              previewSize={previewSize}
              items={getDecorItems(customization)}
              exiting={decorExiting}
              onChange={(next) =>
                onUpdateCustomization({
                  decorations: { ...customization.decorations, [getDecorKey(customization)]: next },
                })
              }
              onDone={() => handleToggleDecorating(false)}
            />
          ) : (
          <>
          {isCollage && previewUrl && (
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 px-1">
              <div className="flex items-center gap-1.5">
                {customization.collageShowChat && (
                  <button
                    type="button"
                    onClick={() => openChatEditor("chat1")}
                    className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 shadow-sm transition hover:bg-emerald-50"
                  >
                    Edit teks chat
                  </button>
                )}
                {hasCustomPositions && (
                  <button
                    type="button"
                    onClick={resetSlotOverrides}
                    className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50"
                  >
                    Reset posisi
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowDragGuides((v) => !v)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm transition ${
                    showDragGuides
                      ? "bg-sea-500 text-white"
                      : "bg-white/95 text-ink-soft hover:text-ink"
                  }`}
                >
                  Garis bantu
                </button>
              </div>
            </div>
          )}

          {previewUrl ? (
            <PanZoomViewport
              key={`${customization.outputMode}-${customization.layoutId}`}
              aspect={isCollage ? 9 / 16 : previewSize ? previewSize.w / previewSize.h : 0.5}
            >
              {isCollage ? (
                <div ref={collageBoxRef} className="relative h-full w-full select-none">
                  <img
                    key={`${customization.outputMode}-${customization.layoutId}-${customization.collageThemeId}-${customization.collageLayoutId}`}
                    src={previewUrl}
                    alt="Preview kolase"
                    draggable={false}
                    className="animate-strip-print h-full w-full rounded-xl object-contain shadow-[0_24px_60px_-12px_rgba(42,86,119,0.3)]"
                  />
                  {showDragGuides && (
                    <div className="absolute inset-0 overflow-hidden rounded-xl">
                      {visibleCollageSlots.map((slot) => {
                        const isDragging =
                          dragState?.kind === "slot" && dragState.index === slot.index;
                        const isSelected = activeSlotIdx === slot.index;
                        const liveDx = isDragging ? dragState.dxPx : 0;
                        const liveDy = isDragging ? dragState.dyPx : 0;
                        return (
                          <div
                            key={slot.index}
                            role="button"
                            tabIndex={0}
                            aria-label={`Geser Frame ${slot.index + 1}`}
                            data-no-pan
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              e.currentTarget.setPointerCapture(e.pointerId);
                              setSelectedSlotIdx(slot.index);
                              setDragState({
                                kind: "slot",
                                index: slot.index,
                                startX: e.clientX,
                                startY: e.clientY,
                                dxPx: 0,
                                dyPx: 0,
                              });
                            }}
                            onPointerMove={(e) => {
                              if (!dragState || dragState.kind !== "slot" || dragState.index !== slot.index) {
                                return;
                              }
                              setDragState({
                                ...dragState,
                                dxPx: e.clientX - dragState.startX,
                                dyPx: e.clientY - dragState.startY,
                              });
                            }}
                            onPointerUp={(e) => {
                              if (!dragState || dragState.kind !== "slot" || dragState.index !== slot.index) {
                                return;
                              }
                              e.currentTarget.releasePointerCapture(e.pointerId);
                              const moved = Math.hypot(dragState.dxPx, dragState.dyPx);
                              if (moved > 3 && collageBoxRef.current) {
                                const rect = collageBoxRef.current.getBoundingClientRect();
                                const canvasDx = Math.round((dragState.dxPx / rect.width) * COLLAGE_W);
                                const canvasDy = Math.round((dragState.dyPx / rect.height) * COLLAGE_H);
                                const prev = customization.collageSlotOverrides[slot.index] ?? {
                                  dx: 0,
                                  dy: 0,
                                  scale: 1,
                                  dRot: 0,
                                };
                                updateSlotOverride(slot.index, {
                                  dx: prev.dx + canvasDx,
                                  dy: prev.dy + canvasDy,
                                });
                              }
                              setDragState(null);
                            }}
                            onPointerCancel={() => setDragState(null)}
                            className={`group absolute touch-none cursor-grab transition-[box-shadow,background-color] active:cursor-grabbing ${
                              slot.shape === "circle" ? "rounded-full" : "rounded-lg"
                            } ${
                              isDragging || isSelected
                                ? "bg-sea-500/10 ring-2 ring-sea-400"
                                : "hover:bg-white/10 hover:ring-2 hover:ring-dashed hover:ring-white/80"
                            }`}
                            style={{
                              left: `${(slot.cx / COLLAGE_W) * 100}%`,
                              top: `${(slot.cy / COLLAGE_H) * 100}%`,
                              width: `${(slot.w / COLLAGE_W) * 100}%`,
                              height: `${(slot.h / COLLAGE_H) * 100}%`,
                              transform: `translate(${liveDx}px, ${liveDy}px) translate(-50%, -50%) rotate(${slot.rot}rad)`,
                            }}
                          >
                            <span
                              className={`pointer-events-none absolute left-1.5 top-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold shadow transition-opacity ${
                                isDragging || isSelected
                                  ? "bg-sea-500 text-white opacity-100"
                                  : "bg-slate-900/75 text-white opacity-0 group-hover:opacity-100"
                              }`}
                            >
                              F{slot.index + 1}
                            </span>
                          </div>
                        );
                      })}

                      {customization.collageShowChat &&
                        ([
                          ...(customization.collageChat1.trim()
                            ? [{ kind: "chat1" as const, pos: customization.collageChatPos1 ?? DEFAULT_CHAT_POS_1, label: "Chat 1" }]
                            : []),
                          ...(customization.collageChat2.trim()
                            ? [{ kind: "chat2" as const, pos: customization.collageChatPos2 ?? DEFAULT_CHAT_POS_2, label: "Chat 2" }]
                            : []),
                        ]).map(({ kind, pos, label }) => {
                          const isDragging = dragState?.kind === kind;
                          const liveDx = isDragging ? dragState.dxPx : 0;
                          const liveDy = isDragging ? dragState.dyPx : 0;
                          return (
                            <div
                              key={kind}
                              role="button"
                              tabIndex={0}
                              aria-label={`Geser atau edit ${label}`}
                              data-no-pan
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                e.currentTarget.setPointerCapture(e.pointerId);
                                setDragState({
                                  kind,
                                  startX: e.clientX,
                                  startY: e.clientY,
                                  dxPx: 0,
                                  dyPx: 0,
                                });
                              }}
                              onPointerMove={(e) => {
                                if (!dragState || dragState.kind !== kind) return;
                                setDragState({
                                  ...dragState,
                                  dxPx: e.clientX - dragState.startX,
                                  dyPx: e.clientY - dragState.startY,
                                });
                              }}
                              onPointerUp={(e) => {
                                if (!dragState || dragState.kind !== kind) return;
                                e.currentTarget.releasePointerCapture(e.pointerId);
                                if (Math.hypot(dragState.dxPx, dragState.dyPx) > 3 && collageBoxRef.current) {
                                  const rect = collageBoxRef.current.getBoundingClientRect();
                                  const canvasDx = Math.round((dragState.dxPx / rect.width) * COLLAGE_W);
                                  const canvasDy = Math.round((dragState.dyPx / rect.height) * COLLAGE_H);
                                  const nextPos: CollagePoint = {
                                    x: Math.min(COLLAGE_W - 220, Math.max(16, pos.x + canvasDx)),
                                    y: Math.min(COLLAGE_H - 120, Math.max(24, pos.y + canvasDy)),
                                  };
                                  onUpdateCustomization(
                                    kind === "chat1"
                                      ? { collageChatPos1: nextPos }
                                      : { collageChatPos2: nextPos },
                                  );
                                } else {
                                  openChatEditor(kind);
                                }
                                setDragState(null);
                              }}
                              onPointerCancel={() => setDragState(null)}
                              className={`group absolute touch-none cursor-grab rounded-xl transition-[box-shadow] active:cursor-grabbing ${
                                isDragging
                                  ? "bg-emerald-400/15 ring-2 ring-emerald-400"
                                  : "hover:ring-2 hover:ring-dashed hover:ring-emerald-300"
                              }`}
                              style={{
                                left: `${(pos.x / COLLAGE_W) * 100}%`,
                                top: `${(pos.y / COLLAGE_H) * 100}%`,
                                width: "44%",
                                height: "7.5%",
                                transform: `translate(${liveDx}px, ${liveDy}px)`,
                              }}
                            >
                              <span
                                className={`pointer-events-none absolute -top-2 right-1 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white shadow transition-opacity ${
                                  isDragging ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                }`}
                              >
                                {label}
                              </span>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              ) : (
                <img
                  key={`${customization.outputMode}-${customization.layoutId}-${customization.collageThemeId}-${customization.collageLayoutId}`}
                  src={previewUrl}
                  alt={isPoster ? "Preview poster" : "Preview photo strip"}
                  draggable={false}
                  className="animate-strip-print h-full w-full select-none rounded-xl shadow-[0_24px_60px_-12px_rgba(42,86,119,0.3)]"
                />
              )}
            </PanZoomViewport>
          ) : (
            <div className="m-auto flex flex-col items-center gap-2 text-sm font-medium text-ink-soft">
              <SparklesIcon className="h-7 w-7 animate-pulse text-sea-400" />
              <span>Sebentar, foto kamu lagi disusun…</span>
            </div>
          )}
          </>
          )}
        </div>

        {filledShotCount > 0 && (
          <div
            aria-hidden={decorVisualActive}
            className={`grid shrink-0 transition-all duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              !decorVisualActive
                ? "mb-2 grid-rows-[1fr] opacity-100"
                : "pointer-events-none mb-0 grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="fade-x -mx-1 flex items-center gap-2 overflow-x-auto px-3 py-1">
                {shots.map((shot, idx) =>
                  shot ? (
                    <button
                      key={shot.id}
                      type="button"
                      onClick={() => setCropShotIdx(idx)}
                      aria-label={`Atur posisi foto ${idx + 1}`}
                      title={`Atur foto ${idx + 1}`}
                      className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl ring-2 ring-white shadow-sm transition hover:ring-sea-400"
                    >
                      { }
                      <img src={shot.dataUrl} alt="" className="h-full w-full object-cover" />
                      <span className="absolute bottom-0 right-0 rounded-tl-md bg-slate-900/70 px-1 text-[9px] font-bold text-white">
                        {idx + 1}
                      </span>
                      {customization.photoCrops[shot.id] && (
                        <span className="absolute left-0.5 top-0.5 h-2 w-2 rounded-full bg-sea-400 ring-1 ring-white" />
                      )}
                    </button>
                  ) : null,
                )}
              </div>
            </div>
          </div>
        )}

        {cropShotIdx !== null && shots[cropShotIdx] && (
          <PhotoCropEditor
            key={shots[cropShotIdx]!.id}
            shot={shots[cropShotIdx]!}
            shotNumber={cropShotIdx + 1}
            aspect={cropAspectFor(cropShotIdx)}
            initial={customization.photoCrops[shots[cropShotIdx]!.id]}
            filterCss={FILTER_MAP[customization.filterId]?.cssFilter ?? "none"}
            onClose={() => setCropShotIdx(null)}
            onSave={(crop) => {
              const id = shots[cropShotIdx]!.id;
              const next = { ...customization.photoCrops };
              if (crop.zoom === 1 && crop.x === 0 && crop.y === 0 && crop.rot === 0) delete next[id];
              else next[id] = crop;
              onUpdateCustomization({ photoCrops: next });
              setCropShotIdx(null);
            }}
          />
        )}

        {missingCollageShots > 0 && (
          <div className="mb-2 flex shrink-0 flex-col gap-2 rounded-2xl bg-amber-50 px-3.5 py-2.5 ring-1 ring-amber-200 sm:flex-row sm:items-center sm:justify-between">
            <input
              ref={extraUploadRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  onUploadFiles(e.target.files);
                  e.target.value = "";
                }
              }}
            />
            <p className="text-xs leading-relaxed text-amber-900">
              Kolase ini punya <b>{visibleCollageSlots.length} bingkai</b>, fotomu baru {filledShotCount}.
              Bingkai yang kosong sementara pakai foto yang sama.
            </p>
            <div className="flex shrink-0 gap-1.5">
              <button
                type="button"
                onClick={onBackToCamera}
                className="inline-flex items-center gap-1.5 rounded-full bg-sea-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-sea-600"
              >
                <CameraIcon className="h-3.5 w-3.5" />
                Foto lagi (+{missingCollageShots})
              </button>
              <button
                type="button"
                onClick={() => extraUploadRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-sea-200 transition hover:ring-sea-400"
              >
                <UploadIcon className="h-3.5 w-3.5" />
                Upload
              </button>
            </div>
          </div>
        )}

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!previewUrl}
            onClick={() => void handlePrimaryDownload()}
            className="inline-flex h-12 min-w-[180px] flex-1 items-center justify-center gap-2 rounded-2xl bg-sea-500 px-5 text-base font-semibold text-white shadow-lg shadow-sea-500/30 transition hover:bg-sea-600 active:scale-[0.99] disabled:opacity-40"
          >
            {supportsPrintMockup ? (
              <>
                <SparklesIcon className="h-5 w-5" />
                <span>Preview</span>
              </>
            ) : (
              <>
                <DownloadIcon className="h-5 w-5" />
                <span>Download {isPoster ? "poster" : isCollage ? "kolase" : "foto"}</span>
              </>
            )}
          </button>

          <SecondaryButton disabled={!previewUrl} onClick={() => void handleSave()}>
            {saved ? (
              <CheckIcon className="h-4 w-4 text-emerald-500" />
            ) : (
              <GalleryIcon className="h-4 w-4" />
            )}
            <span>{saved ? "Tersimpan di draft!" : "Simpan draft"}</span>
          </SecondaryButton>
        </div>
        <button
          type="button"
          onClick={() => document.getElementById("frame-picker")?.scrollIntoView({ behavior: "smooth" })}
          className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-ink-soft lg:hidden"
        >
          <span className="animate-bounce">↓</span> {isCollage || isPoster ? "Pilih tema" : "Pilih frame"}
        </button>
      </section>

      {/* Inspector */}
      <aside id="frame-picker" className="glass-card flex scroll-mt-3 flex-col rounded-[32px] p-4 sm:p-5 lg:col-span-6 lg:min-h-0 xl:col-span-5">
        <div
          className="grid shrink-0 gap-1 rounded-2xl bg-sea-50 p-1.5"
          style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                title={tab.hint}
                className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-2 text-[11px] font-semibold transition sm:flex-row sm:gap-1.5 sm:px-2 sm:py-2.5 sm:text-xs xl:text-sm ${
                  active
                    ? "bg-white text-sea-600 shadow-sm"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>


        <div className="mt-3 min-h-0 flex-1 px-1 pb-2 pt-1.5 lg:overflow-y-auto lg:px-3 lg:pb-6 lg:pt-2">
          <div key={currentTab} className="animate-panel-in">
          {currentTab === "poster" && (
            isCollage ? (
              <div className="space-y-3">
                <div className="flex items-center justify-end gap-2 px-1">
                  <button
                    type="button"
                    onClick={resetCurrentCollageTheme}
                    className="rounded-full bg-sea-100 px-3 py-1 text-[11px] font-semibold text-sea-600 transition hover:bg-sea-500 hover:text-white"
                  >
                    Reset tema ini
                  </button>
                </div>
                <div className="flex gap-1.5 px-1" role="group" aria-label="Jenis tema">
                  {([
                    { id: "all", label: "Semua" },
                    { id: "aesthetic", label: "Aesthetic" },
                    { id: "anime", label: "Anime ✦" },
                  ] as const).map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      aria-pressed={collageCategory === chip.id}
                      onClick={() => setCollageCategory(chip.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        collageCategory === chip.id
                          ? "bg-sea-500 text-white shadow-sm"
                          : "bg-white text-ink-soft ring-1 ring-sea-100 hover:text-ink"
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3 p-1 sm:grid-cols-3 lg:grid-cols-2">
                  {COLLAGE_THEMES.filter(
                    (theme) =>
                      collageCategory === "all" || (theme.category ?? "aesthetic") === collageCategory,
                  ).map((theme) => {
                    const active = customization.collageThemeId === theme.id;
                    const photoCount =
                      COLLAGE_LAYOUTS.find((l) => l.id === theme.defaultLayout)?.slots.length ?? 4;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => selectCollageTheme(theme.id)}
                        className={`overflow-hidden rounded-2xl bg-white text-left transition ${
                          active ? "ring-[3px] ring-sea-500" : "ring-1 ring-sea-100 hover:ring-sea-300"
                        }`}
                      >
                        <span className="relative block h-24 overflow-hidden" style={{ background: theme.swatch }}>
                          <span className="absolute left-4 top-3 h-9 w-8 -rotate-12 rounded-[3px] bg-white/95 shadow" />
                          <span className="absolute right-4 top-4 h-9 w-8 rotate-12 rounded-[3px] bg-white/95 shadow" />
                          <span className="absolute bottom-2 left-1/2 h-8 w-8 -translate-x-1/2 -rotate-3 rounded-[3px] bg-white/95 shadow" />
                          {active && (
                            <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-sea-500 text-white">
                              <CheckIcon className="h-3 w-3" />
                            </span>
                          )}
                          <span className="absolute bottom-1.5 left-1.5 flex gap-1">
                            {theme.category === "anime" && (
                              <span className="rounded-full bg-white/90 px-1.5 py-0.5 text-[9px] font-bold text-pink-600 shadow-sm">
                                ANIME
                              </span>
                            )}
                            {photoCount > 4 && (
                              <span className="rounded-full bg-slate-900/70 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                {photoCount} foto
                              </span>
                            )}
                          </span>
                        </span>
                        <span className="block px-3 py-2.5">
                          <span className="block text-xs font-semibold text-ink">{theme.name}</span>
                          <span className="block truncate text-[10px] text-ink-soft">{theme.description}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="fade-x -mx-1 flex gap-1.5 overflow-x-auto px-2 py-0.5" role="group" aria-label="Kategori poster">
                  {POSTER_CATEGORIES.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      aria-pressed={posterCategory === chip.id}
                      onClick={() => setPosterCategory(chip.id)}
                      className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        posterCategory === chip.id
                          ? "bg-sea-500 text-white shadow-sm"
                          : "bg-white text-ink-soft ring-1 ring-sea-100 hover:text-ink"
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3 p-1 sm:grid-cols-3 lg:grid-cols-2">
                  {MUSIC_POSTER_THEMES.filter((t) => inPosterCategory(t.id)).map((theme) => {
                    const active = customization.posterThemeId === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => onUpdateCustomization({ posterThemeId: theme.id })}
                        className={`overflow-hidden rounded-2xl bg-white text-left transition ${
                          active ? "ring-[3px] ring-sea-500" : "ring-1 ring-sea-100 hover:ring-sea-300"
                        }`}
                      >
                        <span className="relative block h-20" style={{ background: theme.swatch }}>
                          {/* mini carousel */}
                          <span className="absolute left-1/2 top-2 flex -translate-x-1/2 items-center gap-1">
                            <span className="h-9 w-4 rounded-[3px] bg-white/25 [transform:perspective(60px)_rotateY(25deg)]" />
                            <span className="flex h-12 w-9 flex-col gap-0.5 rounded-[4px] bg-white/15 p-0.5 ring-1 ring-white/50">
                              <span className="h-7 w-full rounded-[2px] bg-white/80" />
                              <span className="h-0.5 w-5 rounded bg-white/80" />
                              <span className="h-0.5 w-3 rounded bg-white/50" />
                            </span>
                            <span className="h-9 w-4 rounded-[3px] bg-white/25 [transform:perspective(60px)_rotateY(-25deg)]" />
                          </span>
                          <span className="absolute bottom-1.5 left-1/2 h-1.5 w-16 -translate-x-1/2 rounded-full bg-white/20" />
                          <span className="absolute left-1.5 top-1.5 rounded-full bg-white/90 px-1.5 py-0.5 text-[9px] font-bold text-sea-600 shadow-sm">
                            BARU
                          </span>
                          {active && (
                            <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-sea-500 text-white">
                              <CheckIcon className="h-3 w-3" />
                            </span>
                          )}
                        </span>
                        <span className="block px-3 py-2.5">
                          <span className="block text-xs font-semibold text-ink">{theme.name}</span>
                          <span className="block truncate text-[10px] text-ink-soft">{theme.description}</span>
                        </span>
                      </button>
                    );
                  })}
                  {POSTER_THEMES.filter((t) => inPosterCategory(t.id)).map((theme) => {
                    const active = customization.posterThemeId === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => onUpdateCustomization({ posterThemeId: theme.id })}
                        className={`overflow-hidden rounded-2xl bg-white text-left transition ${
                          active ? "ring-[3px] ring-sea-500" : "ring-1 ring-sea-100 hover:ring-sea-300"
                        }`}
                      >
                        <span className="relative block h-20" style={{ background: theme.swatch }}>
                          <span className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
                            {[-1, 1].map((d) => (
                              <span
                                key={d}
                                className={`h-11 w-4 ${
                                  theme.stripStyle === "brutal"
                                    ? "border-2 border-black bg-white shadow-[3px_3px_0_#111]"
                                    : theme.stripStyle === "glass"
                                      ? "rounded-[4px] bg-white/35 ring-1 ring-white/70 backdrop-blur-sm"
                                      : `rounded-[2px] bg-white/90 shadow ${d < 0 ? "-rotate-2" : "rotate-2"}`
                                }`}
                              />
                            ))}
                          </span>
                          {active && (
                            <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-sea-500 text-white">
                              <CheckIcon className="h-3 w-3" />
                            </span>
                          )}
                        </span>
                        <span className="block px-3 py-2.5">
                          <span className="block text-xs font-semibold text-ink">{theme.name}</span>
                          <span className="block truncate text-[10px] text-ink-soft">{theme.description}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          )}

          {currentTab === "frame" && (
            <div className="flex flex-col gap-3">
              <div
                aria-hidden={!isPoster}
                className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isPoster
                    ? "visible grid-rows-[1fr] opacity-100"
                    : "invisible pointer-events-none -my-1.5 grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden p-1">
                  <div className="rounded-2xl bg-white p-4 ring-1 ring-sea-100">
                    <p className="mb-2.5 text-xs font-semibold text-ink">Pilih frame untuk strip:</p>
                    <div className="flex rounded-full bg-sea-100 p-1">
                      {(["left", "right"] as const).map((side) => (
                        <button
                          key={side}
                          type="button"
                          aria-pressed={frameTarget === side}
                          onClick={() => setFrameTarget(side)}
                          className={`flex-1 rounded-full py-1.5 text-xs font-semibold transition ${
                            frameTarget === side ? "bg-white text-ink shadow-sm" : "text-ink-soft"
                          }`}
                        >
                          {side === "left" ? "Kiri / atas" : "Kanan / bawah"}
                        </button>
                      ))}
                    </div>
                    <label className="mt-3 flex items-center gap-2 text-xs text-ink-soft">
                      <input
                        type="checkbox"
                        checked={customization.secondFrameId === null}
                        onChange={(e) =>
                          onUpdateCustomization({ secondFrameId: e.target.checked ? null : customization.frameId })
                        }
                        className="h-3.5 w-3.5 accent-sea-500"
                      />
                      Kedua strip pakai frame yang sama
                    </label>
                  </div>
                </div>
              </div>
              <div className="fade-x -mx-2 flex items-center gap-2 overflow-x-auto px-3 py-1.5">
                {FRAME_CATEGORIES.filter(
                  (cat) => cat.id === "all" || FRAME_THEMES.some((frame) => frame.category === cat.id),
                ).map((cat) => {
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                        active
                          ? "bg-sea-500 text-white shadow-sm"
                          : "bg-white text-ink-soft ring-1 ring-sea-100 hover:text-ink"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div
                className={`grid gap-4 p-1.5 ${
                  isTall ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-2"
                }`}
              >
                {visibleFrames.map((theme) => {
                  const active = selectedFrameId === theme.id;
                  const thumb = thumbs[theme.id];
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => selectFrame(theme.id)}
                      className="group flex flex-col items-center gap-1.5 text-left"
                    >
                      <span
                        className={`relative block w-full overflow-hidden rounded-xl transition ${
                          active
                            ? "ring-[3px] ring-sea-500 ring-offset-2 ring-offset-white"
                            : "ring-1 ring-sea-100 group-hover:-translate-y-0.5 group-hover:ring-sea-300"
                        }`}
                        style={{
                          aspectRatio: `${layout.canvasWidth} / ${layout.canvasHeight}`,
                          background: theme.gradientStops
                            ? `linear-gradient(160deg, ${theme.gradientStops.join(", ")})`
                            : theme.background,
                        }}
                      >
                        {thumb ? (
                          <img src={thumb} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <span className="absolute inset-0 animate-pulse bg-white/40" />
                        )}
                        {active && (
                          <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-sea-500 text-white shadow">
                            <CheckIcon className="h-3 w-3" />
                          </span>
                        )}
                      </span>
                      <span className="w-full text-center leading-tight">
                        <span
                          className={`block truncate text-xs font-semibold ${
                            active ? "text-ink" : "text-ink-soft"
                          }`}
                        >
                          {theme.name}
                        </span>
                        {theme.featuring && (
                          <span className="block truncate text-[11px] text-ink-faint">
                            {theme.featuring}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {currentTab === "layout" && (
            isCollage ? (
              <div className="space-y-5">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <FieldLabel>Posisi & susunan bebas</FieldLabel>
                    <button
                      type="button"
                      onClick={rotateCollageOrder}
                      className="rounded-full bg-sea-100 px-3 py-1 text-xs font-semibold text-sea-600 transition hover:bg-sea-500 hover:text-white"
                    >
                      Acak urutan foto
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
                    {(
                      [
                        { id: "theme-default", name: "Ikut tema", subtitle: "Susunan bawaan tema" },
                        ...COLLAGE_LAYOUTS,
                      ] as { id: CollageLayoutId; name: string; subtitle: string }[]
                    ).map((item) => {
                      const active = customization.collageLayoutId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onUpdateCustomization({
                              collageLayoutId: item.id,
                              collageSlotOverrides: {},
                            });
                            setSelectedSlotIdx(null);
                          }}
                          className={`rounded-2xl border p-3.5 text-left transition ${
                            active
                              ? "border-sea-400 bg-sea-50"
                              : "border-sea-100 bg-white hover:border-sea-300"
                          }`}
                        >
                          <p className="text-xs font-semibold text-ink">{item.name}</p>
                          <p className="mt-0.5 truncate text-[10px] text-ink-soft">{item.subtitle}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <FieldLabel>Gaya bingkai foto</FieldLabel>
                  <div className="flex flex-wrap gap-1.5">
                    {COLLAGE_PHOTO_STYLES.map((style) => {
                      const active = customization.collagePhotoStyle === style.id;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => onUpdateCustomization({ collagePhotoStyle: style.id })}
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? "border-sea-400 bg-sea-500 text-white"
                              : "border-sea-100 bg-white text-ink-soft hover:border-sea-300"
                          }`}
                        >
                          {style.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <FieldLabel>Warna kertas / latar</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {COLLAGE_BG_OVERRIDES.map((bg) => {
                      const active = customization.collageBgOverride === bg.id;
                      return (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() => onUpdateCustomization({ collageBgOverride: bg.id })}
                          className={`flex items-center gap-1.5 rounded-full border py-1 pl-1.5 pr-3 text-xs font-semibold transition ${
                            active
                              ? "border-sea-500 bg-sea-50 text-ink ring-2 ring-sea-200"
                              : "border-sea-100 bg-white text-ink-soft hover:border-sea-300"
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-full border border-black/10"
                            style={{ background: bg.swatch }}
                          />
                          <span>{bg.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 border-t border-sea-100 pt-3">
                  <ToggleRow
                    label="Pakai foto utama sebagai latar blur"
                    checked={customization.collageUseShotAsBg}
                    onChange={() =>
                      onUpdateCustomization({ collageUseShotAsBg: !customization.collageUseShotAsBg })
                    }
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={bgUploadRef}
                      type="file"
                      accept="image/*"
                      onChange={handleBgUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => bgUploadRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-sea-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-sea-400 hover:bg-sea-50"
                    >
                      <UploadIcon className="h-3.5 w-3.5 text-sea-500" />
                      <span>{customization.collageBgImage ? "Ganti foto latar" : "Upload foto latar"}</span>
                    </button>
                    {customization.collageBgImage && (
                      <button
                        type="button"
                        onClick={() => onUpdateCustomization({ collageBgImage: null })}
                        className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                      >
                        Hapus foto
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-sea-100 bg-white/80 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink">Atur Per Frame (Bebas)</span>
                    <div className="flex flex-wrap gap-1">
                      {resolvedSlots.map((slot) => {
                        const active = activeSlotIdx === slot.index;
                        return (
                          <button
                            key={slot.index}
                            type="button"
                            onClick={() => setSelectedSlotIdx(slot.index)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                              active
                                ? "bg-sea-500 text-white shadow-sm"
                                : slot.hidden
                                  ? "bg-slate-100 text-ink-faint line-through"
                                  : "bg-sea-50 text-ink-soft hover:bg-sea-100"
                            }`}
                          >
                            F{slot.index + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {resolvedSlots[activeSlotIdx] && (
                    <div className="space-y-3 border-t border-sea-100 pt-3">
                      <ToggleRow
                        label={`Tampilkan Frame ${activeSlotIdx + 1}`}
                        checked={!activeSlotOverride?.hidden}
                        onChange={() =>
                          updateSlotOverride(activeSlotIdx, {
                            hidden: !activeSlotOverride?.hidden,
                          })
                        }
                      />

                      {validShotIndices.length > 0 && (
                        <div>
                          <span className="mb-1.5 block text-[11px] font-medium text-ink-soft">
                            Pilih foto untuk Frame {activeSlotIdx + 1}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateSlotOverride(activeSlotIdx, { shotIndex: undefined })
                              }
                              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                                activeSlotOverride?.shotIndex === undefined
                                  ? "border-sea-400 bg-sea-500 text-white"
                                  : "border-sea-100 bg-white text-ink-soft hover:border-sea-300"
                              }`}
                            >
                              Otomatis
                            </button>
                            {validShotIndices.map((shotIdx) => {
                              const active = activeSlotOverride?.shotIndex === shotIdx;
                              return (
                                <button
                                  key={shotIdx}
                                  type="button"
                                  onClick={() =>
                                    updateSlotOverride(activeSlotIdx, { shotIndex: shotIdx })
                                  }
                                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                                    active
                                      ? "border-sea-400 bg-sea-500 text-white"
                                      : "border-sea-100 bg-white text-ink-soft hover:border-sea-300"
                                  }`}
                                >
                                  Foto {shotIdx + 1}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div>
                        <span className="mb-1.5 block text-[11px] font-medium text-ink-soft">
                          Bentuk frame
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {(
                            [
                              { id: "default", label: "Ikut susunan" },
                              { id: "rect", label: "Kotak" },
                              { id: "circle", label: "Bulat" },
                            ] as const
                          ).map((opt) => {
                            const curShape = activeSlotOverride?.shape ?? "default";
                            const active = curShape === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  updateSlotOverride(activeSlotIdx, { shape: opt.id })
                                }
                                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                                  active
                                    ? "border-sea-400 bg-sea-500 text-white"
                                    : "border-sea-100 bg-white text-ink-soft hover:border-sea-300"
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <label className="block">
                          <span className="mb-1 flex justify-between text-[11px] font-medium text-ink-soft">
                            <span>Ukuran</span>
                            <span className="font-semibold text-ink">
                              {Math.round((activeSlotOverride?.scale ?? 1) * 100)}%
                            </span>
                          </span>
                          <input
                            type="range"
                            min={45}
                            max={165}
                            step={5}
                            value={Math.round((activeSlotOverride?.scale ?? 1) * 100)}
                            onChange={(e) =>
                              updateSlotOverride(activeSlotIdx, {
                                scale: Number(e.target.value) / 100,
                              })
                            }
                            className="w-full accent-sea-500"
                          />
                        </label>
                        <label className="block">
                          <span className="mb-1 flex justify-between text-[11px] font-medium text-ink-soft">
                            <span>Kemiringan</span>
                            <span className="font-semibold text-ink">
                              {Math.round(((activeSlotOverride?.dRot ?? 0) * 180) / Math.PI)}°
                            </span>
                          </span>
                          <input
                            type="range"
                            min={-45}
                            max={45}
                            step={1}
                            value={Math.round(((activeSlotOverride?.dRot ?? 0) * 180) / Math.PI)}
                            onChange={(e) =>
                              updateSlotOverride(activeSlotIdx, {
                                dRot: (Number(e.target.value) * Math.PI) / 180,
                              })
                            }
                            className="w-full accent-sea-500"
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-[10px] text-ink-soft">
                          Geser langsung foto di area preview kiri
                        </span>
                        <div className="flex gap-1.5">
                          {activeSlotOverride && (
                            <button
                              type="button"
                              onClick={() => resetSingleSlot(activeSlotIdx)}
                              className="rounded-full border border-sea-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-soft transition hover:border-sea-400 hover:text-ink"
                            >
                              Reset F{activeSlotIdx + 1}
                            </button>
                          )}
                          {hasCustomPositions && (
                            <button
                              type="button"
                              onClick={resetSlotOverrides}
                              className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-100"
                            >
                              Reset semua
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sea-100 pt-3">
                  <span className="text-sm font-medium text-ink">Kepadatan stiker</span>
                  <div className="flex rounded-full bg-sea-100 p-1">
                    {(["full", "minimal", "none"] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onUpdateCustomization({ collageDecor: lvl })}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          customization.collageDecor === lvl
                            ? "bg-white text-ink shadow-sm"
                            : "text-ink-soft"
                        }`}
                      >
                        {lvl === "full" ? "Ramai" : lvl === "minimal" ? "Simpel" : "Bersih"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {LAYOUT_TEMPLATES.map((item) => {
                  const active = customization.layoutId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onUpdateCustomization({ layoutId: item.id })}
                      className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                        active
                          ? "border-sea-400 bg-sea-50"
                          : "border-sea-100 bg-white hover:border-sea-300"
                      }`}
                    >
                      <LayoutGlyph layoutId={item.id} active={active} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink">{item.name}</p>
                        <p className="text-xs text-ink-soft">{item.subtitle}</p>
                      </div>
                      <span className="rounded-full bg-sea-100 px-2.5 py-1 text-[11px] font-semibold text-sea-600">
                        {item.shotCount} foto
                      </span>
                    </button>
                  );
                })}
              </div>
            )
          )}

          {currentTab === "filter" && (
            <div className="space-y-3">
              <p className="text-xs text-ink-soft">
                Ketuk warna yang kamu suka.
              </p>
              <FilterBar
                wrap
                activeFilterId={customization.filterId}
                onSelectFilter={(filterId) => onUpdateCustomization({ filterId })}
              />
            </div>
          )}

          {currentTab === "details" && (
            <div className="space-y-5">
              {isCollage && (
                <>
                  <div>
                    <ToggleRow
                      label="Tampilkan judul kolase"
                      checked={customization.collageShowTitle}
                      onChange={() =>
                        onUpdateCustomization({ collageShowTitle: !customization.collageShowTitle })
                      }
                    />
                    <div
                      aria-hidden={!customization.collageShowTitle}
                      className={`grid transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        customization.collageShowTitle
                          ? "visible mt-2 grid-rows-[1fr] opacity-100"
                          : "invisible pointer-events-none mt-0 grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden p-0.5">
                        <input
                          id="collage-title"
                          type="text"
                          maxLength={28}
                          value={customization.collageTitle}
                          onChange={(e) => onUpdateCustomization({ collageTitle: e.target.value })}
                          placeholder={
                            getCollageTheme(customization.collageThemeId).defaultTitle ||
                            "contoh: Always Forever"
                          }
                          className="w-full rounded-2xl border border-sea-100 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-sea-400 focus:outline-none focus:ring-4 focus:ring-sea-100"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-sea-100 pt-3">
                    <ToggleRow
                      label="Tampilkan stiker teks / quote"
                      checked={customization.collageShowSubtitle}
                      onChange={() =>
                        onUpdateCustomization({
                          collageShowSubtitle: !customization.collageShowSubtitle,
                        })
                      }
                    />
                    <div
                      aria-hidden={!customization.collageShowSubtitle}
                      className={`grid transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        customization.collageShowSubtitle
                          ? "visible mt-2 grid-rows-[1fr] opacity-100"
                          : "invisible pointer-events-none mt-0 grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden p-0.5">
                        <input
                          id="collage-subtitle"
                          type="text"
                          maxLength={32}
                          value={customization.collageSubtitle}
                          onChange={(e) =>
                            onUpdateCustomization({ collageSubtitle: e.target.value })
                          }
                          placeholder={
                            getCollageTheme(customization.collageThemeId).defaultSubtitle ||
                            "contoh: Make Memories"
                          }
                          className="w-full rounded-2xl border border-sea-100 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-sea-400 focus:outline-none focus:ring-4 focus:ring-sea-100"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-sea-100 pt-3">
                    <ToggleRow
                      label="Tampilkan gelembung chat"
                      checked={customization.collageShowChat}
                      onChange={() => {
                        const nextShow = !customization.collageShowChat;
                        onUpdateCustomization({
                          collageShowChat: nextShow,
                          ...(nextShow &&
                          !customization.collageChat1.trim() &&
                          !customization.collageChat2.trim()
                            ? {
                                collageChat1: DEFAULT_CHAT_1,
                                collageChat2: DEFAULT_CHAT_2,
                              }
                            : {}),
                        });
                      }}
                    />
                    <div
                      aria-hidden={!customization.collageShowChat}
                      className={`grid transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        customization.collageShowChat
                          ? "visible mt-3 grid-rows-[1fr] opacity-100"
                          : "invisible pointer-events-none mt-0 grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="space-y-3 overflow-hidden p-0.5">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <FieldLabel htmlFor="collage-chat-1">Chat atas (Enter = balon baru)</FieldLabel>
                            <input
                              id="collage-chat-time-1"
                              type="text"
                              maxLength={8}
                              aria-label="Jam chat atas"
                              value={customization.collageChatTime1}
                              onChange={(e) => onUpdateCustomization({ collageChatTime1: e.target.value })}
                              placeholder="19:19"
                              className="w-16 rounded-xl border border-sea-100 bg-white px-2.5 py-1 text-center text-[11px] font-medium text-ink placeholder:text-ink-faint focus:border-sea-400 focus:outline-none focus:ring-2 focus:ring-sea-100"
                            />
                          </div>
                          <textarea
                            id="collage-chat-1"
                            rows={2}
                            maxLength={120}
                            value={customization.collageChat1}
                            onChange={(e) => onUpdateCustomization({ collageChat1: e.target.value })}
                            placeholder="Kosongkan jika tidak dipakai"
                            className="w-full resize-none rounded-2xl border border-sea-100 bg-white px-4 py-2.5 text-xs text-ink placeholder:text-ink-faint focus:border-sea-400 focus:outline-none focus:ring-4 focus:ring-sea-100"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <FieldLabel htmlFor="collage-chat-2">Chat bawah (kosongkan jika tidak dipakai)</FieldLabel>
                            <input
                              id="collage-chat-time-2"
                              type="text"
                              maxLength={8}
                              aria-label="Jam chat bawah"
                              value={customization.collageChatTime2}
                              onChange={(e) => onUpdateCustomization({ collageChatTime2: e.target.value })}
                              placeholder="19:21"
                              className="w-16 rounded-xl border border-sea-100 bg-white px-2.5 py-1 text-center text-[11px] font-medium text-ink placeholder:text-ink-faint focus:border-sea-400 focus:outline-none focus:ring-2 focus:ring-sea-100"
                            />
                          </div>
                          <textarea
                            id="collage-chat-2"
                            rows={2}
                            maxLength={120}
                            value={customization.collageChat2}
                            onChange={(e) => onUpdateCustomization({ collageChat2: e.target.value })}
                            placeholder="Kosongkan jika tidak dipakai"
                            className="w-full resize-none rounded-2xl border border-sea-100 bg-white px-4 py-2.5 text-xs text-ink placeholder:text-ink-faint focus:border-sea-400 focus:outline-none focus:ring-4 focus:ring-sea-100"
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] text-ink-soft">
                            Ketuk balon di preview untuk edit, atau geser posisinya.
                          </span>
                          {(customization.collageChatPos1 || customization.collageChatPos2) && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateCustomization({
                                  collageChatPos1: null,
                                  collageChatPos2: null,
                                })
                              }
                              className="text-[11px] font-semibold text-sea-600 hover:underline"
                            >
                              Reset posisi chat
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
              {isPoster && (
                <PosterTextFields
                  idPrefix="poster-details"
                  shots={shots}
                  customization={customization}
                  onUpdate={onUpdateCustomization}
                />
              )}
              {!isCollage && !isPhotoPoster && (
                <>
                  <div>
                    <FieldLabel>Hiasan kecil di sela foto</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {STICKER_PACKS.map((pack) => {
                        const active = customization.stickerPackId === pack.id;
                        return (
                          <button
                            key={pack.id}
                            type="button"
                            onClick={() => onUpdateCustomization({ stickerPackId: pack.id })}
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                              active
                                ? "border-sea-400 bg-sea-500 text-white"
                                : "border-sea-100 bg-white text-ink-soft hover:border-sea-300"
                            }`}
                          >
                            {pack.name}
                            <span className="ml-1 opacity-70">{pack.badge}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <FieldLabel htmlFor="strip-caption">Caption (tulisan di bawah foto)</FieldLabel>
                    <input
                      id="strip-caption"
                      type="text"
                      maxLength={28}
                      value={customization.caption}
                      onChange={(e) => onUpdateCustomization({ caption: e.target.value })}
                      placeholder="contoh: Bestie Day Out"
                      className="w-full rounded-2xl border border-sea-100 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-sea-400 focus:outline-none focus:ring-4 focus:ring-sea-100"
                    />
                  </div>
                </>
              )}

              <div>
                <ToggleRow
                  label="Tampilkan tanggal"
                  checked={customization.showDate}
                  onChange={() => onUpdateCustomization({ showDate: !customization.showDate })}
                />
                <div
                  aria-hidden={!customization.showDate}
                  className={`grid transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    customization.showDate
                      ? "visible mt-2 grid-rows-[1fr] opacity-100"
                      : "invisible pointer-events-none mt-0 grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden p-0.5">
                    <input
                      type="text"
                      maxLength={24}
                      value={customization.dateText}
                      onChange={(e) => onUpdateCustomization({ dateText: e.target.value })}
                      className="w-full rounded-2xl border border-sea-100 bg-white px-4 py-2.5 text-xs text-ink focus:border-sea-400 focus:outline-none focus:ring-4 focus:ring-sea-100"
                    />
                  </div>
                </div>
              </div>

              {!isPhotoPoster && (
              <div className="space-y-3 border-t border-sea-100 pt-4">
                <ToggleRow
                  label="Sudut foto membulat"
                  checked={customization.roundedSlots}
                  onChange={() =>
                    onUpdateCustomization({ roundedSlots: !customization.roundedSlots })
                  }
                />
              </div>
              )}
            </div>
          )}
          </div>
        </div>
      </aside>

      {downloadModalOpen && supportsPrintMockup && (
      <DownloadModal
        open
        outputLabel={isPoster ? "poster" : isCollage ? "kolase" : "foto"}
        slug={downloadSlug}
        getFinalCanvas={getFinalCanvas}
        onSaveDataUrl={(url) => onSaveToGallery(url)}
        onClose={() => setDownloadModalOpen(false)}
      />
      )}
    </div>
  );
}

function SecondaryButton({
  disabled,
  onClick,
  children,
}: {
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl border border-sea-100 bg-white px-3 text-sm font-semibold text-ink transition hover:border-sea-300 disabled:opacity-40 sm:w-auto sm:px-4"
    >
      {children}
    </button>
  );
}

const TEXT_INPUT_CLS =
  "w-full rounded-2xl border border-sea-100 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-sea-400 focus:outline-none focus:ring-4 focus:ring-sea-100";

/** Poster text: title, plus a second line and a "main photo" picker on photo-based posters. */
function PosterTextFields({
  idPrefix,
  shots,
  customization,
  onUpdate,
}: {
  idPrefix: string;
  shots: (CapturedShot | null)[];
  customization: StripCustomization;
  onUpdate: (patch: Partial<StripCustomization>) => void;
}) {
  const cfg = getPosterTextConfig(customization.posterThemeId, customization.dateText);
  const photos = shots.filter((s): s is CapturedShot => !!s);
  const coverIdx = Math.min(customization.posterCoverIndex, Math.max(0, photos.length - 1));
  return (
    <div className="space-y-4">
      <div>
        <FieldLabel htmlFor={`${idPrefix}-title`}>{cfg?.titleLabel ?? "Judul poster"}</FieldLabel>
        <input
          id={`${idPrefix}-title`}
          type="text"
          maxLength={cfg?.titleMax ?? 24}
          value={customization.posterTitle}
          onChange={(e) => onUpdate({ posterTitle: e.target.value })}
          placeholder={cfg?.titleDefault ?? getPosterTheme(customization.posterThemeId).defaultTitle}
          className={TEXT_INPUT_CLS}
        />
      </div>
      {cfg?.subtitleLabel && (
        <div>
          <FieldLabel htmlFor={`${idPrefix}-artist`}>{cfg.subtitleLabel}</FieldLabel>
          <input
            id={`${idPrefix}-artist`}
            type="text"
            maxLength={40}
            value={customization.posterArtist}
            onChange={(e) => onUpdate({ posterArtist: e.target.value })}
            placeholder={cfg.subtitleDefault}
            className={TEXT_INPUT_CLS}
          />
        </div>
      )}
      {cfg?.coverLabel && photos.length > 1 && (
        <div>
          <FieldLabel>{cfg.coverLabel}</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {photos.map((shot, idx) => (
              <button
                key={shot.id}
                type="button"
                aria-label={`Jadikan foto ${idx + 1} ${cfg.coverLabel?.toLowerCase()}`}
                aria-pressed={coverIdx === idx}
                onClick={() => onUpdate({ posterCoverIndex: idx })}
                className={`relative h-14 w-14 overflow-hidden rounded-xl transition ${
                  coverIdx === idx ? "ring-[3px] ring-sea-500" : "ring-1 ring-sea-100 hover:ring-sea-300"
                }`}
              >
                <img src={shot.dataUrl} alt="" className="h-full w-full object-cover" />
                <span className="absolute bottom-0.5 right-0.5 rounded-full bg-slate-900/70 px-1 text-[9px] font-bold text-white">
                  {idx + 1}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FieldLabel({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 block text-sm font-semibold text-ink"
    >
      {children}
    </label>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-ink">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative h-7 w-12 rounded-full transition ${checked ? "bg-sea-500" : "bg-sea-100"}`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

function LayoutGlyph({ layoutId, active }: { layoutId: string; active: boolean }) {
  const cell = active ? "bg-sea-400" : "bg-sea-200";
  const box = "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-sea-100";
  if (layoutId === "grid-4") {
    return (
      <span className={box}>
        <span className="grid grid-cols-2 gap-0.5">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-3.5 w-4 rounded-[3px] ${cell}`} />
          ))}
        </span>
      </span>
    );
  }
  if (layoutId === "polaroid-1") {
    return (
      <span className={box}>
        <span className="flex h-9 w-7 flex-col rounded-[3px] bg-white p-0.5 ring-1 ring-sea-200">
          <span className={`h-6 w-full rounded-[2px] ${cell}`} />
        </span>
      </span>
    );
  }
  const count = layoutId === "strip-3" ? 3 : 4;
  return (
    <span className={box}>
      <span className="flex flex-col gap-0.5">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={`h-2 w-4 rounded-[2px] ${cell}`} />
        ))}
      </span>
    </span>
  );
}
