"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { copyCanvasToClipboard, downloadCanvasAsPng, renderPhotoStrip } from "../lib/canvas-renderer";
import { isMusicPosterTheme } from "../constants/music-poster";
import { isStoryPosterTheme } from "../constants/story-poster";
import type { CapturedShot, StripCustomization } from "../types/photobooth";

/** Renders the base output: a single strip, freeform collage, or two strips combined on a poster. */
async function renderBase(
  shots: (CapturedShot | null)[],
  customization: StripCustomization,
): Promise<HTMLCanvasElement> {
  // Collage / poster engines are big; load them only when that mode is used.
  if (customization.outputMode === "collage") {
    const { renderCollage } = await import("../lib/collage-renderer");
    return renderCollage(shots, customization);
  }
  // "Now playing" posters use the photos directly, not finished strips.
  if (customization.outputMode === "poster" && isMusicPosterTheme(customization.posterThemeId)) {
    const { renderMusicPoster } = await import("../lib/music-poster-renderer");
    return renderMusicPoster(shots, customization, customization.posterThemeId);
  }
  if (customization.outputMode === "poster" && isStoryPosterTheme(customization.posterThemeId)) {
    const { renderStoryPoster } = await import("../lib/story-poster-renderer");
    return renderStoryPoster(shots, customization, customization.posterThemeId);
  }
  const stripA = await renderPhotoStrip(shots, customization);
  if (customization.outputMode !== "poster") return stripA;

  const secondFrameId = customization.secondFrameId ?? customization.frameId;
  const stripB =
    secondFrameId === customization.frameId
      ? stripA
      : await renderPhotoStrip(shots, { ...customization, frameId: secondFrameId });

  const { renderPoster } = await import("../lib/poster-renderer");
  return renderPoster(stripA, stripB, customization.posterThemeId, {
    title: customization.posterTitle,
    dateText: customization.dateText,
    showDate: customization.showDate,
    showBrandMark: customization.showBrandMark,
  });
}

/** Base output plus the user's doodles and stickers on top. */
async function renderOutput(
  shots: (CapturedShot | null)[],
  customization: StripCustomization,
  skipStickers = false,
): Promise<HTMLCanvasElement> {
  const canvas = await renderBase(shots, customization);
  const { getDecorItems, paintDecorations } = await import("../lib/decor-renderer");
  const items = getDecorItems(customization);
  if (!items.length) return canvas;
  return paintDecorations(canvas, items, { skipStickers });
}

export function useStripPreview(
  shots: (CapturedShot | null)[],
  customization: StripCustomization,
  enabled: boolean,
  /** While stickers are being moved around they are shown as live overlays instead. */
  hideStickers = false,
) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewSize, setPreviewSize] = useState<{ w: number; h: number } | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  /** True when canvasRef holds the complete output (stickers included). */
  const isFullRef = useRef(false);
  const urlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    const runRender = async () => {
      setIsRendering(true);
      try {
        const canvas = await renderOutput(shots, customization, hideStickers);
        if (cancelled) return;
        canvasRef.current = canvas;
        isFullRef.current = !hideStickers;
        // toBlob encodes off the main thread; toDataURL("image/png") on a
        // full-size canvas froze phones for a few hundred ms on every change.
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
        if (cancelled || !blob) return;
        const url = URL.createObjectURL(blob);
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = url;
        setPreviewSize({ w: canvas.width, h: canvas.height });
        setPreviewUrl(url);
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
  }, [shots, customization, enabled, hideStickers]);

  const getFinalCanvas = useCallback(async () => {
    if (canvasRef.current && isFullRef.current) return canvasRef.current;
    return renderOutput(shots, customization, false);
  }, [customization, shots]);

  const getFinalDataUrl = useCallback(async () => {
    const canvas = await getFinalCanvas();
    return canvas.toDataURL("image/png");
  }, [getFinalCanvas]);

  const downloadPng = useCallback(async () => {
    const canvas = await getFinalCanvas();
    const slug =
      customization.outputMode === "poster"
        ? `poster-${customization.posterThemeId}`
        : customization.outputMode === "collage"
          ? `collage-${customization.collageThemeId}`
          : customization.layoutId;
    await downloadCanvasAsPng(canvas, `wynnsea-${slug}-${Date.now()}.png`);
  }, [customization, getFinalCanvas]);

  const copyToClipboard = useCallback(async () => {
    const canvas = await getFinalCanvas();
    return copyCanvasToClipboard(canvas);
  }, [getFinalCanvas]);

  return {
    previewUrl,
    previewSize,
    isRendering,
    downloadPng,
    copyToClipboard,
    getFinalCanvas,
    getFinalDataUrl,
  };
}
