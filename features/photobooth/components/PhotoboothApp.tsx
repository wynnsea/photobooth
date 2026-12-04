"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { LAYOUT_MAP } from "../constants/layouts";
import { useCamera } from "../hooks/use-camera";
import { useCaptureSession } from "../hooks/use-capture-session";
import { useStripPreview } from "../hooks/use-strip-preview";
import { MemorySessionStorageAdapter } from "../lib/storage-adapter";
import type { TemplateDef } from "../lib/template-catalog";
import type {
  AppMode,
  BoothStage,
  LayoutId,
  SavedStripItem,
  StripCustomization,
} from "../types/photobooth";
import { CameraStage } from "./CameraStage";
import { CaptureFilmstrip } from "./CaptureFilmstrip";
import { GalleryDrawer } from "./GalleryDrawer";
import { HeaderBar } from "./HeaderBar";
import { HowToGuide } from "./HowToGuide";
import { ModeChooser } from "./ModeChooser";
import { Preloader } from "./Preloader";
import { TemplateUpload } from "./TemplateUpload";
import { PrivacyNoticeModal } from "./PrivacyNoticeModal";

// The editor (frames, collage, stickers, mockups) is only needed after the
// photos are taken, so it loads in its own chunk instead of slowing the first visit.
const CustomizeStudio = dynamic(() => import("./CustomizeStudio").then((m) => m.CustomizeStudio), {
  ssr: false,
  loading: () => (
    <div className="glass-card flex h-[60dvh] items-center justify-center rounded-[32px] text-sm font-semibold text-ink-soft lg:h-full">
      Menyiapkan studio…
    </div>
  ),
});

// Template-mode screens: loaded only when that mode is used.
const TemplateEditor = dynamic(() => import("./TemplateEditor").then((m) => m.TemplateEditor), { ssr: false });
const TemplateGallery = dynamic(() => import("./TemplateGallery").then((m) => m.TemplateGallery), {
  ssr: false,
  loading: () => (
    <div className="glass-card flex h-[60dvh] items-center justify-center rounded-[32px] text-sm font-semibold text-ink-soft lg:h-full">
      Memuat template…
    </div>
  ),
});

const PRIVACY_SEEN_KEY = "wynnsea-privacy-seen-v1";

function formatTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}.${m}.${d}`;
}

export function PhotoboothApp() {
  const [mode, setMode] = useState<AppMode>("home");
  const [stage, setStage] = useState<BoothStage>("capture");
  const [template, setTemplate] = useState<TemplateDef | null>(null);
  const [booting, setBooting] = useState(true);

  // Template mode has its own palette (see `html[data-mode="template"]` in globals.css).
  // Set on <html> so portalled modals pick it up too.
  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    return () => {
      delete document.documentElement.dataset.mode;
    };
  }, [mode]);

  // Preloader: wait for fonts (canvas text uses them) with a short minimum so it doesn't flash.
  useEffect(() => {
    let alive = true;
    const minDelay = new Promise((r) => window.setTimeout(r, 700));
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const cap = new Promise((r) => window.setTimeout(r, 2500));
    void Promise.race([Promise.all([minDelay, fonts]), cap]).then(() => alive && setBooting(false));
    return () => {
      alive = false;
    };
  }, []);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [savedStrips, setSavedStrips] = useState<SavedStripItem[]>([]);

  const storageAdapter = useMemo(() => new MemorySessionStorageAdapter(), []);

  const [customization, setCustomization] = useState<StripCustomization>({
    layoutId: "strip-4",
    frameId: "forger-family",
    filterId: "seoul-glow",
    stickerPackId: "sparkles",
    caption: "WYNNSEA STUDIO",
    showDate: true,
    dateText: "",
    showBrandMark: true,
    roundedSlots: true,
    outputMode: "strip",
    decorations: {},
    photoCrops: {},
    posterThemeId: "now-playing",
    secondFrameId: null,
    posterTitle: "",
    posterArtist: "",
    posterCoverIndex: 0,
    collageThemeId: "ocean-waves",
    collageLayoutId: "theme-default",
    collagePhotoStyle: "theme-default",
    collageBgOverride: "theme",
    collageDecor: "full",
    collageTitle: "",
    collageSubtitle: "",
    collagePhotoOrder: [0, 1, 2, 3],
    collageBgImage: null,
    collageUseShotAsBg: false,
    collageShowChat: false,
    collageChat1: "hari ini aku pake outfit favorit\ncantik kan",
    collageChat2: "selain pemandangannya yang cantik, hasilnya juga gemes ^^",
    collageChatTime1: "19:19",
    collageChatTime2: "19:21",
    collageShowTitle: true,
    collageShowSubtitle: true,
    collageSlotOverrides: {},
    collageChatPos1: null,
    collageChatPos2: null,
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

  // Show a friendly plain-language privacy notice at the start of a browser session.
  useEffect(() => {
    if (booting) return;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(PRIVACY_SEEN_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return;
    const timer = window.setTimeout(() => setIsPrivacyOpen(true), 180);
    return () => window.clearTimeout(timer);
  }, [booting]);

  const closeHelp = useCallback(() => {
    setIsHelpOpen(false);
  }, []);

  const closePrivacy = useCallback(() => {
    setIsPrivacyOpen(false);
    try {
      window.sessionStorage.setItem(PRIVACY_SEEN_KEY, "1");
    } catch {
      // Storage unavailable (private mode) — the notice simply shows again next visit.
    }
  }, []);

  const activeLayout = LAYOUT_MAP[customization.layoutId];

  // Collage layouts can have more frames than the strip (e.g. 5 or 6). In that
  // case the session asks for the extra photos instead of repeating old ones.
  // Collage engine is loaded lazily, the first time collage mode is picked.
  const [collageLib, setCollageLib] = useState<typeof import("../lib/collage-renderer") | null>(null);
  useEffect(() => {
    if (customization.outputMode !== "collage" || collageLib) return;
    let alive = true;
    void import("../lib/collage-renderer").then((mod) => alive && setCollageLib(mod));
    return () => {
      alive = false;
    };
  }, [customization.outputMode, collageLib]);
  const collageSlotCount = useMemo(
    () =>
      customization.outputMode === "collage" && collageLib
        ? collageLib.getResolvedCollageSlots(customization).filter((slot) => !slot.hidden).length
        : 0,
    [customization, collageLib],
  );
  const sessionShotCount = Math.max(activeLayout.shotCount, collageSlotCount);
  const extraShotCount = sessionShotCount - activeLayout.shotCount;
  const sessionLayout = useMemo(
    () =>
      sessionShotCount === activeLayout.shotCount
        ? activeLayout
        : { ...activeLayout, shotCount: sessionShotCount },
    [activeLayout, sessionShotCount],
  );

  const camera = useCamera(mode === "photobooth" && stage === "capture");

  const capture = useCaptureSession({
    shotCount: sessionShotCount,
    videoRef: camera.videoRef,
    isCameraReady: camera.status === "ready",
    isMirrored: camera.isMirrored,
    soundEnabled,
    onSessionComplete: () => {
      setStage("customize");
    },
  });

  // "Coret & Stiker" mode: stickers become draggable overlays while editing.
  const [isDecorating, setIsDecorating] = useState(false);

  const stripPreview = useStripPreview(
    capture.shots,
    customization,
    stage === "customize",
    isDecorating,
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

  // ── Mode / template navigation ──
  const goHome = useCallback(() => {
    setIsDecorating(false);
    setMode("home");
  }, []);

  // Photobooth and Template keep their own design settings, so a template never
  // leaks into the Photobooth editor (and the other way round).
  const designOwner = useRef<"photobooth" | "template">("photobooth");
  const designSaved = useRef<Partial<Record<"photobooth" | "template", Partial<StripCustomization>>>>({});

  const pickMode = useCallback(
    (next: "photobooth" | "template") => {
      setIsDecorating(false);
      if (designOwner.current !== next) {
        const c = customization;
        designSaved.current[designOwner.current] = {
          outputMode: c.outputMode,
          layoutId: c.layoutId,
          secondFrameId: c.secondFrameId,
          posterThemeId: c.posterThemeId,
          posterTitle: c.posterTitle,
          posterArtist: c.posterArtist,
          posterCoverIndex: c.posterCoverIndex,
          decorations: c.decorations,
        };
        const restore = designSaved.current[next];
        if (restore) updateCustomization(restore);
        designOwner.current = next;
      }
      setMode(next);
      if (next === "photobooth") setStage("capture");
      else setStage(template ? "upload" : "templates");
    },
    [template, customization, updateCustomization],
  );

  const selectTemplate = useCallback(
    (t: TemplateDef) => {
      setTemplate(t);
      updateCustomization({ ...t.preset, decorations: {}, posterCoverIndex: 0 });
      setStage("upload");
    },
    [updateCustomization],
  );

  const uploadTemplatePhotos = useCallback(
    async (files: FileList, startSlotIndex?: number) => {
      const emptySlots = capture.shots.filter((s) => !s).length;
      const images = Array.from(files).filter((f) => f.type.startsWith("image/")).length;
      await capture.setShotsFromFiles(files, startSlotIndex);
      // Picked enough photos in one go → straight to the editor.
      if (startSlotIndex === undefined && emptySlots > 0 && images >= emptySlots) setStage("customize");
    },
    [capture],
  );

  const handleSelectLayout = useCallback(
    (layoutId: LayoutId) => {
      updateCustomization({ layoutId });
    },
    [updateCustomization],
  );

  const handleSaveToGallery = useCallback(
    async (customDataUrl?: string) => {
      if (!stripPreview.previewUrl && !customDataUrl) return;
      const finalUrl = customDataUrl ?? (await stripPreview.getFinalDataUrl());
      const itemId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `strip-${Date.now()}`;

    const entry: SavedStripItem = {
      id: itemId,
      dataUrl: finalUrl,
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
    stripPreview,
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
      if (isHelpOpen || isGalleryOpen || isPrivacyOpen) return;
      if (capture.isCapturing) {
        capture.cancelSession();
      } else if (camera.status === "ready") {
        void capture.triggerCapture();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [camera.status, capture, stage, isHelpOpen, isGalleryOpen, isPrivacyOpen]);

  const canCustomize = capture.filledCount > 0;

  return (
    <div className="booth-backdrop relative flex h-dvh flex-col overflow-hidden">
      <div className="booth-waves" aria-hidden="true">
        <svg viewBox="0 0 2880 120" preserveAspectRatio="none">
          <path
            d="M0 60 C 240 20 480 20 720 60 S 1200 100 1440 60 S 1920 20 2160 60 S 2640 100 2880 60 V120 H0 Z"
            fill="#D6E8F2"
          />
          <path
            d="M0 85 C 240 55 480 55 720 85 S 1200 115 1440 85 S 1920 55 2160 85 S 2640 115 2880 85 V120 H0 Z"
            fill="#A7D8F2"
            opacity="0.6"
          />
        </svg>
      </div>
      <Preloader done={!booting} />
      <HeaderBar
        mode={mode}
        stage={stage}
        onHome={goHome}
        canUpload={!!template}
        canCustomize={canCustomize}
        soundEnabled={soundEnabled}
        savedCount={savedStrips.length}
        onChangeStage={(nextStage) => {
          if (nextStage === "customize" && !canCustomize) return;
          if (nextStage === "upload" && !template) return;
          setIsDecorating(false);
          setStage(nextStage);
        }}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onOpenGallery={() => setIsGalleryOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      <main
        className={`relative mx-auto w-full max-w-7xl min-h-0 flex-1 overflow-y-auto overscroll-y-contain pb-8 lg:overflow-hidden lg:pb-6 ${
          mode === "template" ? "px-4 pt-4 sm:px-8 sm:pt-5" : "px-3 pt-2.5 sm:px-6 sm:pt-3"
        }`}
      >
        {mode === "home" ? (
          <div key="home" className="animate-panel-in min-h-full">
            <ModeChooser onPick={pickMode} />
          </div>
        ) : mode === "template" && stage === "templates" ? (
          <div key="templates" className="animate-panel-in lg:h-full">
            <TemplateGallery selectedId={template?.id ?? null} onSelect={selectTemplate} />
          </div>
        ) : mode === "template" && stage === "upload" && template ? (
          <div key="upload" className="animate-panel-in py-1 lg:h-full lg:overflow-y-auto">
            <TemplateUpload
              template={template}
              shots={capture.shots}
              onUploadFiles={(files, idx) => void uploadTemplatePhotos(files, idx)}
              onClearSlot={capture.clearSlot}
              onChangeTemplate={() => setStage("templates")}
              onContinue={() => setStage("customize")}
            />
          </div>
        ) : mode === "photobooth" && stage === "capture" ? (
          <div key="capture" className="animate-panel-in grid grid-cols-1 gap-4 lg:h-full lg:grid-cols-12 lg:gap-5">
            <div className="lg:col-span-8 lg:min-h-0">
              <CameraStage
                videoRef={camera.videoRef}
                cameraStatus={camera.status}
                errorMessage={camera.errorMessage}
                devices={camera.devices}
                activeDeviceId={camera.activeDeviceId}
                onSelectDevice={camera.selectCamera}
                isMirrored={camera.isMirrored}
                timerSeconds={capture.timerSeconds}
                captureMode={capture.captureMode}
                isCapturing={capture.isCapturing}
                countdownValue={capture.countdownValue}
                isFlashing={capture.isFlashing}
                activeFilterId={customization.filterId}
                layout={sessionLayout}
                extraShotCount={extraShotCount}
                filledCount={capture.filledCount}
                isComplete={capture.isComplete}
                onSelectFilter={(filterId) => updateCustomization({ filterId })}
                onSelectLayout={handleSelectLayout}
                onToggleMirror={camera.toggleMirror}
                onCycleTimer={capture.cycleTimer}
                onChangeCaptureMode={capture.setCaptureMode}
                onRetryCamera={() => void camera.startCamera()}
                onStartCapture={() => void capture.triggerCapture()}
                onCancelCapture={capture.cancelSession}
                onUploadFiles={(files) => void capture.setShotsFromFiles(files)}
              />
            </div>

            <div className="lg:col-span-4 lg:min-h-0">
              <CaptureFilmstrip
                layout={sessionLayout}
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
        ) : mode === "template" && template ? (
          <div key="template-edit" className="animate-panel-in lg:h-full">
            <TemplateEditor
              template={template}
              shots={capture.shots}
              previewUrl={stripPreview.previewUrl}
              isRendering={stripPreview.isRendering}
              customization={customization}
              onUpdate={updateCustomization}
              getFinalCanvas={stripPreview.getFinalCanvas}
              onSaveDraft={() => handleSaveToGallery()}
              onReplacePhoto={(files, slot) => void capture.setShotsFromFiles(files, slot)}
              onBack={() => setStage("upload")}
              onChangeTemplate={() => setStage("templates")}
            />
          </div>
        ) : (
          <div key="customize" className="animate-panel-in lg:h-full">
            <CustomizeStudio
              shots={capture.shots}
              previewUrl={stripPreview.previewUrl}
              previewSize={stripPreview.previewSize}
              isDecorating={isDecorating}
              onDecoratingChange={setIsDecorating}
              isRendering={stripPreview.isRendering}
              customization={customization}
              onUpdateCustomization={updateCustomization}
              getFinalCanvas={stripPreview.getFinalCanvas}
              onSaveToGallery={handleSaveToGallery}
              onBackToCamera={() => {
                setIsDecorating(false);
                setStage("capture");
              }}
              onUploadFiles={(files) => void capture.setShotsFromFiles(files)}
            />
          </div>
        )}
      </main>

      <PrivacyNoticeModal isOpen={isPrivacyOpen} onClose={closePrivacy} />

      <HowToGuide isOpen={isHelpOpen} onClose={closeHelp} />

      <GalleryDrawer
        isOpen={isGalleryOpen}
        items={savedStrips}
        onClose={() => setIsGalleryOpen(false)}
        onRemoveItem={(id) => void handleRemoveGalleryItem(id)}
      />
    </div>
  );
}
