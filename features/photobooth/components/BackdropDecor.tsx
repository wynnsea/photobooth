/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import { drawCharacterSticker } from "../lib/character-art";
import type { CharacterId } from "../types/photobooth";

/**
 * Decorative background: chibi characters re-coloured into the WYNNSEA sea
 * palette (duotone) plus a few line icons, scattered in the gaps around the
 * cards at low opacity so they blend in instead of competing with the UI.
 */

type Item =
  | { kind: "chibi"; id: CharacterId; x: string; y: string; size: number; rot: number; delay: number; wide?: boolean }
  | { kind: "icon"; icon: IconName; x: string; y: string; size: number; rot: number; delay: number; wide?: boolean };

type IconName = "camera" | "heart" | "star" | "shell" | "sparkle" | "film";

// x/y are viewport percentages. `wide` items only show on large screens,
// where the content column leaves empty margins.
const ITEMS: Item[] = [
  { kind: "chibi", id: "paimon", x: "1.5%", y: "16%", size: 96, rot: -10, delay: 0, wide: true },
  { kind: "chibi", id: "anya", x: "2.5%", y: "46%", size: 88, rot: 8, delay: 1.2, wide: true },
  { kind: "chibi", id: "bunny", x: "1%", y: "74%", size: 80, rot: -6, delay: 2.1, wide: true },
  { kind: "chibi", id: "kenma", x: "92%", y: "20%", size: 92, rot: 9, delay: 0.6, wide: true },
  { kind: "chibi", id: "bond", x: "93%", y: "50%", size: 90, rot: -8, delay: 1.8, wide: true },
  { kind: "chibi", id: "gojo", x: "91.5%", y: "77%", size: 84, rot: 6, delay: 2.6, wide: true },
  { kind: "chibi", id: "hinata", x: "33%", y: "1.5%", size: 54, rot: -12, delay: 0.9 },
  { kind: "chibi", id: "nezuko", x: "62%", y: "1%", size: 52, rot: 10, delay: 1.5 },
  { kind: "chibi", id: "chick", x: "48%", y: "92%", size: 58, rot: -8, delay: 0.3 },
  { kind: "chibi", id: "volleyball", x: "70%", y: "93%", size: 44, rot: 15, delay: 2.2 },
  { kind: "chibi", id: "kitty", x: "22%", y: "93%", size: 54, rot: 6, delay: 1.1 },
  { kind: "icon", icon: "camera", x: "5%", y: "6%", size: 30, rot: -14, delay: 0.4, wide: true },
  { kind: "icon", icon: "shell", x: "5.5%", y: "63%", size: 28, rot: 12, delay: 1.6, wide: true },
  { kind: "icon", icon: "heart", x: "4%", y: "89%", size: 24, rot: -8, delay: 2.4, wide: true },
  { kind: "icon", icon: "star", x: "95%", y: "8%", size: 26, rot: 10, delay: 0.8, wide: true },
  { kind: "icon", icon: "film", x: "95.5%", y: "36%", size: 30, rot: -10, delay: 1.9, wide: true },
  { kind: "icon", icon: "sparkle", x: "96%", y: "66%", size: 24, rot: 0, delay: 2.8, wide: true },
  { kind: "icon", icon: "sparkle", x: "42%", y: "3%", size: 18, rot: 0, delay: 1.3 },
  { kind: "icon", icon: "heart", x: "57%", y: "95%", size: 20, rot: 10, delay: 0.7 },
  { kind: "icon", icon: "star", x: "12%", y: "96%", size: 20, rot: -6, delay: 2 },
  { kind: "icon", icon: "shell", x: "83%", y: "95%", size: 22, rot: 8, delay: 1.4 },
];

const SEA = "#2A5677";

/** Renders a chibi sticker, then recolours it into a single sea-blue duotone. */
function renderTinted(id: CharacterId, size: number): string {
  const px = Math.round(size * 2);
  const art = document.createElement("canvas");
  art.width = px;
  art.height = px;
  const actx = art.getContext("2d");
  if (!actx) return "";
  drawCharacterSticker(actx, id, px / 2, px / 2, px * 0.78);

  const out = document.createElement("canvas");
  out.width = px;
  out.height = px;
  const ctx = out.getContext("2d");
  if (!ctx) return "";
  ctx.filter = "grayscale(1) contrast(0.85) brightness(1.1)";
  ctx.drawImage(art, 0, 0);
  ctx.filter = "none";
  ctx.globalCompositeOperation = "color";
  ctx.fillStyle = SEA;
  ctx.fillRect(0, 0, px, px);
  // `color` blending also paints the transparent area; clip back to the sticker shape.
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(art, 0, 0);
  return out.toDataURL("image/png");
}

function DecorIcon({ name, size }: { name: IconName; size: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (name) {
    case "camera":
      return (
        <svg {...common}>
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
        </svg>
      );
    case "star":
      return (
        <svg {...common}>
          <path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7L12 3z" />
        </svg>
      );
    case "shell":
      return (
        <svg {...common}>
          <path d="M12 20c-5 0-8-3.5-8-8a8 8 0 0 1 16 0c0 4.5-3 8-8 8z" />
          <path d="M12 20V6M12 20l-5-11M12 20l5-11M12 20L4.5 13M12 20l7.5-7" />
        </svg>
      );
    case "film":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M7 4v16M17 4v16M3 8h4M3 12h4M3 16h4M17 8h4M17 12h4M17 16h4" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z" />
        </svg>
      );
  }
}

export function BackdropDecor() {
  const [chibis, setChibis] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      // Wait a frame so the decor never delays the first paint of the app.
      await new Promise((resolve) => window.requestAnimationFrame(resolve));
      const next: Record<string, string> = {};
      ITEMS.forEach((item, idx) => {
        if (item.kind === "chibi") next[idx] = renderTinted(item.id, item.size);
      });
      if (!cancelled) setChibis(next);
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {ITEMS.map((item, idx) => {
        const visibility = item.wide ? "hidden xl:block" : "hidden md:block";
        const style = {
          left: item.x,
          top: item.y,
          animationDelay: `${item.delay}s`,
          ["--rot" as string]: `${item.rot}deg`,
        };

        if (item.kind === "icon") {
          return (
            <span
              key={idx}
              className={`animate-drift absolute text-sea-400 opacity-35 ${visibility}`}
              style={style}
            >
              <DecorIcon name={item.icon} size={item.size} />
            </span>
          );
        }

        const src = chibis[idx];
        if (!src) return null;
        return (
          <img
            key={idx}
            src={src}
            alt=""
            width={item.size}
            height={item.size}
            className={`animate-drift absolute opacity-30 ${visibility}`}
            style={style}
          />
        );
      })}
    </div>
  );
}
