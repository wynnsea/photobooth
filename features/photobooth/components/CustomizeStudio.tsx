/* eslint-disable @next/next/no-img-element */
"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeftIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FrameIcon,
  GridIcon,
  PaletteIcon,
  SlidersIcon,
  SparklesIcon,
} from "@/components/ui/icons";
import { FRAME_CATEGORIES, FRAME_THEMES } from "../constants/frames";
import { LAYOUT_MAP, LAYOUT_TEMPLATES } from "../constants/layouts";
import { STICKER_PACKS } from "../constants/stickers";
import { useFrameThumbnails } from "../hooks/use-frame-thumbnails";
import type {
  CapturedShot,
  FrameCategory,
  StripCustomization,
} from "../types/photobooth";
import { FilterBar } from "./FilterBar";

interface CustomizeStudioProps {
  shots: (CapturedShot | null)[];
  previewUrl: string | null;
  isRendering: boolean;
  customization: StripCustomization;
  onUpdateCustomization: (patch: Partial<StripCustomization>) => void;
  onDownloadPng: () => Promise<void>;
  onCopyToClipboard: () => Promise<boolean>;
  onSaveToGallery: () => Promise<void>;
  onBackToCamera: () => void;
}

type InspectorTab = "frame" | "layout" | "filter" | "details";

const TABS: { id: InspectorTab; label: string; icon: typeof FrameIcon; hint: string }[] = [
  { id: "frame", label: "Frame", icon: FrameIcon, hint: "Ketuk salah satu frame. Preview di kiri langsung berubah." },
  { id: "details", label: "Tulisan", icon: SlidersIcon, hint: "Tulis caption dan tanggal yang muncul di bawah foto." },
  { id: "filter", label: "Filter", icon: PaletteIcon, hint: "Ganti warna foto kapan aja, tanpa harus foto ulang." },
  { id: "layout", label: "Susunan", icon: GridIcon, hint: "Ubah susunan foto. Kalau jumlahnya beda, sisa slot bisa diisi nanti." },
];

