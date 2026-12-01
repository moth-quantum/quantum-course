"use client"

import type React from "react"
import { useMemo, useRef, useState } from "react"
import { Panel, ChipToggle, Slider, Stat, Verdict } from "@/components/lecture/kit"
import { Tex } from "@/components/math"
import { cn } from "@/lib/utils"
import {
  BELL,
  type Cell,
  type Pauli2,
  type Vec4,
  bellAmplitudes,
  decode,
  defects,
  key,
  makeCode,
  measurePauli,
  neighbours,
  sampleErrors,
  toggle,
} from "./surface-math"
import { C_FIX, C_LOG, C_P, C_V, C_Y, Legend, SurfaceLattice } from "./surface-lattice"

function Btn({
  children,
  onClick,
  tone = "default",
  disabled,
}: {
  children: React.ReactNode
  onClick: () => void
  tone?: "default" | "primary"
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "rounded-md border px-3 py-1.5 font-mono text-sm transition-colors disabled:opacity-50",
        tone === "primary"
          ? "border-primary bg-primary text-primary-foreground hover:opacity-90"
          : "border-border bg-secondary/40 text-foreground hover:bg-secondary",
      )}
    >
      {children}
    </button>
  )
}

/* ============================================================ Bell / ZZ, XX */

const STARTS: { label: string; vec: Vec4 }[] = [
  { label: "|00\\rangle", vec: [1, 0, 0, 0] },
  { label: "|{+}{+}\\rangle", vec: [0.5, 0.5, 0.5, 0.5] },
  ...BELL.map((b) => ({ label: `|${b.label}\\rangle`, vec: b.vec })),
]
const OPS: { op: Pauli2; tex: string }[] = [
  { op: "Z1", tex: "Z_1" },
  { op: "X1", tex: "X_1" },
  { op: "ZZ", tex: "ZZ" },
  { op: "XX", tex: "XX" },
]

