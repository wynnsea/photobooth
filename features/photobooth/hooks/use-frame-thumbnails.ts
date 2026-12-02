"use client";

import { useEffect, useState } from "react";
import { FRAME_THEMES } from "../constants/frames";
import { LAYOUT_MAP } from "../constants/layouts";
import { renderPhotoStrip } from "../lib/canvas-renderer";
import type {
  CapturedShot,
  FilterId,
  FrameId,
  LayoutId,
  PhotoCrop,
  StickerPackId,
} from "../types/photobooth";

const THUMB_HEIGHT = 420;

/**
 * Renders a small preview of every frame using the user's own shots, so the
 * frame picker shows exactly what each design will look like.
 */
export function useFrameThumbnails(
  shots: (CapturedShot | null)[],
  layoutId: LayoutId,
  filterId: FilterId,
  stickerPackId: StickerPackId,
  roundedSlots: boolean,
  enabled: boolean,
  photoCrops: Record<string, PhotoCrop> = {},
) {
  const [thumbs, setThumbs] = useState<Partial<Record<FrameId, string>>>({});

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const layout = LAYOUT_MAP[layoutId];
    const scale = Math.min(0.45, THUMB_HEIGHT / layout.canvasHeight);

    const run = async () => {
      for (const frame of FRAME_THEMES) {
        if (cancelled) return;
        const canvas = await renderPhotoStrip(
          shots,
          {
            layoutId,
            frameId: frame.id,
            filterId,
            stickerPackId,
            roundedSlots,
            caption: "",
            showDate: false,
            dateText: "",
            showBrandMark: false,
            photoCrops,
          },
          { scale },
        );
        if (cancelled) return;
        const url = canvas.toDataURL("image/jpeg", 0.86);
        setThumbs((prev) => ({ ...prev, [frame.id]: url }));
        // Yield to keep the UI responsive while rendering the whole set.
        await new Promise((resolve) => window.setTimeout(resolve, 0));
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [shots, layoutId, filterId, stickerPackId, roundedSlots, enabled, photoCrops]);

  return thumbs;
}
