import type { ChibiSpec } from "./chibi-art";

/**
 * Chubby chibi fan-art specs. Each character is recognisable from a few
 * signature traits: hair colour/shape, eye colour, and one or two
 * accessories or outfit details.
 */
export const CHIBI_ROSTER = {
  // ── Original anime girls ──
  "magical-girl": {
    hair: "#FF9FC4", hairShade: "#E56A9C", back: "twintail", top: "smooth", fringe: "pointed",
    eye: "#FF7DB0", eyeDeep: "#B0306D", mouth: "open",
    outfit: { color: "#FFB3D1", trim: "#FFFFFF", detail: "frill", accent: "#FFE066" },
    acc: ["star-clip"], accColor: "#FFE066",
  },
  "neko-girl": {
    hair: "#C9B3FF", hairShade: "#8E6FE0", back: "bob", top: "catear", fringe: "pointed",
    eye: "#B794F6", eyeDeep: "#5B3AA6", mouth: "cat",
    outfit: { color: "#D9CCFF", trim: "#FFFFFF", detail: "hoodie" },
    acc: ["bow"], accColor: "#FF8FB5",
  },
  "idol-girl": {
    hair: "#FFD9A0", hairShade: "#D9A050", back: "buns", top: "smooth", fringe: "pointed",
    eye: "#FF8FA3", eyeDeep: "#A8324F", mouth: "open",
    outfit: { color: "#FFC2D1", trim: "#FFFFFF", detail: "frill", accent: "#FF6F9C" },
    acc: ["bow"], accColor: "#FF6F9C",
  },
  "sky-girl": {
    hair: "#9CC8FF", hairShade: "#5C8FD6", back: "long", top: "smooth", fringe: "pointed",
    eye: "#6FB2FF", eyeDeep: "#264F9E", mouth: "smile",
    outfit: { color: "#FFFFFF", trim: "#6FA8DC", detail: "sailor", accent: "#FF6F91" },
    acc: ["flower"], accColor: "#FFB3CF",
  },

  // ── Genshin Impact ──
  paimon: {
    skin: "#FFF0E8", hair: "#F6F3EE", hairShade: "#B9B2A8", back: "bob", top: "smooth", fringe: "pointed",
    eye: "#7C93E6", eyeDeep: "#2B2F7A", mouth: "open",
    outfit: { color: "#FFFFFF", trim: "#2E2F5E", detail: "cape", accent: "#E7C86E" },
    acc: ["paimon-halo"],
  },
  klee: {
    hair: "#F6E3A1", hairShade: "#C9A24E", back: "lowtails", top: "smooth", fringe: "pointed",
    eye: "#E5484D", eyeDeep: "#8E1C2A", mouth: "grin",
    outfit: { color: "#C8343B", trim: "#FFFFFF", detail: "collar", accent: "#E2B33C" },
    acc: ["elf-ears", "klee-hat"],
  },
  "hu-tao": {
    hair: "#4A2E2B", hairShade: "#2A1816", back: "twintail", top: "smooth", fringe: "pointed",
    eye: "#D8333F", eyeDeep: "#7A0F1A", pupil: "flower", mouth: "cat",
    outfit: { color: "#3C2A2A", trim: "#C9A227", detail: "highcollar" },
    acc: ["hutao-hat"],
  },
  nahida: {
    hair: "#F7F5F0", hairShade: "#A8B59A", hairTip: "#8BCB6A", tipStart: 0.62,
    back: "sidetail", top: "smooth", fringe: "pointed",
    eye: "#7BC86C", eyeDeep: "#2E7D32", mouth: "open",
    outfit: { color: "#FFFFFF", trim: "#8BCB6A", detail: "frill", accent: "#8BCB6A" },
    acc: ["elf-ears", "nahida-leaf"],
  },
  venti: {
    hair: "#2B2D42", hairShade: "#1E1F30", back: "short", top: "smooth", fringe: "pointed",
    eye: "#3FC1C9", eyeDeep: "#11707A", mouth: "smile",
    outfit: { color: "#2F7D5A", trim: "#FFFFFF", detail: "cape", accent: "#E7C86E" },
    acc: ["venti-braids", "venti-beret"],
  },

  // ── Haikyu!! ──
  hinata: {
    hair: "#FF8A2A", hairShade: "#C85A10", back: "short", top: "spiky", fringe: "spiky",
    eye: "#B8732E", eyeDeep: "#6B3A10", mouth: "grin",
    outfit: { color: "#1F1F24", trim: "#FF8A2A", detail: "jersey", number: "10" },
    acc: ["brows-up"],
  },
  kageyama: {
    hair: "#22252E", hairShade: "#121418", back: "short", top: "smooth", fringe: "blunt",
    eye: "#3D6FB6", eyeDeep: "#1B3566", mouth: "pout",
    outfit: { color: "#1F1F24", trim: "#FF8A2A", detail: "jersey", number: "9" },
    acc: ["brows-angry"],
  },
  kenma: {
    hair: "#4A3B2E", hairShade: "#8A6A30", hairTip: "#F2D27A", tipStart: 0.18,
    back: "bob", top: "smooth", fringe: "centerpart",
    eye: "#E8B931", eyeDeep: "#8A6510", eyes: "lidded", pupil: "slit", mouth: "flat",
    outfit: { color: "#C8102E", trim: "#FFFFFF", detail: "jersey", number: "5" },
  },
  bokuto: {
    hair: "#ECECF2", hairShade: "#6E6E7A", back: "short", top: "owl", fringe: "spiky",
    eye: "#F2B21C", eyeDeep: "#9A6A00", mouth: "grin",
    outfit: { color: "#22222A", trim: "#ECECF2", detail: "jersey", number: "4" },
    acc: ["owl-streaks", "brows-up"],
  },
  oikawa: {
    hair: "#8B5A3C", hairShade: "#5E3A22", back: "short", top: "fluffy", fringe: "sidepart",
    eye: "#9A6440", eyeDeep: "#4A2A16", eyes: "wink", mouth: "smile",
    outfit: { color: "#F5F7F6", trim: "#2DB5A5", detail: "jersey", number: "1", numberColor: "#2DB5A5" },
  },

  // ── Spy × Family ──
  anya: {
    hair: "#FFB3C8", hairShade: "#D9708F", back: "bob", top: "smooth", fringe: "blunt",
    eye: "#4CC38A", eyeDeep: "#17734A", eyes: "lidded", mouth: "smirk",
    outfit: { color: "#1E1E24", trim: "#FFFFFF", detail: "collar", accent: "#E2B33C" },
    acc: ["anya-cones"],
  },
  loid: {
    hair: "#F2D27A", hairShade: "#B8923A", back: "short", top: "smooth", fringe: "sidepart",
    eye: "#4FA3A5", eyeDeep: "#1F5E60", mouth: "smile",
    outfit: { color: "#4D5B4F", trim: "#FFFFFF", detail: "suit", accent: "#6B2B2B" },
  },
  yor: {
    hair: "#1F1D24", hairShade: "#121016", back: "long", top: "smooth", fringe: "pointed",
    eye: "#D8333F", eyeDeep: "#7A0F1A", mouth: "smile",
    outfit: { color: "#1B1A20", trim: "#C9A227", detail: "highcollar" },
    acc: ["yor-band"],
  },

  // ── Kimetsu no Yaiba ──
  tanjiro: {
    hair: "#4A1F1F", hairShade: "#2A0E0E", hairTip: "#B5373A", tipStart: 0.5,
    back: "short", top: "messy", fringe: "spiky",
    eye: "#C0393C", eyeDeep: "#5C1015", mouth: "smile",
    outfit: { color: "#2E8B57", trim: "#1A1A1A", detail: "checker" },
    acc: ["hanafuda"],
  },
  nezuko: {
    hair: "#1E1A1F", hairShade: "#0E0B0F", hairTip: "#E8792D", tipStart: 0.6,
    back: "long", top: "smooth", fringe: "pointed",
    eye: "#F28AB2", eyeDeep: "#A0306A", mouth: "none",
    outfit: { color: "#F7A8C4", trim: "#D86E95", detail: "hemp", accent: "#7A3A55" },
    acc: ["bamboo", "pink-ribbon"],
  },
  zenitsu: {
    hair: "#FFD23F", hairShade: "#C98A10", hairTip: "#F28C28", tipStart: 0.55,
    back: "short", top: "spiky", fringe: "spiky",
    eye: "#E0A526", eyeDeep: "#8A5A00", mouth: "open",
    outfit: { color: "#F7A531", trim: "#FFFFFF", detail: "triangles" },
    acc: ["brows-up"],
  },

  // ── Jujutsu Kaisen ──
  yuji: {
    hair: "#F7A1B5", hairShade: "#B85A72", back: "short", top: "spiky", fringe: "spiky",
    eye: "#9A6440", eyeDeep: "#4A2A16", mouth: "grin",
    outfit: { color: "#1F2A44", trim: "#E04848", detail: "highcollar" },
    acc: ["face-marks"],
  },
  gojo: {
    hair: "#F4F6FA", hairShade: "#9AA3B5", back: "short", top: "spiky", fringe: "spiky",
    eye: "#6FD3FF", eyeDeep: "#1D6FB8", eyes: "blindfold", mouth: "smile",
    outfit: { color: "#1F2A44", trim: "#1F2A44", detail: "highcollar" },
  },
} satisfies Record<string, ChibiSpec>;

export type ChibiId = keyof typeof CHIBI_ROSTER;
