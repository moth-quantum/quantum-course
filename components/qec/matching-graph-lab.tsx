"use client"

import { useState } from "react"
import { Panel, Stat } from "@/components/lecture/kit"
import { minWeightMatching } from "./matching"

const NODES = [
  [255, 100],
  [400, 112],
  [75, 245],
  [215, 240],
  [390, 260],
  [500, 395],
] as const
const START_EDGES: { a: number; b: number; w: number }[] = [
  { a: 0, b: 1, w: 1 },
  { a: 0, b: 2, w: 3 },
  { a: 0, b: 3, w: 2 },
  { a: 1, b: 4, w: 2 },
  { a: 1, b: 5, w: 4 },
  { a: 2, b: 3, w: 1 },
  { a: 3, b: 4, w: 3 },
  { a: 4, b: 5, w: 1 },
  { a: 2, b: 5, w: 5 },
]
const PAIR_COLORS = ["var(--cyan)", "var(--rose)", "var(--emerald)"]

function countPerfect(n: number, has: (i: number, j: number) => boolean, mask = 0): number {
  const full = (1 << n) - 1
  if (mask === full) return 1
  let i = 0
  while (mask & (1 << i)) i++
  let c = 0
  for (let j = i + 1; j < n; j++) if (!(mask & (1 << j)) && has(i, j)) c += countPerfect(n, has, mask | (1 << i) | (1 << j))
  return c
}

/** A small weighted graph and its minimum-weight perfect matching. Click edges to change weights. */
export function MatchingGraphLab() {
  const [edges, setEdges] = useState(START_EDGES)
  const [show, setShow] = useState(false)

  const weight = (i: number, j: number) => {
    const e = edges.find((x) => (x.a === i && x.b === j) || (x.a === j && x.b === i))
    return e ? e.w : Number.POSITIVE_INFINITY
  }
  const result = minWeightMatching(NODES.length, weight)
  const pairColor = new Map<string, string>()
  const nodeColor = new Map<number, string>()
  result?.pairs.forEach(([i, j], k) => {
    if (j === null) return
    pairColor.set(`${Math.min(i, j)}-${Math.max(i, j)}`, PAIR_COLORS[k % 3])
    nodeColor.set(i, PAIR_COLORS[k % 3])
    nodeColor.set(j, PAIR_COLORS[k % 3])
  })
  const total = countPerfect(NODES.length, (i, j) => Number.isFinite(weight(i, j)))

  return (
    <Panel className="p-5">
      <div className="grid gap-6 md:grid-cols-[1.5fr_1fr]">
        <svg viewBox="0 0 580 460" className="h-auto w-full" role="img" aria-label="A weighted graph of six nodes and its minimum-weight perfect matching.">
          {edges.map((e, k) => {
            const [x1, y1] = NODES[e.a]
            const [x2, y2] = NODES[e.b]
            const col = show ? pairColor.get(`${e.a}-${e.b}`) : undefined
            const mx = (x1 + x2) / 2
            const my = (y1 + y2) / 2
            return (
              <g
                key={k}
                className="cursor-pointer"
                onClick={() => setEdges((es) => es.map((x, m) => (m === k ? { ...x, w: (x.w % 5) + 1 } : x)))}
              >
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="18" />
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={col ?? (show ? "var(--muted-foreground)" : "var(--amber)")}
                  strokeOpacity={show && !col ? 0.45 : 1}
                  strokeWidth={col ? 6 : 4}
                />
                <circle cx={mx} cy={my} r="13" fill="var(--card)" stroke="var(--border)" />
                <text x={mx} y={my + 4.5} textAnchor="middle" fontSize="13" fontFamily="var(--font-mono)" fill="var(--foreground)">
                  {e.w}
                </text>
              </g>
            )
          })}
          {NODES.map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r="34" fill={show ? (nodeColor.get(k) ?? "var(--amber)") : "var(--amber)"} />
          ))}
        </svg>
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            {show ? "Hide matching" : "Find minimum-weight perfect matching"}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Perfect matchings" value={total} />
            <Stat label="Minimum weight" value={result ? result.weight : "none"} tone="accent" />
          </div>
          <p className="text-sm text-muted-foreground">
            Click an edge to change its weight (cycles 1 to 5). Every node must be paired with exactly one neighbour,
            and among all ways to do that we want the cheapest. Raise the weight of a highlighted edge and watch the
            matching rearrange.
          </p>
        </div>
      </div>
    </Panel>
  )
}
