"use client"

import { useState } from "react"
import { Panel, ChipToggle, Stat, Verdict } from "./kit"
import { Tex } from "@/components/math"
import { c, cscale, cexpi, cabs2, fmtC, type Complex } from "@/lib/complex"
import { kronVec, normalize, type CVec } from "@/lib/quantum"

const INV2 = 1 / Math.SQRT2

// Product states via A⊗B, plus canonical entangled states that are NOT products.
const SINGLE: Record<string, CVec> = {
  "|0⟩": [c(1), c(0)],
  "|1⟩": [c(0), c(1)],
  "|+⟩": [c(INV2), c(INV2)],
  "|−⟩": [c(INV2), c(-INV2)],
}

const ENTANGLED: Record<string, CVec> = {
  "Φ+ (Bell)": normalize([c(1), c(0), c(0), c(1)]),
  "Ψ− (singlet)": normalize([c(0), c(1), c(-1), c(0)]),
}

const BASIS = ["00", "01", "10", "11"]

// crude separability test for 2-qubit states: product ⇔ a0*a3 == a1*a2
function isProduct(v: CVec): boolean {
  const ad = v[0].re * v[3].re - v[0].im * v[3].im
  const adI = v[0].re * v[3].im + v[0].im * v[3].re
  const bc = v[1].re * v[2].re - v[1].im * v[2].im
  const bcI = v[1].re * v[2].im + v[1].im * v[2].re
  return Math.abs(ad - bc) < 1e-6 && Math.abs(adI - bcI) < 1e-6
}

export function TensorLab() {
  const [mode, setMode] = useState("product")
  const [left, setLeft] = useState("|0⟩")
  const [right, setRight] = useState("|+⟩")
  const [ent, setEnt] = useState("Φ+ (Bell)")

  const state = mode === "product" ? kronVec(SINGLE[left], SINGLE[right]) : ENTANGLED[ent]
  const product = isProduct(state)

  return (
    <Panel className="p-5">
      <div className="mb-4">
        <ChipToggle
          value={mode}
          onChange={setMode}
          options={[
            { value: "product", label: "Product  A ⊗ B" },
            { value: "entangled", label: "Entangled" },
          ]}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {mode === "product" ? (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="mb-2 font-mono text-sm text-violet">qubit A</div>
                <div className="flex flex-col gap-1.5">
                  {Object.keys(SINGLE).map((k) => (
                    <button
                      key={k}
                      onClick={() => setLeft(k)}
                      className={`rounded-md border px-3 py-1.5 text-left font-mono text-sm transition-colors ${
                        left === k ? "border-violet bg-violet/20 text-foreground" : "border-border bg-secondary/30 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-2 font-mono text-sm text-cyan">qubit B</div>
                <div className="flex flex-col gap-1.5">
                  {Object.keys(SINGLE).map((k) => (
                    <button
                      key={k}
                      onClick={() => setRight(k)}
                      className={`rounded-md border px-3 py-1.5 text-left font-mono text-sm transition-colors ${
                        right === k ? "border-cyan bg-cyan/20 text-foreground" : "border-border bg-secondary/30 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {Object.keys(ENTANGLED).map((k) => (
                <button
                  key={k}
                  onClick={() => setEnt(k)}
                  className={`rounded-md border px-3 py-2 text-left font-mono text-sm transition-colors ${
                    ent === k ? "border-primary bg-primary/20 text-foreground" : "border-border bg-secondary/30 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2">
            <Verdict ok={product}>{product ? "separable (product state)" : "entangled — no A ⊗ B factorization"}</Verdict>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-background/40 p-3 text-center">
            <Tex className="text-base">
              {`|\\psi\\rangle = ${state
                .map((z, i) => (cabs2(z) < 1e-9 ? null : `(${fmtC(z)})|${BASIS[i]}\\rangle`))
                .filter(Boolean)
                .join(" + ")}`}
            </Tex>
          </div>

          <div className="space-y-2">
            {state.map((z, i) => {
              const p = cabs2(z)
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-12 font-mono text-sm text-muted-foreground">|{BASIS[i]}⟩</span>
                  <div className="h-5 flex-1 overflow-hidden rounded bg-secondary/50">
                    <div className="h-full rounded transition-all" style={{ width: `${p * 100}%`, background: "var(--chart-1)" }} />
                  </div>
                  <span className="w-14 text-right font-mono text-xs">{(p * 100).toFixed(0)}%</span>
                </div>
              )
            })}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Two qubits live in a <Tex>{"2\\otimes 2 = 4"}</Tex>-dimensional space. Most vectors in it{" "}
            <span className="text-foreground">cannot</span> be written as <Tex>{"|a\\rangle\\otimes|b\\rangle"}</Tex> —
            that failure is <span className="text-foreground">entanglement</span>.
          </p>
        </div>
      </div>
    </Panel>
  )
}
