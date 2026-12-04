"use client";

import { ArrowRightIcon, CameraIcon, SparklesIcon, UploadIcon } from "@/components/ui/icons";
import { TEMPLATES, templateThumb } from "../lib/template-catalog";
import { StoryMiniArt } from "./StoryMiniArt";

const PREVIEW_IDS = ["poster:phone-album", "poster:cute-pink", "poster:recap-pop"];

interface ModeChooserProps {
  onPick: (mode: "photobooth" | "template") => void;
}

/** First screen: take photos with the camera, or drop photos into a ready-made template. */
export function ModeChooser({ onPick }: ModeChooserProps) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col justify-center gap-6 py-4 sm:gap-8 sm:py-8">
      <div className="text-center">
        <h1 className="font-display text-3xl text-ink sm:text-4xl">Mau bikin apa hari ini?</h1>
        <p className="mt-2 text-sm text-ink-soft sm:text-base">Pilih salah satu, nanti bisa ganti kapan aja.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        <ModeCard
          title="Photobooth"
          body="Foto langsung pakai kamera, lalu pilih frame & download."
          icon={<CameraIcon className="h-6 w-6" />}
          onClick={() => onPick("photobooth")}
          art={
            <div className="flex h-full items-center justify-center gap-2">
              {[-6, 4].map((rot, i) => (
                <div
                  key={i}
                  className="flex w-14 flex-col gap-1 rounded-md bg-white p-1 shadow-lg"
                  style={{ transform: `rotate(${rot}deg)` }}
                >
                  {[0, 1, 2, 3].map((k) => (
                    <span key={k} className="h-9 rounded-[3px] bg-gradient-to-br from-sea-200 to-sea-400" />
                  ))}
                </div>
              ))}
            </div>
          }
        />
        <ModeCard
          title="Template"
          body="Pilih desain siap pakai (UI HP, recap, scrapbook, kartun imut), lalu upload fotomu."
          icon={<UploadIcon className="h-6 w-6" />}
          badge="BARU"
          onClick={() => onPick("template")}
          tone="template"
          art={
            <div className="flex h-full items-center justify-center">
              {PREVIEW_IDS.map((id, i) => {
                const t = TEMPLATES.find((x) => x.id === id);
                if (!t) return null;
                return (
                  <span
                    key={id}
                    className="relative -mx-2 block aspect-[3/4] w-[5.5rem] overflow-hidden rounded-xl shadow-lg ring-2 ring-white sm:w-24"
                    style={{
                      background: t.swatch,
                      transform: `rotate(${(i - 1) * 8}deg) translateY(${i === 1 ? -6 : 4}px)`,
                      zIndex: i === 1 ? 2 : 1,
                    }}
                  >
                    <StoryMiniArt look={t.look} ink={t.ink} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={templateThumb(t)}
                      alt=""
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </span>
                );
              })}
            </div>
          }
        />
      </div>
    </div>
  );
}

function ModeCard({
  title,
  body,
  icon,
  art,
  badge,
  tone = "sea",
  onClick,
}: {
  title: string;
  body: string;
  icon: React.ReactNode;
  art: React.ReactNode;
  badge?: string;
  /** Template card previews the warm Template-mode palette. */
  tone?: "sea" | "template";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="glass-card group flex flex-col overflow-hidden rounded-[28px] text-left transition hover:-translate-y-1 hover:shadow-xl hover:shadow-sea-500/15 active:scale-[0.99]"
    >
      <div
        className={`relative h-40 overflow-hidden sm:h-48 ${
          tone === "template"
            ? "bg-gradient-to-br from-[#FFE3D6] via-[#FDEAE9] to-[#F6A9BD]"
            : "bg-gradient-to-br from-sea-50 via-white to-sea-200/70"
        }`}
      >
        {art}
        {badge && (
          <span
            className={`absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${
              tone === "template" ? "bg-[#A8325F]" : "bg-sea-500"
            }`}
          >
            <SparklesIcon className="h-3 w-3" /> {badge}
          </span>
        )}
      </div>
      <div className="flex items-center gap-3 p-4 sm:p-5">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md ${
            tone === "template" ? "bg-gradient-to-br from-[#E0628F] to-[#A8325F] shadow-[#A8325F]/25" : "bg-sea-500 shadow-sea-500/25"
          }`}
        >
          {icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-xl text-ink">{title}</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft sm:text-sm">{body}</span>
        </span>
        <ArrowRightIcon className="h-5 w-5 shrink-0 text-ink-soft transition group-hover:translate-x-1 group-hover:text-sea-500" />
      </div>
    </button>
  );
}
