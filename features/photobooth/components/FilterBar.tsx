"use client";

import { FILTER_PRESETS } from "../constants/filters";
import type { FilterId } from "../types/photobooth";

interface FilterBarProps {
  activeFilterId: FilterId;
  onSelectFilter: (id: FilterId) => void;
  /** Wrap onto multiple lines instead of scrolling horizontally. */
  wrap?: boolean;
}

export function FilterBar({
  activeFilterId,
  onSelectFilter,
  wrap = false,
}: FilterBarProps) {
  return (
    <div
      className={
        wrap
          ? "grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4"
          : "fade-x -mx-1 flex items-center gap-2 overflow-x-auto px-1 py-0.5"
      }
    >
      {FILTER_PRESETS.map((preset) => {
        const isActive = preset.id === activeFilterId;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelectFilter(preset.id)}
            className={`group flex shrink-0 items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-xs font-semibold transition-all ${
              isActive
                ? "border-blush-400 bg-blush-500 text-white shadow-md shadow-blush-500/25"
                : "border-blush-100 bg-white/80 text-ink-soft hover:border-blush-300 hover:text-ink"
            }`}
          >
            <span
              className={`h-6 w-6 shrink-0 rounded-full ring-2 transition-transform group-hover:scale-110 ${
                isActive ? "ring-white" : "ring-white/80"
              }`}
              style={{ background: preset.swatchGradient }}
            />
            <span className="truncate">{preset.name}</span>
          </button>
        );
      })}
    </div>
  );
}
