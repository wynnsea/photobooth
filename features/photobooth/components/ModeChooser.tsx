"use client";

import { ArrowRightIcon, CameraIcon, SparklesIcon, UploadIcon } from "@/components/ui/icons";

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
          body="Upload fotomu, pilih template siap pakai: poster musik, aesthetic, lucu, kartun."
          icon={<UploadIcon className="h-6 w-6" />}
          badge="BARU"
          onClick={() => onPick("template")}
          art={
            <div className="flex h-full items-center justify-center gap-2">
              <div className="h-32 w-20 -rotate-6 rounded-xl bg-[radial-gradient(circle_at_50%_30%,#2A5BA8,#0B1A33_60%)] p-1.5 shadow-lg">
                <span className="block h-12 rounded-md bg-white/85" />
                <span className="mt-1.5 block h-1 w-10 rounded bg-white/80" />
                <span className="mt-1 block h-1 w-6 rounded bg-white/50" />
              </div>
              <div className="h-32 w-20 rotate-3 rounded-xl border-2 border-black bg-[#FFE14D] p-1.5 shadow-[4px_4px_0_#111]">
                <span className="block h-10 border-2 border-black bg-white" />
                <span className="mt-1.5 block h-10 border-2 border-black bg-white" />
              </div>
              <div className="h-32 w-20 rotate-[-2deg] rounded-xl bg-[linear-gradient(135deg,#2B1055,#7597DE)] p-1.5 shadow-lg">
                <span className="block h-24 rounded-lg bg-white/30 ring-1 ring-white/60" />
              </div>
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
  onClick,
}: {
  title: string;
  body: string;
  icon: React.ReactNode;
  art: React.ReactNode;
  badge?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="glass-card group flex flex-col overflow-hidden rounded-[28px] text-left transition hover:-translate-y-1 hover:shadow-xl hover:shadow-sea-500/15 active:scale-[0.99]"
    >
      <div className="relative h-40 bg-gradient-to-br from-sea-50 via-white to-sea-200/70 sm:h-48">
        {art}
        {badge && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-sea-500 px-2 py-0.5 text-[10px] font-bold text-white">
            <SparklesIcon className="h-3 w-3" /> {badge}
          </span>
        )}
      </div>
      <div className="flex items-center gap-3 p-4 sm:p-5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sea-500 text-white shadow-md shadow-sea-500/25">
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
