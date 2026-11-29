"use client";

import { useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import {
  CameraIcon,
  FlipIcon,
  GridIcon,
  RefreshIcon,
  SwitchCameraIcon,
  TimerIcon,
  UploadIcon,
  XIcon,
  } from "@/components/ui/icons";
import { FILTER_MAP } from "../constants/filters";
import { LAYOUT_TEMPLATES } from "../constants/layouts";
import type {
  CameraStatus,
  FilterId,
  LayoutId,
  LayoutTemplate,
  TimerOption,
} from "../types/photobooth";
import { FilterBar } from "./FilterBar";

interface CameraStageProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  errorMessage: string | null;
  deviceCount: number;
  isMirrored: boolean;
  timerSeconds: TimerOption;
  isCapturing: boolean;
  countdownValue: number | null;
  isFlashing: boolean;
  activeFilterId: FilterId;
  layout: LayoutTemplate;
  filledCount: number;
  isComplete: boolean;
  onSelectFilter: (id: FilterId) => void;
  onSelectLayout: (id: LayoutId) => void;
  onToggleMirror: () => void;
  onCycleTimer: () => void;
  onSwitchCamera: () => void;
  onRetryCamera: () => void;
  onStartCapture: () => void;
  onCancelCapture: () => void;
  onUploadFiles: (files: FileList) => void;
}