export function CustomizeStudio({
  shots,
  previewUrl,
  isRendering,
  customization,
  onUpdateCustomization,
  onDownloadPng,
  onCopyToClipboard,
  onSaveToGallery,
  onBackToCamera,
}: CustomizeStudioProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>("frame");
  const [category, setCategory] = useState<FrameCategory | "all">("all");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const layout = LAYOUT_MAP[customization.layoutId];
  const thumbs = useFrameThumbnails(
    shots,
    customization.layoutId,
    customization.filterId,
    customization.stickerPackId,
    customization.roundedSlots,
    activeTab === "frame",
  );

  const visibleFrames = useMemo(
    () =>
      category === "all"
        ? FRAME_THEMES
        : FRAME_THEMES.filter((frame) => frame.category === category),
    [category],
  );

  const isTall = layout.canvasHeight / layout.canvasWidth > 1.6;

  const handleCopy = async () => {
    const ok = await onCopyToClipboard();
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSave = async () => {
    await onSaveToGallery();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:h-full lg:grid-cols-12 lg:gap-5">
      {/* Preview */}
      <section className="glass-card flex flex-col rounded-[32px] p-4 lg:col-span-6 lg:min-h-0 xl:col-span-7">
        <div className="flex shrink-0 items-center justify-between">
          <button
            type="button"
            onClick={onBackToCamera}
            className="inline-flex items-center gap-1.5 rounded-full border border-sea-100 bg-white px-3.5 py-1.5 text-sm font-semibold text-ink transition hover:border-sea-300"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span className="sm:hidden">Kamera</span>
            <span className="hidden sm:inline">Kembali ke kamera</span>
          </button>

          <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
            <span
              className={`h-2 w-2 rounded-full ${isRendering ? "animate-pulse bg-amber-400" : "bg-emerald-400"}`}
            />
            {isRendering ? "Memproses…" : "Siap di-download"}<span className="hidden sm:inline">{isRendering ? "" : " (kualitas HD)"}</span>
          </span>
        </div>

        <div className="relative my-3 flex h-[46dvh] items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-sea-50 via-white to-sea-300/50 p-4 lg:h-auto lg:min-h-0 lg:flex-1">
          {previewUrl ? (
            <img
              key={customization.layoutId}
              src={previewUrl}
              alt="Preview photo strip"
              className="animate-strip-print max-h-full max-w-full rounded-xl object-contain shadow-[0_24px_60px_-12px_rgba(42,86,119,0.3)]"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-sm font-medium text-ink-soft">
              <SparklesIcon className="h-7 w-7 animate-pulse text-sea-400" />
              <span>Sebentar, foto kamu lagi disusun…</span>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!previewUrl}
            onClick={() => void onDownloadPng()}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-sea-500 px-5 text-base font-semibold text-white shadow-lg shadow-sea-500/30 transition hover:bg-sea-600 active:scale-[0.99] disabled:opacity-40"
          >
            <DownloadIcon className="h-5 w-5" />
            <span>Download foto</span>
          </button>

          <SecondaryButton disabled={!previewUrl} onClick={() => void handleCopy()}>
            {copied ? (
              <CheckIcon className="h-4 w-4 text-emerald-500" />
            ) : (
              <CopyIcon className="h-4 w-4" />
            )}
            <span>{copied ? "Tersalin!" : "Salin"}</span>
          </SecondaryButton>

          <SecondaryButton disabled={!previewUrl} onClick={() => void handleSave()}>
            {saved ? (
              <CheckIcon className="h-4 w-4 text-emerald-500" />
            ) : (
              <SparklesIcon className="h-4 w-4" />
            )}
            <span>{saved ? "Masuk galeri!" : "Simpan ke galeri"}</span>
          </SecondaryButton>
        </div>
        <button
          type="button"
          onClick={() => document.getElementById("frame-picker")?.scrollIntoView({ behavior: "smooth" })}
          className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-ink-soft lg:hidden"
        >
          <span className="animate-bounce">↓</span> Pilih frame karakter di bawah
        </button>
      </section>

      {/* Inspector */}
      <aside id="frame-picker" className="glass-card flex scroll-mt-3 flex-col rounded-[32px] p-4 lg:col-span-6 lg:min-h-0 xl:col-span-5">
        <div className="grid shrink-0 grid-cols-4 gap-1 rounded-2xl bg-sea-50 p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-xs font-semibold transition sm:flex-row sm:gap-1.5 sm:py-2 sm:text-sm ${
                  active
                    ? "bg-white text-sea-600 shadow-sm"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <p className="mt-2.5 shrink-0 rounded-xl bg-sea-100/70 px-3 py-2 text-xs leading-relaxed text-ink-soft">
          {TABS.find((tab) => tab.id === activeTab)?.hint}
        </p>

        <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
          {activeTab === "frame" && (
            <div className="flex flex-col gap-3">
              <div className="fade-x -mx-1 flex gap-1.5 overflow-x-auto px-1">
                {FRAME_CATEGORIES.filter(
                  (cat) => cat.id === "all" || FRAME_THEMES.some((frame) => frame.category === cat.id),
                ).map((cat) => {
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                        active
                          ? "bg-sea-500 text-white"
                          : "bg-white text-ink-soft ring-1 ring-sea-100 hover:text-ink"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div
                className={`grid gap-2.5 ${
                  isTall ? "grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5" : "grid-cols-3"
                }`}
              >
                {visibleFrames.map((theme) => {
                  const active = customization.frameId === theme.id;
                  const thumb = thumbs[theme.id];
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onUpdateCustomization({ frameId: theme.id })}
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
                          className={`block truncate text-[11px] font-semibold ${
                            active ? "text-ink" : "text-ink-soft"
                          }`}
                        >
                          {theme.name}
                        </span>
                        {theme.featuring && (
                          <span className="block truncate text-[10px] text-ink-faint">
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

          {activeTab === "layout" && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {LAYOUT_TEMPLATES.map((item) => {
                const active = customization.layoutId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onUpdateCustomization({ layoutId: item.id })}
                    className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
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
          )}

          {activeTab === "filter" && (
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

          {activeTab === "details" && (
            <div className="space-y-5">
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
                  className="w-full rounded-2xl border border-sea-100 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-sea-400 focus:outline-none focus:ring-4 focus:ring-sea-100"
                />
              </div>

              <div className="space-y-2">
                <ToggleRow
                  label="Tampilkan tanggal"
                  checked={customization.showDate}
                  onChange={() => onUpdateCustomization({ showDate: !customization.showDate })}
                />
                {customization.showDate && (
                  <input
                    type="text"
                    maxLength={24}
                    value={customization.dateText}
                    onChange={(e) => onUpdateCustomization({ dateText: e.target.value })}
                    className="w-full rounded-2xl border border-sea-100 bg-white px-4 py-2 text-xs text-ink focus:border-sea-400 focus:outline-none focus:ring-4 focus:ring-sea-100"
                  />
                )}
              </div>

              <div className="space-y-3 border-t border-sea-100 pt-4">
                <ToggleRow
                  label="Sudut foto membulat"
                  checked={customization.roundedSlots}
                  onChange={() =>
                    onUpdateCustomization({ roundedSlots: !customization.roundedSlots })
                  }
                />
                <ToggleRow
                  label="Tulisan kecil KROMA"
                  checked={customization.showBrandMark}
                  onChange={() =>
                    onUpdateCustomization({ showBrandMark: !customization.showBrandMark })
                  }
                />
              </div>
            </div>
          )}
        </div>
      </aside>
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
      className="inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl border border-sea-100 bg-white px-4 text-sm font-semibold text-ink transition hover:border-sea-300 disabled:opacity-40"
    >
      {children}
    </button>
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
