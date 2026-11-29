"use client";

import {
  CameraIcon,
  GalleryIcon,
  SparklesIcon,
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
}

export function HeaderBar({
  stage,
  canCustomize,
  soundEnabled,
  savedCount,
  onChangeStage,
  onToggleSound,
  onOpenGallery,
}: HeaderBarProps) {
  return (
    <header className="relative z-30 shrink-0">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand mark */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-400 to-blush-600 shadow-lg shadow-blush-500/30">
            <CameraIcon className="h-5 w-5 text-white" />
            <span className="animate-float-soft absolute -right-1.5 -top-1.5 text-sm leading-none">
              🎀
            </span>
          </div>
          <div className="leading-none">
            <span className="font-display text-xl font-semibold tracking-tight text-ink">
              kroma<span className="text-blush-500">.</span>
            </span>
            <p className="mt-0.5 hidden text-[11px] font-medium text-ink-soft sm:block">
              cute photobooth ♡
            </p>
          </div>
        </div>

        {/* Stepper */}
        <nav
          aria-label="Photobooth steps"
          className="glass-card flex items-center gap-1 rounded-full p-1"
        >
          <button
            type="button"
            onClick={() => onChangeStage("capture")}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-display text-sm font-medium transition-all sm:px-4 ${
              stage === "capture"
                ? "bg-blush-500 text-white shadow-md shadow-blush-500/30"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            <CameraIcon className="h-4 w-4" />
            <span>Foto</span>
          </button>

          <button
            type="button"
            disabled={!canCustomize}
            onClick={() => onChangeStage("customize")}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-display text-sm font-medium transition-all sm:px-4 ${
              stage === "customize"
                ? "bg-blush-500 text-white shadow-md shadow-blush-500/30"
                : canCustomize
                  ? "text-ink-soft hover:text-ink"
                  : "cursor-not-allowed text-ink-faint"
            }`}
          >
            <SparklesIcon className="h-4 w-4" />
            <span>Hias</span>
          </button>
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? "Matikan suara shutter" : "Nyalakan suara shutter"}
            aria-label={soundEnabled ? "Matikan suara shutter" : "Nyalakan suara shutter"}
            className="glass-card flex h-10 w-10 items-center justify-center rounded-full text-ink-soft transition hover:text-blush-500"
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
            className="glass-card flex h-10 items-center gap-2 rounded-full pl-3 pr-1.5 font-display text-sm font-medium text-ink transition hover:text-blush-600"
          >
            <GalleryIcon className="h-4 w-4 text-blush-500" />
            <span className="hidden sm:inline">Galeri</span>
            <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-blush-100 px-2 text-xs font-semibold text-blush-600">
              {savedCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
