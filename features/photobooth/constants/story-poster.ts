import type { LayoutId, PosterThemeId } from "../types/photobooth";
import { MUSIC_DEFAULT_ARTIST, MUSIC_DEFAULT_TITLE, isMusicPosterTheme } from "./music-poster";

/**
 * Story-sized (9:16) posters drawn straight from the photos: phone-screen
 * mockups (album, calendar, camera), gingham scrapbook and a year "recap".
 * Generic UI only: no real app names, logos or brand marks.
 */
export type StoryPosterThemeId = Extract<
  PosterThemeId,
  | "phone-album"
  | "phone-calendar"
  | "phone-camera"
  | "phone-notes"
  | "phone-instagram"
  | "gingham-red"
  | "gingham-blue"
  | "recap-pop"
  | "recap-night"
  | "cute-pink"
  | "cute-bear"
  | "cute-frog"
  | "cute-night"
>;

export type StoryLook = "album" | "calendar" | "camera" | "notes" | "instagram" | "gingham" | "recap" | "cute";

export interface StoryPosterThemeMeta {
  id: StoryPosterThemeId;
  name: string;
  description: string;
  swatch: string;
  /** Accent ink for the mini preview art. */
  ink: string;
  look: StoryLook;
  /** How many photos the design shows (sets the template's upload slots). */
  photoCount: 3 | 4;
}

export const STORY_POSTER_THEMES: StoryPosterThemeMeta[] = [
  {
    id: "phone-album",
    ink: "#111114",
    name: "Album Foto",
    description: "Galeri HP: foto dipilih, notif & tulisan \"today\"",
    swatch: "linear-gradient(180deg, #FFFFFF 0%, #F2F2F7 100%)",
    look: "album",
    photoCount: 4,
  },
  {
    id: "phone-calendar",
    ink: "#1C1C1E",
    name: "Kalender",
    description: "Kalender bulan ini di atas foto besarmu",
    swatch: "linear-gradient(180deg, #FFFDF6 0%, #F4EEDF 100%)",
    look: "calendar",
    photoCount: 4,
  },
  {
    id: "phone-camera",
    ink: "#FFFFFF",
    name: "Kamera HP",
    description: "Layar kamera + tempelan foto, bubble & catatan",
    swatch: "linear-gradient(180deg, #1A1A1A 0%, #000000 100%)",
    look: "camera",
    photoCount: 3,
  },
  {
    id: "phone-notes",
    ink: "#1C1C1E",
    name: "Notes HP",
    description: "Kolase foto + widget catatan, to-do & chat",
    swatch: "linear-gradient(180deg, #F7F5EF 0%, #ECE8DD 100%)",
    look: "notes",
    photoCount: 4,
  },
  {
    id: "phone-instagram",
    ink: "#111111",
    name: "Instagram Feed",
    description: "Foto besar, judul tebal & jendela postingan",
    swatch: "linear-gradient(180deg, #E9E9EC 0%, #CFCFD6 100%)",
    look: "instagram",
    photoCount: 3,
  },
  {
    id: "gingham-red",
    ink: "#B3202E",
    name: "Gingham Merah",
    description: "Scrapbook rame: gingham, film strip, player & ceri",
    swatch: "repeating-linear-gradient(0deg, rgba(214,48,61,.45) 0 10px, transparent 10px 20px), repeating-linear-gradient(90deg, rgba(214,48,61,.45) 0 10px, #FFF6F2 10px 20px)",
    look: "gingham",
    photoCount: 4,
  },
  {
    id: "gingham-blue",
    ink: "#23508F",
    name: "Gingham Biru",
    description: "Kotak-kotak biru muda, kalem & manis",
    swatch: "repeating-linear-gradient(0deg, rgba(74,134,212,.4) 0 10px, transparent 10px 20px), repeating-linear-gradient(90deg, rgba(74,134,212,.4) 0 10px, #F5FAFF 10px 20px)",
    look: "gingham",
    photoCount: 4,
  },
  {
    id: "recap-pop",
    ink: "#111111",
    name: "Recap Pop",
    description: "Rangkuman momen ala recap akhir tahun",
    swatch: "linear-gradient(135deg, #C6F432 0%, #C6F432 45%, #FF5FA2 45%, #FF5FA2 70%, #2B2BD9 70%)",
    look: "recap",
    photoCount: 4,
  },
  {
    id: "recap-night",
    ink: "#FFFFFF",
    name: "Recap Night",
    description: "Versi gelap, ungu & oranye menyala",
    swatch: "linear-gradient(135deg, #14102A 0%, #14102A 50%, #7B3FF2 50%, #7B3FF2 72%, #FF8A3D 72%)",
    look: "recap",
    photoCount: 4,
  },
  {
    id: "cute-pink",
    ink: "#E0457B",
    name: "Kelinci Stroberi",
    description: "Pink manis, kelinci, anak anjing & stroberi",
    swatch: "radial-gradient(circle, #FFD1E1 18%, transparent 19%) 0 0 / 22px 22px, #FFF0F5",
    look: "cute",
    photoCount: 4,
  },
  {
    id: "cute-bear",
    ink: "#8A5A3C",
    name: "Beruang Kafe",
    description: "Krem cokelat, beruang, mochi & anak ayam",
    swatch: "repeating-linear-gradient(45deg, #F6E7D2 0 10px, #FFF8EE 10px 20px)",
    look: "cute",
    photoCount: 4,
  },
  {
    id: "cute-frog",
    ink: "#2F8A57",
    name: "Kebun Kodok",
    description: "Mint segar, kodok, anak ayam & awan",
    swatch: "radial-gradient(circle, #C6F0D6 18%, transparent 19%) 0 0 / 22px 22px, #EEFBF2",
    look: "cute",
    photoCount: 4,
  },
  {
    id: "cute-night",
    ink: "#6B4FD8",
    name: "Hantu Mimpi",
    description: "Lavender malam, hantu imut & bintang",
    swatch: "radial-gradient(circle, #FFF6C9 8%, transparent 9%) 0 0 / 26px 26px, linear-gradient(180deg, #3B2D7A, #7B67D6)",
    look: "cute",
    photoCount: 4,
  },
];

