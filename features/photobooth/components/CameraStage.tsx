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
  ZapIcon,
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

      {/* Layout switcher */}
      <div className="flex shrink-0 items-center justify-between gap-3">
        <div className="glass-card fade-x flex min-w-0 items-center gap-1 overflow-x-auto rounded-full p-1">
          {LAYOUT_TEMPLATES.map((item) => {
            const active = item.id === layout.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isCapturing}
                onClick={() => onSelectLayout(item.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 font-display text-sm font-medium transition ${
                  active
                    ? "bg-blush-500 text-white shadow-md shadow-blush-500/25"
                    : "text-ink-soft hover:bg-blush-50 hover:text-ink"
                } disabled:opacity-50`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        <div className="hidden shrink-0 items-center gap-2 text-xs font-medium text-ink-soft md:flex">
          <kbd className="rounded-lg border border-blush-200 bg-white px-2 py-0.5 font-display text-[11px] text-blush-600 shadow-sm">
            Space
          </kbd>
          <span>buat mulai</span>
        </div>
      </div>

      {/* Viewfinder card */}
      <div className="glass-card flex flex-col overflow-hidden rounded-[32px] p-2 lg:min-h-0 lg:flex-1">
        <div className="flex items-center justify-center lg:min-h-0 lg:flex-1 lg:[container-type:size]">
          <div
            className="relative mx-auto w-full max-w-[calc(56dvh*var(--r))] overflow-hidden rounded-[26px] bg-blush-100 lg:w-[min(100cqw,calc(100cqh*var(--r)))] lg:max-w-none"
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
                      ? "animate-pulse bg-blush-500"
                      : isReady
                        ? "bg-emerald-400"
                        : "bg-amber-400"
                  }`}
                />
                <span className="font-display text-xs font-medium text-ink">
                  {isCapturing
                    ? "Lagi foto..."
                    : isReady
                      ? "Live"
                      : cameraStatus === "requesting"
                        ? "Menyambung..."
                        : "Standby"}
                </span>
              </div>

              <div className="rounded-full bg-white/85 px-3 py-1 font-display text-xs font-medium text-ink shadow-sm backdrop-blur-md">
                {filledCount}/{layout.shotCount} foto
              </div>
            </div>

            {countdownValue !== null && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-blush-500/10">
                <div
                  key={countdownValue}
                  className="animate-countdown-pop flex h-32 w-32 items-center justify-center rounded-full border-4 border-white bg-blush-500/85 font-display text-7xl font-semibold text-white shadow-2xl shadow-blush-500/40 backdrop-blur-md"
                >
                  {countdownValue}
                </div>
              </div>
            )}

            {isFlashing && (
              <div className="animate-shutter-flash pointer-events-none absolute inset-0 bg-white" />
            )}

            {!isReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-blush-50 via-white to-lilac-200/60 p-6 text-center">
                {cameraStatus === "requesting" || cameraStatus === "idle" ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="animate-float-soft flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-blush-500 shadow-lg shadow-blush-500/20">
                      <CameraIcon className="h-8 w-8" />
                    </div>
                    <p className="font-display text-lg font-medium text-ink">
                      Lagi nyalain kamera...
                    </p>
                    <p className="max-w-xs text-xs text-ink-soft">
                      Izinkan akses kamera di browser biar bisa mulai foto ♡
                    </p>
                  </div>
                ) : (
                  <div className="flex max-w-sm flex-col items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-blush-500 shadow-lg shadow-blush-500/20">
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
                        className="inline-flex items-center gap-1.5 rounded-full bg-blush-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blush-500/30 transition hover:bg-blush-600"
                      >
                        <RefreshIcon className="h-3.5 w-3.5" />
                        <span>Coba lagi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => uploadInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-blush-200 bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:border-blush-300"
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
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-2 pb-1 pt-3">
          <div className="flex items-center gap-1.5">
            <DockButton
              active={isMirrored}
              onClick={onToggleMirror}
              title="Mode cermin"
            >
              <FlipIcon className="h-4 w-4" />
            </DockButton>

            <button
              type="button"
              onClick={onCycleTimer}
              title="Ganti timer"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-blush-100 bg-white px-3 font-display text-sm font-medium text-ink transition hover:border-blush-300"
            >
              <TimerIcon className="h-4 w-4 text-blush-500" />
              <span>{timerSeconds === 0 ? "Instan" : `${timerSeconds}s`}</span>
            </button>

            <DockButton
              active={showGrid}
              onClick={() => setShowGrid((prev) => !prev)}
              title="Garis bantu"
            >
              <GridIcon className="h-4 w-4" />
            </DockButton>

            {deviceCount > 1 && (
              <DockButton onClick={onSwitchCamera} title="Ganti kamera">
                <SwitchCameraIcon className="h-4 w-4" />
              </DockButton>
            )}

            <DockButton
              onClick={() => uploadInputRef.current?.click()}
              title="Upload foto"
              disabled={isCapturing}
            >
              <UploadIcon className="h-4 w-4" />
            </DockButton>
          </div>

          {isCapturing ? (
            <button
              type="button"
              onClick={onCancelCapture}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-blush-300 bg-white px-5 font-display text-sm font-medium text-blush-600 transition hover:bg-blush-50"
            >
              <XIcon className="h-4 w-4" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!isReady}
              onClick={onStartCapture}
              className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-gradient-to-r from-blush-400 via-blush-500 to-blush-600 pl-1.5 pr-5 font-display text-base font-medium text-white shadow-lg shadow-blush-500/35 transition hover:brightness-105 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/25 transition group-hover:scale-110">
                <ZapIcon className="h-4 w-4" />
              </span>
              <span>
                {isComplete
                  ? "Foto ulang"
                  : filledCount > 0
                    ? "Lanjut foto"
                    : `Mulai ${layout.shotCount} foto`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Live filter strip */}
      <div className="glass-card shrink-0 rounded-3xl px-3 py-2.5">
        <div className="mb-1.5 flex items-center justify-between px-1">
          <span className="font-display text-sm font-medium text-ink">Filter</span>
          <span className="text-xs font-semibold text-blush-500">
            {activeFilter.name}
          </span>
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
  title,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      aria-pressed={active}
      disabled={disabled}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition disabled:opacity-40 ${
        active
          ? "border-blush-400 bg-blush-500 text-white shadow-md shadow-blush-500/25"
          : "border-blush-100 bg-white text-ink-soft hover:border-blush-300 hover:text-blush-500"
      }`}
    >
      {children}
    </button>
  );
}
