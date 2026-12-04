"use client";

import { WynnseaLogo } from "@/components/ui/wynnsea-logo";

/**
 * First-load splash. Rendered in the server HTML, so it shows instantly while
 * the app's JavaScript and fonts load; fades out once `done` flips.
 */
export function Preloader({ done }: { done: boolean }) {
  return (
    <div
      aria-hidden={done}
      role="status"
      aria-label="Memuat Wynnsea Photobooth"
      className={`booth-backdrop fixed inset-0 z-[60] flex flex-col items-center justify-center gap-6 transition-[opacity,visibility] duration-500 ease-out ${
        done ? "invisible opacity-0" : "visible opacity-100"
      }`}
    >
      <div className="relative flex h-28 w-28 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-sea-300/30 [animation-duration:1.8s]" />
        <span className="absolute inset-2 rounded-full bg-white shadow-xl shadow-sea-500/20" />
        <WynnseaLogo className="relative h-10 w-auto text-ink" />
      </div>
      <div className="flex items-end gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="preloader-bar w-1.5 rounded-full bg-sea-500"
            style={{ animationDelay: `${i * 110}ms` }}
          />
        ))}
      </div>
      <p className="text-sm font-semibold text-ink-soft">Menyiapkan studio…</p>
    </div>
  );
}
