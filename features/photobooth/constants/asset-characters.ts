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

  // Nahida
  "gi-nahida-happy": { name: "Nahida", series: "genshin", src: "/characters/genshin/gi-nahida-happy.webp" },
  "gi-nahida-book": { name: "Nahida", series: "genshin", src: "/characters/genshin/gi-nahida-book.webp" },
  "gi-nahida-wink": { name: "Nahida", series: "genshin", src: "/characters/genshin/gi-nahida-wink.webp" },
  "gi-nahida-slime": { name: "Nahida", series: "genshin", src: "/characters/genshin/gi-nahida-slime.webp" },
  "gi-nahida-cat": { name: "Kucing Nahida", series: "genshin", src: "/characters/genshin/gi-nahida-cat.webp" },

  // Raiden Shogun
  "gi-raiden-dango": { name: "Raiden Shogun", series: "genshin", src: "/characters/genshin/gi-raiden-dango.webp" },
  "gi-raiden-camera": { name: "Raiden Shogun", series: "genshin", src: "/characters/genshin/gi-raiden-camera.webp" },
  "gi-raiden-laugh": { name: "Raiden Shogun", series: "genshin", src: "/characters/genshin/gi-raiden-laugh.webp" },
  "gi-raiden-bird": { name: "Raiden Shogun", series: "genshin", src: "/characters/genshin/gi-raiden-bird.webp" },

  // Wanderer
  "gi-wanderer-wave": { name: "Wanderer", series: "genshin", src: "/characters/genshin/gi-wanderer-wave.webp" },
  "gi-wanderer-burger": { name: "Wanderer", series: "genshin", src: "/characters/genshin/gi-wanderer-burger.webp" },
  "gi-wanderer-blep": { name: "Wanderer", series: "genshin", src: "/characters/genshin/gi-wanderer-blep.webp" },
  "gi-wanderer-smug": { name: "Wanderer", series: "genshin", src: "/characters/genshin/gi-wanderer-smug.webp" },
  "gi-wanderer-cat": { name: "Scarameow", series: "genshin", src: "/characters/genshin/gi-wanderer-cat.webp" },

  // Arlecchino
  "gi-arlecchino-throne": { name: "Arlecchino", series: "genshin", src: "/characters/genshin/gi-arlecchino-throne.webp" },
  "gi-arlecchino-wing": { name: "Arlecchino", series: "genshin", src: "/characters/genshin/gi-arlecchino-wing.webp" },
  "gi-arlecchino-wine": { name: "Arlecchino", series: "genshin", src: "/characters/genshin/gi-arlecchino-wine.webp" },
  "gi-arlecchino-boba": { name: "Arlecchino", series: "genshin", src: "/characters/genshin/gi-arlecchino-boba.webp" },

  // Clorinde
  "gi-clorinde-gun": { name: "Clorinde", series: "genshin", src: "/characters/genshin/gi-clorinde-gun.webp" },
  "gi-clorinde-sword": { name: "Clorinde", series: "genshin", src: "/characters/genshin/gi-clorinde-sword.webp" },
  "gi-clorinde-tea": { name: "Clorinde", series: "genshin", src: "/characters/genshin/gi-clorinde-tea.webp" },
  "gi-clorinde-cool": { name: "Clorinde", series: "genshin", src: "/characters/genshin/gi-clorinde-cool.webp" },

  // Furina
  "gi-furina-shock": { name: "Furina", series: "genshin", src: "/characters/genshin/gi-furina-shock.webp" },
  "gi-furina-laugh": { name: "Furina", series: "genshin", src: "/characters/genshin/gi-furina-laugh.webp" },
  "gi-furina-card": { name: "Furina", series: "genshin", src: "/characters/genshin/gi-furina-card.webp" },
  "gi-furina-smug": { name: "Furina", series: "genshin", src: "/characters/genshin/gi-furina-smug.webp" },

  // Neuvillette
  "gi-neuvillette-goblet": { name: "Neuvillette", series: "genshin", src: "/characters/genshin/gi-neuvillette-goblet.webp" },
  "gi-neuvillette-cane": { name: "Neuvillette", series: "genshin", src: "/characters/genshin/gi-neuvillette-cane.webp" },
  "gi-neuvillette-otter": { name: "Neuvillette", series: "genshin", src: "/characters/genshin/gi-neuvillette-otter.webp" },

  // Navia
  "gi-navia-crown": { name: "Navia", series: "genshin", src: "/characters/genshin/gi-navia-crown.webp" },
  "gi-navia-cool": { name: "Navia", series: "genshin", src: "/characters/genshin/gi-navia-cool.webp" },
  "gi-navia-tea": { name: "Navia", series: "genshin", src: "/characters/genshin/gi-navia-tea.webp" },
  "gi-navia-wink": { name: "Navia", series: "genshin", src: "/characters/genshin/gi-navia-wink.webp" },

  // Columbina
  "gi-columbina": { name: "Columbina", series: "genshin", src: "/characters/genshin/gi-columbina.webp" },
  "gi-columbina-wink": { name: "Columbina", series: "genshin", src: "/characters/genshin/gi-columbina-wink.webp" },
  "gi-columbina-bread": { name: "Columbina", series: "genshin", src: "/characters/genshin/gi-columbina-bread.webp" },

  // Skirk
  "gi-skirk": { name: "Skirk", series: "genshin", src: "/characters/genshin/gi-skirk.webp" },
  "gi-skirk-2": { name: "Skirk", series: "genshin", src: "/characters/genshin/gi-skirk-2.webp" },

  // Kinich
  "gi-kinich-ajaw": { name: "Kinich", series: "genshin", src: "/characters/genshin/gi-kinich-ajaw.webp" },
  "gi-kinich-2": { name: "Kinich", series: "genshin", src: "/characters/genshin/gi-kinich-2.webp" },
  "gi-kinich-cool": { name: "Kinich", series: "genshin", src: "/characters/genshin/gi-kinich-cool.webp" },

  // Citlali & Itzpapa
  "gi-citlali-2": { name: "Citlali", series: "genshin", src: "/characters/genshin/gi-citlali-2.webp" },
  "gi-itzpapa": { name: "Itzpapa", series: "genshin", src: "/characters/genshin/gi-itzpapa.webp" },

  // Mavuika & Xilonen
  "gi-mavuika-2": { name: "Mavuika", series: "genshin", src: "/characters/genshin/gi-mavuika-2.webp" },
  "gi-xilonen-2": { name: "Xilonen", series: "genshin", src: "/characters/genshin/gi-xilonen-2.webp" },

  // Kirara
  "gi-kirara": { name: "Kirara", series: "genshin", src: "/characters/genshin/gi-kirara.webp" },

  // Nod-Krai (Varka, Ineffa, Nefer, Flins, Aino, Alice, Nicole, Jahoda, Rerir)
  "gi-varka-write": { name: "Varka", series: "genshin", src: "/characters/genshin/gi-varka-write.webp" },
  "gi-varka-sword": { name: "Varka", series: "genshin", src: "/characters/genshin/gi-varka-sword.webp" },
  "gi-ineffa-salute": { name: "Ineffa", series: "genshin", src: "/characters/genshin/gi-ineffa-salute.webp" },
  "gi-ineffa-sit": { name: "Ineffa", series: "genshin", src: "/characters/genshin/gi-ineffa-sit.webp" },
  "gi-nefer-cat": { name: "Nefer", series: "genshin", src: "/characters/genshin/gi-nefer-cat.webp" },
  "gi-nefer-2": { name: "Nefer", series: "genshin", src: "/characters/genshin/gi-nefer-2.webp" },
  "gi-flins-2": { name: "Flins", series: "genshin", src: "/characters/genshin/gi-flins-2.webp" },
  "gi-flins-3": { name: "Flins", series: "genshin", src: "/characters/genshin/gi-flins-3.webp" },
  "gi-aino-wrench": { name: "Aino", series: "genshin", src: "/characters/genshin/gi-aino-wrench.webp" },
  "gi-alice": { name: "Alice", series: "genshin", src: "/characters/genshin/gi-alice.webp" },
  "gi-jahoda": { name: "Jahoda", series: "genshin", src: "/characters/genshin/gi-jahoda.webp" },
  "gi-nicole": { name: "Nicole", series: "genshin", src: "/characters/genshin/gi-nicole.webp" },
  "gi-rerir": { name: "Rerir", series: "genshin", src: "/characters/genshin/gi-rerir.webp" },
} satisfies Record<string, AssetCharacter>;

export type AssetCharacterId = keyof typeof ASSET_CHARACTERS;

const REGISTRY: Record<string, AssetCharacter> = ASSET_CHARACTERS;

export function getAssetCharacter(id: string): AssetCharacter | undefined {
  return REGISTRY[id];
}
