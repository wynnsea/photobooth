"use client";

import { useEffect } from "react";
import { DownloadIcon, ShieldCheckIcon, SparklesIcon, XIcon } from "@/components/ui/icons";

interface PrivacyNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ITEMS = [
  {
    icon: ShieldCheckIcon,
    title: "Cuma diproses di perangkat kamu",
    body: "Semua foto langsung diolah di browser HP atau laptop kamu sendiri, jadi tidak pernah dikirim ke mana pun.",
  },
  {
    icon: SparklesIcon,
    title: "Tidak disimpan di mana-mana",
    body: "Fotomu tidak masuk ke penyimpanan online mana pun. Orang lain maupun pembuat web ini tidak bisa melihat atau mengambil fotomu.",
  },
  {
    icon: DownloadIcon,
    title: "Ingat download sebelum keluar",
    body: "Karena tidak disimpan di mana pun, fotomu otomatis hilang kalau halaman ini ditutup atau dimuat ulang. Jadi langsung download hasil yang kamu suka ya!",
  },
];

export function PrivacyNoticeModal({ isOpen, onClose }: PrivacyNoticeModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 flex items-end justify-center bg-ink/25 p-0 backdrop-blur-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:items-center sm:p-6 ${
        isOpen ? "visible opacity-100" : "invisible pointer-events-none opacity-0"
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-notice-title"
    >
      <div
        className={`glass-card max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[32px] p-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:rounded-[32px] sm:p-6 ${
          isOpen ? "translate-y-0 scale-100 opacity-100" : "translate-y-6 scale-95 opacity-0"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
              <ShieldCheckIcon className="h-3.5 w-3.5 text-emerald-600" />
              Privasi terjaga
            </span>
            <h2 id="privacy-notice-title" className="mt-2.5 font-display text-2xl text-ink">
              Tenang, fotomu 100% aman &amp; pribadi
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-sm">
              Sebelum mulai foto, ada info singkat biar kamu makin tenang:
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pemberitahuan privasi"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ink-soft shadow-sm transition hover:text-ink"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <ul className="mt-4 space-y-3">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.title}
                className="flex gap-3 rounded-2xl bg-white/85 p-3.5 ring-1 ring-sea-200"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sea-100 text-sea-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
                    {item.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 h-12 w-full rounded-2xl bg-sea-500 text-base font-semibold text-white shadow-lg shadow-sea-500/25 transition hover:bg-sea-600 active:scale-[0.99]"
        >
          Mengerti, mulai foto!
        </button>
      </div>
    </div>
  );
}
