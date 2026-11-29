/* eslint-disable @next/next/no-img-element */
"use client";

import { DownloadIcon, GalleryIcon, TrashIcon, XIcon } from "@/components/ui/icons";
import type { SavedStripItem } from "../types/photobooth";

interface GalleryDrawerProps {
  isOpen: boolean;
  items: SavedStripItem[];
  onClose: () => void;
  onRemoveItem: (id: string) => void;
}

export function GalleryDrawer({
  isOpen,
  items,
  onClose,
  onRemoveItem,
}: GalleryDrawerProps) {
  const triggerDownload = (item: SavedStripItem) => {
    const link = document.createElement("a");
    link.href = item.dataUrl;
    link.download = `wynnsea-${item.layoutId}-${item.id.slice(0, 6)}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 flex justify-end bg-ink/20 backdrop-blur-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isOpen ? "visible opacity-100" : "invisible pointer-events-none opacity-0"
      }`}
      onClick={onClose}
    >
      <div
        className={`flex h-full w-full max-w-md flex-col bg-sea-50/95 shadow-2xl shadow-sea-500/20 backdrop-blur-xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:rounded-l-[32px] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between px-4 pb-3 pt-5 sm:px-5">
          <div>
            <h2 className="font-display text-xl font-medium text-ink">Draft kamu</h2>
            <p className="text-xs text-ink-soft">Hilang kalau halaman ditutup, jadi download yang kamu suka.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup draft"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink-soft shadow-sm transition hover:text-sea-600"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5 sm:px-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="animate-float-soft flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-sea-400 shadow-lg shadow-sea-500/15">
                <GalleryIcon className="h-7 w-7" />
              </div>
              <p className="mt-4 font-display text-lg font-medium text-ink">Masih kosong nih</p>
              <p className="mt-1 max-w-xs text-xs text-ink-soft">
                Setelah memilih frame, tekan &ldquo;Simpan draft&rdquo; supaya fotomu muncul di sini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="group flex flex-col rounded-3xl bg-white p-2 shadow-sm ring-1 ring-sea-100"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-2xl bg-sea-50">
                    <img
                      src={item.dataUrl}
                      alt={item.caption || "Photo strip tersimpan"}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-1 px-1">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ink">
                        {item.caption || "Wynnsea Strip"}
                      </p>
                      <p className="text-[10px] text-ink-faint">{item.createdAt}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => triggerDownload(item)}
                        title="Download PNG"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-sea-100 text-sea-600 transition hover:bg-sea-500 hover:text-white"
                      >
                        <DownloadIcon className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        title="Hapus"
                        className="flex h-7 w-7 items-center justify-center rounded-full text-ink-faint transition hover:bg-sea-50 hover:text-sea-600"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