export function CameraStage({
  videoRef,
  cameraStatus,
  errorMessage,
  deviceCount,
  isMirrored,
  timerSeconds,
  isCapturing,
  countdownValue,
  isFlashing,
  activeFilterId,
  layout,
  filledCount,
  isComplete,
  onSelectFilter,
  onSelectLayout,
  onToggleMirror,
  onCycleTimer,
  onSwitchCamera,
  onRetryCamera,
  onStartCapture,
  onCancelCapture,
  onUploadFiles,
}: CameraStageProps) {
  const [showGrid, setShowGrid] = useState(false);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const activeFilter = FILTER_MAP[activeFilterId];
  const isReady = cameraStatus === "ready";

  const [ratioW, ratioH] = layout.aspectRatioLabel.split(":").map(Number);
  const ratio = ratioW && ratioH ? ratioW / ratioH : 4 / 3;

  return (
    <section className="flex flex-col gap-3 lg:h-full">
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onUploadFiles(e.target.files);
            e.target.value = "";
          }
        }}
      />

      {/* Step 1: how many photos */}
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2">
          <span className="hidden shrink-0 text-sm font-semibold text-ink-soft xl:inline">
            Jumlah foto:
          </span>
          <div className="glass-card fade-x flex min-w-0 items-center gap-1 overflow-x-auto rounded-full p-1">
            {LAYOUT_TEMPLATES.map((item) => {
              const active = item.id === layout.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isCapturing}
                  onClick={() => onSelectLayout(item.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                    active
                      ? "bg-sea-500 text-white shadow-md shadow-sea-500/25"
                      : "text-ink-soft hover:bg-sea-100 hover:text-ink"
                  } disabled:opacity-50`}
                >
                  <span>{item.name}</span>
                  <span
                    className={`rounded-full px-1.5 text-[11px] ${
                      active ? "bg-white/20" : "bg-sea-100"
                    }`}
                  >
                    {item.shotCount}×
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="hidden shrink-0 items-center gap-1.5 text-xs text-ink-soft md:flex">
          Tips: tekan
          <kbd className="rounded-md border border-sea-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-ink shadow-sm">
            Spasi
          </kbd>
          untuk mulai
        </p>
      </div>

      {/* Viewfinder card */}
      <div className="glass-card flex flex-col overflow-hidden rounded-[32px] p-2 lg:min-h-0 lg:flex-1">
        <div className="flex items-center justify-center lg:min-h-0 lg:flex-1 lg:[container-type:size]">
          <div
            className="relative mx-auto w-full max-w-[calc(56dvh*var(--r))] overflow-hidden rounded-[26px] bg-sea-100 lg:w-[min(100cqw,calc(100cqh*var(--r)))] lg:max-w-none"
            style={{ aspectRatio: ratio, ["--r" as string]: ratio }}
          >
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="h-full w-full object-cover transition-transform duration-300"
              style={{
                transform: isMirrored ? "scaleX(-1)" : "scaleX(1)",
                filter: activeFilter.cssFilter,
              }}
            />

            {activeFilter.overlayColor && isReady && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundColor: activeFilter.overlayColor,
                  mixBlendMode:
                    activeFilter.overlayBlend === "multiply"
                      ? "multiply"
                      : activeFilter.overlayBlend === "screen"
                        ? "screen"
                        : activeFilter.overlayBlend === "color"
                          ? "color"
                          : "soft-light",
                }}
              />
            )}

            {showGrid && isReady && (
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                {Array.from({ length: 9 }, (_, idx) => (
                  <div key={idx} className="border border-white/30" />
                ))}
              </div>
            )}

            {/* HUD */}
            <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 shadow-sm backdrop-blur-md">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isCapturing
                      ? "animate-pulse bg-sea-500"
                      : isReady
                        ? "bg-emerald-400"
                        : "bg-amber-400"
                  }`}
                />
                <span className="text-xs font-semibold text-ink">
                  {isCapturing
                    ? "Lagi foto..."
                    : isReady
                      ? "Live"
                      : cameraStatus === "requesting"
                        ? "Menyambung..."
                        : "Standby"}
                </span>
              </div>

              <div className="rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur-md">
                {filledCount}/{layout.shotCount} foto
              </div>
            </div>

            {countdownValue !== null && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-sea-500/10">
                <div
                  key={countdownValue}
                  className="animate-countdown-pop flex h-32 w-32 items-center justify-center rounded-full border-4 border-white bg-sea-500/85 font-display text-7xl font-semibold text-white shadow-2xl shadow-sea-500/40 backdrop-blur-md"
                >
                  {countdownValue}
                </div>
              </div>
            )}

            {isFlashing && (
              <div className="animate-shutter-flash pointer-events-none absolute inset-0 bg-white" />
            )}

            {!isReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-sea-50 via-white to-sea-300/60 p-6 text-center">
                {cameraStatus === "requesting" || cameraStatus === "idle" ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="animate-float-soft flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-sea-500 shadow-lg shadow-sea-500/20">
                      <CameraIcon className="h-8 w-8" />
                    </div>
                    <p className="font-display text-lg font-medium text-ink">
                      Lagi nyalain kamera...
                    </p>
                    <p className="max-w-xs text-xs text-ink-soft">
                      Kalau muncul pertanyaan dari browser, tekan “Izinkan” (Allow) supaya kamera bisa dipakai.
                    </p>
                  </div>
                ) : (
                  <div className="flex max-w-sm flex-col items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-sea-500 shadow-lg shadow-sea-500/20">
                      <CameraIcon className="h-8 w-8" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-medium text-ink">
                        Kamera nggak tersedia
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                        {errorMessage}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={onRetryCamera}
                        className="inline-flex items-center gap-1.5 rounded-full bg-sea-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-sea-500/30 transition hover:bg-sea-600"
                      >
                        <RefreshIcon className="h-3.5 w-3.5" />
                        <span>Coba lagi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => uploadInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-sea-200 bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:border-sea-300"
                      >
                        <UploadIcon className="h-3.5 w-3.5" />
                        <span>Upload foto</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Control dock */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-2 pb-1 pt-3">
          <div className="flex items-center gap-1">
            <DockButton active={isMirrored} onClick={onToggleMirror} label="Cermin">
              <FlipIcon className="h-4 w-4" />
            </DockButton>
            <DockButton onClick={onCycleTimer} label={timerSeconds === 0 ? "Tanpa timer" : `Timer ${timerSeconds}s`} active={timerSeconds > 0}>
              <TimerIcon className="h-4 w-4" />
            </DockButton>
            <DockButton active={showGrid} onClick={() => setShowGrid((prev) => !prev)} label="Garis bantu">
              <GridIcon className="h-4 w-4" />
            </DockButton>
            {deviceCount > 1 && (
              <DockButton onClick={onSwitchCamera} label="Ganti kamera">
                <SwitchCameraIcon className="h-4 w-4" />
              </DockButton>
            )}
            <DockButton onClick={() => uploadInputRef.current?.click()} label="Upload" disabled={isCapturing}>
              <UploadIcon className="h-4 w-4" />
            </DockButton>
          </div>

          <div className="flex flex-1 flex-col items-end gap-1 sm:flex-none">
            {isCapturing ? (
              <button
                type="button"
                onClick={onCancelCapture}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-sea-300 bg-white px-6 text-base font-semibold text-ink transition hover:bg-sea-50 sm:w-auto"
              >
                <XIcon className="h-4 w-4" />
                <span>Berhenti</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!isReady}
                onClick={onStartCapture}
                className="group inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-sea-500 pl-2 pr-6 text-base font-semibold text-white shadow-lg shadow-sea-500/30 transition hover:bg-sea-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20 transition group-hover:scale-110">
                  <CameraIcon className="h-4 w-4" />
                </span>
                <span>
                  {isComplete
                    ? "Foto ulang semua"
                    : filledCount > 0
                      ? "Lanjutkan foto"
                      : "Mulai foto"}
                </span>
              </button>
            )}
            <span className="text-[11px] text-ink-soft">
              {isCapturing
                ? "Kamera lagi jepret otomatis…"
                : timerSeconds > 0
                  ? `Hitung mundur ${timerSeconds} detik, jepret ${layout.shotCount}× otomatis`
                  : `Langsung jepret ${layout.shotCount}× otomatis`}
            </span>
          </div>
        </div>
      </div>

      {/* Live filter strip */}
      <div className="glass-card shrink-0 rounded-3xl px-3 py-2.5">
        <div className="mb-1.5 flex items-center justify-between px-1">
          <span className="text-sm font-semibold text-ink">
            Filter warna <span className="font-normal text-ink-soft">(opsional)</span>
          </span>
          <span className="text-xs font-semibold text-ink-soft">{activeFilter.name}</span>
        </div>
        <FilterBar activeFilterId={activeFilterId} onSelectFilter={onSelectFilter} />
      </div>
    </section>
  );
}

function DockButton({
  active = false,
  disabled = false,
  onClick,
  label,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      className="group flex w-14 flex-col items-center gap-1 rounded-xl py-1 transition disabled:opacity-40 sm:w-16"
    >
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
          active
            ? "border-sea-500 bg-sea-500 text-white shadow-md shadow-sea-500/25"
            : "border-sea-200 bg-white text-ink-soft group-hover:border-sea-300 group-hover:text-ink"
        }`}
      >
        {children}
      </span>
      <span className="w-full truncate text-center text-[10px] font-semibold text-ink-soft">
        {label}
      </span>
    </button>
  );
}
