import type { PosterThemeId } from "../types/photobooth";

export type PosterCategory = "modern" | "brutalism" | "glass" | "scrapbook" | "retro" | "cute";

export const POSTER_CATEGORIES: { id: PosterCategory | "all"; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "modern", label: "Modern" },
  { id: "brutalism", label: "Neo Brutalism" },
  { id: "glass", label: "Glassmorphism" },
  { id: "scrapbook", label: "Scrapbook" },
  { id: "retro", label: "Retro" },
  { id: "cute", label: "Cute" },
];

export const POSTER_CATEGORY: Record<PosterThemeId, PosterCategory> = {
  "now-playing": "modern",
  "now-playing-rose": "modern",
  "brutal-pop": "brutalism",
  "brutal-mint": "brutalism",
  "glass-aurora": "glass",
  "glass-ocean": "glass",
  "zine-blue": "scrapbook",
  "love-pink": "scrapbook",
  newspaper: "scrapbook",
  "cork-board": "scrapbook",
  "scrapbook-kraft": "scrapbook",
  "midnight-film": "retro",
  "y2k-chrome": "retro",
  "retro-arcade": "retro",
  "sunset-polaroid": "retro",
  "checkered-pop": "retro",
  "concert-vibe": "retro",
  "ocean-wynnsea": "cute",
  "matcha-cafe": "cute",
  "sakura-hanami": "cute",
  "lavender-dream": "cute",
  "strawberry-milk": "cute",
};
