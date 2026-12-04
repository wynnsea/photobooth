"use client";

/* eslint-disable @next/next/no-img-element */
import dynamic from "next/dynamic";
import { useRef, useState, type ReactNode } from "react";
import {
  ArrowLeftIcon,
  CheckIcon,
  DownloadIcon,
  GalleryIcon,
  SparklesIcon,
  UploadIcon,
} from "@/components/ui/icons";
import { FILTER_MAP, FILTER_PRESETS } from "../constants/filters";
import { getPosterTextConfig } from "../constants/story-poster";
import { downloadCanvasAsPng } from "../lib/canvas-renderer";
import { templateThumb, type TemplateDef } from "../lib/template-catalog";
import type { CapturedShot, StripCustomization } from "../types/photobooth";
import { StoryMiniArt } from "./StoryMiniArt";

const PhotoCropEditor = dynamic(() => import("./PhotoCropEditor").then((m) => m.PhotoCropEditor), { ssr: false });

interface TemplateEditorProps {
  template: TemplateDef;
  shots: (CapturedShot | null)[];
  previewUrl: string | null;
  isRendering: boolean;
  customization: StripCustomization;
  onUpdate: (patch: Partial<StripCustomization>) => void;
  getFinalCanvas: () => Promise<HTMLCanvasElement>;
  onSaveDraft: () => Promise<void>;
  onReplacePhoto: (files: FileList, slot: number) => void;
  /** Back to the upload step. */
  onBack: () => void;
  /** Back to the template gallery (the only way to switch design). */
  onChangeTemplate: () => void;
}

const INPUT_CLS =
  "w-full rounded-2xl border border-sea-200 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-sea-400 focus:outline-none focus:ring-4 focus:ring-sea-100";

