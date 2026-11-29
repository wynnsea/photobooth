"use client";

import {
  CameraIcon,
  GalleryIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from "@/components/ui/icons";
import type { BoothStage } from "../types/photobooth";

interface HeaderBarProps {
  stage: BoothStage;
  canCustomize: boolean;
  soundEnabled: boolean;
  savedCount: number;
  onChangeStage: (stage: BoothStage) => void;
  onToggleSound: () => void;
  onOpenGallery: () => void;
  onOpenHelp: () => void;
}

const STEPS: { id: BoothStage; label: string; short: string }[] = [
  { id: "capture", label: "Ambil foto", short: "Foto" },
  { id: "customize", label: "Pilih frame & download", short: "Frame" },
];

export function HeaderBar({
  stage,
  canCustomize,
  soundEnabled,
  savedCount,
  onChangeStage,
  onToggleSound,
  onOpenGallery,
  onOpenHelp,
}: HeaderBarProps) {
  return (
    <header className="relative z-30 shrink-0">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sea-500 text-white shadow-lg shadow-sea-500/25">
            <CameraIcon className="h-5 w-5" />
          </div>
          <div className="hidden leading-none sm:block">
            <span className="font-display text-lg text-ink">KROMA</span>
            <p className="mt-0.5 text-[11px] font-medium text-ink-soft">
              photobooth by WYNNSEA <span className="font-jp">写真</span>
            </p>
          </div>
        </div>

        {/* Step indicator */}
        <nav aria-label="Langkah" className="glass-card flex items-center gap-1 rounded-full p-1">
          {STEPS.map((step, idx) => {
            const active = stage === step.id;
            const disabled = step.id === "customize" && !canCustomize;
            return (
              <button
                key={step.id}
                type="button"
                disabled={disabled}
                onClick={() => onChangeStage(step.id)}
                aria-current={active ? "step" : undefined}
                title={disabled ? "Ambil foto dulu ya" : step.label}
                className={`flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 text-sm font-semibold transition-all ${
                  active
                    ? "bg-sea-500 text-white shadow-md shadow-sea-500/25"
                    : disabled
                      ? "cursor-not-allowed text-ink-faint"
                      : "text-ink-soft hover:bg-sea-100 hover:text-ink"
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                    active ? "bg-white text-sea-500" : "bg-sea-100 text-ink-soft"
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="hidden md:inline">{step.label}</span>
                <span className="md:hidden">{step.short}</span>
              </button>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenHelp}
            className="glass-card flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink transition hover:text-sea-400"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sea-500 text-[11px] font-bold text-white">
              ?
            </span>
            <span className="hidden lg:inline">Cara pakai</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? "Matikan suara jepret" : "Nyalakan suara jepret"}
            aria-label={soundEnabled ? "Matikan suara jepret" : "Nyalakan suara jepret"}
            className="glass-card hidden h-10 w-10 items-center justify-center rounded-full text-ink-soft transition hover:text-ink sm:flex"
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
            className="glass-card flex h-10 items-center gap-2 rounded-full pl-3 pr-1.5 text-sm font-semibold text-ink transition hover:text-sea-400"
          >
            <GalleryIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Galeri</span>
            <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-sea-100 px-2 text-xs font-bold text-ink">
              {savedCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
