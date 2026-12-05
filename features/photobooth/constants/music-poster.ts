import type { PosterThemeId } from "../types/photobooth";

/**
 * "Now playing" posters: the photos become album covers in a music-player
 * screen (9:16, story-sized). Kept separate from the zine posters because they
 * use the raw photos instead of two finished strips.
 *
 * Generic music-player look only: no streaming-service names or logos.
 */
export type MusicPosterThemeId = Extract<PosterThemeId, "now-playing" | "now-playing-rose">;

export interface MusicPosterThemeMeta {
  id: MusicPosterThemeId;
  name: string;
  description: string;
  swatch: string;
}

export const MUSIC_POSTER_THEMES: MusicPosterThemeMeta[] = [
  {
    id: "now-playing",
    name: "Now Playing",
    description: "Player musik biru malam, foto jadi cover lagu",
    swatch: "radial-gradient(circle at 50% 30%, #2A5BA8 0%, #0B1A33 55%, #050B16 100%)",
  },
  {
    id: "now-playing-rose",
    name: "Now Playing Rose",
    description: "Versi pink-plum yang lebih manis",
    swatch: "radial-gradient(circle at 50% 30%, #A23E78 0%, #2A0F24 55%, #12060F 100%)",
  },
];

export const MUSIC_DEFAULT_TITLE = "Momen Kita";
export const MUSIC_DEFAULT_ARTIST = "Kamu & Bestie";

export function isMusicPosterTheme(id: PosterThemeId): id is MusicPosterThemeId {
  return id === "now-playing" || id === "now-playing-rose";
}

/** Labels and defaults for the poster's text fields in the editor. */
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

/** Only the music posters have their own text fields; the other posters use the plain title. */
export function getPosterTextConfig(id: PosterThemeId): PosterTextConfig | null {
  if (!isMusicPosterTheme(id)) return null;
  return {
    titleLabel: "Judul lagu",
    titleDefault: MUSIC_DEFAULT_TITLE,
    titleMax: 32,
    subtitleLabel: "Nama artis",
    subtitleDefault: MUSIC_DEFAULT_ARTIST,
    coverLabel: "Foto sampul (yang di tengah)",
  };
}
