"use client";

import { CameraIcon, DownloadIcon, FrameIcon, GridIcon, XIcon } from "@/components/ui/icons";

interface HowToGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    icon: GridIcon,
    title: "Pilih jumlah foto",
    body: "Mau 4 foto, 3 foto, kotak 2×2, atau 1 foto polaroid? Pilih di bagian atas kamera.",
  },
  {
    icon: CameraIcon,
    title: "Tekan “Mulai foto”",
    body: "Kamera menghitung mundur 3… 2… 1… lalu jepret sendiri sampai semua foto terisi. Siapkan gaya terbaikmu!",
  },
  {
    icon: FrameIcon,
    title: "Pilih frame karakter",
    body: "Ada frame Genshin, Haikyu!!, Spy×Family, dan banyak lagi. Mau lebih seru? Pilih “Poster” untuk menggabungkan 2 strip dalam satu poster bertema.",
  },
  {
    icon: DownloadIcon,
    title: "Hias & download",
    body: "Tekan “Coret & Stiker” buat corat-coret dan tempel stiker lucu, atau “Atur foto” buat geser & zoom fotonya. Lalu tekan “Download”, gratis tanpa daftar akun.",
  },
];

export function HowToGuide({ isOpen, onClose }: HowToGuideProps) {
  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 flex items-end justify-center bg-ink/25 p-0 backdrop-blur-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:items-center sm:p-6 ${
        isOpen ? "visible opacity-100" : "invisible pointer-events-none opacity-0"
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="howto-title"
    >
      <div
        className={`glass-card max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[32px] p-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:rounded-[32px] sm:p-6 ${
          isOpen ? "translate-y-0 scale-100 opacity-100" : "translate-y-6 scale-95 opacity-0"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-soft">
              Cara pakai
            </p>
            <h2 id="howto-title" className="mt-1 font-display text-2xl text-ink">
              Foto lucu dalam 4 langkah
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ink-soft shadow-sm transition hover:text-ink"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <ol className="mt-5 space-y-3">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <li key={step.title} className="flex gap-3 rounded-2xl bg-white/80 p-3.5 ring-1 ring-sea-200">
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sea-100 text-ink">
                  <Icon className="h-5 w-5" />
                  <span className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-sea-500 text-[11px] font-bold text-white">
                    {idx + 1}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">{step.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{step.body}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-4 rounded-2xl bg-sea-100 px-4 py-3 text-xs leading-relaxed text-ink-soft">
          🔒 Fotomu cuma diolah di HP/laptop kamu sendiri dan{" "}
          <b className="text-ink">tidak pernah disimpan di mana pun</b>. Nggak punya kamera? Pakai
          tombol <b className="text-ink">Upload</b> untuk memilih foto dari galeri.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 h-12 w-full rounded-2xl bg-sea-500 text-base font-semibold text-white shadow-lg shadow-sea-500/25 transition hover:bg-sea-600"
        >
          Oke, mulai foto!
        </button>
      </div>
    </div>
  );
}
