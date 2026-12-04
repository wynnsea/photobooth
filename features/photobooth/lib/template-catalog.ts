import { MUSIC_POSTER_THEMES } from "../constants/music-poster";
import { POSTER_CATEGORY } from "../constants/poster-categories";
import type { StripCustomization } from "../types/photobooth";
import { COLLAGE_THEMES, getResolvedCollageSlots } from "./collage-renderer";
import { POSTER_THEMES } from "./poster-renderer";

/**
 * Template mode: ready-made designs. Each template is just a preset for the
 * existing renderers (poster / collage), so after uploading photos the user
 * lands in the normal editor and can still tweak text, filter and stickers.
 */

export type TemplateCategory = "musik" | "aesthetic" | "lucu" | "kartun" | "scrapbook" | "retro";

export const TEMPLATE_CATEGORIES: { id: TemplateCategory | "all"; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "musik", label: "Musik & Wrapped" },
  { id: "aesthetic", label: "Aesthetic" },
  { id: "lucu", label: "Lucu" },
  { id: "kartun", label: "Kartun & Anime" },
  { id: "scrapbook", label: "Scrapbook" },
  { id: "retro", label: "Retro" },
];

export interface TemplateDef {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  /** CSS background for the card preview. */
  swatch: string;
  /** Visual hint for the card: a music player, two strips, or a collage. */
  look: "music" | "strips" | "collage";
  photoCount: number;
  preset: Partial<StripCustomization>;
  isNew?: boolean;
}

const POSTER_TO_TEMPLATE: Record<string, TemplateCategory> = {
  modern: "musik",
  brutalism: "aesthetic",
  glass: "aesthetic",
  scrapbook: "scrapbook",
  retro: "retro",
  cute: "lucu",
};

const POSTER_PRESET: Partial<StripCustomization> = {
  outputMode: "poster",
  layoutId: "strip-4",
  secondFrameId: null,
};

function build(): TemplateDef[] {
  const music: TemplateDef[] = MUSIC_POSTER_THEMES.map((t) => ({
    id: `poster:${t.id}`,
    name: t.name,
    description: t.description,
    category: "musik",
    swatch: t.swatch,
    look: "music",
    photoCount: 4,
    preset: { ...POSTER_PRESET, posterThemeId: t.id },
    isNew: true,
  }));

  const posters: TemplateDef[] = POSTER_THEMES.map((t) => ({
    id: `poster:${t.id}`,
    name: t.name,
    description: t.description,
    category: POSTER_TO_TEMPLATE[POSTER_CATEGORY[t.id]] ?? "aesthetic",
    swatch: t.swatch,
    look: "strips",
    photoCount: 4,
    preset: { ...POSTER_PRESET, posterThemeId: t.id },
    isNew: t.stripStyle === "brutal" || t.stripStyle === "glass",
  }));

  const collages: TemplateDef[] = COLLAGE_THEMES.map((t) => {
    const slots = getResolvedCollageSlots({
      collageThemeId: t.id,
      collageLayoutId: "theme-default",
      collageSlotOverrides: {},
    }).filter((s) => !s.hidden);
    return {
      id: `collage:${t.id}`,
      name: t.name,
      description: t.description,
      category: t.category === "anime" ? "kartun" : "aesthetic",
      swatch: t.swatch,
      look: "collage",
      photoCount: slots.length,
      preset: {
        outputMode: "collage",
        layoutId: "strip-4",
        collageThemeId: t.id,
        collageLayoutId: "theme-default",
        collagePhotoStyle: "theme-default",
        collageBgOverride: "theme",
        collageSlotOverrides: {},
        collagePhotoOrder: slots.map((_, i) => i),
      },
    };
  });

  return [...music, ...posters, ...collages];
}

export const TEMPLATES: TemplateDef[] = build();
