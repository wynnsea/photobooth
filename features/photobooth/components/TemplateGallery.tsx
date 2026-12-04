"use client";

import { useState } from "react";
import { CheckIcon } from "@/components/ui/icons";
import { TEMPLATES, TEMPLATE_CATEGORIES, type TemplateCategory, type TemplateDef } from "../lib/template-catalog";

interface TemplateGalleryProps {
  selectedId: string | null;
  onSelect: (template: TemplateDef) => void;
}

/** Template mode, step 1: browse ready-made designs by category. */
export function TemplateGallery({ selectedId, onSelect }: TemplateGalleryProps) {
  const [category, setCategory] = useState<TemplateCategory | "all">("all");
  const list = TEMPLATES.filter((t) => category === "all" || t.category === category);

  return (
    <div className="glass-card flex flex-col rounded-[28px] p-3 sm:rounded-[32px] sm:p-5 lg:h-full lg:min-h-0">
      <div className="flex shrink-0 flex-col gap-3 px-1">
        <div>
          <h1 className="font-display text-2xl text-ink">Pilih template</h1>
          <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">Setelah ini tinggal upload fotomu.</p>
        </div>
        <div className="fade-x -mx-2 flex gap-1.5 overflow-x-auto px-2 py-0.5" role="group" aria-label="Kategori template">
          {TEMPLATE_CATEGORIES.map((chip) => (
            <button
              key={chip.id}
              type="button"
              aria-pressed={category === chip.id}
              onClick={() => setCategory(chip.id)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                category === chip.id
                  ? "bg-sea-500 text-white shadow-sm"
                  : "bg-white text-ink-soft ring-1 ring-sea-100 hover:text-ink"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 min-h-0 flex-1 lg:overflow-y-auto">
        <div key={category} className="animate-panel-in grid grid-cols-2 gap-3 p-1 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {list.map((t) => (
            <TemplateCard key={t.id} template={t} active={selectedId === t.id} onClick={() => onSelect(t)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TemplateCard({ template: t, active, onClick }: { template: TemplateDef; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group overflow-hidden rounded-2xl bg-white text-left transition hover:-translate-y-0.5 hover:shadow-lg ${
        active ? "ring-[3px] ring-sea-500" : "ring-1 ring-sea-100 hover:ring-sea-300"
      }`}
    >
      <span className="relative block aspect-[3/4]" style={{ background: t.swatch }}>
        <TemplateArt look={t.look} />
        <span className="absolute bottom-1.5 left-1.5 flex gap-1">
          {t.isNew && (
            <span className="rounded-full bg-white/90 px-1.5 py-0.5 text-[9px] font-bold text-sea-600 shadow-sm">BARU</span>
          )}
          <span className="rounded-full bg-slate-900/70 px-1.5 py-0.5 text-[9px] font-bold text-white">{t.photoCount} foto</span>
        </span>
        {active && (
          <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-sea-500 text-white">
            <CheckIcon className="h-3 w-3" />
          </span>
        )}
      </span>
      <span className="block px-3 py-2.5">
        <span className="block truncate text-xs font-semibold text-ink sm:text-sm">{t.name}</span>
        <span className="block truncate text-[10px] text-ink-soft sm:text-xs">{t.description}</span>
      </span>
    </button>
  );
}

function TemplateArt({ look }: { look: TemplateDef["look"] }) {
  if (look === "music") {
    return (
      <span className="absolute inset-x-0 top-[18%] flex items-center justify-center gap-1">
        <span className="h-14 w-5 rounded-[3px] bg-white/25 [transform:perspective(60px)_rotateY(25deg)]" />
        <span className="flex h-20 w-14 flex-col gap-1 rounded-md bg-white/15 p-1 ring-1 ring-white/50">
          <span className="h-11 w-full rounded-[3px] bg-white/85" />
          <span className="h-1 w-8 rounded bg-white/85" />
          <span className="h-1 w-5 rounded bg-white/50" />
        </span>
        <span className="h-14 w-5 rounded-[3px] bg-white/25 [transform:perspective(60px)_rotateY(-25deg)]" />
      </span>
    );
  }
  if (look === "strips") {
    return (
      <span className="absolute inset-x-0 top-[22%] flex justify-center gap-2">
        <span className="h-24 w-7 -rotate-2 rounded-[3px] bg-white/90 shadow" />
        <span className="h-24 w-7 rotate-2 rounded-[3px] bg-white/90 shadow" />
      </span>
    );
  }
  return (
    <span className="absolute inset-0">
      <span className="absolute left-[18%] top-[14%] h-[30%] w-[38%] -rotate-3 rounded-[4px] bg-white/90 shadow" />
      <span className="absolute right-[14%] top-[34%] h-[26%] w-[34%] rotate-6 rounded-[4px] bg-white/90 shadow" />
      <span className="absolute bottom-[16%] left-[24%] h-[24%] w-[40%] rotate-2 rounded-[4px] bg-white/90 shadow" />
    </span>
  );
}
