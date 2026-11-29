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
  "gi-wanderer": { name: "Wanderer", series: "genshin", src: "/characters/genshin/gi-wanderer.png" },
  "gi-klee": { name: "Klee", series: "genshin", src: "/characters/genshin/gi-klee.png" },
  "gi-arlecchino": { name: "Arlecchino", series: "genshin", src: "/characters/genshin/gi-arlecchino.png" },
  "gi-hu-tao": { name: "Hu Tao", series: "genshin", src: "/characters/genshin/gi-hu-tao.png" },
  "gi-kazuha": { name: "Kaedehara Kazuha", series: "genshin", src: "/characters/genshin/gi-kazuha.png" },
  "gi-mualani": { name: "Mualani", series: "genshin", src: "/characters/genshin/gi-mualani.png" },
  "gi-xiao": { name: "Xiao", series: "genshin", src: "/characters/genshin/gi-xiao.png" },
  "gi-yae-miko": { name: "Yae Miko", series: "genshin", src: "/characters/genshin/gi-yae-miko.png" },
  "gi-nahida": { name: "Nahida", series: "genshin", src: "/characters/genshin/gi-nahida.png" },
  "gi-furina": { name: "Furina", series: "genshin", src: "/characters/genshin/gi-furina.png" },
  "gi-mavuika": { name: "Mavuika", series: "genshin", src: "/characters/genshin/gi-mavuika.png" },
  "gi-zhongli": { name: "Zhongli", series: "genshin", src: "/characters/genshin/gi-zhongli.png" },
  "gi-raiden-shogun": { name: "Raiden Shogun", series: "genshin", src: "/characters/genshin/gi-raiden-shogun.png" },
  "gi-venti": { name: "Venti", series: "genshin", src: "/characters/genshin/gi-venti.png" },

  // Sheet-1 (30 additional unique)
  "gi-layla": { name: "Layla", series: "genshin", src: "/characters/genshin/gi-layla.png" },
  "gi-sethos": { name: "Sethos", series: "genshin", src: "/characters/genshin/gi-sethos.png" },
  "gi-escoffier": { name: "Escoffier", series: "genshin", src: "/characters/genshin/gi-escoffier.png" },
  "gi-navia": { name: "Navia", series: "genshin", src: "/characters/genshin/gi-navia.png" },
  "gi-clorinde": { name: "Clorinde", series: "genshin", src: "/characters/genshin/gi-clorinde.png" },
  "gi-wriothesley": { name: "Wriothesley", series: "genshin", src: "/characters/genshin/gi-wriothesley.png" },
  "gi-neuvillette": { name: "Neuvillette", series: "genshin", src: "/characters/genshin/gi-neuvillette.png" },
  "gi-sigewinne": { name: "Sigewinne", series: "genshin", src: "/characters/genshin/gi-sigewinne.png" },
  "gi-charlotte": { name: "Charlotte", series: "genshin", src: "/characters/genshin/gi-charlotte.png" },
  "gi-chiori": { name: "Chiori", series: "genshin", src: "/characters/genshin/gi-chiori.png" },
  "gi-emilie": { name: "Emilie", series: "genshin", src: "/characters/genshin/gi-emilie.png" },
  "gi-chevreuse": { name: "Chevreuse", series: "genshin", src: "/characters/genshin/gi-chevreuse.png" },
  "gi-freminet": { name: "Freminet", series: "genshin", src: "/characters/genshin/gi-freminet.png" },
  "gi-lynette": { name: "Lynette", series: "genshin", src: "/characters/genshin/gi-lynette.png" },
  "gi-lyney": { name: "Lyney", series: "genshin", src: "/characters/genshin/gi-lyney.png" },
  "gi-xilonen": { name: "Xilonen", series: "genshin", src: "/characters/genshin/gi-xilonen.png" },
  "gi-iansan": { name: "Iansan", series: "genshin", src: "/characters/genshin/gi-iansan.png" },
  "gi-varesa": { name: "Varesa", series: "genshin", src: "/characters/genshin/gi-varesa.png" },
  "gi-kinich": { name: "Kinich", series: "genshin", src: "/characters/genshin/gi-kinich.png" },
  "gi-chasca": { name: "Chasca", series: "genshin", src: "/characters/genshin/gi-chasca.png" },
  "gi-ifa": { name: "Ifa", series: "genshin", src: "/characters/genshin/gi-ifa.png" },
  "gi-ororon": { name: "Ororon", series: "genshin", src: "/characters/genshin/gi-ororon.png" },
  "gi-citlali": { name: "Citlali", series: "genshin", src: "/characters/genshin/gi-citlali.png" },
  "gi-kachina": { name: "Kachina", series: "genshin", src: "/characters/genshin/gi-kachina.png" },
  "gi-ineffa": { name: "Ineffa", series: "genshin", src: "/characters/genshin/gi-ineffa.png" },
  "gi-nefer": { name: "Nefer", series: "genshin", src: "/characters/genshin/gi-nefer.png" },
  "gi-lauma": { name: "Lauma", series: "genshin", src: "/characters/genshin/gi-lauma.png" },
  "gi-flins": { name: "Flins", series: "genshin", src: "/characters/genshin/gi-flins.png" },
  "gi-varka": { name: "Varka", series: "genshin", src: "/characters/genshin/gi-varka.png" },
  "gi-aino": { name: "Aino", series: "genshin", src: "/characters/genshin/gi-aino.png" },
} satisfies Record<string, AssetCharacter>;

export type AssetCharacterId = keyof typeof ASSET_CHARACTERS;

const REGISTRY: Record<string, AssetCharacter> = ASSET_CHARACTERS;

export function getAssetCharacter(id: string): AssetCharacter | undefined {
  return REGISTRY[id];
}
