"use client"

import type React from "react"
import { type Cell, type Code, defects, key } from "./surface-math"

export const C_P = "var(--cyan)"
export const C_V = "var(--rose)"
export const C_Y = "var(--violet)"
export const C_FIX = "var(--emerald)"
export const C_LOG = "var(--amber)"

type Props = {
  code: Code
  cell?: number
  xErr?: Set<number>
  zErr?: Set<number>
  corrX?: Set<number>
  corrZ?: Set<number>
  showP?: boolean
  showV?: boolean
  /** Text drawn inside each qubit, e.g. its bit value. */
  qubitLabel?: (k: number) => string | null
  /** Qubits to fill with a tint (e.g. members of a selected stabilizer). */
  highlight?: { keys: Set<number>; color: string }[]
  /** Draw a logical-operator band along column 0 ("col") or row 0 ("row"). */
  logical?: { line: "col" | "row" | "col-end" | "row-end"; color: string; label: string }[]
  onQubit?: (k: number) => void
  onPlaquette?: (c: Cell) => void
  onVertex?: (c: Cell) => void
  selected?: Cell[]
  overlay?: (pos: (i: number, j: number) => [number, number]) => React.ReactNode
  ariaLabel: string
  /** When false, xErr/zErr only drive the defects; qubits are not drawn as errors. */
  errorMarks?: boolean
}

