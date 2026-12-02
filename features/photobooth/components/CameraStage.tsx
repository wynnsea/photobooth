"use client";

import { useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import {
  CameraIcon,
  FlipIcon,
  GridIcon,
  PaletteIcon,
  RefreshIcon,
  SwitchCameraIcon,
  TimerIcon,
  UploadIcon,
  XIcon,
} from "@/components/ui/icons";
import { FILTER_MAP } from "../constants/filters";
import type { VideoDeviceInfo } from "../hooks/use-camera";
import { LAYOUT_TEMPLATES } from "../constants/layouts";
import type {
  CameraStatus,
  CaptureMode,
  FilterId,
  LayoutId,
  LayoutTemplate,
  TimerOption,
} from "../types/photobooth";
import { FilterBar } from "./FilterBar";
import { WindowDots } from "./WindowDots";

interface CameraStageProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  errorMessage: string | null;
  devices: VideoDeviceInfo[];
  activeDeviceId: string;
  isMirrored: boolean;
  timerSeconds: TimerOption;
  captureMode: CaptureMode;
  isCapturing: boolean;
  countdownValue: number | null;
  isFlashing: boolean;
  activeFilterId: FilterId;
  layout: LayoutTemplate;
  /** Photos needed on top of the strip layout (collage with 5–6 frames). */
  extraShotCount?: number;
  filledCount: number;
  isComplete: boolean;
  onSelectFilter: (id: FilterId) => void;
  onSelectLayout: (id: LayoutId) => void;
  onToggleMirror: () => void;
  onCycleTimer: () => void;
  onChangeCaptureMode: (mode: CaptureMode) => void;
  onSelectDevice: (deviceId: string) => void;
  onRetryCamera: () => void;
  onStartCapture: () => void;
  onCancelCapture: () => void;
  onUploadFiles: (files: FileList) => void;
}

