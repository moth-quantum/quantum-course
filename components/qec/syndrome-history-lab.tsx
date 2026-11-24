"use client"

import { useMemo, useState } from "react"
import { ChipToggle, Panel, Stat, Verdict } from "@/components/lecture/kit"
import { minWeightMatching } from "./matching"

const D = 11
const T = 6
const CW = 44
const RH = 52
const X0 = 30
const W = X0 * 2 + (D - 1) * CW
const H = T * RH + 24

type View = "syndrome" | "defects" | "matching"
type Preset = "A" | "B"
type Ev = [number, number]

const PRESETS: Record<Preset, { flips: Ev[]; meas: Ev[] }> = {
  A: {
    flips: [
      [0, 3],
      [1, 7],
      [2, 4],
      [3, 7],
      [4, 8],
    ],
    meas: [],
  },
  B: {
    flips: [
      [0, 3],
      [2, 4],
      [4, 9],
    ],
    meas: [
      [1, 7],
      [2, 0],
      [4, 2],
    ],
  },
}

const key = (r: number, k: number) => `${r}:${k}`
const toSet = (evs: Ev[]) => new Set(evs.map(([r, k]) => key(r, k)))
const bx = (b: number) => X0 + b * CW
const px = (j: number) => X0 + j * CW + CW / 2
const ry = (r: number) => H - 30 - r * RH

/**
 * Repeated parity measurements on an 11-bit repetition code, time running upward.
 * Click a bit to flip it from that round on; click a gap to make that parity measurement lie.
 */
