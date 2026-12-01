"use client"

import type React from "react"
import { useMemo, useState } from "react"
import { ChipToggle, Panel, Verdict } from "@/components/lecture/kit"
import { Tex } from "@/components/math"
import { type Cell, key, makeCode, neighbours, xorSets } from "./surface-math"
import { C_FIX, C_LOG, C_P, C_V, Legend, SurfaceLattice } from "./surface-lattice"

function Ket({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-stretch text-foreground/70">
      <div className="w-0.5 shrink-0 rounded bg-current" />
      <div className="w-[120px] sm:w-[136px]">{children}</div>
      <svg viewBox="0 0 10 100" preserveAspectRatio="none" className="w-2.5 shrink-0" aria-hidden="true">
        <polyline points="0,0 10,50 0,100" fill="none" stroke="currentColor" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  )
}

const FAMILY: Cell[][] = [
  [],
  [[3, 2]],
  [[1, 6]],
  [
    [1, 4],
    [5, 2],
  ],
  [
    [1, 0],
    [1, 4],
    [3, 2],
    [5, 4],
    [5, 6],
  ],
]

/** The encoded 0 as an equal superposition of all-zeros and every product of vertex flips. */
export function CodeStateSuperposition() {
  const code = useMemo(() => makeCode(4), [])
  const { n } = code
  const terms = useMemo(
    () =>
      FAMILY.map((vs) => {
        let s = new Set<number>()
        for (const [i, j] of vs) s = xorSets(s, new Set(neighbours(n, i, j).map(([a, b]) => key(n, a, b))))
        return s
      }),
    [n],
  )
  return (
    <Panel className="p-4">
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-3">
        <span className="text-xl">
          <Tex>{"|\\bar 0\\rangle \\;\\propto"}</Tex>
        </span>
        {terms.map((flips, t) => (
          <div key={t} className="flex items-center gap-2">
            {t > 0 && <span className="font-mono text-lg text-muted-foreground">+</span>}
            <Ket>
              <SurfaceLattice
                code={code}
                cell={22}
                showP={false}
                showV={false}
                qubitLabel={(k) => (flips.has(k) ? "1" : "0")}
                highlight={[{ keys: flips, color: C_V }]}
                ariaLabel={
                  t === 0
                    ? "All qubits 0."
                    : `Qubits flipped to 1 around ${FAMILY[t].length} vertex${FAMILY[t].length > 1 ? "es" : ""}.`
                }
              />
            </Ket>
          </div>
        ))}
        <span className="font-mono text-lg text-muted-foreground">+ ⋯</span>
      </div>
      <p className="mt-3 text-center text-sm text-muted-foreground">
        Every way of flipping the qubits around any set of <span className="text-rose">vertices</span>, all with equal
        amplitude.
      </p>
    </Panel>
  )
}

const L4 = 4

/** The logical operators drawn on the lattice: Z̄ down the left edge, X̄ along the top edge. */
export function LogicalStringsFigure() {
  const code = useMemo(() => makeCode(4), [])
  const { n } = code
  const col = new Set(Array.from({ length: L4 }, (_, t) => key(n, 2 * t, 0)))
  const row = new Set(Array.from({ length: L4 }, (_, t) => key(n, 0, 2 * t)))
  const panels = [
    {
      op: "\\bar Z",
      keys: col,
      label: "Z",
      line: "col" as const,
      color: C_V,
      plaq: "measures 0 / 1",
      vert: "flips + / −",
    },
    {
      op: "\\bar X",
      keys: row,
      label: "X",
      line: "row" as const,
      color: C_P,
      plaq: "flips 0 / 1",
      vert: "measures + / −",
    },
  ]
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {panels.map((p) => (
        <Panel key={p.op} className="p-4">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <span className="text-xl">
              <Tex>{`${p.op} = \\prod ${p.label === "Z" ? "\\sigma_z" : "\\sigma_x"}`}</Tex>
            </span>
            <span className="font-mono text-xs text-muted-foreground">{p.line === "col" ? "top → bottom" : "left → right"}</span>
          </div>
          <div className="mx-auto max-w-[260px]">
            <SurfaceLattice
              code={code}
              cell={32}
              showP={false}
              showV={false}
              qubitLabel={(k) => (p.keys.has(k) ? p.label : null)}
              highlight={[{ keys: p.keys, color: p.color }]}
              logical={[{ line: p.line, color: p.color, label: "" }]}
              ariaLabel={`Logical ${p.label}: ${p.label} on every qubit of the ${p.line === "col" ? "left edge" : "top edge"}.`}
            />
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-md bg-secondary/40 px-2 py-1.5">
              <dt className="text-xs text-cyan">Plaquette encoding</dt>
              <dd className="text-foreground/90">{p.plaq}</dd>
            </div>
            <div className="rounded-md bg-secondary/40 px-2 py-1.5">
              <dt className="text-xs text-rose">Vertex encoding</dt>
              <dd className="text-foreground/90">{p.vert}</dd>
            </div>
          </dl>
        </Panel>
      ))}
    </div>
  )
}

/* Distance-3 lattice: an X error on two qubits leaves plaquette defects at (0,1) and (2,3). */
const ERR: Cell[] = [
  [1, 1],
  [2, 2],
]
const CORRECTIONS = {
  same: { label: "Same as the error", cells: ERR },
  round: {
    label: "Round the vertex",
    cells: [
      [0, 2],
      [1, 3],
    ] as Cell[],
  },
  edges: {
    label: "Off the edges",
    cells: [
      [0, 0],
      [2, 4],
    ] as Cell[],
  },
}
type CorrKey = keyof typeof CORRECTIONS

/** Three weight-2 corrections for the same syndrome: two are equivalent up to a stabilizer, one is a logical error. */
export function EquivalentCorrectionFigure() {
  const code = useMemo(() => makeCode(3), [])
  const { n } = code
  const [choice, setChoice] = useState<CorrKey>("round")
  const toKeys = (cs: Cell[]) => new Set(cs.map(([i, j]) => key(n, i, j)))
  const err = toKeys(ERR)
  const corr = toKeys(CORRECTIONS[choice].cells)
  const product = xorSets(err, corr)
  const crossings = [0, 2, 4].filter((i) => product.has(key(n, i, 0))).length
  const logical = crossings % 2 === 1
  const isVertex = choice === "round"

  return (
    <Panel className="p-4">
      <div className="mb-3">
        <ChipToggle
          options={(Object.keys(CORRECTIONS) as CorrKey[]).map((k) => ({ value: k, label: CORRECTIONS[k].label }))}
          value={choice}
          onChange={(v) => setChoice(v as CorrKey)}
        />
      </div>
      <div className="mx-auto max-w-[280px]">
        <SurfaceLattice
          code={code}
          cell={54}
          xErr={err}
          corrX={corr}
          showV={false}
          highlight={[{ keys: product, color: logical ? C_LOG : C_V }]}
          selected={isVertex ? [[1, 2]] : []}
          ariaLabel="Distance-3 surface code with a two-qubit X error, two plaquette defects, and a candidate correction."
        />
      </div>
      <div className="mt-3 space-y-2">
        <Legend
          items={[
            { color: C_P, label: "X error / plaquette defect" },
            { color: C_FIX, label: "correction", shape: "ring" },
          ]}
        />
        <Verdict ok={!logical}>
          {choice === "same"
            ? "E·C = I: exactly right"
            : isVertex
              ? "E·C = A_v: a stabilizer, acts as nothing"
              : "E·C = (∏ A_v) X̄: a logical error"}
        </Verdict>
      </div>
    </Panel>
  )
}
