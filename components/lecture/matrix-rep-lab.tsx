"use client"

import { useState } from "react"
import { c, texC, type Complex } from "@/lib/complex"
import { type CMat, type CVec, GATES, inner, matVec, matMul } from "@/lib/quantum"
import { ChipToggle } from "@/components/lecture/kit"
import { Tex, TexBlock } from "@/components/math"

const S = 1 / Math.SQRT2

const BASES: Record<string, { label: string; vecs: CVec[]; names: string[]; syms: string[] }> = {
  comp: { label: "computational", vecs: [[c(1), c(0)], [c(0), c(1)]], names: ["|0\\rangle", "|1\\rangle"], syms: ["0", "1"] },
  had: { label: "Hadamard", vecs: [[c(S), c(S)], [c(S), c(-S)]], names: ["|{+}\\rangle", "|{-}\\rangle"], syms: ["{+}", "{-}"] },
}

function resolvePrimaryHex(): string {
  if (typeof window === "undefined") return "#f59e0b"
  const el = document.createElement("span")
  el.style.color = "var(--primary)"
  el.style.display = "none"
  document.body.appendChild(el)
  const rgb = getComputedStyle(el).color
  document.body.removeChild(el)
  const m = rgb.match(/\d+(\.\d+)?/g)
  if (!m || m.length < 3) return "#f59e0b"
  const [r, g, b] = m.slice(0, 3).map((x) => Math.round(Number(x)))
  return "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, x)).toString(16).padStart(2, "0")).join("")
}

function mtex(m: (Complex | undefined)[][], hl?: [number, number] | null, color?: string): string {
  const f = (z: Complex | undefined, i: number, j: number) => {
    const s = z ? texC(z) : ""
    if (hl && color && hl[0] === i && hl[1] === j) return `\\colorbox{${color}22}{$\\textcolor{${color}}{${s}}$}`
    return s
  }
  return `\\begin{pmatrix} ${f(m[0][0], 0, 0)} & ${f(m[0][1], 0, 1)} \\\\ ${f(m[1][0], 1, 0)} & ${f(m[1][1], 1, 1)} \\end{pmatrix}`
}

export function MatrixRepLab() {
  const [opKey, setOpKey] = useState("H")
  const [basisKey, setBasisKey] = useState("comp")
  const [hi, setHi] = useState<[number, number] | null>(null)

  const op = GATES[opKey].matrix
  const basis = BASES[basisKey]

  // a_ij = <w_i| A |v_j>
  const entries: CMat = [
    [c(0), c(0)],
    [c(0), c(0)],
  ]
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) entries[i][j] = inner(basis.vecs[i], matVec(op, basis.vecs[j])) as Complex

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">operator</div>
          <ChipToggle
            value={opKey}
            onChange={setOpKey}
            options={["I", "X", "Y", "Z", "H", "S"].map((k) => ({ value: k, label: GATES[k].label }))}
          />
        </div>
        <div>
          <div className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">basis</div>
          <ChipToggle
            value={basisKey}
            onChange={setBasisKey}
            options={Object.entries(BASES).map(([k, v]) => ({ value: k, label: v.label }))}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
        <div className="rounded-xl border border-border bg-card/60 p-4">
          <p className="mb-2 text-sm text-muted-foreground">
            Each entry is a single inner product — hover to see which:
          </p>
          <TexBlock>{"a_{ij} = \\langle w_i |\\, A\\, | v_j \\rangle"}</TexBlock>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[0, 1].map((i) =>
              [0, 1].map((j) => {
                const on = hi && hi[0] === i && hi[1] === j
                return (
                  <button
                    key={`${i}${j}`}
                    onMouseEnter={() => setHi([i, j])}
                    onMouseLeave={() => setHi(null)}
                    className="rounded-lg border px-2 py-2 text-center transition-colors"
                    style={{
                      borderColor: on ? "var(--primary)" : "var(--border)",
                      background: on ? "color-mix(in oklch, var(--primary) 12%, transparent)" : "transparent",
                    }}
                  >
                    <div className="text-[11px] text-muted-foreground">
                      <Tex>{`a_{${i + 1}${j + 1}} = \\langle ${basis.syms[i]} | A | ${basis.syms[j]} \\rangle`}</Tex>
                    </div>
                    <div className="font-mono text-sm text-foreground">
                      <Tex>{texC(entries[i][j])}</Tex>
                    </div>
                  </button>
                )
              }),
            )}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card/60 p-4">
          <div className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">
            {GATES[opKey].label} in the {basis.label} basis
          </div>
          <TexBlock>{`[A] = ${mtex(entries, hi, resolvePrimaryHex())}`}</TexBlock>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Same operator, different numbers. The matrix is only a set of <em>coordinates</em> — it depends on the
            basis you choose, while <Tex>{"A"}</Tex> itself does not.
          </p>
        </div>
      </div>

      <CompositionDemo />
    </div>
  )
}

function CompositionDemo() {
  const [aKey, setAKey] = useState("H")
  const [bKey, setBKey] = useState("Z")
  const A = GATES[aKey].matrix
  const B = GATES[bKey].matrix
  const BA = matMul(B, A)

  const mt = (m: CMat) => `\\begin{pmatrix} ${texC(m[0][0])} & ${texC(m[0][1])} \\\\ ${texC(m[1][0])} & ${texC(m[1][1])} \\end{pmatrix}`

  return (
    <div className="rounded-xl border border-border bg-card/60 p-4">
      <div className="mb-2 text-sm font-semibold text-cyan">Composition = matrix product</div>
      <p className="mb-3 text-sm text-muted-foreground">
        Applying <Tex>{"A"}</Tex> then <Tex>{"B"}</Tex> is the operator <Tex>{"BA"}</Tex> — note the order flips
        relative to the reading order of a circuit.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <div className="mb-1 text-xs text-muted-foreground">first (A)</div>
          <ChipToggle value={aKey} onChange={setAKey} options={["X", "Y", "Z", "H", "S"].map((k) => ({ value: k, label: k }))} />
        </div>
        <div>
          <div className="mb-1 text-xs text-muted-foreground">then (B)</div>
          <ChipToggle value={bKey} onChange={setBKey} options={["X", "Y", "Z", "H", "S"].map((k) => ({ value: k, label: k }))} />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-center overflow-x-auto">
        <TexBlock>{`${mt(B)}\\,${mt(A)} = ${mt(BA)}`}</TexBlock>
      </div>
    </div>
  )
}
