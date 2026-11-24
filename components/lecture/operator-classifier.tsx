"use client"

import { useState } from "react"
import { Panel, Stat, Verdict } from "./kit"
import { Tex } from "@/components/math"
import { c, fmtC, type Complex } from "@/lib/complex"
import { GATES, isHermitian, isUnitary, isNormal, eig2, type CMat } from "@/lib/quantum"

type Entry = { re: string; im: string }

const toMat = (e: Entry[][]): CMat =>
  e.map((row) => row.map((cell) => c(Number.parseFloat(cell.re) || 0, Number.parseFloat(cell.im) || 0)))

const fromMat = (m: CMat): Entry[][] =>
  m.map((row) => row.map((z) => ({ re: String(Number(z.re.toFixed(4))), im: String(Number(z.im.toFixed(4))) })))

const PRESETS: { label: string; mat: CMat }[] = [
  { label: "X", mat: GATES.X.matrix },
  { label: "Y", mat: GATES.Y.matrix },
  { label: "H", mat: GATES.H.matrix },
  { label: "S", mat: GATES.S.matrix },
  {
    label: "Herm",
    mat: [
      [c(2), c(1, -1)],
      [c(1, 1), c(3)],
    ],
  },
  {
    label: "Generic",
    mat: [
      [c(1), c(2)],
      [c(0), c(1)],
    ],
  },
]

export function OperatorClassifier() {
  const [entries, setEntries] = useState<Entry[][]>(fromMat(GATES.H.matrix))
  const m = toMat(entries)
  const herm = isHermitian(m)
  const uni = isUnitary(m)
  const normal = isNormal(m)
  const [l1, l2] = eig2(m)

  const setCell = (i: number, j: number, part: "re" | "im", val: string) => {
    setEntries((prev) => {
      const next = prev.map((row) => row.map((cell) => ({ ...cell })))
      next[i][j][part] = val
      return next
    })
  }

  return (
    <Panel className="p-5">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setEntries(fromMat(p.mat))}
                className="rounded-lg border border-border bg-secondary/50 px-3 py-1.5 font-mono text-sm transition-colors hover:border-primary hover:text-primary"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="inline-block rounded-lg border border-border bg-background/40 p-3">
            <div className="grid grid-cols-2 gap-2">
              {entries.map((row, i) =>
                row.map((cell, j) => (
                  <div key={`${i}-${j}`} className="flex items-center gap-1 rounded-md border border-border bg-secondary/30 px-1.5 py-1">
                    <input
                      value={cell.re}
                      onChange={(e) => setCell(i, j, "re", e.target.value)}
                      className="w-12 bg-transparent text-center font-mono text-sm outline-none"
                      aria-label={`entry ${i}${j} real`}
                    />
                    <span className="text-muted-foreground">+</span>
                    <input
                      value={cell.im}
                      onChange={(e) => setCell(i, j, "im", e.target.value)}
                      className="w-12 bg-transparent text-center font-mono text-sm outline-none"
                      aria-label={`entry ${i}${j} imag`}
                    />
                    <span className="text-muted-foreground">i</span>
                  </div>
                )),
              )}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Edit any entry as <span className="font-mono">re + im·i</span>, or load a preset.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Verdict ok={herm}>Hermitian (A = A†)</Verdict>
            <Verdict ok={uni}>Unitary (A†A = I)</Verdict>
            <Verdict ok={normal}>Normal (AA† = A†A)</Verdict>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Stat label={<Tex>{"\\lambda_1"}</Tex>} value={fmtC(l1)} tone="accent" />
            <Stat label={<Tex>{"\\lambda_2"}</Tex>} value={fmtC(l2)} tone="accent" />
          </div>

          <div className="space-y-2 rounded-lg border border-border bg-secondary/20 p-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              <span className="text-emerald">Hermitian</span> ⇒ real eigenvalues → these are the{" "}
              <span className="text-foreground">observables</span>.
            </p>
            <p>
              <span className="text-cyan">Unitary</span> ⇒ eigenvalues on the unit circle → these are the{" "}
              <span className="text-foreground">gates / evolutions</span>.
            </p>
            <p>
              Both are <span className="text-foreground">normal</span>, so the spectral theorem gives an orthonormal
              eigenbasis: <Tex>{"A = \\sum_k \\lambda_k |k\\rangle\\langle k|"}</Tex>.
            </p>
          </div>
        </div>
      </div>
    </Panel>
  )
}
