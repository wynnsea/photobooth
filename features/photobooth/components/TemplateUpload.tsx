"use client";

import { useRef } from "react";
import { ArrowLeftIcon, ArrowRightIcon, PlusIcon, UploadIcon, XIcon } from "@/components/ui/icons";
import type { CapturedShot } from "../types/photobooth";

interface TemplateUploadProps {
  templateName: string;
  swatch: string;
  shots: (CapturedShot | null)[];
  onUploadFiles: (files: FileList, startSlotIndex?: number) => void;
  onClearSlot: (index: number) => void;
  onChangeTemplate: () => void;
  onContinue: () => void;
}

/** Template mode, step 2: drop the photos in (all at once, or slot by slot). */
export function TemplateUpload({
  templateName,
  swatch,
  shots,
  onUploadFiles,
  onClearSlot,
  onChangeTemplate,
  onContinue,
}: TemplateUploadProps) {
  const bulkRef = useRef<HTMLInputElement | null>(null);
  const slotRef = useRef<HTMLInputElement | null>(null);
  const slotTarget = useRef(0);
  const filled = shots.filter(Boolean).length;
  const total = shots.length;

  return (
    <div className="glass-card mx-auto flex w-full max-w-3xl flex-col gap-4 rounded-[28px] p-4 sm:rounded-[32px] sm:p-6">
      <div className="flex items-center gap-3">
        <span className="h-14 w-11 shrink-0 rounded-lg shadow-md ring-2 ring-white" style={{ background: swatch }} />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-soft">Template</p>
          <h1 className="truncate font-display text-xl text-ink sm:text-2xl">{templateName}</h1>
        </div>
        <button
          type="button"
          onClick={onChangeTemplate}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-sea-100 bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-sea-300 sm:text-sm"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Ganti
        </button>
      </div>

      <button
        type="button"
        onClick={() => bulkRef.current?.click()}
        className="flex flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-sea-300 bg-sea-50/70 px-4 py-6 text-center transition hover:border-sea-500 hover:bg-sea-50"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sea-500 text-white shadow-md shadow-sea-500/25">
          <UploadIcon className="h-6 w-6" />
        </span>
        <span className="font-semibold text-ink">Pilih {total} foto dari galeri</span>
        <span className="text-xs text-ink-soft">Bisa pilih beberapa sekaligus. Fotomu tidak dikirim ke mana pun.</span>
      </button>

      <div className={`grid gap-2.5 ${total <= 4 ? "grid-cols-4 sm:mx-auto sm:w-full sm:max-w-xl" : "grid-cols-3 sm:grid-cols-6"}`}>
        {shots.map((shot, idx) => (
          <div key={shot?.id ?? `empty-${idx}`} className="relative aspect-[3/4]">
            <button
              type="button"
              onClick={() => {
                slotTarget.current = idx;
                slotRef.current?.click();
              }}
              aria-label={shot ? `Ganti foto ${idx + 1}` : `Tambah foto ${idx + 1}`}
              className={`flex h-full w-full items-center justify-center overflow-hidden rounded-2xl transition ${
                shot ? "ring-2 ring-white shadow-md" : "border-2 border-dashed border-sea-200 bg-white/70 text-sea-400 hover:border-sea-400"
              }`}
            >
              {shot ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shot.dataUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <PlusIcon className="h-6 w-6" />
              )}
            </button>
            <span className="pointer-events-none absolute bottom-1 left-1 rounded-full bg-slate-900/70 px-1.5 text-[10px] font-bold text-white">
              {idx + 1}
            </span>
            {shot && (
              <button
                type="button"
                onClick={() => onClearSlot(idx)}
                aria-label={`Hapus foto ${idx + 1}`}
                className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-rose-500 shadow ring-1 ring-sea-100"
              >
                <XIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        disabled={filled === 0}
        onClick={onContinue}
        className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-sea-500 px-5 text-base font-semibold text-white shadow-lg shadow-sea-500/30 transition hover:bg-sea-600 active:scale-[0.99] disabled:opacity-40"
      >
        Lanjut edit ({filled}/{total})
        <ArrowRightIcon className="h-5 w-5" />
      </button>

      <input
        ref={bulkRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onUploadFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={slotRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onUploadFiles(e.target.files, slotTarget.current);
          e.target.value = "";
        }}
      />
    </div>
  );
}
