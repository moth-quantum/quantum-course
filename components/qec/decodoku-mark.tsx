import { cn } from "@/lib/utils"

/** Typographic echo of the original Decodoku logo: Φ over a Λ and a D. */
export function DecodokuMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-[1em] w-[1.35em] shrink-0 select-none items-center justify-center font-serif leading-none",
        className,
      )}
    >
      <span className="absolute left-[0.12em] italic text-primary/35">Λ</span>
      <span className="absolute right-0 text-accent/45">D</span>
      <span className="relative text-foreground/90">Φ</span>
    </span>
  )
}
