/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  CameraIcon,
  CheckIcon,
  DownloadIcon,
  GalleryIcon,
  SparklesIcon,
  XIcon,
} from "@/components/ui/icons";
import { downloadCanvasAsPng } from "../lib/canvas-renderer";
import {
  MOCKUP_SCENES,
  renderMockup,
  type MockupSceneId,
} from "../lib/mockup-renderer";

interface DownloadModalProps {
  open: boolean;
  outputLabel: string;
  slug: string;
  getFinalCanvas: () => Promise<HTMLCanvasElement>;
  onSaveDataUrl: (dataUrl: string) => Promise<void>;
  onClose: () => void;
}

export function DownloadModal({
  open,
  outputLabel,
  slug,
  getFinalCanvas,
  onSaveDataUrl,
  onClose,
}: DownloadModalProps) {
  const [sceneId, setSceneId] = useState<MockupSceneId>("original");
  const [doubleCopy, setDoubleCopy] = useState(true);
  const [naturalCamera, setNaturalCamera] = useState(true);
  const [sourceAspect, setSourceAspect] = useState(1);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [saved, setSaved] = useState(false);

  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  // Close with Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  // Reset cached source & render whenever modal opens or mockup options change
  useEffect(() => {
    if (!open) {
      sourceCanvasRef.current = null;
      return;
    }

    let cancelled = false;
    const renderCurrent = async () => {
      setIsRendering(true);
      try {
        const src = sourceCanvasRef.current ?? (await getFinalCanvas());
        if (cancelled) return;
        sourceCanvasRef.current = src;
        setSourceAspect(src.width / src.height);

        const out = await renderMockup(src, {
          sceneId,
          doubleCopy,
          naturalCamera,
        });
        if (cancelled) return;
        renderedCanvasRef.current = out;
        setPreviewUrl(out.toDataURL("image/png"));
      } finally {
        if (!cancelled) setIsRendering(false);
      }
    };

    void renderCurrent();
    return () => {
      cancelled = true;
    };
  }, [open, sceneId, doubleCopy, naturalCamera, getFinalCanvas]);

  if (!open) return null;

  const activeScene =
    MOCKUP_SCENES.find((s) => s.id === sceneId) ?? MOCKUP_SCENES[0];
  const isNarrowStrip = sourceAspect < 0.65;
  const isSceneMode = sceneId !== "original";

  const handleDownload = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      const src = sourceCanvasRef.current ?? (await getFinalCanvas());
      const out =
        renderedCanvasRef.current ??
        (await renderMockup(src, { sceneId, doubleCopy, naturalCamera }));
      const suffix = sceneId === "original" ? "" : `-${sceneId}`;
      await downloadCanvasAsPng(out, `wynnsea-${slug}${suffix}-${Date.now()}.png`);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSaveDraft = async () => {
    const url = previewUrl ?? renderedCanvasRef.current?.toDataURL("image/png");
    if (!url) return;
    await onSaveDataUrl(url);
    setSaved(true);
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => setSaved(false), 2000);
  };

  // Portal to <body>: an ancestor with transform/backdrop-filter would otherwise
  // trap this fixed overlay inside the page column (seen on phones).
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 backdrop-blur-md sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
    >
      <div
        className="animate-pop-in glass-card relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-y-auto overscroll-contain rounded-[28px] bg-white/95 shadow-2xl lg:grid lg:grid-cols-12 lg:overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Preview Stage */}
        <div className="relative flex min-h-[240px] shrink-0 flex-col items-center justify-center bg-gradient-to-br from-sea-50 via-white to-sea-200/60 p-4 sm:min-h-[380px] sm:p-6 lg:col-span-6 lg:min-h-0">
          <div className="mb-3 flex w-full items-center justify-between gap-2">
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink shadow-sm ring-1 ring-sea-100">
              <CameraIcon className="h-3.5 w-3.5 text-sea-500" />
              {activeScene.id === "original"
                ? `Hasil Asli (${outputLabel})`
                : `Preview Cetak · ${activeScene.name}`}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal download"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink-soft shadow-sm ring-1 ring-sea-100 transition hover:text-ink lg:hidden"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
            {previewUrl ? (
              <img
                key={sceneId}
                src={previewUrl}
                alt={`Preview ${activeScene.name}`}
                className={`animate-panel-in max-h-[38dvh] max-w-full rounded-2xl object-contain shadow-[0_24px_60px_-14px_rgba(15,23,42,0.38)] transition-opacity duration-200 lg:max-h-[72dvh] ${
                  isRendering ? "opacity-60" : "opacity-100"
                }`}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 py-12 text-xs font-medium text-ink-soft">
                <SparklesIcon className="h-6 w-6 animate-pulse text-sea-400" />
                <span>Menyiapkan hasil cetak…</span>
              </div>
            )}

            {isRendering && previewUrl && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/75 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur">
                  <SparklesIcon className="h-3.5 w-3.5 animate-spin" />
                  Menyusun scene…
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Scene Controls & Actions */}
        <div className="flex flex-col justify-between gap-4 px-4 pt-4 sm:px-6 sm:pt-6 lg:col-span-6 lg:min-h-0 lg:overflow-y-auto lg:pb-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="download-modal-title"
                  className="font-display text-lg font-medium text-ink sm:text-xl"
                >
                  Download & Preview Cetak
                </h2>
                <p className="mt-0.5 text-xs text-ink-soft">
                  Simpan file PNG asli atau lihat preview seakan dicetak lalu difoto di saku jeans.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup modal download"
                className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sea-50 text-ink-soft transition hover:bg-sea-100 hover:text-ink lg:flex"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold text-ink-soft">
                Pilih tampilan
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {MOCKUP_SCENES.map((scene) => {
                  const active = sceneId === scene.id;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => setSceneId(scene.id)}
                      className={`group flex flex-col items-center gap-1.5 rounded-2xl border p-2 text-center transition ${
                        active
                          ? "border-sea-500 bg-sea-50/90 ring-2 ring-sea-200"
                          : "border-sea-100 bg-white hover:border-sea-300"
                      }`}
                    >
                      <div className="relative h-16 w-full overflow-hidden rounded-xl bg-sea-100 ring-1 ring-black/5">
                        {scene.thumbSrc ? (
                          <img
                            src={scene.thumbSrc}
                            alt=""
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sea-400 to-sea-600 text-white">
                            <SparklesIcon className="h-5 w-5" />
                          </div>
                        )}
                        {active && (
                          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-sea-500 text-white shadow">
                            <CheckIcon className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </div>
                      <div className="w-full min-w-0">
                        <p className="truncate text-xs font-semibold text-ink">
                          {scene.name}
                        </p>
                        <p className="truncate text-[10px] leading-tight text-ink-soft">
                          {scene.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scene realism options */}
            <div
              aria-hidden={!isSceneMode}
              className={`grid transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isSceneMode
                  ? "visible grid-rows-[1fr] opacity-100"
                  : "pointer-events-none invisible grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="space-y-3 rounded-2xl border border-sea-100 bg-sea-50/60 p-3">
                  {activeScene.supportsDouble && isNarrowStrip && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-ink">
                        Jumlah cetakan
                      </span>
                      <div className="flex rounded-full bg-sea-100 p-1">
                        {[
                          { val: false, label: "1 Lembar" },
                          { val: true, label: "2 Tumpuk" },
                        ].map((opt) => (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => setDoubleCopy(opt.val)}
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                              doubleCopy === opt.val
                                ? "bg-white text-ink shadow-sm"
                                : "text-ink-soft"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-ink">Efek kamera natural</p>
                      <p className="text-[10px] text-ink-soft">
                        Pantulan kertas glossy, pencahayaan & grain sensor
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={naturalCamera}
                      aria-label="Efek kamera natural"
                      onClick={() => setNaturalCamera((v) => !v)}
                      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                        naturalCamera ? "bg-sea-500" : "bg-sea-200"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                          naturalCamera ? "left-6" : "left-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="sticky bottom-0 -mx-4 flex items-center gap-2 border-t border-sea-100 bg-white/95 px-4 pb-4 pt-3 sm:-mx-6 sm:px-6 sm:pb-6 lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-0">
            <button
              type="button"
              disabled={!previewUrl || isRendering || isDownloading}
              onClick={() => void handleDownload()}
              className="inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-sea-500 px-5 text-sm font-semibold text-white shadow-lg shadow-sea-500/30 transition hover:bg-sea-600 active:scale-[0.99] disabled:opacity-45 sm:text-base"
            >
              <DownloadIcon className="h-5 w-5 shrink-0" />
              <span>
                {isDownloading
                  ? "Menyimpan..."
                  : sceneId === "original"
                    ? `Download `
                    : `Download`}
              </span>
            </button>

            <button
              type="button"
              disabled={!previewUrl || isRendering}
              onClick={() => void handleSaveDraft()}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-sea-200 bg-white px-4 text-sm font-semibold text-ink shadow-sm transition hover:border-sea-400 hover:bg-sea-50 disabled:opacity-45"
            >
              {saved ? (
                <CheckIcon className="h-4 w-4 text-emerald-500" />
              ) : (
                <GalleryIcon className="h-4 w-4" />
              )}
              <span>{saved ? "Tersimpan!" : "Simpan draft"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
