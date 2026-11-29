import type { AssetCharacterId } from "../constants/asset-characters";
import type { ChibiId } from "../lib/chibi-roster";

export type BoothStage = "capture" | "customize";

export type TimerOption = 0 | 3 | 5;

export type FilterId =
  | "natural"
  | "seoul-glow"
  | "film-90s"
  | "bw-editorial"
  | "vintage-warm"
  | "cool-matte"
  | "peach-soft"
  | "cyber-pop";

export type LayoutId = "strip-4" | "strip-3" | "grid-4" | "polaroid-1";

export type FrameId = string;

export type FrameCategory =
  | "aesthetic"
  | "genshin"
  | "haikyu"
  | "spyfamily"
  | "anime"
  | "cartoon"
  | "cute"
  | "classic";

/** Characters drawn procedurally in lib/character-art.ts + lib/chibi-roster.ts. */
export type BuiltInCharacterId =
  | ChibiId
  | "bunny"
  | "kitty"
  | "bear"
  | "panda"
  | "puppy"
  | "frog"
  | "chick"
  | "strawberry"
  | "cloud"
  | "ghost"
  | "mochi"
  | "star"
  | "bond"
  | "volleyball"
  | "peanut";

/** Built-in characters plus SVG characters registered in constants/asset-characters.ts. */
export type CharacterId = BuiltInCharacterId | AssetCharacterId;

export type FramePattern =
  | "none"
  | "dots"
  | "hearts"
  | "stars"
  | "sakura"
  | "gingham"
  | "stripes"
  | "clouds"
  | "checker"
  | "film";

export type StickerPackId = "none" | "sparkles" | "hearts" | "film-stamp" | "y2k-stars";

export interface FilterPreset {
  id: FilterId;
  name: string;
  cssFilter: string;
  overlayColor?: string;
  overlayBlend?: GlobalCompositeOperation;
  vignetteStrength?: number;
  swatchGradient: string;
}

export interface LayoutSlot {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
}

export interface LayoutTemplate {
  id: LayoutId;
  name: string;
  subtitle: string;
  shotCount: number;
  aspectRatioLabel: string;
  viewfinderAspectClass: string;
  canvasWidth: number;
  canvasHeight: number;
  footerHeight: number;
  slots: LayoutSlot[];
}

/**
 * Full-canvas artwork layers for a frame, designed for one specific layout.
 * Both files must match that layout's canvas size exactly
 * (e.g. 720×2140 for "strip-4"). SVG, PNG or WebP.
 */
export interface FrameArtwork {
  /** Drawn on top of the background, underneath the photos. */
  under?: string;
  /** Drawn on top of the photos. Keep photo areas transparent. */
  over?: string;
}

export interface FrameTheme {
  id: FrameId;
  name: string;
  category: FrameCategory;
  background: string;
  gradientStops?: [string, string, ...string[]];
  pattern: FramePattern;
  patternColor: string;
  borderColor?: string;
  slotColor: string;
  textColor: string;
  accentColor: string;
  /** Short "featuring" line shown under the frame name, e.g. "Anya, Loid, Yor". */
  featuring?: string;
  /** Draw a soft pill behind the caption for busy backgrounds. */
  captionPill?: boolean;
  /** Optional image layers per layout; layouts without artwork use the procedural design. */
  artwork?: Partial<Record<LayoutId, FrameArtwork>>;
  /** Skip the white mat and shadow around photos (the artwork draws its own borders). */
  plainSlots?: boolean;
  /** Hide the caption/date text (the artwork has its own lettering). */
  hideCaption?: boolean;
  /** [footer-left, footer-right, top corner, side peek] — reused cyclically if shorter. */
  characters: CharacterId[];
}

export interface StickerPackOption {
  id: StickerPackId;
  name: string;
  badge: string;
}

export interface CapturedShot {
  id: string;
  dataUrl: string;
  width: number;
  height: number;
}

export interface StripCustomization {
  layoutId: LayoutId;
  frameId: FrameId;
  filterId: FilterId;
  stickerPackId: StickerPackId;
  caption: string;
  showDate: boolean;
  dateText: string;
  showBrandMark: boolean;
  roundedSlots: boolean;
}

export interface SavedStripItem {
  id: string;
  dataUrl: string;
  layoutId: LayoutId;
  frameId: FrameId;
  caption: string;
  createdAt: string;
}

export type CameraStatus =
  | "idle"
  | "requesting"
  | "ready"
  | "denied"
  | "not-found"
  | "error";
