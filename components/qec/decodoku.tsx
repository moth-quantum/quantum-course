"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { logoGlyphClass } from "./decodoku-glyph"
import { DecodokuReview } from "./decodoku-review"
import {
  type DecodokuSettings,
  type ErrorEdge,
  type Puzzle,
  boundaryParity,
  bulkCharge,
  chargeLabel,
  generatePuzzle,
  isBoundary,
  mod,
} from "./decodoku-math"

type Cell = { x: number; y: number }

const DEFAULTS: DecodokuSettings = { d: 9, k: 2, p: 0.1, nonabelian: false }

const VARIANTS: { label: string; hint: string; settings: Partial<DecodokuSettings> }[] = [
  { label: "Pairs", hint: "k = 2", settings: { k: 2, nonabelian: false } },
  { label: "Mod 3", hint: "k = 3", settings: { k: 3, nonabelian: false } },
  { label: "Mod 6", hint: "k = 6", settings: { k: 6, nonabelian: false } },
  { label: "Non-Abelian", hint: "k = 6, Λ / Φ", settings: { k: 6, nonabelian: true } },
]

const cloneGrid = (g: number[][]) => g.map((col) => col.slice())

export function Decodoku() {
  const [settings, setSettings] = useState<DecodokuSettings>(DEFAULTS)
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [grid, setGrid] = useState<number[][]>([])
  const [selected, setSelected] = useState<Cell | null>(null)
  const [moves, setMoves] = useState(0)
  const [path, setPath] = useState<ErrorEdge[]>([])
  const [distance, setDistance] = useState(0)
  const [showErrors, setShowErrors] = useState(false)
  const [score, setScore] = useState({ won: 0, played: 0 })

  const start = useCallback((s: DecodokuSettings) => {
    const pz = generatePuzzle(s)
    setPuzzle(pz)
    setGrid(cloneGrid(pz.syndrome))
    setSelected(null)
    setMoves(0)
    setPath([])
    setDistance(0)
    setShowErrors(false)
  }, [])

  useEffect(() => {
    start(DEFAULTS)
  }, [start])

  const k = settings.k
  const size = puzzle?.size ?? settings.d + 1
  const remaining = puzzle ? bulkCharge(grid, puzzle.k) : 0
  const done = puzzle !== null && remaining === 0

  const result = useMemo(() => {
    if (!puzzle || !done) return null
    const corrections: [number, number] = [boundaryParity(grid, puzzle.k, 0), boundaryParity(grid, puzzle.k, 1)]
    const success = mod(corrections[0] + puzzle.boundaryErrors[0], puzzle.k) === 0
    return { corrections, success }
  }, [puzzle, grid, done])

  const [recorded, setRecorded] = useState<Puzzle | null>(null)
  useEffect(() => {
    if (result && puzzle && recorded !== puzzle) {
      setRecorded(puzzle)
      setScore((s) => ({ won: s.won + (result.success ? 1 : 0), played: s.played + 1 }))
    }
  }, [result, puzzle, recorded])

  const reviewRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!done) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    reviewRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
  }, [done])

  function isCharged(c: Cell) {
    return !!puzzle && !isBoundary(c.x, size) && mod(grid[c.x]?.[c.y] ?? 0, puzzle.k) !== 0
  }

  function moveCharge(from: Cell, to: Cell) {
    const next = cloneGrid(grid)
    next[to.x][to.y] += next[from.x][from.y]
    next[from.x][from.y] = 0
    setGrid(next)
    setMoves((m) => m + 1)
    setPath((p) => [...p, { x0: from.x, y0: from.y, x1: to.x, y1: to.y }])
    setDistance((dd) => dd + Math.abs(to.x - from.x) + Math.abs(to.y - from.y))
    setSelected(null)
  }

  function clickCell(x: number, y: number) {
    if (!puzzle || done) return
    if (!selected) {
      if (isCharged({ x, y })) setSelected({ x, y })
      return
    }
    if (selected.x === x && selected.y === y) {
      setSelected(null)
      return
    }
    moveCharge(selected, { x, y })
  }

  const drag = useRef<{ from: Cell; moved: boolean } | null>(null)
  const suppressClick = useRef(false)
  const [dragFrom, setDragFrom] = useState<Cell | null>(null)
  const [dragTo, setDragTo] = useState<Cell | null>(null)

  function cellAt(clientX: number, clientY: number): Cell | null {
    const el = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>("[data-cell]")
    if (!el) return null
    return { x: Number(el.dataset.x), y: Number(el.dataset.y) }
  }

  function endDrag() {
    drag.current = null
    setDragFrom(null)
    setDragTo(null)
  }

  function onBoardPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    suppressClick.current = false
    if (!puzzle || done || e.button !== 0) return
    const c = cellAt(e.clientX, e.clientY)
    if (!c || !isCharged(c)) return
    drag.current = { from: c, moved: false }
  }

  function onBoardPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) return
    const c = cellAt(e.clientX, e.clientY)
    const away = c && (c.x !== d.from.x || c.y !== d.from.y)
    if (away && !d.moved) {
      d.moved = true
      // Capture only once dragging, so a plain tap still delivers its click to the cell.
      e.currentTarget.setPointerCapture(e.pointerId)
      setSelected(null)
      setDragFrom(d.from)
    }
    if (d.moved) setDragTo(away ? c : null)
  }

  function onBoardPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current
    endDrag()
    if (!d?.moved) return
    suppressClick.current = true
    const c = cellAt(e.clientX, e.clientY)
    if (c && (c.x !== d.from.x || c.y !== d.from.y)) moveCharge(d.from, c)
  }

  function onBoardClickCapture(e: React.MouseEvent) {
    if (!suppressClick.current) return
    suppressClick.current = false
    e.stopPropagation()
    e.preventDefault()
  }

  function restartSame() {
    if (!puzzle) return
    setGrid(cloneGrid(puzzle.syndrome))
    setSelected(null)
    setMoves(0)
    setPath([])
    setDistance(0)
    setShowErrors(false)
  }

  function update(patch: Partial<DecodokuSettings>) {
    const s = { ...settings, ...patch }
    if (s.k % 2 !== 0) s.nonabelian = false
    setSettings(s)
    start(s)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null)
      if (e.key === "n" || e.key === "N") start(settings)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [start, settings])

  const status = !puzzle
    ? "Generating errors…"
    : done
      ? result?.success
        ? "Correction successful — the logical state survived."
        : "Correction unsuccessful — you completed a logical error."
      : selected
        ? "Choose a cell or boundary to move it to."
        : "Choose a cell with a defect."

  const boundaryTone = done ? (result?.success ? "emerald" : "rose") : "amber"

  return (
    <div className="decodoku-bg min-h-[100dvh]">
      <header className="flex items-center gap-3 border-b border-border/60 px-4 py-2.5 md:px-6">
        <Link href="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          {"← All lectures"}
        </Link>
        <span className="text-border" aria-hidden="true">
          /
        </span>
        <span className="font-display text-sm font-semibold">Decodoku</span>
        <span className="ml-auto font-mono text-xs text-muted-foreground">
          {score.won}/{score.played} solved
        </span>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:py-12 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="board-heading" className="flex flex-col items-center gap-4">
          <h1 id="board-heading" className="sr-only">
            Decodoku board
          </h1>
          <p
            role="status"
            aria-live="polite"
            className={cn(
              "w-full max-w-[min(80vh,640px)] rounded-xl border px-4 py-2.5 text-center text-sm font-medium",
              done
                ? result?.success
                  ? "border-emerald/40 bg-emerald/10 text-emerald"
                  : "border-rose/40 bg-rose/10 text-rose"
                : "border-border bg-card/60 text-foreground",
            )}
          >
            {status}
          </p>

          <div className="relative aspect-square w-full max-w-[min(80vh,640px)]">
            <div
              className="grid h-full w-full select-none gap-[3px]"
              style={{ gridTemplateColumns: `repeat(${size}, 1fr)`, gridTemplateRows: `repeat(${size}, 1fr)` }}
              onPointerDown={onBoardPointerDown}
              onPointerMove={onBoardPointerMove}
              onPointerUp={onBoardPointerUp}
              onPointerCancel={endDrag}
              onClickCapture={onBoardClickCapture}
            >
              {Array.from({ length: size }, (_, y) =>
                Array.from({ length: size }, (_, x) => {
                  const edge = isBoundary(x, size)
                  const v = grid[x]?.[y] ?? 0
                  const charged = !edge && mod(v, k) !== 0
                  const isSel =
                    (selected?.x === x && selected?.y === y) || (dragFrom?.x === x && dragFrom?.y === y)
                  const isDropTarget = dragTo?.x === x && dragTo?.y === y
                  const side = x === 0 ? 0 : 1
                  let edgeLabel = ""
                  if (edge && done && puzzle && result) {
                    if (y === 0) edgeLabel = String(puzzle.boundaryErrors[side])
                    if (y === size - 1) edgeLabel = String(result.corrections[side])
                  }
                  const label = edge ? edgeLabel : chargeLabel(v, k, settings.nonabelian)
                  const logoGlyph = logoGlyphClass(label)
                  return (
                    <button
                      key={`${x}-${y}`}
                      type="button"
                      data-cell=""
                      data-x={x}
                      data-y={y}
                      onClick={() => clickCell(x, y)}
                      disabled={!puzzle || done || (!selected && !charged)}
                      aria-pressed={isSel}
                      aria-label={
                        edge
                          ? `${side === 0 ? "Left" : "Right"} boundary, row ${y + 1}`
                          : `Cell ${x}, ${y + 1}${charged ? `, error${label ? ` ${label}` : ""}` : ""}`
                      }
                      className={cn(
                        "grid place-items-center rounded-[4px] font-mono text-[clamp(9px,1.6vw,15px)] font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-default",
                        edge
                          ? boundaryTone === "emerald"
                            ? "bg-emerald/70 text-background"
                            : boundaryTone === "rose"
                              ? "bg-rose/70 text-background"
                              : "bg-amber/70 text-background"
                          : charged
                            ? "bg-rose text-background shadow-[0_0_14px_-2px_var(--rose)]"
                            : "bg-violet/25",
                        charged && "touch-none",
                        selected && !isSel && "hover:ring-2 hover:ring-accent",
                        !selected && !dragFrom && charged && "hover:scale-105",
                        isSel && "scale-105 ring-2 ring-foreground",
                        isDropTarget && "ring-2 ring-accent",
                        !edge && logoGlyph && cn(logoGlyph, "text-[clamp(18px,3.2vw,32px)] leading-none"),
                      )}
                    >
                      {label}
                    </button>
                  )
                }),
              )}
            </div>

            {dragFrom && dragTo && (
              <svg
                viewBox={`0 0 ${size} ${size}`}
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <line
                  x1={dragFrom.x + 0.5}
                  y1={dragFrom.y + 0.5}
                  x2={dragTo.x + 0.5}
                  y2={dragTo.y + 0.5}
                  stroke="var(--accent)"
                  strokeWidth={0.12}
                  strokeLinecap="round"
                  strokeDasharray="0.25 0.2"
                />
              </svg>
            )}

            {showErrors && puzzle && (
              <svg
                viewBox={`0 0 ${size} ${size}`}
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {puzzle.errors.map((e, i) => (
                  <line
                    key={i}
                    x1={e.x0 + 0.5}
                    y1={e.y0 + 0.5}
                    x2={e.x1 + 0.5}
                    y2={e.y1 + 0.5}
                    stroke="var(--cyan)"
                    strokeWidth={0.14}
                    strokeLinecap="round"
                  />
                ))}
              </svg>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => start(settings)}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              New puzzle
            </button>
            <button
              type="button"
              onClick={restartSame}
              className="rounded-lg border border-border bg-card/60 px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary"
            >
              Retry this puzzle
            </button>
            <button
              type="button"
              onClick={() => setShowErrors((s) => !s)}
              disabled={!puzzle}
              aria-pressed={showErrors}
              className="rounded-lg border border-border bg-card/60 px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary disabled:opacity-40"
            >
              {showErrors ? "Hide errors" : "Reveal errors"}
            </button>
          </div>

          {done && puzzle && result && (
            <DecodokuReview
              ref={reviewRef}
              puzzle={puzzle}
              moves={path}
              nonabelian={settings.nonabelian}
              success={result.success}
            />
          )}
        </section>

        <aside className="flex flex-col gap-5">
          <div>
            <h2 className="font-logo text-4xl font-normal leading-tight text-logo-d">Decodoku</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Decoding is the part of quantum error correction where you work out what the syndrome means, and it is a lot
              like solving a puzzle. The board is a decoding graph: think of it as a distance-d repetition code run for d
              rounds, or as a distance-d surface code. The red nodes shouldn&apos;t be there, so clean them up by moving
              them together or off a boundary, using as little total distance as you can.
            </p>
          </div>

          <div role="group" aria-label="Game variant" className="grid grid-cols-2 gap-2">
            {VARIANTS.map((variant) => {
              const active =
                settings.k === variant.settings.k && settings.nonabelian === (variant.settings.nonabelian ?? false)
              return (
                <button
                  key={variant.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update(variant.settings)}
                  className={cn(
                    "flex flex-col rounded-xl border px-2 py-2 text-left text-sm font-semibold transition-colors",
                    active
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-card/60 text-muted-foreground hover:bg-secondary",
                  )}
                >
                  {variant.label}
                  <span className="font-mono text-[11px] font-normal text-muted-foreground">{variant.hint}</span>
                </button>
              )
            })}
          </div>

          <dl className="grid grid-cols-3 gap-2">
            {[
              ["Defects", remaining],
              ["Moves", moves],
              ["Distance", distance],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-border bg-card/60 px-3 py-2">
                <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</dt>
                <dd className="font-mono text-lg font-bold">{value}</dd>
              </div>
            ))}
          </dl>

          <fieldset className="flex flex-col gap-4 rounded-xl border border-border bg-card/60 p-4">
            <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Settings
            </legend>
            <Slider
              label="Code distance d"
              value={settings.d}
              min={4}
              max={14}
              step={1}
              format={(v) => String(v)}
              onChange={(d) => update({ d })}
            />
            <Slider
              label="Error rate p"
              value={settings.p}
              min={0.02}
              max={0.2}
              step={0.01}
              format={(v) => v.toFixed(2)}
              onChange={(p) => update({ p })}
            />
            <Slider
              label="Charge dimension k"
              value={settings.k}
              min={2}
              max={10}
              step={1}
              format={(v) => (v === 2 ? "2 (qubit)" : String(v))}
              onChange={(k) => update({ k })}
            />
            <label
              className={cn(
                "flex items-center justify-between gap-3 text-sm",
                settings.k % 2 !== 0 && "opacity-40",
              )}
            >
              <span>
                Non-Abelian labels
                <span className="block text-xs text-muted-foreground">{"Show Λ for k/2 and Φ otherwise (even k)"}</span>
              </span>
              <input
                type="checkbox"
                checked={settings.nonabelian}
                disabled={settings.k % 2 !== 0}
                onChange={(e) => update({ nonabelian: e.target.checked })}
                className="h-4 w-4 accent-[var(--primary)]"
              />
            </label>
          </fieldset>

          <div className="rounded-xl border border-border bg-card/60 p-4 text-sm leading-relaxed text-muted-foreground">
            <h3 className="mb-2 font-semibold text-foreground">How to play</h3>
            <ol className="list-decimal space-y-1.5 pl-4">
              <li>
                  Tap a red defect, then tap another cell or boundary to move its charge there. Or drag the defect straight
                  to where you want it.
                </li>
              <li>
                Charges add modulo <span className="font-mono text-foreground">k</span>: when they sum to zero, the defect
                vanishes.
              </li>
              <li>
                The orange columns are boundaries. They absorb any charge you move onto them, and it doesn&apos;t matter
                where in the boundary you move it to.
              </li>
              <li>
                When no defects remain, the top boundary cells show the charge the errors left there and the bottom cells
                show your corrections. You win if they cancel.
              </li>
              {settings.nonabelian && (
                <li>
                  In the non-Abelian variant, Λs cancel each other out. So do Φs, unless some nearby mess needs them to
                  cancel out another Λ or Φ instead.
                </li>
              )}
            </ol>
            <p className="mt-3 text-xs">
              Press <kbd className="rounded border border-border px-1 font-mono">N</kbd> for a new puzzle and{" "}
              <kbd className="rounded border border-border px-1 font-mono">Esc</kbd> to deselect.
            </p>
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">
            To find out what the board means, see the{" "}
            <Link href="/" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
              repetition code and surface code lectures
            </Link>
            .
          </p>
        </aside>
      </main>
    </div>
  )
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  format: (v: number) => string
  onChange: (v: number) => void
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="flex items-center justify-between">
        {label}
        <span className="font-mono text-xs text-muted-foreground">{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-[var(--primary)]"
      />
    </label>
  )
}
