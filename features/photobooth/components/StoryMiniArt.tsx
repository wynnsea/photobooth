import type { StoryLook } from "../constants/story-poster";

const PHOTO = "linear-gradient(135deg, #9CC8F0 0%, #6E8FE0 55%, #F0A6C8 100%)";
const PHOTO_WARM = "linear-gradient(135deg, #FFD3A6 0%, #F08FA6 60%, #A88BE8 100%)";

/**
 * Tiny CSS drawing of a story poster (9:16 sheet, centred), used on theme
 * cards and in the template gallery. Purely decorative.
 */
export function StoryMiniArt({ look, ink, small = false }: { look: StoryLook; ink?: string; small?: boolean }) {
  const phone = look === "album" || look === "calendar" || look === "camera";
  return (
    <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <span
        className={`relative block aspect-[9/16] overflow-hidden ${small ? "h-[86%] rounded-[6px]" : "h-[80%] rounded-[12px]"} ${
          phone ? "shadow-lg ring-[3px] ring-slate-900" : "shadow-md"
        }`}
        style={{ color: ink }}
      >
        {look === "album" && <Album />}
        {look === "calendar" && <Calendar />}
        {look === "camera" && <Camera />}
        {look === "gingham" && <Gingham />}
        {look === "recap" && <Recap />}
        {look === "cute" && <Cute />}
        {look === "notes" && <Notes />}
        {look === "instagram" && <Instagram />}
      </span>
    </span>
  );
}

function Album() {
  return (
    <span className="absolute inset-0 bg-white">
      <span className="absolute left-[8%] top-[9%] h-[4%] w-[45%] rounded-sm bg-slate-800" />
      <span className="absolute left-[6%] right-[6%] top-[18%] h-[50%] rounded-[8%]" style={{ background: PHOTO }} />
      <span className="absolute left-[6%] right-[6%] top-[71%] flex h-[16%] gap-[4%]">
        {[0, 1, 2].map((i) => (
          <span key={i} className="flex-1 rounded-[12%]" style={{ background: i === 1 ? PHOTO_WARM : PHOTO }} />
        ))}
      </span>
      <span className="absolute inset-x-0 bottom-0 h-[8%] border-t border-slate-200 bg-slate-50" />
    </span>
  );
}

function Calendar() {
  return (
    <span className="absolute inset-0 bg-[#FBF7EE]">
      <span className="absolute left-[8%] top-[8%] h-[6%] w-[50%] rounded-sm bg-slate-800" />
      <span className="absolute left-[7%] top-[18%] h-[28%] w-[55%] rounded-[8%]" style={{ background: PHOTO }} />
      <span className="absolute right-[7%] top-[18%] h-[13%] w-[30%] rounded-[10%]" style={{ background: PHOTO_WARM }} />
      <span className="absolute right-[7%] top-[33%] h-[13%] w-[30%] rounded-[10%]" style={{ background: PHOTO }} />
      <span className="absolute left-[7%] right-[7%] top-[52%] grid grid-cols-7 gap-[6%]">
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className={`aspect-square rounded-full ${
              i === 17 ? "bg-[#E5484D]" : i === 8 || i === 22 ? "bg-[#6E8FE0]" : "bg-slate-300"
            }`}
          />
        ))}
      </span>
    </span>
  );
}

function Camera() {
  return (
    <span className="absolute inset-0 bg-black">
      <span className="absolute inset-x-0 top-[11%] h-[75%]" style={{ background: PHOTO_WARM }}>
        <span className="absolute left-[36%] top-[36%] h-[20%] w-[28%] border border-[#FFD60A]" />
      </span>
      <span className="absolute bottom-[3%] left-1/2 aspect-square h-[8%] -translate-x-1/2 rounded-full bg-white ring-2 ring-black ring-offset-1 ring-offset-white" />
    </span>
  );
}

function Gingham() {
  return (
    <span className="absolute inset-[6%] rounded-[6%] bg-[#FFFDF8] shadow">
      <span className="absolute left-1/2 top-[8%] h-[5%] w-[60%] -translate-x-1/2 rounded-full bg-current opacity-80" />
      {[
        "left-[8%] top-[20%] -rotate-6",
        "right-[8%] top-[24%] rotate-6",
        "left-[8%] top-[52%] rotate-3",
        "right-[8%] top-[56%] -rotate-6",
      ].map((pos, i) => (
        <span key={i} className={`absolute h-[28%] w-[40%] bg-white p-[5%] pb-[14%] shadow ${pos}`}>
          <span className="block h-full w-full" style={{ background: i % 2 ? PHOTO_WARM : PHOTO }} />
        </span>
      ))}
    </span>
  );
}

