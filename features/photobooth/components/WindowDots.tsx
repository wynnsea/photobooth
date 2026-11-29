/**
 * The classic red / yellow / green window buttons, used as a small decorative
 * accent on card headers. Purely visual.
 */
export function WindowDots({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-1.5 ${className}`} aria-hidden="true">
      <span className="h-3 w-3 rounded-full bg-[#FF5F57] ring-1 ring-black/10" />
      <span className="h-3 w-3 rounded-full bg-[#FEBC2E] ring-1 ring-black/10" />
      <span className="h-3 w-3 rounded-full bg-[#28C840] ring-1 ring-black/10" />
    </span>
  );
}