export function SurfaceLattice({
  code,
  cell = 38,
  xErr = new Set(),
  zErr = new Set(),
  corrX,
  corrZ,
  showP = true,
  showV = true,
  qubitLabel,
  highlight = [],
  logical = [],
  onQubit,
  onPlaquette,
  onVertex,
  selected = [],
  overlay,
  ariaLabel,
  errorMarks = true,
}: Props) {
  const { n } = code
  const pad = cell * 0.9
  const W = pad * 2 + (n - 1) * cell
  const pos = (i: number, j: number): [number, number] => [pad + j * cell, pad + i * cell]
  const r = cell * 0.28
  const pd = showP ? defects(code, xErr, "p") : []
  const vd = showV ? defects(code, zErr, "v") : []
  const isSel = (i: number, j: number) => selected.some(([a, b]) => a === i && b === j)

  return (
    <svg viewBox={`0 0 ${W} ${W}`} className="h-auto w-full select-none" role="img" aria-label={ariaLabel}>
      {logical.map((l, idx) => {
        const end = l.line.endsWith("end")
        const isCol = l.line.startsWith("col")
        const c = end ? n - 1 : 0
        const [x1, y1] = isCol ? pos(0, c) : pos(c, 0)
        const [x2, y2] = isCol ? pos(n - 1, c) : pos(c, n - 1)
        const off = cell * 0.55 * (end ? 1 : -1)
        return (
          <g key={idx}>
            <line
              x1={isCol ? x1 : x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={l.color}
              strokeOpacity={0.22}
              strokeWidth={cell * 0.7}
              strokeLinecap="round"
            />
            <text
              x={isCol ? x1 + off : (x1 + x2) / 2}
              y={isCol ? (y1 + y2) / 2 : y1 + off + cell * 0.12}
              fill={l.color}
              fontSize={cell * 0.36}
              fontFamily="var(--font-mono)"
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="middle"
              transform={isCol ? `rotate(-90 ${x1 + off} ${(y1 + y2) / 2})` : undefined}
            >
              {l.label}
            </text>
          </g>
        )
      })}

      {/* lattice: horizontal lines through vertex rows, vertical lines through even columns */}
      {Array.from({ length: n }, (_, i) =>
        i % 2 === 1 ? (
          <line key={`h${i}`} x1={pos(i, 0)[0]} y1={pos(i, 0)[1]} x2={pos(i, n - 1)[0]} y2={pos(i, n - 1)[1]} stroke="var(--border)" strokeWidth={2} />
        ) : null,
      )}
      {Array.from({ length: n }, (_, j) =>
        j % 2 === 0 ? (
          <line key={`v${j}`} x1={pos(0, j)[0]} y1={pos(0, j)[1]} x2={pos(n - 1, j)[0]} y2={pos(n - 1, j)[1]} stroke="var(--border)" strokeWidth={2} />
        ) : null,
      )}

      {/* plaquettes */}
      {code.plaquettes.map(([i, j]) => {
        const [x, y] = pos(i, j)
        const def = pd.some(([a, b]) => a === i && b === j)
        const sel = isSel(i, j)
        return (
          <g
            key={`p${i}-${j}`}
            className={onPlaquette ? "cursor-pointer" : undefined}
            onClick={onPlaquette ? () => onPlaquette([i, j]) : undefined}
          >
            {onPlaquette && (
              <rect x={x - cell * 0.42} y={y - cell * 0.42} width={cell * 0.84} height={cell * 0.84} rx={4} fill="transparent" />
            )}
            {sel && (
              <rect x={x - cell * 0.45} y={y - cell * 0.45} width={cell * 0.9} height={cell * 0.9} rx={5} fill={C_P} fillOpacity={0.16} stroke={C_P} strokeWidth={1.5} />
            )}
            {onPlaquette && !def && !sel && <rect x={x - 3} y={y - 3} width={6} height={6} fill={C_P} opacity={0.35} />}
            {def && <circle cx={x} cy={y} r={cell * 0.3} fill={C_P} />}
          </g>
        )
      })}

      {/* vertices */}
      {code.vertices.map(([i, j]) => {
        const [x, y] = pos(i, j)
        const def = vd.some(([a, b]) => a === i && b === j)
        const sel = isSel(i, j)
        return (
          <g key={`v${i}-${j}`} className={onVertex ? "cursor-pointer" : undefined} onClick={onVertex ? () => onVertex([i, j]) : undefined}>
            {onVertex && <circle cx={x} cy={y} r={cell * 0.38} fill="transparent" />}
            {sel && <circle cx={x} cy={y} r={cell * 0.42} fill={C_V} fillOpacity={0.16} stroke={C_V} strokeWidth={1.5} />}
            {onVertex && !def && !sel && <circle cx={x} cy={y} r={3.5} fill={C_V} opacity={0.4} />}
            {def && <circle cx={x} cy={y} r={cell * 0.3} fill={C_V} />}
          </g>
        )
      })}

      {/* qubits */}
      {code.qubits.map(([i, j]) => {
        const k = key(n, i, j)
        const [x, y] = pos(i, j)
        const hx = xErr.has(k)
        const hz = zErr.has(k)
        const err = !errorMarks ? null : hx && hz ? "Y" : hx ? "X" : hz ? "Z" : null
        const errColor = err === "Y" ? C_Y : err === "X" ? C_P : C_V
        const fx = corrX?.has(k)
        const fz = corrZ?.has(k)
        const hl = highlight.find((h) => h.keys.has(k))
        const label = err ?? qubitLabel?.(k) ?? null
        return (
          <g key={`q${k}`} className={onQubit ? "cursor-pointer" : undefined} onClick={onQubit ? () => onQubit(k) : undefined}>
            {(fx || fz) && (
              <circle cx={x} cy={y} r={r + 5} fill="none" stroke={C_FIX} strokeWidth={2.5} strokeDasharray="4 3" />
            )}
            <circle
              cx={x}
              cy={y}
              r={r}
              fill={err ? errColor : hl ? hl.color : "var(--card)"}
              fillOpacity={err ? 0.9 : hl ? 0.35 : 1}
              stroke={err ? errColor : "var(--foreground)"}
              strokeOpacity={err ? 1 : 0.7}
              strokeWidth={1.6}
            />
            {label && (
              <text
                x={x}
                y={y + 0.5}
                fill={err ? "var(--background)" : "var(--foreground)"}
                fontSize={cell * 0.32}
                fontFamily="var(--font-mono)"
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {label}
              </text>
            )}
          </g>
        )
      })}
      {overlay?.(pos)}
    </svg>
  )
}

export function Legend({ items }: { items: { color: string; label: string; shape?: "dot" | "ring" | "square" }[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-3 w-3"
            style={{
              background: it.shape === "ring" ? "transparent" : it.color,
              border: it.shape === "ring" ? `2px dashed ${it.color}` : undefined,
              borderRadius: it.shape === "square" ? 2 : 999,
            }}
          />
          {it.label}
        </span>
      ))}
    </div>
  )
}