export function CameraStage({
  videoRef,
  cameraStatus,
  errorMessage,
  devices,
  activeDeviceId,
  isMirrored,
  timerSeconds,
  captureMode,
  isCapturing,
  countdownValue,
  isFlashing,
  activeFilterId,
  layout,
  extraShotCount = 0,
  filledCount,
  isComplete,
  onSelectFilter,
  onSelectLayout,
  onToggleMirror,
  onCycleTimer,
  onChangeCaptureMode,
  onSelectDevice,
  onRetryCamera,
  onStartCapture,
  onCancelCapture,
  onUploadFiles,
}: CameraStageProps) {
  const [showGrid, setShowGrid] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showCameraMenu, setShowCameraMenu] = useState(false);
  const activeDevice = devices.find((d) => d.deviceId === activeDeviceId);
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
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:px-3.5 sm:text-sm ${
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
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-2.5 pb-1.5 pt-1">
          <div className="flex items-center gap-2">
            <WindowDots />
            {extraShotCount > 0 && (
              <span className="truncate rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                +{extraShotCount} foto tambahan untuk kolase
              </span>
            )}
          </div>
          <div
            className="flex rounded-full bg-sea-100 p-0.5"
            role="group"
            aria-label="Mode ambil foto"
          >
            {(
              [
                { id: "auto", label: "Otomatis" },
                { id: "manual", label: "Satu per satu" },
              ] as const
            ).map((opt) => {
              const active = captureMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isCapturing}
                  aria-pressed={active}
                  onClick={() => onChangeCaptureMode(opt.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition disabled:opacity-50 sm:px-3 sm:text-xs ${
                    active ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-center lg:min-h-0 lg:flex-1">
          <div
            className={`relative mx-auto aspect-[var(--r)] w-full max-w-[min(100%,calc(50dvh*var(--r)))] overflow-hidden rounded-[22px] bg-sea-100 sm:rounded-[26px] lg:h-full ${
              layout.shotCount === 1
                ? "lg:w-auto lg:max-w-full"
                : "lg:aspect-auto lg:w-full lg:max-w-none"
            }`}
            style={{ ["--r" as string]: ratio }}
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

            {isReady && (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 transition-opacity duration-200 ${
                  showGrid ? "opacity-100" : "opacity-0"
                }`}
              >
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
                <span className="max-w-[40vw] truncate text-xs font-semibold text-ink sm:max-w-56">
                  {isCapturing
                    ? "Lagi foto..."
                    : isReady
                      ? devices.length > 1 && activeDevice
                        ? `Live · ${activeDevice.label}`
                        : "Live"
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
              <>
                {/* Glowing edge instead of a big centre number, so faces stay visible */}
                <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_4px_rgba(255,255,255,0.85),inset_0_0_40px_rgba(42,86,119,0.35)]" />
                <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-2 sm:bottom-4 sm:right-4">
                  <span className="hidden rounded-full bg-white/85 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur-md sm:inline">
                    Siap-siap…
                  </span>
                  <div
                    key={countdownValue}
                    aria-live="assertive"
                    className="animate-countdown-pop flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-white bg-sea-500/90 font-display text-3xl font-semibold text-white shadow-xl shadow-sea-500/40 backdrop-blur-md sm:h-16 sm:w-16 sm:text-4xl"
                  >
                    {countdownValue}
                  </div>
                </div>
              </>
            )}

            {showCameraMenu && devices.length > 1 && (
              <div className="absolute inset-x-3 bottom-3 z-10 sm:inset-x-auto sm:left-3 sm:w-72">
                <div className="rounded-2xl bg-white/95 p-2 shadow-xl ring-1 ring-sea-100 backdrop-blur-md">
                  <div className="flex items-center justify-between px-2 pb-1.5 pt-0.5">
                    <span className="text-xs font-semibold text-ink">Pilih kamera</span>
                    <button
                      type="button"
                      onClick={() => setShowCameraMenu(false)}
                      aria-label="Tutup pilihan kamera"
                      className="flex h-6 w-6 items-center justify-center rounded-full text-ink-soft transition hover:bg-sea-100 hover:text-ink"
                    >
                      <XIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <ul className="max-h-48 space-y-1 overflow-y-auto">
                    {devices.map((device) => {
                      const active = device.deviceId === activeDeviceId;
                      return (
                        <li key={device.deviceId}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectDevice(device.deviceId);
                              setShowCameraMenu(false);
                            }}
                            className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition ${
                              active ? "bg-sea-500 text-white" : "text-ink hover:bg-sea-100"
                            }`}
                          >
                            <CameraIcon className="h-4 w-4 shrink-0" />
                            <span className="min-w-0 flex-1 truncate">{device.label}</span>
                            {active && <span className="text-[10px] font-semibold opacity-80">Dipakai</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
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

        {/* Optional expandable color filter tray */}
        <div
          aria-hidden={!showFilters}
          className={`grid shrink-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            showFilters
              ? "visible mt-2 grid-rows-[1fr] opacity-100"
              : "invisible pointer-events-none mt-0 grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div
              className={`rounded-2xl border border-sea-100 bg-white/80 px-3 py-2 backdrop-blur-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                showFilters ? "translate-y-0 scale-100" : "translate-y-2 scale-[0.98]"
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-ink">
                  Filter warna{" "}
                  <span className="font-normal text-ink-soft">· {activeFilter.name}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  aria-label="Tutup filter warna"
                  className="flex h-6 w-6 items-center justify-center rounded-full text-ink-soft transition hover:bg-sea-100 hover:text-ink"
                >
                  <XIcon className="h-3.5 w-3.5" />
                </button>
              </div>
              <FilterBar activeFilterId={activeFilterId} onSelectFilter={onSelectFilter} />
            </div>
          </div>
        </div>

        {/* Control dock */}
        <div className="flex shrink-0 flex-col-reverse gap-2.5 px-1.5 pb-1 pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-2 sm:pt-2">
          <div className="flex w-full items-center justify-around gap-0.5 sm:w-auto sm:justify-start sm:gap-1">
            <DockButton active={isMirrored} onClick={onToggleMirror} label="Cermin">
              <FlipIcon className="h-4 w-4" />
            </DockButton>
            <DockButton onClick={onCycleTimer} label={timerSeconds === 0 ? "Tanpa timer" : `Timer ${timerSeconds}s`} active={timerSeconds > 0}>
              <TimerIcon className="h-4 w-4" />
            </DockButton>
            <DockButton active={showGrid} onClick={() => setShowGrid((prev) => !prev)} label="Garis bantu">
              <GridIcon className="h-4 w-4" />
            </DockButton>
            {devices.length > 1 && (
              <DockButton
                active={showCameraMenu}
                onClick={() => setShowCameraMenu((prev) => !prev)}
                label="Kamera"
                disabled={isCapturing}
              >
                <SwitchCameraIcon className="h-4 w-4" />
              </DockButton>
            )}
            <DockButton onClick={() => uploadInputRef.current?.click()} label="Upload" disabled={isCapturing}>
              <UploadIcon className="h-4 w-4" />
            </DockButton>
            <DockButton
              active={showFilters}
              onClick={() => setShowFilters((prev) => !prev)}
              label="Filter"
            >
              <PaletteIcon className="h-4 w-4" />
            </DockButton>
          </div>

          <div className="flex w-full flex-col items-center gap-1 sm:w-auto sm:items-end">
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
                  {captureMode === "manual"
                    ? isComplete
                      ? `Foto ulang (1/${layout.shotCount})`
                      : `Jepret foto ${filledCount + 1}/${layout.shotCount}`
                    : isComplete
                      ? "Foto ulang semua"
                      : filledCount > 0
                        ? "Lanjutkan foto"
                        : "Mulai foto"}
                </span>
              </button>
            )}
            <span className="text-[11px] text-ink-soft">
              {captureMode === "manual"
                ? isCapturing
                  ? "Siap-siap, jepret 1 foto…"
                  : timerSeconds > 0
                    ? `Timer ${timerSeconds} detik · 1 foto tiap klik biar sempat ganti gaya`
                    : "Langsung jepret 1 foto tiap klik, bebas ganti gaya dulu"
                : isCapturing
                  ? "Kamera lagi jepret otomatis…"
                  : timerSeconds > 0
                    ? `Hitung mundur ${timerSeconds} detik, jepret ${layout.shotCount}× otomatis`
                    : `Langsung jepret ${layout.shotCount}× otomatis`}
            </span>
          </div>
        </div>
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
      className="group flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl py-1 transition disabled:opacity-40 sm:w-14 sm:flex-none md:w-16"
    >
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-full border transition sm:h-10 sm:w-10 ${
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
