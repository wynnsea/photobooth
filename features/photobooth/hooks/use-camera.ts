"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CameraStatus } from "../types/photobooth";

export interface VideoDeviceInfo {
  deviceId: string;
  label: string;
}

export function useCamera(isViewfinderActive: boolean) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isMountedRef = useRef(true);
  const startCameraRef = useRef<(deviceId?: string) => Promise<void>>(async () => {});

  const [status, setStatus] = useState<CameraStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [devices, setDevices] = useState<VideoDeviceInfo[]>([]);
  const [activeDeviceId, setActiveDeviceId] = useState<string>("");
  const [isMirrored, setIsMirrored] = useState<boolean>(true);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const attachStreamToVideo = useCallback(async (stream: MediaStream) => {
    const video = videoRef.current;
    if (!video) return;
    if (video.srcObject !== stream) {
      video.srcObject = stream;
    }
    try {
      await video.play();
    } catch {
      // Autoplay might settle on loadedmetadata; ignore transient AbortError
    }
  }, []);

  const refreshDevices = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) {
      return;
    }
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      const cameras = all
        .filter((item) => item.kind === "videoinput")
        .map((item, idx) => ({
          deviceId: item.deviceId,
          label: item.label || `Kamera ${idx + 1}`,
        }));
      if (isMountedRef.current) {
        setDevices(cameras);
      }
    } catch {
      // Device enumeration can fail before permission; ignore
    }
  }, []);

  const startCamera = useCallback(
    async (requestedDeviceId?: string) => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setStatus("error");
        setErrorMessage("This browser does not support live camera access.");
        return;
      }

      setStatus("requesting");
      setErrorMessage(null);
      stopStream();

      const targetDeviceId = requestedDeviceId ?? activeDeviceId;
      const videoConstraints: MediaTrackConstraints = targetDeviceId
        ? {
            deviceId: { exact: targetDeviceId },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          }
        : {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 960 },
          };

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        if (!isMountedRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const activeTrack = stream.getVideoTracks()[0];
        // If this camera gets unplugged (e.g. an external webcam), fall back to the default one.
        activeTrack?.addEventListener("ended", () => {
          if (isMountedRef.current && streamRef.current === stream) {
            void startCameraRef.current("");
          }
        });
        const settings = activeTrack?.getSettings();
        if (settings?.deviceId) {
          setActiveDeviceId(settings.deviceId);
        }

        await attachStreamToVideo(stream);
        setStatus("ready");
        void refreshDevices();
      } catch (err) {
        if (!isMountedRef.current) return;
        const domErr = err as DOMException;
        if (domErr?.name === "NotAllowedError" || domErr?.name === "PermissionDeniedError") {
          setStatus("denied");
          setErrorMessage(
            "Camera permission was blocked. Enable camera access in your browser or upload photos directly.",
          );
        } else if (
          domErr?.name === "NotFoundError" ||
          domErr?.name === "DevicesNotFoundError"
        ) {
          setStatus("not-found");
          setErrorMessage(
            "No camera device was detected. Connect a webcam or upload photos from your device.",
          );
        } else {
          setStatus("error");
          setErrorMessage(
            domErr?.message || "Unable to initialize camera stream right now.",
          );
        }
      }
    },
    [activeDeviceId, attachStreamToVideo, refreshDevices, stopStream],
  );

  useEffect(() => {
    startCameraRef.current = startCamera;
  }, [startCamera]);

  // Pick up webcams plugged in (or removed) while the page is open.
  useEffect(() => {
    const md = typeof navigator !== "undefined" ? navigator.mediaDevices : undefined;
    if (!md?.addEventListener) return;
    const onChange = () => void refreshDevices();
    md.addEventListener("devicechange", onChange);
    return () => md.removeEventListener("devicechange", onChange);
  }, [refreshDevices]);

  const selectCamera = useCallback(
    (deviceId: string) => {
      if (deviceId && deviceId !== activeDeviceId) void startCamera(deviceId);
    },
    [activeDeviceId, startCamera],
  );

  const switchCamera = useCallback(() => {
    if (devices.length < 2) return;
    const currentIndex = devices.findIndex((d) => d.deviceId === activeDeviceId);
    const nextDevice = devices[(currentIndex + 1) % devices.length];
    if (nextDevice) {
      void startCamera(nextDevice.deviceId);
    }
  }, [activeDeviceId, devices, startCamera]);

  const toggleMirror = useCallback(() => {
    setIsMirrored((prev) => !prev);
  }, []);

  // Re-attach existing MediaStream whenever the viewfinder mounts again
  useEffect(() => {
    if (isViewfinderActive && streamRef.current && videoRef.current) {
      void attachStreamToVideo(streamRef.current);
    }
  }, [isViewfinderActive, attachStreamToVideo]);

  useEffect(() => {
    isMountedRef.current = true;
    const timer = window.setTimeout(() => {
      void startCamera();
    }, 0);

    return () => {
      isMountedRef.current = false;
      window.clearTimeout(timer);
      stopStream();
    };
    // Run once on mount to request camera automatically
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    videoRef,
    status,
    errorMessage,
    devices,
    activeDeviceId,
    isMirrored,
    startCamera,
    stopCamera: stopStream,
    switchCamera,
    selectCamera,
    toggleMirror,
  };
}
