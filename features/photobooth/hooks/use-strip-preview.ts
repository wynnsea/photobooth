"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  copyCanvasToClipboard,
  downloadCanvasAsPng,
  renderPhotoStrip,
} from "../lib/canvas-renderer";
import { renderCollage } from "../lib/collage-renderer";
import { renderPoster } from "../lib/poster-renderer";
import type { CapturedShot, StripCustomization } from "../types/photobooth";

/** Renders the final output: a single strip, freeform collage, or two strips combined on a poster. */
async function renderOutput(
  shots: (CapturedShot | null)[],
  customization: StripCustomization,
): Promise<HTMLCanvasElement> {
  if (customization.outputMode === "collage") {
    return renderCollage(shots, customization);
  }
  const stripA = await renderPhotoStrip(shots, customization);
  if (customization.outputMode !== "poster") return stripA;

  const secondFrameId = customization.secondFrameId ?? customization.frameId;
  const stripB =
    secondFrameId === customization.frameId
      ? stripA
      : await renderPhotoStrip(shots, { ...customization, frameId: secondFrameId });

  return renderPoster(stripA, stripB, customization.posterThemeId, {
    title: customization.posterTitle,
    dateText: customization.dateText,
    showDate: customization.showDate,
    showBrandMark: customization.showBrandMark,
  });
}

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
        const canvas = await renderOutput(shots, customization);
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
    const canvas = canvasRef.current ?? (await renderOutput(shots, customization));
    canvasRef.current = canvas;
    const slug =
      customization.outputMode === "poster"
        ? `poster-${customization.posterThemeId}`
        : customization.outputMode === "collage"
          ? `collage-${customization.collageThemeId}`
          : customization.layoutId;
    await downloadCanvasAsPng(canvas, `wynnsea-${slug}-${Date.now()}.png`);
  }, [customization, shots]);

  const copyToClipboard = useCallback(async () => {
    const canvas = canvasRef.current ?? (await renderOutput(shots, customization));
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
