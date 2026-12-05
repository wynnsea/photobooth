"use client";

import { WynnseaLogo } from "@/components/ui/wynnsea-logo";
import {
  CameraIcon,
  GalleryIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from "@/components/ui/icons";

interface HeaderBarProps {
  soundEnabled: boolean;
  savedCount: number;
  onToggleSound: () => void;
  onOpenGallery: () => void;
  onOpenHelp: () => void;
}

/** Logo on the left, help / sound / drafts on the right.
 *  No step bar: each screen has its own back & next buttons. */
export function HeaderBar({
  soundEnabled,
  savedCount,
  onToggleSound,
  onOpenGallery,
  onOpenHelp,
}: HeaderBarProps) {
  return (
    <header className="relative z-30 shrink-0">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-1.5 px-3 sm:h-16 sm:gap-3 sm:px-6">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <WynnseaLogo className="h-8 w-auto shrink-0 text-ink sm:h-10" />
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/80 px-2 py-1 text-[11px] font-bold text-ink ring-1 ring-sea-200 sm:px-2.5 sm:text-xs">
            <CameraIcon className="h-3.5 w-3.5" />
            Photobooth
          </span>
        </div>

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