const STORY_IDS = new Set<PosterThemeId>(STORY_POSTER_THEMES.map((t) => t.id));

export function isStoryPosterTheme(id: PosterThemeId): id is StoryPosterThemeId {
  return STORY_IDS.has(id);
}

export function getStoryTheme(id: StoryPosterThemeId): StoryPosterThemeMeta {
  return STORY_POSTER_THEMES.find((t) => t.id === id) ?? STORY_POSTER_THEMES[0];
}

/** Posters drawn from the raw photos (no strips, so no frame picker). */
export function isPhotoPosterTheme(id: PosterThemeId): boolean {
  return isMusicPosterTheme(id) || isStoryPosterTheme(id);
}

export function storyLayoutFor(count: StoryPosterThemeMeta["photoCount"]): LayoutId {
  return count === 3 ? "strip-3" : "strip-4";
}

export const MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/** Reads "YYYY.MM.DD" (the app's date stamp); falls back to today. */
export function parseStamp(text: string | undefined): Date {
  const m = text?.trim().match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})$/);
  if (m) {
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date();
}

export interface PosterTextConfig {
  titleLabel: string;
  titleDefault: string;
  titleMax: number;
  /** Second text line (stored in `posterArtist`). */
  subtitleLabel?: string;
  subtitleDefault?: string;
  /** Label for the "which photo is the main one" picker, if the design has one. */
  coverLabel?: string;
}

/** Text fields shown in the editor for photo-based posters, plus their defaults. */
export function getPosterTextConfig(id: PosterThemeId, dateText?: string): PosterTextConfig | null {
  if (isMusicPosterTheme(id)) {
    return {
      titleLabel: "Judul lagu",
      titleDefault: MUSIC_DEFAULT_TITLE,
      titleMax: 32,
      subtitleLabel: "Nama artis",
      subtitleDefault: MUSIC_DEFAULT_ARTIST,
      coverLabel: "Foto sampul (yang di tengah)",
    };
  }
  if (!isStoryPosterTheme(id)) return null;
  const date = parseStamp(dateText);
  switch (getStoryTheme(id).look) {
    case "album":
      return {
        titleLabel: "Tulisan besar",
        titleDefault: "today",
        titleMax: 12,
        subtitleLabel: "Tulisan kecil di atasnya",
        subtitleDefault: "memories of",
        coverLabel: "Foto utama",
      };
    case "calendar":
      return {
        titleLabel: "Nama bulan",
        titleDefault: MONTHS_EN[date.getMonth()],
        titleMax: 12,
        subtitleLabel: "Catatan kecil",
        subtitleDefault: "best day ever ♡",
        coverLabel: "Foto besar",
      };
    case "camera":
      return {
        titleLabel: "Tulisan di bubble",
        titleDefault: "love myself <3",
        titleMax: 24,
        subtitleLabel: "Label foto tempelan",
        subtitleDefault: "ate this shoot",
        coverLabel: "Foto di layar kamera",
      };
    case "notes":
      return {
        titleLabel: "Judul catatan",
        titleDefault: "New photo dump today",
        titleMax: 26,
        subtitleLabel: "Isi catatan",
        subtitleDefault: "something sweet & cute ✦",
        coverLabel: "Foto besar",
      };
    case "instagram":
      return {
        titleLabel: "Tulisan besar",
        titleDefault: "BEST DAY",
        titleMax: 14,
        subtitleLabel: "Username",
        subtitleDefault: "kamu.bestie",
        coverLabel: "Foto utama",
      };
    case "gingham":
      return {
        titleLabel: "Judul",
        titleDefault: "best day ever!",
        titleMax: 18,
        subtitleLabel: "Catatan kecil",
        subtitleDefault: "kamu & aku ♡",
      };
    case "cute":
      return {
        titleLabel: "Judul",
        titleDefault: "Hari Lucu Kita",
        titleMax: 20,
        subtitleLabel: "Kata si karakter",
        subtitleDefault: "makasih udah main bareng!",
      };
    case "recap":
      return {
        titleLabel: "Judul recap",
        titleDefault: `Recap ${date.getFullYear()}`,
        titleMax: 18,
        subtitleLabel: "Nama kamu",
        subtitleDefault: "Kamu & Bestie",
        coverLabel: "Foto #1",
      };
  }
}
