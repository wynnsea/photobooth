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

      <div className="flex shrink-0 items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-medium leading-tight text-ink">
            {layout.name}
          </h2>
          <p className="text-xs font-medium text-ink-soft">
            {filledCount} dari {layout.shotCount} foto siap
          </p>
        </div>

        {filledCount > 0 && !isCapturing && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 rounded-full border border-blush-100 bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-blush-300 hover:text-blush-600"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            <span>Reset</span>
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
                ? "bg-blush-500"
                : activeSlotIndex === idx
                  ? "animate-pulse bg-blush-300"
                  : "bg-blush-100"
            }`}
          />
        ))}
      </div>

      {/* Slots tray */}
      <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
        <div className={`grid gap-2.5 ${isSingle ? "grid-cols-1" : "grid-cols-2"}`}>
          {Array.from({ length: layout.shotCount }, (_, idx) => {
            const shot = shots[idx];
            const isActiveTarget = activeSlotIndex === idx;

            return (
              <div
                key={idx}
                className={`group relative overflow-hidden rounded-2xl border-2 transition-all ${
                  isActiveTarget
                    ? "border-blush-400 ring-4 ring-blush-200"
                    : shot
                      ? "border-white shadow-md shadow-blush-500/10"
                      : "border-dashed border-blush-200 bg-blush-50/60 hover:border-blush-300"
                }`}
              >
                <div className={isSingle ? "aspect-square w-full" : "aspect-[4/3] w-full"}>
                  {shot ? (
                    <>
                      <img
                        src={shot.dataUrl}
                        alt={`Foto ${idx + 1}`}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        style={{ filter: activeFilter.cssFilter }}
                      />
                      {!isCapturing && (
                        <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-blush-500/30 opacity-0 backdrop-blur-[2px] transition-opacity group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => onRetakeSlot(idx)}
                            title="Foto ulang"
                            className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-ink shadow transition hover:text-blush-600"
                          >
                            <RefreshIcon className="h-3 w-3" />
                            <span>Ulang</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onClearSlot(idx)}
                            title="Hapus foto"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink-soft shadow transition hover:bg-blush-500 hover:text-white"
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
                      className="flex h-full w-full flex-col items-center justify-center gap-1 text-blush-300 transition hover:text-blush-500 disabled:cursor-not-allowed"
                    >
                      <PlusIcon className="h-5 w-5" />
                      <span className="font-display text-xs font-medium">Foto {idx + 1}</span>
                    </button>
                  )}
                </div>

                <span className="pointer-events-none absolute left-1.5 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-white/90 px-1.5 font-display text-[11px] font-semibold text-blush-600 shadow-sm">
                  {idx + 1}
                </span>
              </div>
            );
          })}
        </div>

        {/* Frame teaser */}
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-blush-100 to-lilac-200/70 px-3 py-2.5">
          <span className="animate-float-soft text-2xl leading-none">🐰</span>
          <p className="text-xs font-medium leading-snug text-ink-soft">
            <span className="font-semibold text-ink">20 frame lucu</span> — karakter anime &amp; kartun nunggu di tahap Hias!
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-3 flex shrink-0 flex-col gap-2">
        <button
          type="button"
          disabled={filledCount === 0 || isCapturing}
          onClick={onProceedToCustomize}
          className={`flex h-12 w-full items-center justify-center gap-2 rounded-2xl font-display text-base font-medium transition-all ${
            isComplete
              ? "bg-gradient-to-r from-blush-400 via-blush-500 to-blush-600 text-white shadow-lg shadow-blush-500/30 hover:brightness-105"
              : filledCount > 0 && !isCapturing
                ? "border border-blush-200 bg-white text-ink hover:border-blush-300"
                : "cursor-not-allowed bg-blush-50 text-ink-faint"
          }`}
        >
          <span>{isComplete ? "Pilih frame & hias" : "Preview dulu"}</span>
          <ArrowRightIcon className="h-4 w-4" />
        </button>

        <button
          type="button"
          disabled={isCapturing}
          onClick={() => triggerSlotUpload(filledCount < layout.shotCount ? filledCount : 0)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-semibold text-ink-soft transition hover:text-blush-600 disabled:opacity-40"
        >
          <UploadIcon className="h-3.5 w-3.5" />
          <span>Upload dari perangkat</span>
        </button>
      </div>
    </aside>
  );
}
