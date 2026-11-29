"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LAYOUT_MAP } from "../constants/layouts";
import { useCamera } from "../hooks/use-camera";
import { useCaptureSession } from "../hooks/use-capture-session";
import { useStripPreview } from "../hooks/use-strip-preview";
import { MemorySessionStorageAdapter } from "../lib/storage-adapter";
import type {
  BoothStage,
  LayoutId,
  SavedStripItem,
  StripCustomization,
} from "../types/photobooth";
import { CameraStage } from "./CameraStage";
import { CaptureFilmstrip } from "./CaptureFilmstrip";
import { CustomizeStudio } from "./CustomizeStudio";
import { GalleryDrawer } from "./GalleryDrawer";
import { HeaderBar } from "./HeaderBar";

function formatTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}.${m}.${d}`;
}

export function PhotoboothApp() {
  const [stage, setStage] = useState<BoothStage>("capture");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [savedStrips, setSavedStrips] = useState<SavedStripItem[]>([]);

  const storageAdapter = useMemo(() => new MemorySessionStorageAdapter(), []);

  const [customization, setCustomization] = useState<StripCustomization>({
    layoutId: "strip-4",
    frameId: "sakura-magical",
    filterId: "seoul-glow",
    stickerPackId: "sparkles",
    caption: "KROMA STUDIO",
    showDate: true,
    dateText: "",
    showBrandMark: true,
    roundedSlots: true,
  });

  // Set client date safely after hydration (compatible with Next.js 16 cacheComponents)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCustomization((prev) =>
        prev.dateText ? prev : { ...prev, dateText: formatTodayStamp() },
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const activeLayout = LAYOUT_MAP[customization.layoutId];

  const camera = useCamera(stage === "capture");

  const capture = useCaptureSession({
    shotCount: activeLayout.shotCount,
    videoRef: camera.videoRef,
    isCameraReady: camera.status === "ready",
    isMirrored: camera.isMirrored,
    soundEnabled,
    onSessionComplete: () => {
      setStage("customize");
    },
  });

  const stripPreview = useStripPreview(
    capture.shots,
    customization,
    stage === "customize",
  );

  const updateCustomization = useCallback(
    (patch: Partial<StripCustomization>) => {
      if (patch.layoutId && patch.layoutId !== customization.layoutId) {
        const nextLayout = LAYOUT_MAP[patch.layoutId];
        capture.syncLayoutShotCount(nextLayout.shotCount);
      }
      setCustomization((prev) => ({ ...prev, ...patch }));
    },
    [capture, customization.layoutId],
  );

  const handleSelectLayout = useCallback(
    (layoutId: LayoutId) => {
      updateCustomization({ layoutId });
    },
    [updateCustomization],
  );

  const handleSaveToGallery = useCallback(async () => {
    if (!stripPreview.previewUrl) return;
    const itemId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `strip-${Date.now()}`;

    const entry: SavedStripItem = {
      id: itemId,
      dataUrl: stripPreview.previewUrl,
      layoutId: customization.layoutId,
      frameId: customization.frameId,
      caption: customization.caption,
      createdAt: formatTodayStamp(),
    };

    const next = await storageAdapter.save(entry);
    setSavedStrips(next);
  }, [
    customization.caption,
    customization.frameId,
    customization.layoutId,
    storageAdapter,
    stripPreview.previewUrl,
  ]);

  const handleRemoveGalleryItem = useCallback(
    async (id: string) => {
      const next = await storageAdapter.remove(id);
      setSavedStrips(next);
    },
    [storageAdapter],
  );

  // Spacebar shortcut on Capture stage
  useEffect(() => {
    if (stage !== "capture") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space") return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      if (capture.isCapturing) {
        capture.cancelSession();
      } else if (camera.status === "ready") {
        void capture.startAutoSession();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [camera.status, capture, stage]);

  const canCustomize = capture.filledCount > 0;

  return (
    <div className="booth-backdrop relative flex h-dvh flex-col overflow-hidden">
      <HeaderBar
        stage={stage}
        canCustomize={canCustomize}
        soundEnabled={soundEnabled}
        savedCount={savedStrips.length}
        onChangeStage={(nextStage) => {
          if (nextStage === "customize" && !canCustomize) return;
          setStage(nextStage);
        }}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onOpenGallery={() => setIsGalleryOpen(true)}
      />

      <main className="relative mx-auto w-full max-w-7xl min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-3 sm:px-6 lg:overflow-hidden lg:pb-6">
        {stage === "capture" ? (
          <div className="grid grid-cols-1 gap-4 lg:h-full lg:grid-cols-12 lg:gap-5">
            <div className="lg:col-span-8 lg:min-h-0">
              <CameraStage
                videoRef={camera.videoRef}
                cameraStatus={camera.status}
                errorMessage={camera.errorMessage}
                deviceCount={camera.devices.length}
                isMirrored={camera.isMirrored}
                timerSeconds={capture.timerSeconds}
                isCapturing={capture.isCapturing}
                countdownValue={capture.countdownValue}
                isFlashing={capture.isFlashing}
                activeFilterId={customization.filterId}
                layout={activeLayout}
                filledCount={capture.filledCount}
                isComplete={capture.isComplete}
                onSelectFilter={(filterId) => updateCustomization({ filterId })}
                onSelectLayout={handleSelectLayout}
                onToggleMirror={camera.toggleMirror}
                onCycleTimer={capture.cycleTimer}
                onSwitchCamera={camera.switchCamera}
                onRetryCamera={() => void camera.startCamera()}
                onStartCapture={() => void capture.startAutoSession()}
                onCancelCapture={capture.cancelSession}
                onUploadFiles={(files) => void capture.setShotsFromFiles(files)}
              />
            </div>

            <div className="lg:col-span-4 lg:min-h-0">
              <CaptureFilmstrip
                layout={activeLayout}
                shots={capture.shots}
                activeFilterId={customization.filterId}
                activeSlotIndex={capture.activeSlotIndex}
                isCapturing={capture.isCapturing}
                isComplete={capture.isComplete}
                onRetakeSlot={capture.retakeSlot}
                onClearSlot={capture.clearSlot}
                onClearAll={capture.clearAllShots}
                onUploadFiles={(files, idx) =>
                  void capture.setShotsFromFiles(files, idx)
                }
                onProceedToCustomize={() => setStage("customize")}
              />
            </div>
          </div>
        ) : (
          <CustomizeStudio
            shots={capture.shots}
            previewUrl={stripPreview.previewUrl}
            isRendering={stripPreview.isRendering}
            customization={customization}
            onUpdateCustomization={updateCustomization}
            onDownloadPng={stripPreview.downloadPng}
            onCopyToClipboard={stripPreview.copyToClipboard}
            onSaveToGallery={handleSaveToGallery}
            onBackToCamera={() => setStage("capture")}
          />
        )}
      </main>

      <GalleryDrawer
        isOpen={isGalleryOpen}
        items={savedStrips}
        onClose={() => setIsGalleryOpen(false)}
        onRemoveItem={(id) => void handleRemoveGalleryItem(id)}
      />
    </div>
  );
}