export function SyndromeHistoryLab({ preset = "A", view: initialView = "syndrome" }: { preset?: Preset; view?: View }) {
  const [flips, setFlips] = useState(() => toSet(PRESETS[preset].flips))
  const [meas, setMeas] = useState(() => toSet(PRESETS[preset].meas))
  const [view, setView] = useState<View>(initialView)

  const { bits, syn, defects, measured } = useMemo(() => {
    const bits: number[][] = []
    const syn: number[][] = []
    const measured: boolean[][] = []
    const cur = Array(D).fill(0)
    for (let r = 0; r < T; r++) {
      for (let b = 0; b < D; b++) if (flips.has(key(r, b))) cur[b] ^= 1
      bits.push([...cur])
      const lie = Array.from({ length: D - 1 }, (_, j) => meas.has(key(r, j)))
      measured.push(lie)
      syn.push(Array.from({ length: D - 1 }, (_, j) => cur[j] ^ cur[j + 1] ^ Number(lie[j])))
    }
    const defects: Ev[] = []
    for (let r = 0; r < T; r++)
      for (let j = 0; j < D - 1; j++) if (syn[r][j] ^ (r ? syn[r - 1][j] : 0)) defects.push([r, j])
    return { bits, syn, defects, measured }
  }, [flips, meas])

  const match = useMemo(
    () =>
      minWeightMatching(
        defects.length,
        (a, b) => Math.abs(defects[a][1] - defects[b][1]) + Math.abs(defects[a][0] - defects[b][0]),
        (a) => Math.min(defects[a][1] + 1, D - 1 - defects[a][1]),
      ),
    [defects],
  )

  const outcome = useMemo(() => {
    if (!match) return null
    const fin = [...bits[T - 1]]
    const flipRange = (lo: number, hi: number) => {
      for (let b = lo; b <= hi; b++) fin[b] ^= 1
    }
    for (const [a, b] of match.pairs) {
      const ja = defects[a][1]
      if (b === null) {
        if (ja + 1 <= D - 1 - ja) flipRange(0, ja)
        else flipRange(ja + 1, D - 1)
      } else {
        const jb = defects[b][1]
        flipRange(Math.min(ja, jb) + 1, Math.max(ja, jb))
      }
    }
    return fin.every((v) => v === 0) ? "ok" : "fail"
  }, [match, bits, defects])

  const toggle = (set: Set<string>, setter: (s: Set<string>) => void, k: string) => {
    const n = new Set(set)
    if (n.has(k)) n.delete(k)
    else n.add(k)
    setter(n)
  }
  const load = (p: Preset) => {
    setFlips(toSet(PRESETS[p].flips))
    setMeas(toSet(PRESETS[p].meas))
  }

  const isDefect = new Set(defects.map(([r, j]) => key(r, j)))
  const nErrors = flips.size + meas.size

  return (
    <Panel className="p-5">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <ChipToggle
          options={[
            { value: "syndrome", label: "Syndrome" },
            { value: "defects", label: "Changes" },
            { value: "matching", label: "Matching" },
          ]}
          value={view}
          onChange={(v) => setView(v as View)}
        />
        <div className="flex flex-wrap gap-1.5 text-xs">
          <button type="button" onClick={() => load("A")} className="rounded-md border border-border px-2.5 py-1.5 hover:bg-secondary">
            Bit flips only
          </button>
          <button type="button" onClick={() => load("B")} className="rounded-md border border-border px-2.5 py-1.5 hover:bg-secondary">
            With faulty measurements
          </button>
          <button
            type="button"
            onClick={() => {
              setFlips(new Set())
              setMeas(new Set())
            }}
            className="rounded-md border border-border px-2.5 py-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_15rem]">
        <div className="flex gap-2 overflow-x-auto">
          <div className="flex w-5 shrink-0 flex-col items-center justify-end pb-6 text-xs text-muted-foreground" aria-hidden>
            <span className="mb-1">t</span>
            <span className="h-24 w-px bg-muted-foreground/60" />
          </div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full min-w-[34rem]"
            role="img"
            aria-label={`Syndrome history over ${T} rounds of an ${D}-bit repetition code with ${defects.length} syndrome changes.`}
          >
            {view !== "syndrome" &&
              Array.from({ length: T - 1 }, (_, r) => (
                <line key={r} x1={X0 - 16} x2={W - X0 + 16} y1={ry(r) - RH / 2} y2={ry(r) - RH / 2} stroke="var(--border)" />
              ))}

            {view === "matching" &&
              match?.pairs.map(([a, b], k) => {
                const [r1, j1] = defects[a]
                const pts =
                  b === null
                    ? (() => {
                        const left = j1 + 1 <= D - 1 - j1
                        return `${px(j1)},${ry(r1)} ${left ? X0 - 18 : W - X0 + 18},${ry(r1)}`
                      })()
                    : `${px(j1)},${ry(r1)} ${px(defects[b][1])},${ry(r1)} ${px(defects[b][1])},${ry(defects[b][0])}`
                return (
                  <polyline key={k} points={pts} fill="none" stroke="var(--amber)" strokeWidth="5" strokeLinejoin="round" strokeOpacity="0.85" />
                )
              })}

            {bits.map((row, r) => (
              <g key={r}>
                {row.map((v, b) => {
                  const flippedHere = flips.has(key(r, b))
                  return (
                    <g
                      key={b}
                      role="button"
                      tabIndex={0}
                      aria-label={`Flip bit ${b + 1} in round ${r + 1}`}
                      className="group cursor-pointer outline-none"
                      onClick={() => toggle(flips, setFlips, key(r, b))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault()
                          toggle(flips, setFlips, key(r, b))
                        }
                      }}
                    >
                      <rect
                        x={bx(b) - 13}
                        y={ry(r) - 20}
                        width="26"
                        height="40"
                        rx="6"
                        fill="var(--rose)"
                        fillOpacity={flippedHere ? 0.18 : 0}
                        className="transition-[fill-opacity] group-hover:[fill-opacity:0.1] group-focus-visible:[fill-opacity:0.1]"
                      />
                      <text
                        x={bx(b)}
                        y={ry(r) + 9}
                        textAnchor="middle"
                        fontSize="26"
                        fontWeight="700"
                        fontFamily="var(--font-mono)"
                        fill={view === "syndrome" && v ? "var(--rose)" : "var(--muted-foreground)"}
                        fillOpacity={view === "syndrome" ? (v ? 1 : 0.55) : 0.4}
                      >
                        {v}
                      </text>
                    </g>
                  )
                })}
                {syn[r].map((s, j) => {
                  const lie = measured[r][j]
                  const d = isDefect.has(key(r, j))
                  const glyph = s ? "\u2260" : "="
                  let color = "var(--cyan)"
                  let show = s === 1
                  if (view === "syndrome") {
                    if (lie) {
                      color = "var(--violet)"
                      show = true
                    }
                  } else if (view === "defects") {
                    color = d ? "var(--amber)" : "var(--muted-foreground)"
                    show = d || s === 1
                  } else {
                    show = false
                  }
                  const canLie = r < T - 1
                  return (
                    <g
                      key={`p${j}`}
                      role={canLie ? "button" : undefined}
                      tabIndex={canLie ? 0 : undefined}
                      aria-label={canLie ? `Toggle a faulty parity measurement between bits ${j + 1} and ${j + 2} in round ${r + 1}` : undefined}
                      className={canLie ? "group cursor-pointer outline-none" : undefined}
                      onClick={canLie ? () => toggle(meas, setMeas, key(r, j)) : undefined}
                      onKeyDown={
                        canLie
                          ? (e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault()
                                toggle(meas, setMeas, key(r, j))
                              }
                            }
                          : undefined
                      }
                    >
                      <rect x={px(j) - 9} y={ry(r) - 20} width="18" height="40" fill="transparent" />
                      {canLie && (
                        <rect
                          x={px(j) - 6}
                          y={ry(r) - 18}
                          width="12"
                          height="36"
                          rx="4"
                          fill="var(--violet)"
                          fillOpacity={lie ? 0.28 : 0}
                          stroke="var(--violet)"
                          strokeOpacity={lie ? 0.9 : 0}
                          strokeDasharray={lie ? undefined : "3 3"}
                          className="pointer-events-none transition-[fill-opacity,stroke-opacity] group-hover:[stroke-opacity:0.8] group-focus-visible:[stroke-opacity:0.8]"
                        />
                      )}
                      {show && (
                        <text
                          x={px(j)}
                          y={ry(r) + 8}
                          textAnchor="middle"
                          fontSize="24"
                          fontWeight="700"
                          fontFamily="var(--font-mono)"
                          fill={color}
                          fillOpacity={view === "defects" && !d ? 0.4 : 1}
                        >
                          {glyph}
                        </text>
                      )}
                      {view === "matching" && d && <circle cx={px(j)} cy={ry(r)} r="11" fill="var(--amber)" />}
                    </g>
                  )
                })}
              </g>
            ))}
          </svg>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Errors inserted" value={nErrors} />
            <Stat label="Changes" value={defects.length} tone="accent" />
          </div>
          {view === "matching" && (
            <div className="space-y-2">
              <Stat label="Matching weight" value={match ? match.weight : "too many"} />
              {outcome && (
                <Verdict ok={outcome === "ok"}>{outcome === "ok" ? "correction succeeds" : "logical error"}</Verdict>
              )}
            </div>
          )}
          <p className="text-sm text-muted-foreground">
            {view === "syndrome" &&
              "Cyan marks are measured parities that differ. Violet marks are measurements that lied. Click a bit to flip it from that round on, or a gap to fake a measurement."}
            {view === "defects" &&
              "Now only the changes from the round below are coloured. A bit flip lights up two changes side by side; a lying measurement lights up two changes one above the other."}
            {view === "matching" &&
              "Changes are paired up (or paired with an end of the chain) as cheaply as possible. Horizontal steps are inferred bit flips, vertical steps are inferred measurement errors."}
          </p>
          <p className="text-xs text-muted-foreground">
            In any view: click a <span className="font-medium text-[var(--rose)]">bit</span> to flip it, or the{" "}
            <span className="font-medium text-[var(--violet)]">gap between two bits</span> to make that parity measurement
            lie. The final round is the direct readout of the bits, so it never lies.
          </p>
        </div>
      </div>
    </Panel>
  )
}