/** Template mode, step 3: fill in the chosen design, then download or share it. */
export function TemplateEditor({
  template,
  shots,
  previewUrl,
  isRendering,
  customization: c,
  onUpdate,
  getFinalCanvas,
  onSaveDraft,
  onReplacePhoto,
  onBack,
  onChangeTemplate,
}: TemplateEditorProps) {
  const text = getPosterTextConfig(c.posterThemeId, c.dateText);
  const photos = shots.map((s, i) => ({ shot: s, slot: i })).filter((p): p is { shot: CapturedShot; slot: number } => !!p.shot);
  const coverIdx = Math.min(c.posterCoverIndex, Math.max(0, photos.length - 1));
  const [selected, setSelected] = useState<number | null>(null);
  const [cropIdx, setCropIdx] = useState<number | null>(null);
  const [busy, setBusy] = useState<"download" | "share" | "draft" | null>(null);
  const [done, setDone] = useState<"download" | "share" | "draft" | null>(null);
  const replaceRef = useRef<HTMLInputElement | null>(null);
  const [canShare] = useState(() => typeof navigator !== "undefined" && typeof navigator.canShare === "function");
  const fileName = `wynnsea-${template.id.replace("poster:", "")}.png`;

  const flash = (what: "download" | "share" | "draft") => {
    setDone(what);
    window.setTimeout(() => setDone((d) => (d === what ? null : d)), 2400);
  };

  const download = async () => {
    setBusy("download");
    try {
      await downloadCanvasAsPng(await getFinalCanvas(), fileName);
      flash("download");
    } finally {
      setBusy(null);
    }
  };

  const share = async () => {
    setBusy("share");
    try {
      const canvas = await getFinalCanvas();
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
      if (!blob) return;
      const file = new File([blob], fileName, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: template.name });
        flash("share");
      } else {
        await downloadCanvasAsPng(canvas, fileName);
        flash("download");
      }
    } catch {
      // Share sheet closed: nothing to do.
    } finally {
      setBusy(null);
    }
  };

  const saveDraft = async () => {
    setBusy("draft");
    try {
      await onSaveDraft();
      flash("draft");
    } finally {
      setBusy(null);
    }
  };

  const sel = selected !== null ? photos[selected] : null;

  return (
    <div className="mx-auto grid w-full min-w-0 max-w-6xl grid-cols-1 gap-5 pb-28 lg:h-full lg:grid-cols-[minmax(0,1fr)_25rem] lg:grid-rows-[minmax(0,1fr)_auto] lg:gap-x-8 lg:gap-y-4 lg:pb-0">
      {/* ── Preview ── */}
      <section className="glass-card flex min-h-0 min-w-0 flex-col rounded-[32px] p-5 sm:p-8 lg:row-span-2">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-sea-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-sea-400 sm:text-sm"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Foto
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sea-100 px-3 py-1.5 text-xs font-semibold text-sea-600">
            <SparklesIcon className="h-3.5 w-3.5" />
            Preview
          </span>
        </div>
        <div className="relative mt-5 flex min-h-[340px] flex-1 items-center justify-center overflow-hidden rounded-[26px] bg-[radial-gradient(circle,rgb(168_50_95/0.08)_1.5px,transparent_1.6px)] bg-sea-50 [background-size:18px_18px] p-5 sm:p-8">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Preview poster"
              className={`max-h-[62dvh] w-auto max-w-full rounded-2xl shadow-2xl shadow-sea-500/25 transition-opacity lg:max-h-full ${
                isRendering ? "opacity-60" : "opacity-100"
              }`}
            />
          ) : (
            <span className="h-[52dvh] w-[29dvh] animate-pulse rounded-2xl bg-sea-200/60" />
          )}
          {isRendering && (
            <span className="absolute right-4 top-4 h-6 w-6 animate-spin rounded-full border-[3px] border-sea-300 border-t-sea-500" />
          )}
        </div>
      </section>

      {/* ── Controls ── */}
      <aside className="glass-card flex min-h-0 min-w-0 flex-col gap-7 rounded-[32px] p-5 sm:p-8 lg:overflow-y-auto">
        {/* chosen template (locked) */}
        <div className="flex items-center gap-4 rounded-3xl bg-white/80 p-3 ring-1 ring-sea-200">
          <span className="relative h-20 w-[3.75rem] shrink-0 overflow-hidden rounded-xl shadow-md" style={{ background: template.swatch }}>
            <StoryMiniArt look={template.look} ink={template.ink} />
            <img
              src={templateThumb(template)}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-sea-500">Template kamu</span>
            <span className="block truncate font-display text-xl text-ink">{template.name}</span>
            <button
              type="button"
              onClick={onChangeTemplate}
              className="mt-1 text-xs font-semibold text-ink-soft underline decoration-sea-300 underline-offset-4 hover:text-sea-600"
            >
              Ganti template
            </button>
          </span>
        </div>

        {/* photos */}
        <Section num={1} title="Foto kamu" hint="Ketuk foto untuk atur posisi atau ganti.">
          <div className="grid grid-cols-4 gap-2.5">
            {photos.map(({ shot }, i) => (
              <button
                key={shot.id}
                type="button"
                aria-pressed={selected === i}
                aria-label={`Foto ${i + 1}`}
                onClick={() => setSelected(selected === i ? null : i)}
                className={`relative aspect-[3/4] overflow-hidden rounded-2xl transition ${
                  selected === i ? "ring-[3px] ring-sea-500 ring-offset-2" : "ring-1 ring-sea-200"
                }`}
              >
                <img src={shot.dataUrl} alt="" className="h-full w-full object-cover" />
                <span className="absolute bottom-1 left-1 rounded-full bg-slate-900/70 px-1.5 text-[10px] font-bold text-white">{i + 1}</span>
                {text?.coverLabel && coverIdx === i && photos.length > 1 && (
                  <span className="absolute right-1 top-1 rounded-full bg-sea-500 px-1.5 py-0.5 text-[9px] font-bold text-white">Utama</span>
                )}
              </button>
            ))}
          </div>
          {sel && (
            <div className="animate-panel-in mt-3 flex flex-wrap gap-2">
              <ActionChip onClick={() => setCropIdx(selected)}>Atur posisi</ActionChip>
              <ActionChip onClick={() => replaceRef.current?.click()}>
                <UploadIcon className="h-3.5 w-3.5" /> Ganti foto
              </ActionChip>
              {text?.coverLabel && photos.length > 1 && coverIdx !== selected && (
                <ActionChip onClick={() => onUpdate({ posterCoverIndex: selected! })}>Jadikan foto utama</ActionChip>
              )}
            </div>
          )}
          <input
            ref={replaceRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length && sel) onReplacePhoto(e.target.files, sel.slot);
              e.target.value = "";
            }}
          />
        </Section>

        {/* text */}
        {text && (
          <Section num={2} title="Tulisan">
            <div className="space-y-3">
              <Field label={text.titleLabel} htmlFor="tpl-title">
                <input
                  id="tpl-title"
                  type="text"
                  maxLength={text.titleMax}
                  value={c.posterTitle}
                  placeholder={text.titleDefault}
                  onChange={(e) => onUpdate({ posterTitle: e.target.value })}
                  className={INPUT_CLS}
                />
              </Field>
              {text.subtitleLabel && (
                <Field label={text.subtitleLabel} htmlFor="tpl-sub">
                  <input
                    id="tpl-sub"
                    type="text"
                    maxLength={40}
                    value={c.posterArtist}
                    placeholder={text.subtitleDefault}
                    onChange={(e) => onUpdate({ posterArtist: e.target.value })}
                    className={INPUT_CLS}
                  />
                </Field>
              )}
              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-sm font-medium text-ink">Tampilkan tanggal</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={c.showDate}
                  aria-label="Tampilkan tanggal"
                  onClick={() => onUpdate({ showDate: !c.showDate })}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${c.showDate ? "bg-sea-500" : "bg-sea-200"}`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${c.showDate ? "left-6" : "left-1"}`} />
                </button>
              </div>
              {c.showDate && (
                <input
                  type="text"
                  aria-label="Tanggal"
                  maxLength={24}
                  value={c.dateText}
                  onChange={(e) => onUpdate({ dateText: e.target.value })}
                  className={INPUT_CLS}
                />
              )}
            </div>
          </Section>
        )}

        {/* filter */}
        <Section num={3} title="Warna foto">
          <div className="fade-x -mx-1 flex gap-2 overflow-x-auto px-1 py-1">
            {FILTER_PRESETS.map((f) => {
              const active = c.filterId === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdate({ filterId: f.id })}
                  className="flex shrink-0 flex-col items-center gap-1.5"
                >
                  <span
                    className={`relative block h-14 w-14 overflow-hidden rounded-2xl transition ${
                      active ? "ring-[3px] ring-sea-500 ring-offset-2" : "ring-1 ring-sea-200"
                    }`}
                  >
                    {photos[0] && (
                      <img
                        src={photos[0].shot.dataUrl}
                        alt=""
                        className="h-full w-full object-cover"
                        style={{ filter: FILTER_MAP[f.id]?.cssFilter ?? "none" }}
                      />
                    )}
                  </span>
                  <span className={`text-[11px] font-semibold ${active ? "text-sea-600" : "text-ink-soft"}`}>{f.name}</span>
                </button>
              );
            })}
          </div>
        </Section>
      </aside>

      {/* ── Actions (sticky on phones) ── */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-sea-200/70 bg-sea-50/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:static lg:col-start-2 lg:rounded-[28px] lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <div className="mx-auto flex max-w-xl gap-2.5 lg:max-w-none">
          <button
            type="button"
            disabled={!previewUrl || busy !== null}
            onClick={download}
            className="inline-flex h-13 min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sea-400 to-sea-500 px-4 text-base font-semibold text-white shadow-lg shadow-sea-500/30 transition hover:brightness-105 active:scale-[0.99] disabled:opacity-50"
          >
            {done === "download" ? <CheckIcon className="h-5 w-5" /> : <DownloadIcon className="h-5 w-5" />}
            {done === "download" ? "Tersimpan!" : busy === "download" ? "Menyiapkan…" : "Download"}
          </button>
          {canShare && (
            <button
              type="button"
              disabled={!previewUrl || busy !== null}
              onClick={share}
              className="inline-flex h-13 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-white px-4 text-sm font-semibold text-ink ring-1 ring-sea-200 transition hover:ring-sea-400 disabled:opacity-50"
            >
              {done === "share" ? <CheckIcon className="h-4 w-4" /> : <ShareGlyph />}
              Bagikan
            </button>
          )}
          <button
            type="button"
            disabled={!previewUrl || busy !== null}
            onClick={saveDraft}
            aria-label="Simpan draft"
            title="Simpan draft"
            className="inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-white text-ink ring-1 ring-sea-200 transition hover:ring-sea-400 disabled:opacity-50"
          >
            {done === "draft" ? <CheckIcon className="h-5 w-5 text-sea-500" /> : <GalleryIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {cropIdx !== null && photos[cropIdx] && (
        <PhotoCropEditor
          key={photos[cropIdx].shot.id}
          shot={photos[cropIdx].shot}
          shotNumber={cropIdx + 1}
          aspect={template.look === "instagram" && cropIdx === coverIdx ? 9 / 16 : 3 / 4}
          initial={c.photoCrops[photos[cropIdx].shot.id]}
          filterCss={FILTER_MAP[c.filterId]?.cssFilter ?? "none"}
          onClose={() => setCropIdx(null)}
          onSave={(crop) => {
            const id = photos[cropIdx].shot.id;
            const next = { ...c.photoCrops };
            if (crop.zoom === 1 && crop.x === 0 && crop.y === 0 && crop.rot === 0) delete next[id];
            else next[id] = crop;
            onUpdate({ photoCrops: next });
            setCropIdx(null);
          }}
        />
      )}
    </div>
  );
}

function Section({ num, title, hint, children }: { num: number; title: string; hint?: string; children: ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sea-500 text-xs font-bold text-white">{num}</span>
        <h2 className="font-display text-lg text-ink">{title}</h2>
      </div>
      {hint && <p className="-mt-1 mb-3 text-xs text-ink-soft">{hint}</p>}
      {children}
    </section>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold text-ink-soft">
        {label}
      </label>
      {children}
    </div>
  );
}

function ActionChip({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ink ring-1 ring-sea-200 transition hover:text-sea-600 hover:ring-sea-400"
    >
      {children}
    </button>
  );
}

function ShareGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
      <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </svg>
  );
}
