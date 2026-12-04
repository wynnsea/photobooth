"use client";

import { useState } from "react";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/icons";
import {
  TEMPLATES,
  TEMPLATE_CATEGORIES,
  templateThumb,
  type TemplateCategory,
  type TemplateDef,
} from "../lib/template-catalog";
import { StoryMiniArt } from "./StoryMiniArt";

interface TemplateGalleryProps {
  selectedId: string | null;
  onSelect: (template: TemplateDef) => void;
}

const HERO_IDS = ["poster:cute-pink", "poster:phone-album", "poster:recap-pop"];

/** Template mode, step 1: a small "store" of ready-made designs. */
export function TemplateGallery({ selectedId, onSelect }: TemplateGalleryProps) {
  const [category, setCategory] = useState<TemplateCategory | "all">("all");
  const sections = TEMPLATE_CATEGORIES.filter((c) => c.id !== "all") as { id: TemplateCategory; label: string }[];
  const hero = HERO_IDS.map((id) => TEMPLATES.find((t) => t.id === id)).filter((t): t is TemplateDef => !!t);

  return (
    <div className="flex flex-col gap-4 pb-8 sm:gap-6 lg:h-full lg:overflow-y-auto lg:overscroll-contain [&>*]:shrink-0">
      {/* Hero */}
      <section className="relative flex items-center gap-3 overflow-hidden rounded-[28px] bg-gradient-to-br from-sea-500 via-sea-400 to-[#F49A7C] p-6 text-white shadow-lg shadow-sea-500/20 max-[359px]:p-5 sm:rounded-[32px] sm:p-10">
        <span aria-hidden="true" className="pointer-events-none absolute -left-10 -top-16 h-48 w-48 rounded-full bg-white/10" />
        <div className="relative min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/80 sm:text-xs">Template Studio</p>
          <h1 className="mt-1 font-display text-[22px] leading-tight min-[360px]:text-[26px] sm:text-4xl">Pilih desain, tinggal upload foto</h1>
          <p className="mt-2 max-w-md text-xs text-white/85 sm:text-sm">
            {TEMPLATES.length} template siap pakai. Fotomu cuma diproses di HP-mu.
          </p>
        </div>
        <div aria-hidden="true" className="relative h-28 w-24 shrink-0 sm:h-44 sm:w-52">
          {hero.map((t, i) => (
            <span
              key={t.id}
              className="absolute top-1/2 block aspect-[3/4] w-16 overflow-hidden rounded-xl shadow-xl ring-2 ring-white/80 sm:w-28"
              style={{
                background: t.swatch,
                left: `${i * 22}%`,
                transform: `translateY(-50%) rotate(${(i - 1) * 9}deg)`,
                zIndex: i === 1 ? 2 : 1,
              }}
            >
              <ThumbImage template={t} />
            </span>
          ))}
        </div>
      </section>

      {/* Category chips (stick to the top while scrolling) */}
      <div className="sticky -top-4 z-10 -mx-4 -mb-2 bg-sea-50/90 pb-0 pt-5 backdrop-blur-md sm:-top-5 sm:mx-0 sm:rounded-b-2xl sm:pt-6 lg:top-0 lg:pt-2">
        <div className="fade-x flex gap-2 overflow-x-auto px-4 pb-2.5 pt-0.5 sm:px-3" role="group" aria-label="Kategori template">
          {TEMPLATE_CATEGORIES.map((chip) => {
            const count = chip.id === "all" ? TEMPLATES.length : TEMPLATES.filter((t) => t.category === chip.id).length;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={category === chip.id}
                onClick={() => setCategory(chip.id)}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl py-2 pl-3.5 pr-2 text-xs font-semibold transition sm:text-sm ${
                  category === chip.id
                    ? "bg-gradient-to-r from-sea-400 to-sea-500 text-white shadow-md shadow-sea-500/30"
                    : "bg-white/90 text-ink-soft ring-1 ring-sea-200 hover:text-ink hover:ring-sea-300"
                }`}
              >
                {chip.label}
                <span
                  className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                    category === chip.id ? "bg-white/25 text-white" : "bg-sea-100 text-sea-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {category === "all" ? (
        <div key="all" className="animate-panel-in flex flex-col gap-8">
          {sections.map((sec) => {
            const items = TEMPLATES.filter((t) => t.category === sec.id);
            if (!items.length) return null;
            return (
              <section key={sec.id} aria-label={sec.label}>
                <div className="mb-3 flex items-end justify-between px-1">
                  <h2 className="font-display text-lg text-ink sm:text-xl">{sec.label}</h2>
                  <button
                    type="button"
                    onClick={() => setCategory(sec.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sea-500 hover:text-sea-600"
                  >
                    Lihat semua <ArrowRightIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:-mx-1 sm:scroll-px-1 sm:px-1">
                  {items.map((t) => (
                    <TemplateCard
                      key={t.id}
                      template={t}
                      active={selectedId === t.id}
                      onClick={() => onSelect(t)}
                      className="w-[40%] shrink-0 snap-start min-[480px]:w-40 sm:w-44"
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div key={category} className="animate-panel-in grid grid-cols-2 gap-x-4 gap-y-6 min-[560px]:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {TEMPLATES.filter((t) => t.category === category).map((t) => (
            <TemplateCard key={t.id} template={t} active={selectedId === t.id} onClick={() => onSelect(t)} />
          ))}
        </div>
      )}
    </div>
  );
}

function ThumbImage({ template }: { template: TemplateDef }) {
  return (
    <>
      <StoryMiniArt look={template.look} ink={template.ink} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={templateThumb(template)}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    </>
  );
}

function TemplateCard({
  template: t,
  active,
  onClick,
  className = "",
}: {
  template: TemplateDef;
  active: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button type="button" data-template-id={t.id} onClick={onClick} className={`group text-left ${className}`}>
      <span
        className={`relative block aspect-[3/4] overflow-hidden rounded-2xl shadow-sm transition group-hover:-translate-y-0.5 group-hover:shadow-lg group-active:scale-[0.98] ${
          active ? "ring-[3px] ring-sea-500" : "ring-1 ring-sea-200"
        }`}
        style={{ background: t.swatch }}
      >
        <ThumbImage template={t} />
        <span className="absolute bottom-1.5 left-1.5 rounded-full bg-slate-900/70 px-1.5 py-0.5 text-[9px] font-bold text-white">
          {t.photoCount} foto
        </span>
        {active && (
          <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-sea-500 text-white">
            <CheckIcon className="h-3 w-3" />
          </span>
        )}
      </span>
      <span className="mt-2 block truncate px-0.5 text-xs font-semibold text-ink sm:text-sm">{t.name}</span>
      <span className="block truncate px-0.5 text-[10px] text-ink-soft sm:text-xs">{t.description}</span>
    </button>
  );
}