/** Measure Z, X, ZZ and XX on two qubits and watch which measurements disturb each other. */
export function BellMeasureLab() {
  const [state, setState] = useState<Vec4>(BELL[1].vec)
  const [log, setLog] = useState<{ op: Pauli2; bit: number; certain: boolean }[]>([])
  const amps = bellAmplitudes(state)

  const measure = (op: Pauli2) => {
    const r = measurePauli(op, state)
    setState(r.state)
    setLog((l) => [{ op, bit: r.bit, certain: r.p0 > 0.999 || r.p0 < 0.001 }, ...l].slice(0, 8))
  }

  return (
    <Panel className="p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-xs uppercase tracking-wide text-muted-foreground">Prepare</span>
        {STARTS.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => {
              setState(s.vec)
              setLog([])
            }}
            className="rounded-md border border-border bg-secondary/40 px-2 py-1 hover:bg-secondary"
          >
            <Tex>{s.label}</Tex>
          </button>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">State in the Bell basis</div>
          <div className="space-y-2">
            {BELL.map((b, k) => (
              <div key={b.label} className="flex items-center gap-3">
                <span className="w-12 text-right">
                  <Tex>{`|${b.label}\\rangle`}</Tex>
                </span>
                <div className="relative h-5 flex-1 overflow-hidden rounded bg-secondary/50">
                  <div
                    className="absolute inset-y-0 left-0 rounded transition-all duration-300"
                    style={{ width: `${amps[k] ** 2 * 100}%`, background: k < 2 ? C_P : C_V }}
                  />
                </div>
                <span className="w-14 text-right font-mono text-sm">{(amps[k] ** 2 * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wide text-muted-foreground">Measure</span>
            {OPS.map((o) => (
              <button
                key={o.op}
                type="button"
                onClick={() => measure(o.op)}
                className="rounded-md border border-primary/60 bg-primary/10 px-3 py-1 hover:bg-primary/20"
              >
                <Tex>{o.tex}</Tex>
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">Outcomes (newest first)</div>
          {log.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Try measuring <Tex>{"ZZ"}</Tex> and <Tex>{"XX"}</Tex> repeatedly, then throw in a single-qubit{" "}
              <Tex>{"Z_1"}</Tex>.
            </p>
          ) : (
            <ul className="space-y-1">
              {log.map((e, i) => (
                <li key={i} className={cn("flex items-center justify-between rounded px-2 py-1 font-mono text-sm", i === 0 && "bg-secondary/50")}>
                  <span>
                    <Tex>{OPS.find((o) => o.op === e.op)!.tex}</Tex> → {e.bit}
                  </span>
                  <span className={e.certain ? "text-emerald" : "text-amber"}>{e.certain ? "certain" : "random"}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Panel>
  )
}

/* ================================================== stabilizer circuit figure */

/** CX gates from the four qubits of a plaquette (or, with Hadamards, a vertex) into an auxiliary qubit. */
export function StabilizerCircuit({ type }: { type: "z" | "x" }) {
  const [mode, setMode] = useState<"hadamard" | "kickback">("hadamard")
  const kick = type === "x" && mode === "kickback"
  const names = ["i", "j", "k", "l"]
  const y = (r: number) => 30 + r * 38
  const color = type === "z" ? C_P : C_V
  const xs = [120, 195, 270, 345]
  const hBox = (hx: number, hy: number) => (
    <g key={`${hx}-${hy}`}>
      <rect x={hx - 11} y={hy - 11} width={22} height={22} rx={3} fill="var(--card)" stroke={color} strokeWidth={1.5} />
      <text x={hx} y={hy + 5} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={13} fill="var(--foreground)">
        H
      </text>
    </g>
  )
  return (
    <Panel className="p-4">
      {type === "x" && (
        <ChipToggle
          className="mb-2"
          options={[
            { value: "hadamard", label: "Hadamards on the code qubits" },
            { value: "kickback", label: "Phase kickback" },
          ]}
          value={mode}
          onChange={(v) => setMode(v as "hadamard" | "kickback")}
        />
      )}
      <svg
        viewBox="0 0 460 225"
        className="h-auto w-full"
        role="img"
        aria-label={
          kick
            ? "Circuit measuring a vertex XXXX operator: the auxiliary qubit is conjugated by Hadamards and controls an X on each of the four code qubits."
            : `Circuit measuring a ${type === "z" ? "plaquette ZZZZ" : "vertex XXXX"} operator with four CX gates into an auxiliary qubit.`
        }
      >
        {[0, 1, 2, 3, 4].map((r) => (
          <g key={r}>
            <text x={20} y={y(r) + 5} fontFamily="var(--font-mono)" fontSize={15} fill="var(--foreground)">
              {r < 4 ? names[r] : "a"}
            </text>
            <line x1={40} x2={420} y1={y(r)} y2={y(r)} stroke="var(--muted-foreground)" strokeWidth={1.5} />
          </g>
        ))}
        <text x={44} y={y(4) - 8} fontFamily="var(--font-mono)" fontSize={12} fill="var(--muted-foreground)">
          |0⟩
        </text>
        {xs.map((x, r) => (
          <g key={r}>
            {type === "x" && !kick && [x - 27, x + 27].map((hx) => hBox(hx, y(r)))}
            {kick ? (
              <>
                <line x1={x} x2={x} y1={y(r) - 11} y2={y(4)} stroke={color} strokeWidth={2} />
                <circle cx={x} cy={y(4)} r={5} fill={color} />
                <circle cx={x} cy={y(r)} r={11} fill="var(--card)" stroke={color} strokeWidth={2} />
                <line x1={x - 11} x2={x + 11} y1={y(r)} y2={y(r)} stroke={color} strokeWidth={2} />
              </>
            ) : (
              <>
                <line x1={x} x2={x} y1={y(r)} y2={y(4) + 11} stroke={color} strokeWidth={2} />
                <circle cx={x} cy={y(r)} r={5} fill={color} />
                <circle cx={x} cy={y(4)} r={11} fill="var(--card)" stroke={color} strokeWidth={2} />
                <line x1={x - 11} x2={x + 11} y1={y(4)} y2={y(4)} stroke={color} strokeWidth={2} />
              </>
            )}
          </g>
        ))}
        {kick && [78, 385].map((hx) => hBox(hx, y(4)))}
        <rect x={402} y={y(4) - 13} width={30} height={26} rx={4} fill="var(--card)" stroke="var(--foreground)" strokeWidth={1.5} />
        <path d={`M408 ${y(4) + 6} Q417 ${y(4) - 8} 426 ${y(4) + 6}`} fill="none" stroke="var(--foreground)" strokeWidth={1.3} />
        <line x1={417} y1={y(4) + 6} x2={424} y2={y(4) - 7} stroke="var(--foreground)" strokeWidth={1.3} />
      </svg>
      <p className="mt-1 text-center font-mono text-sm text-muted-foreground">
        {type === "z"
          ? "a = bᵢ ⊕ bⱼ ⊕ bₖ ⊕ bₗ  (parity of 1s)"
          : kick
            ? "|+⟩ controls X on each qubit: the XXXX eigenvalue kicks back as a phase"
            : "a = parity of the number of |−⟩s"}
      </p>
    </Panel>
  )
}

/* ======================================= classical families: plaquette / vertex */

/**
 * Build code states by flipping qubits around vertices (Z basis, protected by plaquettes)
 * or around plaquettes (X basis, protected by vertices). Clicking a qubit makes an error.
 */
export function CodeFamilyLab({ basis, stacked = false }: { basis: "z" | "x"; stacked?: boolean }) {
  const code = useMemo(() => makeCode(4), [])
  const { n } = code
  const [flips, setFlips] = useState<Set<number>>(new Set())
  const Z = basis === "z"
  const gens = Z ? code.vertices : code.plaquettes
  const checkSector = Z ? "p" : "v"
  const ds = defects(code, flips, checkSector)

  const flipAround = ([i, j]: Cell) => {
    let s = flips
    for (const [a, b] of neighbours(n, i, j)) s = toggle(s, key(n, a, b))
    setFlips(s)
  }
  const lineKeys = (end: boolean) => {
    const ks = new Set<number>()
    const c = end ? n - 1 : 0
    for (let t = 0; t < n; t += 2) ks.add(Z ? key(n, t, c) : key(n, c, t))
    return ks
  }
  const parity = (ks: Set<number>) => [...ks].filter((k) => flips.has(k)).length % 2
  const p1 = parity(lineKeys(false))
  const p2 = parity(lineKeys(true))
  const labels = Z ? ["0", "1"] : ["+", "−"]

  const logicalFlip = () => {
    let s = flips
    const c = 0
    for (let t = 0; t < n; t += 2) s = toggle(s, Z ? key(n, c, t) : key(n, t, c))
    setFlips(s)
  }
  const randomise = () => {
    let s = new Set(flips)
    for (const g of gens)
      if (Math.random() < 0.5) for (const [a, b] of neighbours(n, g[0], g[1])) s = toggle(s, key(n, a, b))
    setFlips(s)
  }

  const genColor = Z ? C_V : C_P
  return (
    <Panel className="p-5">
      <div className={cn("grid items-start gap-5", stacked ? "grid-cols-1" : "md:grid-cols-[1.25fr_1fr]")}>
        <div className={cn("mx-auto w-full", stacked ? "max-w-[300px]" : "max-w-[420px]")}>
          <SurfaceLattice
            code={code}
            cell={46}
            xErr={Z ? flips : new Set()}
            zErr={Z ? new Set() : flips}
            showP={Z}
            showV={!Z}
            errorMarks={false}
            qubitLabel={(k) => (flips.has(k) ? labels[1] : labels[0])}
            highlight={[{ keys: flips, color: genColor }]}
            logical={[
              { line: Z ? "col" : "row", color: C_LOG, label: "line 1" },
              { line: Z ? "col-end" : "row-end", color: C_LOG, label: "line 2" },
            ]}
            onQubit={(k) => setFlips(toggle(flips, k))}
            onVertex={Z ? flipAround : undefined}
            onPlaquette={Z ? undefined : flipAround}
            ariaLabel={`A distance-4 lattice of ${Z ? "bits 0 and 1" : "plus and minus states"}. Click ${Z ? "vertices" : "plaquettes"} to flip the qubits around them.`}
          />
        </div>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Click a <span style={{ color: genColor }}>{Z ? "vertex" : "plaquette"} dot</span> to flip the four qubits around
            it: you stay a valid code state. Click a single qubit to make an error and watch the{" "}
            <span style={{ color: Z ? C_P : C_V }}>{Z ? "plaquettes" : "vertices"}</span> light up.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Stat label={`${Z ? "Top→bottom" : "Left→right"} line 1`} value={p1 ? "odd" : "even"} tone="accent" />
            <Stat label={`${Z ? "Top→bottom" : "Left→right"} line 2`} value={p2 ? "odd" : "even"} tone="accent" />
          </div>
          <div>
            {ds.length === 0 ? (
              <Verdict ok>
                Valid code state · logical {Z ? `${labels[p1]}` : labels[p1]}
              </Verdict>
            ) : (
              <Verdict ok={false}>
                {ds.length} {Z ? "plaquette" : "vertex"} defect{ds.length > 1 ? "s" : ""} · not a code state
              </Verdict>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Btn onClick={randomise}>Random {Z ? "vertex" : "plaquette"} flips</Btn>
            <Btn onClick={logicalFlip}>Logical {Z ? "X̄ (row)" : "Z̄ (column)"}</Btn>
            <Btn onClick={() => setFlips(new Set())}>Reset</Btn>
          </div>
        </div>
      </div>
    </Panel>
  )
}

/* ========================================================== main error lab */

type Tool = "X" | "Z" | "Y" | "inspect"

/**
 * The surface code playground: place X, Y, Z errors, inspect stabilizers, and decode
 * with minimum-weight perfect matching (including boundary nodes).
 */
export function SurfaceLab({
  tools = ["X", "Z", "Y", "inspect"],
  decodable = true,
  initialL = 5,
  showLogical = true,
  operators = false,
  showMatching = false,
}: {
  tools?: Tool[]
  decodable?: boolean
  initialL?: number
  showLogical?: boolean
  /** Treat clicks as applying Pauli operators and report whether the product is a logical operator. */
  operators?: boolean
  /** After decoding, draw the matching including each defect's virtual boundary node. */
  showMatching?: boolean
}) {
  const [L, setL] = useState(initialL)
  const code = useMemo(() => makeCode(L), [L])
  const { n } = code
  const [tool, setTool] = useState<Tool>(tools[0])
  const [xErr, setX] = useState<Set<number>>(new Set())
  const [zErr, setZ] = useState<Set<number>>(new Set())
  const [decoded, setDecoded] = useState(false)
  const [sel, setSel] = useState<{ p?: Cell; v?: Cell }>({})
  const [p, setP] = useState(0.06)

  const hasX = tools.includes("X") || tools.includes("Y")
  const hasZ = tools.includes("Z") || tools.includes("Y")

  const reset = (nextL = L) => {
    setX(new Set())
    setZ(new Set())
    setDecoded(false)
    setSel({})
    if (nextL !== L) setL(nextL)
  }
  const onQubit = (k: number) => {
    setDecoded(false)
    if (tool === "X") setX(toggle(xErr, k))
    if (tool === "Z") setZ(toggle(zErr, k))
    if (tool === "Y") {
      setX(toggle(xErr, k))
      setZ(toggle(zErr, k))
    }
  }
  const random = () => {
    setDecoded(false)
    setX(hasX ? sampleErrors(code, p) : new Set())
    setZ(hasZ ? sampleErrors(code, p) : new Set())
  }

  const dX = useMemo(() => (decoded && hasX ? decode(code, xErr, "p") : null), [decoded, hasX, code, xErr])
  const dZ = useMemo(() => (decoded && hasZ ? decode(code, zErr, "v") : null), [decoded, hasZ, code, zErr])
  const pd = defects(code, xErr, "p")
  const vd = defects(code, zErr, "v")

  const stabKeys = (c?: Cell) => new Set(c ? neighbours(n, c[0], c[1]).map(([a, b]) => key(n, a, b)) : [])
  const pk = stabKeys(sel.p)
  const vk = stabKeys(sel.v)
  const overlap = new Set([...pk].filter((k) => vk.has(k)))
  const inspecting = tool === "inspect"

  const noun = operators ? "operator" : "error"
  const toolLabels: Record<Tool, string> = { X: `X ${noun}`, Z: `Z ${noun}`, Y: `Y ${noun}`, inspect: "Inspect" }

  const xLogical = [...Array(L).keys()].filter((t) => xErr.has(key(n, 2 * t, 0))).length % 2 === 1
  const zLogical = [...Array(L).keys()].filter((t) => zErr.has(key(n, 0, 2 * t))).length % 2 === 1
  const operatorVerdict = (() => {
    if (pd.length || vd.length) return { ok: false, text: "Creates defects: not a logical operator" }
    if (xErr.size === 0 && zErr.size === 0) return { ok: true, text: "Identity" }
    if (xLogical && zLogical) return { ok: true, text: "Logical Ȳ (up to stabilizers)" }
    if (xLogical) return { ok: true, text: "Logical X̄ (up to stabilizers)" }
    if (zLogical) return { ok: true, text: "Logical Z̄ (up to stabilizers)" }
    return { ok: true, text: "Product of stabilizers: acts as nothing" }
  })()

  const virtualNode = (sector: "p" | "v", [i, j]: Cell): [number, number] => {
    const c = sector === "p" ? j : i
    const side = (c + 1) / 2 <= (n - c) / 2 ? -0.6 : n - 0.4
    return sector === "p" ? [i, side] : [side, j]
  }
  const matchingOverlay =
    showMatching && decoded
      ? (pos: (i: number, j: number) => [number, number]) => (
          <g pointerEvents="none">
            {(
              [
                { d: dX, ds: pd, sector: "p" as const, color: C_P },
                { d: dZ, ds: vd, sector: "v" as const, color: C_V },
              ] as const
            ).map(({ d, ds, sector, color }) =>
              d ? (
                <g key={sector}>
                  {ds.map((c, idx) => {
                    const [ax, ay] = pos(c[0], c[1])
                    const [vx, vy] = pos(...virtualNode(sector, c))
                    const used = d.pairs.some((pr) => pr.a === idx && pr.b === "edge")
                    return (
                      <g key={`vn${idx}`}>
                        <line
                          x1={ax}
                          y1={ay}
                          x2={vx}
                          y2={vy}
                          stroke={color}
                          strokeWidth={used ? 2.5 : 1}
                          strokeOpacity={used ? 0.9 : 0.35}
                          strokeDasharray={used ? undefined : "3 3"}
                        />
                        <rect
                          x={vx - 6}
                          y={vy - 6}
                          width={12}
                          height={12}
                          rx={2}
                          fill={used ? color : "var(--card)"}
                          stroke={color}
                          strokeWidth={1.5}
                          strokeDasharray={used ? undefined : "2 2"}
                        />
                      </g>
                    )
                  })}
                  {d.pairs.map((pr, idx) => {
                    if (pr.b === "edge") return null
                    const [x1, y1] = pos(ds[pr.a][0], ds[pr.a][1])
                    const [x2, y2] = pos(ds[pr.b][0], ds[pr.b][1])
                    return <line key={`pr${idx}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={2.5} strokeOpacity={0.9} />
                  })}
                </g>
              ) : null,
            )}
          </g>
        )
      : undefined

  return (
    <Panel className="p-5">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <ChipToggle options={tools.map((t) => ({ value: t, label: toolLabels[t] }))} value={tool} onChange={(v) => setTool(v as Tool)} />
        <ChipToggle
          options={[3, 5, 7].map((d) => ({ value: String(d), label: `L = ${d}` }))}
          value={String(L)}
          onChange={(v) => reset(Number(v))}
        />
      </div>
      <div className="grid items-start gap-5 md:grid-cols-[1.25fr_1fr]">
        <div className="mx-auto w-full max-w-[440px]">
          <SurfaceLattice
            code={code}
            cell={L === 7 ? 30 : L === 5 ? 40 : 56}
            xErr={xErr}
            zErr={zErr}
            corrX={dX?.correction}
            corrZ={dZ?.correction}
            highlight={
              inspecting
                ? [
                    { keys: overlap, color: C_Y },
                    { keys: pk, color: C_P },
                    { keys: vk, color: C_V },
                  ]
                : []
            }
            logical={
              showLogical && !inspecting
                ? [
                    ...(hasZ ? [{ line: "col" as const, color: C_V, label: "Z̄" }] : []),
                    ...(hasX ? [{ line: "row" as const, color: C_P, label: "X̄" }] : []),
                  ]
                : []
            }
            selected={[sel.p, sel.v].filter(Boolean) as Cell[]}
            onQubit={inspecting ? undefined : onQubit}
            onPlaquette={inspecting ? (c) => setSel((s) => ({ ...s, p: c })) : undefined}
            onVertex={inspecting ? (c) => setSel((s) => ({ ...s, v: c })) : undefined}
            overlay={matchingOverlay}
            ariaLabel="Interactive planar surface code. Qubits sit on lattice edges; plaquette and vertex defects light up when errors occur."
          />
        </div>

        <div className="space-y-4">
          {inspecting ? (
            <>
              <p className="text-sm text-muted-foreground">
                Click a <span className="text-cyan">plaquette</span> (square centre) and a{" "}
                <span className="text-rose">vertex</span> (line crossing) to see which qubits each stabilizer acts on.
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Stat label={<Tex>{"B_p"}</Tex>} value={sel.p ? `${pk.size} Z` : "—"} tone="accent" />
                <Stat label={<Tex>{"A_v"}</Tex>} value={sel.v ? `${vk.size} X` : "—"} />
                <Stat label="Overlap" value={sel.p && sel.v ? overlap.size : "—"} />
              </div>
              {sel.p && sel.v && (
                <Verdict ok={overlap.size % 2 === 0}>
                  {overlap.size % 2 === 0
                    ? `Even overlap (${overlap.size}): (−1)^${overlap.size} = +1, they commute`
                    : "Odd overlap: anticommute"}
                </Verdict>
              )}
            </>
          ) : (
            <>
              <Legend
                items={[
                  ...(hasX ? [{ color: C_P, label: "plaquette defect (X / Y)" }] : []),
                  ...(hasZ ? [{ color: C_V, label: "vertex defect (Z / Y)" }] : []),
                  ...(decodable ? [{ color: C_FIX, label: "correction", shape: "ring" as const }] : []),
                  ...(showMatching ? [{ color: "var(--muted-foreground)", label: "virtual boundary node", shape: "square" as const }] : []),
                ]}
              />
              <div className="grid grid-cols-2 gap-2">
                {hasX && <Stat label="Plaquette defects" value={pd.length} tone="accent" />}
                {hasZ && <Stat label="Vertex defects" value={vd.length} tone="bad" />}
              </div>
              {operators && (
                <div className="space-y-1.5">
                  <p className="text-sm text-muted-foreground">
                    Click qubits to build an operator. Run one along a highlighted band to make a logical operator.
                  </p>
                  <Verdict ok={operatorVerdict.ok}>{operatorVerdict.text}</Verdict>
                </div>
              )}
              {!operators && (
              <Slider label="Error probability p" value={p} min={0.01} max={0.2} step={0.01} onChange={setP} format={(v) => `${(v * 100).toFixed(0)}%`} />
              )}
              <div className="flex flex-wrap gap-2">
                {!operators && <Btn onClick={random}>Random errors</Btn>}
                {decodable && (
                  <Btn tone="primary" onClick={() => setDecoded((d) => !d)}>
                    {decoded ? "Hide correction" : "Decode (MWPM)"}
                  </Btn>
                )}
                <Btn onClick={() => reset()}>Clear</Btn>
              </div>
              {decoded && (
                <div className="space-y-2">
                  {dX && (
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="w-20 text-muted-foreground">X sector</span>
                      <Verdict ok={!dX.logicalFailure}>
                        {dX.logicalFailure ? "E·C contains X̄: logical error" : "E·C = product of stabilizers"}
                      </Verdict>
                    </div>
                  )}
                  {dZ && (
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="w-20 text-muted-foreground">Z sector</span>
                      <Verdict ok={!dZ.logicalFailure}>
                        {dZ.logicalFailure ? "E·C contains Z̄: logical error" : "E·C = product of stabilizers"}
                      </Verdict>
                    </div>
                  )}
                  {((dX && !dX.exact) || (dZ && !dZ.exact)) && (
                    <p className="text-xs text-muted-foreground">Many defects: using greedy matching as an approximation.</p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Panel>
  )
}

/* =============================================================== threshold */

const PS = [0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.1, 0.11, 0.12, 0.14, 0.16]
const P_MAX = 0.16
const LS = [3, 5, 7] as const
const L_COLORS: Record<number, string> = { 3: "var(--cyan)", 5: "var(--violet)", 7: "var(--rose)" }
const Y_MIN = 1e-3
const Y_MAX = 0.5
const CHUNK = 200
const emptyRes = () => ({ 3: PS.map(() => null), 5: PS.map(() => null), 7: PS.map(() => null) }) as Record<number, (number | null)[]>

/** Monte Carlo logical failure rate under independent bit flips, decoded with matching. */
export function SurfaceThresholdLab() {
  const [trials, setTrials] = useState(2000)
  const [res, setRes] = useState<Record<number, (number | null)[]>>(emptyRes)
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [logScale, setLogScale] = useState(true)
  const cancel = useRef(false)

  const run = async () => {
    cancel.current = false
    setRunning(true)
    setProgress(0)
    const fresh = emptyRes()
    setRes(fresh)
    const total = PS.length * LS.length * trials
    let done = 0
    outer: for (let pi = 0; pi < PS.length; pi++) {
      for (const L of LS) {
        const code = makeCode(L)
        let fails = 0
        for (let t = 0; t < trials; t += CHUNK) {
          if (cancel.current) break outer
          const end = Math.min(trials, t + CHUNK)
          for (let s = t; s < end; s++) if (decode(code, sampleErrors(code, PS[pi]), "p").logicalFailure) fails++
          done += end - t
          setProgress(done / total)
          await new Promise((r) => setTimeout(r, 0))
        }
        fresh[L] = [...fresh[L]]
        fresh[L][pi] = fails / trials
        setRes({ ...fresh })
      }
    }
    setRunning(false)
  }

  const W = 520
  const H = 300
  const pl = 52
  const pb = 40
  const pt = 14
  const pr = 14
  const sx = (p: number) => pl + (p / P_MAX) * (W - pl - pr)
  const frac = (v: number) =>
    logScale
      ? (Math.log10(Math.max(v, Y_MIN)) - Math.log10(Y_MIN)) / (Math.log10(Y_MAX) - Math.log10(Y_MIN))
      : Math.min(v, Y_MAX) / Y_MAX
  const sy = (v: number) => pt + (1 - frac(v)) * (H - pt - pb)
  const yTicks = logScale ? [0.001, 0.01, 0.1, 0.5] : [0, 0.1, 0.2, 0.3, 0.4, 0.5]

  return (
    <Panel className="p-5">
      <div className="grid items-start gap-5 md:grid-cols-[1.6fr_1fr]">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Logical failure probability versus physical error probability for lattice sizes 3, 5 and 7.">
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={pl} x2={W - pr} y1={sy(v)} y2={sy(v)} stroke="var(--border)" strokeDasharray="3 4" />
              <text x={pl - 8} y={sy(v) + 4} textAnchor="end" fontSize={11} fill="var(--muted-foreground)" fontFamily="var(--font-mono)">
                {logScale ? String(v) : v.toFixed(1)}
              </text>
            </g>
          ))}
          {[0, 0.04, 0.08, 0.12, 0.16].map((p) => (
            <text key={p} x={sx(p)} y={H - pb + 18} textAnchor="middle" fontSize={11} fill="var(--muted-foreground)" fontFamily="var(--font-mono)">
              {p.toFixed(2)}
            </text>
          ))}
          <text x={(pl + W - pr) / 2} y={H - 4} textAnchor="middle" fontSize={12} fill="var(--muted-foreground)">
            physical error probability p
          </text>
          <text x={14} y={(pt + H - pb) / 2} textAnchor="middle" fontSize={12} fill="var(--muted-foreground)" transform={`rotate(-90 14 ${(pt + H - pb) / 2})`}>
            logical failure P
          </text>
          <line x1={pl} x2={pl} y1={pt} y2={H - pb} stroke="var(--muted-foreground)" />
          <line x1={pl} x2={W - pr} y1={H - pb} y2={H - pb} stroke="var(--muted-foreground)" />
          {LS.map((L) => {
            const pts = res[L]
              .map((v, k) => (v === null || (logScale && v === 0) ? null : ([sx(PS[k]), sy(v)] as const)))
              .filter(Boolean) as [number, number][]
            return (
              <g key={L}>
                <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke={L_COLORS[L]} strokeWidth={2.5} />
                {pts.map(([x, y], k) => (
                  <circle key={k} cx={x} cy={y} r={3.5} fill={L_COLORS[L]} />
                ))}
              </g>
            )
          })}
        </svg>
        <div className="space-y-4">
          <Legend items={LS.map((L) => ({ color: L_COLORS[L], label: `L = ${L} (${L * L + (L - 1) * (L - 1)} qubits)` }))} />
          <p className="text-sm text-muted-foreground">
            Independent bit flips with probability <Tex>{"p"}</Tex> on every qubit, perfect measurements, decoded by matching.
            Below the crossing, bigger lattices win; above it, they lose. The log scale shows the gap opening up.
          </p>
          <ChipToggle
            options={[
              { value: "log", label: "Log scale" },
              { value: "lin", label: "Linear" },
            ]}
            value={logScale ? "log" : "lin"}
            onChange={(v) => setLogScale(v === "log")}
          />
          <Slider label="Samples per point" value={trials} min={500} max={10000} step={500} onChange={setTrials} format={(v) => v.toFixed(0)} />
          <div className="flex items-center gap-3">
            <Btn tone="primary" onClick={run} disabled={running}>
              {running ? `Simulating… ${Math.round(progress * 100)}%` : "Run simulation"}
            </Btn>
            {running && <Btn onClick={() => (cancel.current = true)}>Stop</Btn>}
          </div>
        </div>
      </div>
    </Panel>
  )
}

/* ================================================================== anyons */

const LOOP: Cell[] = [
  [1, 3],
  [2, 4],
  [3, 3],
  [2, 2],
]
const CORNERS: Cell[] = [
  [1, 2],
  [1, 4],
  [3, 4],
  [3, 2],
  [1, 2],
]

/** Braid a vertex anyon (from Z errors) around a plaquette that may hold a plaquette anyon (from X errors). */
export function AnyonBraidLab() {
  const code = useMemo(() => makeCode(4), [])
  const { n } = code
  const [step, setStep] = useState(0)
  const [mInside, setM] = useState(true)

  const zErr = useMemo(() => {
    let s = new Set<number>([key(n, 0, 2)])
    for (let t = 0; t < step; t++) s = toggle(s, key(n, LOOP[t][0], LOOP[t][1]))
    return s
  }, [step, n])
  const xErr = useMemo(() => (mInside ? new Set([key(n, 2, 0), key(n, 2, 2)]) : new Set<number>()), [mInside, n])
  const loopKeys = new Set(LOOP.slice(0, step).map(([a, b]) => key(n, a, b)))
  const done = step === 4

  return (
    <Panel className="p-5">
      <div className="grid items-start gap-5 md:grid-cols-[1.2fr_1fr]">
        <div className="mx-auto w-full max-w-[400px]">
          <SurfaceLattice
            code={code}
            cell={46}
            xErr={xErr}
            zErr={zErr}
            errorMarks={false}
            highlight={[
              { keys: loopKeys, color: C_V },
              { keys: xErr, color: C_P },
            ]}
            selected={[[2, 3]]}
            overlay={(pos) => {
              const pts = CORNERS.slice(0, step + 1).map(([i, j]) => pos(i, j))
              return (
                <polyline
                  points={pts.map((q) => q.join(",")).join(" ")}
                  fill="none"
                  stroke={C_V}
                  strokeWidth={3}
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                />
              )
            }}
            ariaLabel="A vertex anyon moved step by step around a plaquette, optionally containing a plaquette anyon."
          />
        </div>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            The <span className="text-rose">pink</span> particle lives on a vertex (made by a <Tex>{"Z"}</Tex> string from the
            top edge). Each step applies one more <Tex>{"Z"}</Tex>, walking it around the highlighted plaquette. The{" "}
            <span className="text-cyan">blue</span> particle on that plaquette is made by an <Tex>{"X"}</Tex> string from the left
            edge.
          </p>
          <div className="flex flex-wrap gap-2">
            <Btn tone="primary" onClick={() => setStep((s) => Math.min(4, s + 1))} disabled={done}>
              Step ({step}/4)
            </Btn>
            <Btn onClick={() => setStep(0)}>Reset loop</Btn>
            <Btn
              onClick={() => {
                setM((m) => !m)
                setStep(0)
              }}
            >
              {mInside ? "Remove" : "Add"} blue particle
            </Btn>
          </div>
          <div className="rounded-lg border border-border bg-secondary/30 p-3 text-center">
            {done ? (
              <Tex>{`Z_iZ_jZ_kZ_l = B_p\\;\\Rightarrow\\; |\\psi\\rangle \\to ${mInside ? "-" : "+"}|\\psi\\rangle`}</Tex>
            ) : (
              <span className="text-sm text-muted-foreground">Complete the loop to see the phase.</span>
            )}
          </div>
          {done && (
            <Verdict ok={!mInside}>
              {mInside ? "Phase −1: neither boson nor fermion, an anyon" : "No particle inside: phase +1"}
            </Verdict>
          )}
        </div>
      </div>
    </Panel>
  )
}
