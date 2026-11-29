import type { FilterId, FilterPreset } from "../types/photobooth";

export const FILTER_PRESETS: FilterPreset[] = [
  {
    id: "natural",
    name: "Natural",
    cssFilter: "none",
    swatchGradient: "linear-gradient(135deg, #e4e4e7 0%, #a1a1aa 100%)",
  },
  {
    id: "seoul-glow",
    name: "Seoul Glow",
    cssFilter: "brightness(1.07) contrast(0.95) saturate(1.12)",
    overlayColor: "rgba(255, 224, 232, 0.14)",
    overlayBlend: "soft-light",
    swatchGradient: "linear-gradient(135deg, #fbcfe8 0%, #fda4af 100%)",
  },
  {
    id: "film-90s",
    name: "90s Film",
    cssFilter: "contrast(1.08) saturate(0.88) sepia(0.14) brightness(1.02)",
    overlayColor: "rgba(253, 224, 172, 0.14)",
    overlayBlend: "multiply",
    vignetteStrength: 0.22,
    swatchGradient: "linear-gradient(135deg, #fde68a 0%, #d97706 100%)",
  },
  {
    id: "bw-editorial",
    name: "B&W Noir",
    cssFilter: "grayscale(1) contrast(1.22) brightness(1.03)",
    vignetteStrength: 0.26,
    swatchGradient: "linear-gradient(135deg, #f4f4f5 0%, #18181b 100%)",
  },
  {
    id: "vintage-warm",
    name: "Warm Gold",
    cssFilter: "sepia(0.26) contrast(1.04) saturate(1.15) brightness(1.02)",
    overlayColor: "rgba(251, 146, 60, 0.12)",
    overlayBlend: "soft-light",
    vignetteStrength: 0.18,
    swatchGradient: "linear-gradient(135deg, #fed7aa 0%, #c2410c 100%)",
  },
  {
    id: "cool-matte",
    name: "Cool Matte",
    cssFilter: "contrast(0.94) brightness(1.03) saturate(0.92) hue-rotate(-6deg)",
    overlayColor: "rgba(125, 211, 252, 0.12)",
    overlayBlend: "soft-light",
    swatchGradient: "linear-gradient(135deg, #bae6fd 0%, #3b82f6 100%)",
  },
  {
    id: "peach-soft",
    name: "Peach Milk",
    cssFilter: "brightness(1.08) contrast(0.92) saturate(1.08)",
    overlayColor: "rgba(253, 186, 116, 0.18)",
    overlayBlend: "screen",
    swatchGradient: "linear-gradient(135deg, #ffedd5 0%, #fb7185 100%)",
  },
  {
    id: "cyber-pop",
    name: "Neon Pop",
    cssFilter: "contrast(1.16) saturate(1.32) brightness(1.02)",
    overlayColor: "rgba(192, 132, 252, 0.15)",
    overlayBlend: "color",
    vignetteStrength: 0.2,
    swatchGradient: "linear-gradient(135deg, #f43f5e 0%, #8b5cf6 100%)",
  },
];

export const FILTER_MAP: Record<FilterId, FilterPreset> = Object.fromEntries(
  FILTER_PRESETS.map((preset) => [preset.id, preset]),
) as Record<FilterId, FilterPreset>;
