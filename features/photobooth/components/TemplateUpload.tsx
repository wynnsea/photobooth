"use client";

import { useRef } from "react";
import { ArrowLeftIcon, ArrowRightIcon, PlusIcon, UploadIcon, XIcon } from "@/components/ui/icons";
import { templateThumb, type TemplateDef } from "../lib/template-catalog";
import type { CapturedShot } from "../types/photobooth";
import { StoryMiniArt } from "./StoryMiniArt";

interface TemplateUploadProps {
  template: TemplateDef;
  shots: (CapturedShot | null)[];
  onUploadFiles: (files: FileList, startSlotIndex?: number) => void;
  onClearSlot: (index: number) => void;
  onChangeTemplate: () => void;
  onContinue: () => void;
}

/** Template mode, step 2: drop the photos in (all at once, or slot by slot). */
export function TemplateUpload({
  template,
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
    <div className="glass-card mx-auto grid w-full max-w-4xl gap-6 rounded-[28px] p-5 sm:grid-cols-[14rem_1fr] sm:gap-10 sm:rounded-[32px] sm:p-10">
      {/* Big preview of the chosen design (tablet/desktop) */}
      <div className="hidden sm:block">
        <span
          className="relative block aspect-[3/4] overflow-hidden rounded-3xl shadow-xl shadow-sea-500/20 ring-4 ring-white"
          style={{ background: template.swatch }}
        >
          <TemplatePreview template={template} />
        </span>
        <p className="mt-3 text-center text-xs text-ink-soft">{template.description}</p>
      </div>

      <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
      <div className="flex items-center gap-3">
        <span
          className="relative h-16 w-12 shrink-0 overflow-hidden rounded-xl shadow-md ring-2 ring-white sm:hidden"
          style={{ background: template.swatch }}
        >
          <TemplatePreview template={template} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-sea-500">Upload foto</p>
          <h1 className="line-clamp-2 font-display text-xl leading-tight text-ink sm:text-3xl">{template.name}</h1>
        </div>
        <button
          type="button"
          onClick={onChangeTemplate}
          aria-label="Ganti template"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-sea-100 bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-sea-300 sm:text-sm"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span className="hidden min-[360px]:inline">Ganti</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => bulkRef.current?.click()}
        className="flex flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-sea-300 bg-sea-50/70 px-5 py-8 text-center sm:py-10 transition hover:border-sea-500 hover:bg-sea-50"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sea-500 text-white shadow-md shadow-sea-500/25">
          <UploadIcon className="h-6 w-6" />
        </span>
        <span className="font-semibold text-ink">Pilih {total} foto dari galeri</span>
        <span className="text-xs text-ink-soft">Bisa pilih beberapa sekaligus. Fotomu tidak dikirim ke mana pun.</span>
      </button>

      <div className={`grid gap-3 ${total === 1 ? "mx-auto w-36 grid-cols-1" : total <= 4 ? "grid-cols-4" : "grid-cols-3 sm:grid-cols-6"}`}>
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
      </div>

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

function TemplatePreview({ template }: { template: TemplateDef }) {
  return (
    <>
      <StoryMiniArt look={template.look} ink={template.ink} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={templateThumb(template)}
        alt=""
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    </>
  );
}
