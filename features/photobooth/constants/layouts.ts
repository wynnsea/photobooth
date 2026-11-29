import type { LayoutId, LayoutTemplate } from "../types/photobooth";

export const LAYOUT_TEMPLATES: LayoutTemplate[] = [
  {
    id: "strip-4",
    name: "4-Cut Strip",
    subtitle: "Classic vertical booth",
    shotCount: 4,
    aspectRatioLabel: "4:3",
    viewfinderAspectClass: "aspect-[4/3]",
    canvasWidth: 720,
    canvasHeight: 2140,
    footerHeight: 200,
    slots: [
      { x: 56, y: 64, width: 608, height: 432, radius: 14 },
      { x: 56, y: 522, width: 608, height: 432, radius: 14 },
      { x: 56, y: 980, width: 608, height: 432, radius: 14 },
      { x: 56, y: 1438, width: 608, height: 432, radius: 14 },
    ],
  },
  {
    id: "strip-3",
    name: "3-Cut Strip",
    subtitle: "Minimal tall strip",
    shotCount: 3,
    aspectRatioLabel: "4:3",
    viewfinderAspectClass: "aspect-[4/3]",
    canvasWidth: 720,
    canvasHeight: 1670,
    footerHeight: 200,
    slots: [
      { x: 56, y: 64, width: 608, height: 432, radius: 16 },
      { x: 56, y: 526, width: 608, height: 432, radius: 16 },
      { x: 56, y: 988, width: 608, height: 432, radius: 16 },
    ],
  },
  {
    id: "grid-4",
    name: "2x2 Grid",
    subtitle: "Postcard square frame",
    shotCount: 4,
    aspectRatioLabel: "4:3",
    viewfinderAspectClass: "aspect-[4/3]",
    canvasWidth: 1200,
    canvasHeight: 1160,
    footerHeight: 170,
    slots: [
      { x: 60, y: 60, width: 524, height: 420, radius: 16 },
      { x: 616, y: 60, width: 524, height: 420, radius: 16 },
      { x: 60, y: 512, width: 524, height: 420, radius: 16 },
      { x: 616, y: 512, width: 524, height: 420, radius: 16 },
    ],
  },
  {
    id: "polaroid-1",
    name: "Polaroid",
    subtitle: "Single editorial shot",
    shotCount: 1,
    aspectRatioLabel: "1:1",
    viewfinderAspectClass: "aspect-square",
    canvasWidth: 900,
    canvasHeight: 1120,
    footerHeight: 220,
    slots: [{ x: 64, y: 64, width: 772, height: 790, radius: 12 }],
  },
];

export const LAYOUT_MAP: Record<LayoutId, LayoutTemplate> = Object.fromEntries(
  LAYOUT_TEMPLATES.map((layout) => [layout.id, layout]),
) as Record<LayoutId, LayoutTemplate>;
