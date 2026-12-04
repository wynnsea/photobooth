import { STORY_POSTER_THEMES, storyLayoutFor, type StoryLook } from "../constants/story-poster";
import type { StripCustomization } from "../types/photobooth";

/**
 * Template mode: ready-made designs, separate from the Photobooth posters and
 * collages. Each template is a preset for the story-poster renderer, so after
 * uploading photos the user lands in the editor to tweak text, filter and stickers.
 */

export type TemplateCategory = "hp" | "recap" | "scrapbook" | "kartun";

export const TEMPLATE_CATEGORIES: { id: TemplateCategory | "all"; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "hp", label: "UI HP" },
  { id: "recap", label: "Recap" },
  { id: "scrapbook", label: "Scrapbook" },
  { id: "kartun", label: "Kartun Imut" },
];

export interface TemplateDef {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  /** CSS background behind the card preview. */
  swatch: string;
  look: StoryLook;
  /** Accent colour for the CSS fallback art. */
  ink: string;
  photoCount: number;
  preset: Partial<StripCustomization>;
}

const CATEGORY_OF: Record<StoryLook, TemplateCategory> = {
  album: "hp",
  calendar: "hp",
  camera: "hp",
  notes: "hp",
  instagram: "hp",
  recap: "recap",
  gingham: "scrapbook",
  cute: "kartun",
};

export const TEMPLATES: TemplateDef[] = STORY_POSTER_THEMES.map((t) => ({
  id: `poster:${t.id}`,
  name: t.name,
  description: t.description,
  category: CATEGORY_OF[t.look],
  swatch: t.swatch,
  look: t.look,
  ink: t.ink,
  photoCount: t.photoCount,
  preset: {
    outputMode: "poster",
    layoutId: storyLayoutFor(t.photoCount),
    secondFrameId: null,
    posterThemeId: t.id,
  },
}));

/**
 * Pre-rendered preview for the gallery (public/templates/*.webp, 360×480).
 * Regenerate with `node scripts/template-thumbs.mjs` after changing a design.
 */
export function templateThumb(t: Pick<TemplateDef, "id">): string {
  return `/templates/${t.id.replace(":", "-")}.webp`;
}
