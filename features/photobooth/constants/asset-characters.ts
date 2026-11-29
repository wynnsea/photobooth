/**
 * Characters drawn as image files (SVG) instead of procedural canvas code.
 *
 * Each entry points at a file in `public/characters/<series>/<id>.svg`.
 * The renderer preloads these before drawing a frame and wraps them in the
 * same white die-cut sticker border as the built-in characters, so the art
 * itself should NOT include a white outline or background.
 *
 * To add a character: drop the SVG in public/, add an entry here, then use
 * the id in a frame's `characters` array (constants/frames.ts).
 */
export interface AssetCharacter {
  /** Display name, e.g. "Furina". */
  name: string;
  series: "genshin";
  /** Public URL, e.g. "/characters/genshin/furina.svg". */
  src: string;
}

export const ASSET_CHARACTERS = {
  // "furina": { name: "Furina", series: "genshin", src: "/characters/genshin/furina.svg" },
} satisfies Record<string, AssetCharacter>;

export type AssetCharacterId = keyof typeof ASSET_CHARACTERS;

const REGISTRY: Record<string, AssetCharacter> = ASSET_CHARACTERS;

export function getAssetCharacter(id: string): AssetCharacter | undefined {
  return REGISTRY[id];
}
