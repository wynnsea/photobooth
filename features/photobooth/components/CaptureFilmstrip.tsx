/* eslint-disable @next/next/no-img-element */
"use client";

import { useRef } from "react";
import {
  ArrowRightIcon,
  PlusIcon,
  RefreshIcon,
  TrashIcon,
  UploadIcon,
  XIcon,
} from "@/components/ui/icons";
import { FILTER_MAP } from "../constants/filters";
import type {
  CapturedShot,
  FilterId,
  LayoutTemplate,
} from "../types/photobooth";

interface CaptureFilmstripProps {
  layout: LayoutTemplate;
  shots: (CapturedShot | null)[];
  activeFilterId: FilterId;
  activeSlotIndex: number | null;
  isCapturing: boolean;
  isComplete: boolean;
  onRetakeSlot: (index: number) => void;
  onClearSlot: (index: number) => void;
  onClearAll: () => void;
  onUploadFiles: (files: FileList, startSlotIndex?: number) => void;
  onProceedToCustomize: () => void;
}

export function CaptureFilmstrip({
  layout,
  shots,
  activeFilterId,
  activeSlotIndex,
  isCapturing,
  isComplete,
  onRetakeSlot,
  onClearSlot,
  onClearAll,
  onUploadFiles,
  onProceedToCustomize,
}: CaptureFilmstripProps) {
  const slotFileInputRef = useRef<HTMLInputElement | null>(null);
  const targetSlotRef = useRef<number>(0);
  const activeFilter = FILTER_MAP[activeFilterId];
  const filledCount = shots.filter(Boolean).length;

  const triggerSlotUpload = (slotIndex: number) => {
    targetSlotRef.current = slotIndex;
    slotFileInputRef.current?.click();
  };

  const isSingle = layout.shotCount === 1;

  return (
    <aside className="glass-card flex flex-col rounded-[32px] p-4 lg:h-full lg:min-h-0">
      <input
        ref={slotFileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onUploadFiles(e.target.files, targetSlotRef.current);
            e.target.value = "";
          }
        }}
      />

      <div className="flex shrink-0 items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-lg leading-tight text-ink">Hasil foto kamu</h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            {filledCount === 0
              ? `Belum ada foto. Tekan “Mulai foto” di kiri.`
              : filledCount < layout.shotCount
                ? `${filledCount} dari ${layout.shotCount} foto. Tinggal ${layout.shotCount - filledCount} lagi!`
                : "Semua foto siap! Lanjut pilih frame."}
          </p>
        </div>

        {filledCount > 0 && !isCapturing && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-sea-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-sea-300 hover:text-ink"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            <span>Hapus semua</span>
          </button>
        )}
      </div>

      {/* Progress dots */}
      <div className="mt-3 flex shrink-0 gap-1.5">
        {Array.from({ length: layout.shotCount }, (_, idx) => (
          <span
            key={idx}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              shots[idx]
                ? "bg-sea-500"
                : activeSlotIndex === idx
                  ? "animate-pulse bg-sea-300"
                  : "bg-sea-100"
            }`}
          />
        ))}
      </div>

      {/* Slots tray */}
      <div className="mt-3 min-h-0 flex-1 lg:overflow-y-auto">
        <div
          className={`grid gap-2.5 ${
            isSingle
              ? "mx-auto w-full max-w-[260px] grid-cols-1 lg:max-w-none"
              : "grid-cols-2 sm:grid-cols-4 lg:grid-cols-2"
          }`}
        >
          {Array.from({ length: layout.shotCount }, (_, idx) => {
            const shot = shots[idx];
            const isActiveTarget = activeSlotIndex === idx;

            return (
              <div
                key={idx}
                className={`group relative overflow-hidden rounded-2xl border-2 transition-all ${
                  isActiveTarget
                    ? "border-sea-400 ring-4 ring-sea-200"
                    : shot
                      ? "border-white shadow-md shadow-sea-500/10"
                      : "border-dashed border-sea-200 bg-sea-50/60 hover:border-sea-300"
                }`}
              >
                <div className={isSingle ? "aspect-square w-full" : "aspect-[4/3] w-full"}>
                  {shot ? (
                    <>
                      <img
                        key={shot.id}
                        src={shot.dataUrl}
                        alt={`Foto ${idx + 1}`}
                        className="animate-pop-in h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        style={{ filter: activeFilter.cssFilter }}
                      />
                      {!isCapturing && (
                        <div className="absolute inset-x-1.5 bottom-1.5 flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onRetakeSlot(idx)}
                            title="Foto ulang yang ini"
                            className="flex h-7 items-center gap-1 rounded-full bg-white/95 px-2.5 text-[11px] font-semibold text-ink shadow transition hover:bg-sea-500 hover:text-white"
                          >
                            <RefreshIcon className="h-3 w-3" />
                            <span>Ulang</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onClearSlot(idx)}
                            title="Hapus foto ini"
                            aria-label={`Hapus foto ${idx + 1}`}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-ink-soft shadow transition hover:bg-sea-500 hover:text-white"
                          >
                            <XIcon className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={isCapturing}
                      onClick={() => triggerSlotUpload(idx)}
                      className="flex h-full w-full flex-col items-center justify-center gap-1 text-sea-300 transition hover:text-sea-500 disabled:cursor-not-allowed"
                    >
                      <PlusIcon className="h-5 w-5" />
                      <span className="text-xs font-semibold">Foto {idx + 1}</span>
                    </button>
                  )}
                </div>

                <span className="pointer-events-none absolute left-1.5 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-white/90 px-1.5 font-display text-[11px] font-semibold text-sea-600 shadow-sm">
                  {idx + 1}
                </span>
              </div>
            );
          })}
        </div>

        {/* Frame teaser */}
        <div className="mt-3 rounded-2xl bg-gradient-to-r from-sea-100 to-white px-3.5 py-3 ring-1 ring-sea-200">
          <p className="text-xs font-semibold text-ink">Setelah foto, kamu bisa pilih frame:</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {["Genshin", "Haikyu!!", "Spy×Family", "Kimetsu", "Jujutsu Kaisen", "Hewan lucu"].map((tag) => (
              <span key={tag} className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-ink-soft ring-1 ring-sea-200">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-3 flex shrink-0 flex-col gap-2">
        <button
          type="button"
          disabled={filledCount === 0 || isCapturing}
          onClick={onProceedToCustomize}
          className={`flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-base font-semibold transition-all ${
            isComplete
              ? "bg-sea-500 text-white shadow-lg shadow-sea-500/30 hover:bg-sea-600"
              : filledCount > 0 && !isCapturing
                ? "border border-sea-200 bg-white text-ink hover:border-sea-300"
                : "cursor-not-allowed bg-sea-50 text-ink-faint"
          }`}
        >
          <span>{isComplete ? "Lanjut: pilih frame" : "Lanjut dengan foto yang ada"}</span>
          <ArrowRightIcon className="h-4 w-4" />
        </button>

        <button
          type="button"
          disabled={isCapturing}
          onClick={() => triggerSlotUpload(filledCount < layout.shotCount ? filledCount : 0)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold text-ink-soft transition hover:text-sea-600 disabled:opacity-40"
        >
          <UploadIcon className="h-3.5 w-3.5" />
          <span>Pilih foto dari galeri HP / laptop</span>
        </button>
      </div>
    </aside>
  );
}
