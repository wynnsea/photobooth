"use client";

import { WynnseaLogo } from "@/components/ui/wynnsea-logo";
import {
  CameraIcon,
  GalleryIcon,
  SparklesIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from "@/components/ui/icons";
import type { AppMode, BoothStage } from "../types/photobooth";

interface HeaderBarProps {
  mode: AppMode;
  stage: BoothStage;
  onHome: () => void;
  canCustomize: boolean;
  /** Template mode: a template has been picked. */
  canUpload?: boolean;
  soundEnabled: boolean;
  savedCount: number;
  onChangeStage: (stage: BoothStage) => void;
  onToggleSound: () => void;
  onOpenGallery: () => void;
  onOpenHelp: () => void;
}

type Step = { id: BoothStage; label: string; short: string };

const STEPS: Record<Exclude<AppMode, "home">, Step[]> = {
  photobooth: [
    { id: "capture", label: "Ambil foto", short: "Foto" },
    { id: "customize", label: "Pilih frame & download", short: "Frame" },
  ],
  template: [
    { id: "templates", label: "Pilih template", short: "Template" },
    { id: "upload", label: "Upload foto", short: "Upload" },
    { id: "customize", label: "Edit & download", short: "Edit" },
  ],
};

export function HeaderBar({
  mode,
  stage,
  onHome,
  canCustomize,
  canUpload = true,
  soundEnabled,
  savedCount,
  onChangeStage,
  onToggleSound,
  onOpenGallery,
  onOpenHelp,
}: HeaderBarProps) {
  return (
    <header className="relative z-30 shrink-0">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-1.5 px-3 sm:h-16 sm:gap-3 sm:px-6">
        {/* Brand + current mode */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
        <button
          type="button"
          onClick={onHome}
          aria-label="Kembali ke menu awal"
          title="Menu awal"
          className="flex shrink-0 items-center gap-2 rounded-xl sm:gap-3"
        >
          <WynnseaLogo className="h-8 w-auto text-ink sm:h-10" />
        </button>
        {mode !== "home" && (
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold sm:px-2.5 sm:text-xs ${
              mode === "template"
                ? "bg-gradient-to-r from-sea-400 to-sea-500 text-white shadow-md shadow-sea-500/25"
                : "bg-white/80 text-ink ring-1 ring-sea-200"
            }`}
          >
            {mode === "template" ? <SparklesIcon className="h-3.5 w-3.5" /> : <CameraIcon className="h-3.5 w-3.5" />}
            {mode === "template" ? "Template" : "Photobooth"}
          </span>
        )}
        </div>

        {/* Step indicator */}
        {mode !== "home" && (
        <nav aria-label="Langkah" className="glass-card hidden min-w-0 items-center gap-1 rounded-full p-1 sm:flex">
          {STEPS[mode].map((step, idx) => {
            const active = stage === step.id;
            const disabled = (step.id === "customize" && !canCustomize) || (step.id === "upload" && !canUpload);
            return (
              <button
                key={step.id}
                type="button"
                disabled={disabled}
                onClick={() => onChangeStage(step.id)}
                aria-current={active ? "step" : undefined}
                title={disabled ? "Ambil foto dulu ya" : step.label}
                className={`flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2.5 text-xs font-semibold transition-all sm:gap-2 sm:py-1.5 sm:pl-1.5 sm:pr-3.5 sm:text-sm ${
                  active
                    ? "bg-sea-500 text-white shadow-md shadow-sea-500/25"
                    : disabled
                      ? "cursor-not-allowed text-ink-faint"
                      : "text-ink-soft hover:bg-sea-100 hover:text-ink"
                }`}
              >
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] sm:h-6 sm:w-6 sm:text-xs ${
                    active ? "bg-white text-sea-500" : "bg-sea-100 text-ink-soft"
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="hidden whitespace-nowrap lg:inline">{step.label}</span>
                <span className="whitespace-nowrap lg:hidden">{step.short}</span>
              </button>
            );
          })}
        </nav>
        )}

        {/* Right controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenHelp}
            aria-label="Cara pakai"
            title="Cara pakai"
            className="glass-card flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-ink transition hover:text-sea-400 sm:h-10 sm:w-10"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sea-500 text-[11px] font-bold text-white">
              ?
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? "Matikan suara jepret" : "Nyalakan suara jepret"}
            aria-label={soundEnabled ? "Matikan suara jepret" : "Nyalakan suara jepret"}
            className={`glass-card hidden h-10 w-10 items-center justify-center rounded-full text-ink-soft transition hover:text-ink ${
              mode === "photobooth" ? "sm:flex" : ""
            }`}
          >
            {soundEnabled ? (
              <VolumeOnIcon className="h-4 w-4" />
            ) : (
              <VolumeOffIcon className="h-4 w-4 text-ink-faint" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenGallery}
            aria-label={`Draft tersimpan (${savedCount})`}
            title="Draft tersimpan"
            className="glass-card flex h-9 items-center gap-1.5 rounded-full pl-2.5 pr-1 text-xs font-semibold text-ink transition hover:text-sea-400 sm:h-10 sm:gap-2 sm:pl-3 sm:pr-1.5 sm:text-sm"
          >
            <GalleryIcon className="h-4 w-4" />
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-sea-100 px-1.5 text-xs font-bold text-ink sm:h-7 sm:min-w-7 sm:px-2">
              {savedCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
