"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { captureRawVideoFrame, loadImage } from "../lib/canvas-renderer";
import { playCountdownBeep, playShutterSound } from "../lib/sound-effects";
import type { CapturedShot, TimerOption } from "../types/photobooth";

interface UseCaptureSessionOptions {
  shotCount: number;
  videoRef: RefObject<HTMLVideoElement | null>;
  isCameraReady: boolean;
  isMirrored: boolean;
  soundEnabled: boolean;
  onSessionComplete?: () => void;
}

function createShotId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `shot-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function resizeShotsArray(
  prev: (CapturedShot | null)[],
  targetCount: number,
): (CapturedShot | null)[] {
  const next: (CapturedShot | null)[] = Array.from({ length: targetCount }, (_, i) =>
    prev[i] ?? null,
  );
  return next;
}

export function useCaptureSession({
  shotCount,
  videoRef,
  isCameraReady,
  isMirrored,
  soundEnabled,
  onSessionComplete,
}: UseCaptureSessionOptions) {
  const [shots, setShots] = useState<(CapturedShot | null)[]>(() =>
    Array.from({ length: shotCount }, () => null),
  );
  const [timerSeconds, setTimerSeconds] = useState<TimerOption>(3);
  const [isCapturing, setIsCapturing] = useState(false);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [activeSlotIndex, setActiveSlotIndex] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);

  const cancelledRef = useRef(false);
  const timeoutsRef = useRef<number[]>([]);

  const clearPendingTimers = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  const waitMs = useCallback((ms: number) => {
    return new Promise<void>((resolve) => {
      const id = window.setTimeout(() => {
        timeoutsRef.current = timeoutsRef.current.filter((item) => item !== id);
        resolve();
      }, ms);
      timeoutsRef.current.push(id);
    });
  }, []);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      clearPendingTimers();
    };
  }, [clearPendingTimers]);

  const syncLayoutShotCount = useCallback(
    (nextCount: number) => {
      cancelledRef.current = true;
      clearPendingTimers();
      setIsCapturing(false);
      setCountdownValue(null);
      setActiveSlotIndex(null);
      setShots((prev) => resizeShotsArray(prev, nextCount));
    },
    [clearPendingTimers],
  );

  const triggerFlash = useCallback(() => {
    setIsFlashing(true);
    const id = window.setTimeout(() => {
      setIsFlashing(false);
    }, 400);
    timeoutsRef.current.push(id);
  }, []);

  const captureSlotNow = useCallback(
    (slotIndex: number): boolean => {
      const video = videoRef.current;
      if (!video || !isCameraReady || video.readyState < 2) {
        return false;
      }

      if (soundEnabled) {
        playShutterSound();
      }
      triggerFlash();

      const captured = captureRawVideoFrame(video, isMirrored, createShotId());
      setShots((prev) => {
        const next = resizeShotsArray(prev, shotCount);
        next[slotIndex] = captured;
        return next;
      });
      return true;
    },
    [isCameraReady, isMirrored, shotCount, soundEnabled, triggerFlash, videoRef],
  );

  const runCountdownAndCapture = useCallback(
    async (slotIndex: number) => {
      setActiveSlotIndex(slotIndex);

      if (timerSeconds > 0) {
        for (let t: number = timerSeconds; t >= 1; t--) {
          if (cancelledRef.current) return false;
          setCountdownValue(t);
          if (soundEnabled) {
            playCountdownBeep(t === 1);
          }
          await waitMs(950);
        }
      }

      if (cancelledRef.current) return false;
      setCountdownValue(null);
      return captureSlotNow(slotIndex);
    },
    [captureSlotNow, soundEnabled, timerSeconds, waitMs],
  );

  const startAutoSession = useCallback(async () => {
    if (isCapturing || !isCameraReady) return;

    const current = resizeShotsArray(shots, shotCount);
    const emptyIndices = current
      .map((shot, idx) => (shot === null ? idx : -1))
      .filter((idx) => idx !== -1);

    // If all slots are already filled, clear and start a fresh sequence
    const targetIndices =
      emptyIndices.length > 0
        ? emptyIndices
        : Array.from({ length: shotCount }, (_, idx) => idx);

    if (emptyIndices.length === 0) {
      setShots(Array.from({ length: shotCount }, () => null));
    }

    cancelledRef.current = false;
    setIsCapturing(true);

    for (let i = 0; i < targetIndices.length; i++) {
      if (cancelledRef.current) break;
      const slotIndex = targetIndices[i];
      const ok = await runCountdownAndCapture(slotIndex);
      if (!ok || cancelledRef.current) break;

      if (i < targetIndices.length - 1) {
        await waitMs(850);
      }
    }

    const wasCancelled = cancelledRef.current;
    setIsCapturing(false);
    setCountdownValue(null);
    setActiveSlotIndex(null);

    if (!wasCancelled) {
      onSessionComplete?.();
    }
  }, [
    isCameraReady,
    isCapturing,
    onSessionComplete,
    runCountdownAndCapture,
    shotCount,
    shots,
    waitMs,
  ]);

  const captureSingleSlot = useCallback(
    async (slotIndex: number) => {
      if (isCapturing || !isCameraReady) return;
      cancelledRef.current = false;
      setIsCapturing(true);

      await runCountdownAndCapture(slotIndex);

      setIsCapturing(false);
      setCountdownValue(null);
      setActiveSlotIndex(null);
    },
    [isCameraReady, isCapturing, runCountdownAndCapture],
  );

  const cancelSession = useCallback(() => {
    cancelledRef.current = true;
    clearPendingTimers();
    setIsCapturing(false);
    setCountdownValue(null);
    setActiveSlotIndex(null);
  }, [clearPendingTimers]);

  const retakeSlot = useCallback(
    (slotIndex: number) => {
      if (isCapturing) return;
      if (isCameraReady) {
        void captureSingleSlot(slotIndex);
      } else {
        setShots((prev) => {
          const next = [...prev];
          next[slotIndex] = null;
          return next;
        });
      }
    },
    [captureSingleSlot, isCameraReady, isCapturing],
  );

  const clearSlot = useCallback(
    (slotIndex: number) => {
      if (isCapturing) return;
      setShots((prev) => {
        const next = [...prev];
        next[slotIndex] = null;
        return next;
      });
    },
    [isCapturing],
  );

  const clearAllShots = useCallback(() => {
    cancelSession();
    setShots(Array.from({ length: shotCount }, () => null));
  }, [cancelSession, shotCount]);

  const setShotsFromFiles = useCallback(
    async (files: FileList, startSlotIndex?: number) => {
      const imageFiles = Array.from(files).filter((file) =>
        file.type.startsWith("image/"),
      );
      if (imageFiles.length === 0) return;

      const loadedShots = await Promise.all(
        imageFiles.map(
          (file) =>
            new Promise<CapturedShot>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = async () => {
                try {
                  const dataUrl = String(reader.result);
                  const img = await loadImage(dataUrl);
                  resolve({
                    id: createShotId(),
                    dataUrl,
                    width: img.naturalWidth,
                    height: img.naturalHeight,
                  });
                } catch (err) {
                  reject(err);
                }
              };
              reader.onerror = () => reject(new Error("Failed to read file."));
              reader.readAsDataURL(file);
            }),
        ),
      );

      setShots((prev) => {
        const next = resizeShotsArray(prev, shotCount);
        let cursor =
          typeof startSlotIndex === "number"
            ? startSlotIndex
            : next.findIndex((item) => item === null);

        if (cursor === -1) cursor = 0;

        for (const uploaded of loadedShots) {
          if (cursor >= shotCount) break;
          next[cursor] = uploaded;
          cursor += 1;
        }
        return next;
      });
    },
    [shotCount],
  );

  const cycleTimer = useCallback(() => {
    setTimerSeconds((prev) => (prev === 3 ? 5 : prev === 5 ? 0 : 3));
  }, []);

  const filledCount = shots.filter(Boolean).length;
  const isComplete = filledCount === shotCount && shotCount > 0;

  return {
    shots,
    filledCount,
    isComplete,
    timerSeconds,
    cycleTimer,
    isCapturing,
    countdownValue,
    activeSlotIndex,
    isFlashing,
    startAutoSession,
    captureSingleSlot,
    cancelSession,
    retakeSlot,
    clearSlot,
    clearAllShots,
    setShotsFromFiles,
    syncLayoutShotCount,
  };
}
