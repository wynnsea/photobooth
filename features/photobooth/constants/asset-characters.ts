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
  // Sheet-2 (14 unique)
  "gi-wanderer": { name: "Wanderer", series: "genshin", src: "/characters/genshin/gi-wanderer.webp" },
  "gi-klee": { name: "Klee", series: "genshin", src: "/characters/genshin/gi-klee.webp" },
  "gi-arlecchino": { name: "Arlecchino", series: "genshin", src: "/characters/genshin/gi-arlecchino.webp" },
  "gi-hu-tao": { name: "Hu Tao", series: "genshin", src: "/characters/genshin/gi-hu-tao.webp" },
  "gi-kazuha": { name: "Kaedehara Kazuha", series: "genshin", src: "/characters/genshin/gi-kazuha.webp" },
  "gi-mualani": { name: "Mualani", series: "genshin", src: "/characters/genshin/gi-mualani.webp" },
  "gi-xiao": { name: "Xiao", series: "genshin", src: "/characters/genshin/gi-xiao.webp" },
  "gi-yae-miko": { name: "Yae Miko", series: "genshin", src: "/characters/genshin/gi-yae-miko.webp" },
  "gi-nahida": { name: "Nahida", series: "genshin", src: "/characters/genshin/gi-nahida.webp" },
  "gi-furina": { name: "Furina", series: "genshin", src: "/characters/genshin/gi-furina.webp" },
  "gi-mavuika": { name: "Mavuika", series: "genshin", src: "/characters/genshin/gi-mavuika.webp" },
  "gi-zhongli": { name: "Zhongli", series: "genshin", src: "/characters/genshin/gi-zhongli.webp" },
  "gi-raiden-shogun": { name: "Raiden Shogun", series: "genshin", src: "/characters/genshin/gi-raiden-shogun.webp" },
  "gi-venti": { name: "Venti", series: "genshin", src: "/characters/genshin/gi-venti.webp" },

  // Sheet-1 (30 additional unique)
  "gi-layla": { name: "Layla", series: "genshin", src: "/characters/genshin/gi-layla.webp" },
  "gi-sethos": { name: "Sethos", series: "genshin", src: "/characters/genshin/gi-sethos.webp" },
  "gi-escoffier": { name: "Escoffier", series: "genshin", src: "/characters/genshin/gi-escoffier.webp" },
  "gi-navia": { name: "Navia", series: "genshin", src: "/characters/genshin/gi-navia.webp" },
  "gi-clorinde": { name: "Clorinde", series: "genshin", src: "/characters/genshin/gi-clorinde.webp" },
  "gi-wriothesley": { name: "Wriothesley", series: "genshin", src: "/characters/genshin/gi-wriothesley.webp" },
  "gi-neuvillette": { name: "Neuvillette", series: "genshin", src: "/characters/genshin/gi-neuvillette.webp" },
  "gi-sigewinne": { name: "Sigewinne", series: "genshin", src: "/characters/genshin/gi-sigewinne.webp" },
  "gi-charlotte": { name: "Charlotte", series: "genshin", src: "/characters/genshin/gi-charlotte.webp" },
  "gi-chiori": { name: "Chiori", series: "genshin", src: "/characters/genshin/gi-chiori.webp" },
  "gi-emilie": { name: "Emilie", series: "genshin", src: "/characters/genshin/gi-emilie.webp" },
  "gi-chevreuse": { name: "Chevreuse", series: "genshin", src: "/characters/genshin/gi-chevreuse.webp" },
  "gi-freminet": { name: "Freminet", series: "genshin", src: "/characters/genshin/gi-freminet.webp" },
  "gi-lynette": { name: "Lynette", series: "genshin", src: "/characters/genshin/gi-lynette.webp" },
  "gi-lyney": { name: "Lyney", series: "genshin", src: "/characters/genshin/gi-lyney.webp" },
  "gi-xilonen": { name: "Xilonen", series: "genshin", src: "/characters/genshin/gi-xilonen.webp" },
  "gi-iansan": { name: "Iansan", series: "genshin", src: "/characters/genshin/gi-iansan.webp" },
  "gi-varesa": { name: "Varesa", series: "genshin", src: "/characters/genshin/gi-varesa.webp" },
  "gi-kinich": { name: "Kinich", series: "genshin", src: "/characters/genshin/gi-kinich.webp" },
  "gi-chasca": { name: "Chasca", series: "genshin", src: "/characters/genshin/gi-chasca.webp" },
  "gi-ifa": { name: "Ifa", series: "genshin", src: "/characters/genshin/gi-ifa.webp" },
  "gi-ororon": { name: "Ororon", series: "genshin", src: "/characters/genshin/gi-ororon.webp" },
  "gi-citlali": { name: "Citlali", series: "genshin", src: "/characters/genshin/gi-citlali.webp" },
  "gi-kachina": { name: "Kachina", series: "genshin", src: "/characters/genshin/gi-kachina.webp" },
  "gi-ineffa": { name: "Ineffa", series: "genshin", src: "/characters/genshin/gi-ineffa.webp" },
  "gi-nefer": { name: "Nefer", series: "genshin", src: "/characters/genshin/gi-nefer.webp" },
  "gi-lauma": { name: "Lauma", series: "genshin", src: "/characters/genshin/gi-lauma.webp" },
  "gi-flins": { name: "Flins", series: "genshin", src: "/characters/genshin/gi-flins.webp" },
  "gi-varka": { name: "Varka", series: "genshin", src: "/characters/genshin/gi-varka.webp" },
  "gi-aino": { name: "Aino", series: "genshin", src: "/characters/genshin/gi-aino.webp" },
} satisfies Record<string, AssetCharacter>;

export type AssetCharacterId = keyof typeof ASSET_CHARACTERS;

const REGISTRY: Record<string, AssetCharacter> = ASSET_CHARACTERS;

export function getAssetCharacter(id: string): AssetCharacter | undefined {
  return REGISTRY[id];
}
