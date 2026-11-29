"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  copyCanvasToClipboard,
  downloadCanvasAsPng,
  renderPhotoStrip,
} from "../lib/canvas-renderer";
import type { CapturedShot, StripCustomization } from "../types/photobooth";

export function useStripPreview(
  shots: (CapturedShot | null)[],
  customization: StripCustomization,
  enabled: boolean,
) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    const runRender = async () => {
      setIsRendering(true);
      try {
        const canvas = await renderPhotoStrip(shots, customization);
        if (cancelled) return;
        canvasRef.current = canvas;
        setPreviewUrl(canvas.toDataURL("image/png"));
      } finally {
        if (!cancelled) {
          setIsRendering(false);
        }
      }
    };

    void runRender();

    return () => {
      cancelled = true;
    };
  }, [shots, customization, enabled]);

  const downloadPng = useCallback(async () => {
    const canvas =
      canvasRef.current ?? (await renderPhotoStrip(shots, customization));
    canvasRef.current = canvas;
    const slug = customization.layoutId;
    await downloadCanvasAsPng(canvas, `kroma-${slug}-${Date.now()}.png`);
  }, [customization, shots]);

  const copyToClipboard = useCallback(async () => {
    const canvas =
      canvasRef.current ?? (await renderPhotoStrip(shots, customization));
    canvasRef.current = canvas;
    return copyCanvasToClipboard(canvas);
  }, [customization, shots]);

  return {
    previewUrl,
    isRendering,
    downloadPng,
    copyToClipboard,
  };
}
