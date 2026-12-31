import { forwardRef } from "react"
import { cn } from "@/lib/utils"
import { type ErrorEdge, type Puzzle, chargeLabel, isBoundary, mod } from "./decodoku-math"
import { logoGlyphClass } from "./decodoku-glyph"

type Props = {
  puzzle: Puzzle
  moves: ErrorEdge[]
  nonabelian: boolean
  success: boolean
}

export const DecodokuReview = forwardRef<HTMLElement, Props>(function DecodokuReview(
  { puzzle, moves, nonabelian, success },
  ref,
) {
  return (
    <section
      ref={ref}
      aria-labelledby="review-heading"
      className="flex w-full max-w-[min(80vh,640px)] scroll-mt-6 flex-col gap-4 rounded-xl border border-border bg-card/60 p-4"
    >
      <div className="flex flex-col gap-1">
        <h2 id="review-heading" className="font-display text-lg font-semibold">
          How did you do?
        </h2>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
          {success
            ? "Your moves and the real errors join up into chains that end on the same boundary or close on themselves, so they cancel."
            : "Your moves and the real errors join up into a chain that stretches from one boundary to the other. That chain is a logical error."}{" "}
          Compare where the errors really were with the paths you chose.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <MiniBoard title="Syndrome" caption="The defects you were given." puzzle={puzzle} nonabelian={nonabelian} />
        <MiniBoard
          title="Actual errors"
          caption="What really happened."
          puzzle={puzzle}
          nonabelian={nonabelian}
          faintDefects
          lines={puzzle.errors}
          lineColor="stroke-cyan"
        />
        <MiniBoard
          title="Your solution"
          caption={`${moves.length} ${moves.length === 1 ? "move" : "moves"}.`}
          puzzle={puzzle}
          nonabelian={nonabelian}
          faintDefects
          lines={moves}
          lineColor="stroke-primary"
          manhattan
        />
      </div>
    </section>
  )
})

function MiniBoard({
  title,
  caption,
  puzzle,
  nonabelian,
  faintDefects = false,
  lines = [],
  lineColor,
  manhattan = false,
}: {
  title: string
  caption: string
  puzzle: Puzzle
  nonabelian: boolean
  faintDefects?: boolean
  lines?: ErrorEdge[]
  lineColor?: string
  manhattan?: boolean
}) {
  const { size, k, syndrome } = puzzle
  return (
    <figure className="flex flex-col gap-2">
      <svg viewBox={`0 0 ${size} ${size}`} className="aspect-square w-full" role="img" aria-label={`${title}: ${caption}`}>
        {Array.from({ length: size }, (_, x) =>
          Array.from({ length: size }, (_, y) => {
            const edge = isBoundary(x, size)
            const charged = !edge && mod(syndrome[x][y], k) !== 0
            const label = charged ? chargeLabel(syndrome[x][y], k, nonabelian) : ""
            return (
              <g key={`${x}-${y}`}>
                <rect
                  x={x + 0.05}
                  y={y + 0.05}
                  width={0.9}
                  height={0.9}
                  rx={0.1}
                  className={cn(
                    edge ? "fill-amber/70" : charged ? (faintDefects ? "fill-rose/45" : "fill-rose") : "fill-violet/25",
                  )}
                />
                {label && !faintDefects && (
                  <text
                    x={x + 0.5}
                    y={y + 0.52}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={0.5}
                    className={cn("fill-background font-mono font-bold", logoGlyphClass(label))}
                  >
                    {label}
                  </text>
                )}
              </g>
            )
          }),
        )}
        {lines.map((l, i) =>
          manhattan ? (
            <g key={i}>
              <polyline
                points={`${l.x0 + 0.5},${l.y0 + 0.5} ${l.x1 + 0.5},${l.y0 + 0.5} ${l.x1 + 0.5},${l.y1 + 0.5}`}
                fill="none"
                strokeWidth={0.16}
                strokeLinecap="round"
                strokeLinejoin="round"
                className={lineColor}
              />
              <circle cx={l.x1 + 0.5} cy={l.y1 + 0.5} r={0.18} className="fill-primary" />
            </g>
          ) : (
            <line
              key={i}
              x1={l.x0 + 0.5}
              y1={l.y0 + 0.5}
              x2={l.x1 + 0.5}
              y2={l.y1 + 0.5}
              strokeWidth={0.16}
              strokeLinecap="round"
              className={lineColor}
            />
          ),
        )}
      </svg>
      <figcaption className="flex flex-col">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs text-muted-foreground">{caption}</span>
      </figcaption>
    </figure>
  )
}