function Recap() {
  return (
    <span className="absolute inset-0">
      <span className="absolute left-[8%] top-[6%] h-[7%] w-[70%] rounded-sm bg-current" />
      <span className="absolute left-[8%] top-[18%] aspect-square w-[52%] rounded-[8%] shadow-[2px_2px_0_rgba(0,0,0,0.85)]" style={{ background: PHOTO }} />
      <span className="absolute right-[8%] top-[19%] flex h-[22%] w-[24%] flex-col justify-between">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-[22%] rounded-sm bg-current opacity-80" />
        ))}
      </span>
      <span className="absolute inset-x-[6%] bottom-[6%] top-[52%] flex flex-col gap-[5%]">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="flex flex-1 items-center gap-[6%] rounded-[3px] bg-white/85 px-[4%]">
            <span className="aspect-square h-[70%] rounded-[2px]" style={{ background: i % 2 ? PHOTO_WARM : PHOTO }} />
            <span className="h-[25%] flex-1 rounded-sm bg-slate-800/70" />
          </span>
        ))}
      </span>
    </span>
  );
}

function Cute() {
  return (
    <span className="absolute inset-0">
      <span className="absolute left-[18%] right-[8%] top-[7%] h-[9%] rounded-full bg-current ring-2 ring-white" />
      <span className="absolute left-[4%] top-[4%] flex aspect-square w-[30%] items-center justify-center gap-[14%] rounded-full bg-[#FFF3E6] ring-2 ring-white">
        <span className="aspect-square w-[10%] rounded-full bg-slate-800" />
        <span className="aspect-square w-[10%] rounded-full bg-slate-800" />
      </span>
      <span className="absolute inset-x-[7%] bottom-[18%] top-[22%] grid grid-cols-2 gap-[5%] rounded-[10%] bg-white p-[6%] shadow">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="rounded-[18%]" style={{ background: i % 3 ? PHOTO : PHOTO_WARM }} />
        ))}
      </span>
      <span className="absolute bottom-[5%] left-[26%] right-[7%] h-[8%] rounded-full bg-white ring-1 ring-current" />
    </span>
  );
}

function Notes() {
  return (
    <span className="absolute inset-0 bg-[#F4F2EC]">
      <span className="absolute left-[6%] top-[6%] h-[38%] w-[52%] -rotate-2 bg-white p-[3%] shadow">
        <span className="block h-full w-full" style={{ background: PHOTO }} />
      </span>
      <span className="absolute right-[5%] top-[12%] h-[26%] w-[34%] rotate-3 bg-white p-[3%] shadow">
        <span className="block h-full w-full" style={{ background: PHOTO_WARM }} />
      </span>
      <span className="absolute right-[5%] top-[46%] h-[17%] w-[46%] rounded-[12%] bg-white shadow">
        <span className="absolute left-[10%] top-[18%] h-[18%] w-[40%] rounded-sm bg-[#FFD60A]" />
        <span className="absolute left-[10%] top-[52%] h-[12%] w-[70%] rounded-sm bg-slate-700" />
      </span>
      <span className="absolute bottom-[5%] left-[6%] h-[28%] w-[42%] rotate-2 bg-white p-[3%] shadow">
        <span className="block h-full w-full" style={{ background: PHOTO_WARM }} />
      </span>
      <span className="absolute bottom-[8%] right-[6%] h-[24%] w-[38%] -rotate-3 bg-white p-[3%] shadow">
        <span className="block h-full w-full" style={{ background: PHOTO }} />
      </span>
    </span>
  );
}

function Instagram() {
  return (
    <span className="absolute inset-0" style={{ background: PHOTO }}>
      <span className="absolute left-[5%] top-[6%] h-[7%] w-[80%] rounded-sm bg-white ring-2 ring-black" />
      <span className="absolute right-[5%] top-[24%] h-[28%] w-[38%] rounded-[8%] bg-white p-[2%] shadow">
        <span className="block h-[80%] w-full" style={{ background: PHOTO_WARM }} />
      </span>
      <span className="absolute bottom-[4%] right-[5%] h-[40%] w-[50%] rounded-[8%] bg-white p-[2%] pt-[6%] shadow">
        <span className="block h-[72%] w-full" style={{ background: PHOTO_WARM }} />
      </span>
      <span className="absolute left-[3%] top-[32%] h-[38%] w-[9%] rounded-full bg-white/80" />
    </span>
  );
}
