"use client"

import { useMemo, useState } from "react"
import { Panel, ChipToggle, Slider, Stat } from "./kit"
import { Tex } from "@/components/math"

type BasisKey = "z" | "x" | "y"

// A single-qubit state on the real slice / with a relative phase, parameterised by
// polar angle theta and azimuth phi:  |psi> = cos(t/2)|0> + e^{i phi} sin(t/2)|1>.
// Amplitudes stored as [re, im] pairs.
type C = [number, number]
const cadd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]]
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const cconj = (a: C): C => [a[0], -a[1]]
const cabs = (a: C) => Math.hypot(a[0], a[1])
const fmt = (a: C) => {
  const r = a[0]
  const i = a[1]
  const rs = r.toFixed(2)
  if (Math.abs(i) < 5e-3) return rs
  return `${rs}${i >= 0 ? "+" : "-"}${Math.abs(i).toFixed(2)}i`
}

// Basis vectors as pairs of C-amplitudes [a0, a1]
const BASES: Record<BasisKey, { label: string; kets: [string, [C, C]][] }> = {
  z: {
    label: "Z basis {|0⟩, |1⟩}",
    kets: [
      ["0", [[1, 0], [0, 0]]],
      ["1", [[0, 0], [1, 0]]],
    ],
  },
  x: {
    label: "X basis {|+⟩, |−⟩}",
    kets: [
      ["+", [[Math.SQRT1_2, 0], [Math.SQRT1_2, 0]]],
      ["-", [[Math.SQRT1_2, 0], [-Math.SQRT1_2, 0]]],
    ],
  },
  y: {
    label: "Y basis {|i⟩, |−i⟩}",
    kets: [
      ["i", [[Math.SQRT1_2, 0], [0, Math.SQRT1_2]]],
      ["-i", [[Math.SQRT1_2, 0], [0, -Math.SQRT1_2]]],
    ],
  },
}

function inner(bra: [C, C], ket: [C, C]): C {
  // <bra|ket> = conj(bra0)ket0 + conj(bra1)ket1
  return cadd(cmul(cconj(bra[0]), ket[0]), cmul(cconj(bra[1]), ket[1]))
}

export function CompletenessLab() {
  const [basis, setBasis] = useState<BasisKey>("z")
  const [theta, setTheta] = useState(1.05)
  const [phi, setPhi] = useState(0.6)

  const psi: [C, C] = useMemo(() => {
    const a0: C = [Math.cos(theta / 2), 0]
    const mag = Math.sin(theta / 2)
    const a1: C = [mag * Math.cos(phi), mag * Math.sin(phi)]
    return [a0, a1]
  }, [theta, phi])

  const b = BASES[basis]

  // coefficients c_i = <i|psi>, projections P_i|psi> = c_i |i>, and their sum.
  const coeffs = b.kets.map(([, ket]) => inner(ket, psi))
  const reconstruction: [C, C] = b.kets.reduce<[C, C]>(
    (acc, [, ket], idx) => {
      const c = coeffs[idx]
      return [cadd(acc[0], cmul(c, ket[0])), cadd(acc[1], cmul(c, ket[1]))]
    },
    [[0, 0], [0, 0]],
  )

  const err = cabs([reconstruction[0][0] - psi[0][0], reconstruction[0][1] - psi[0][1]]) +
    cabs([reconstruction[1][0] - psi[1][0], reconstruction[1][1] - psi[1][1]])

  const probs = coeffs.map((c) => cabs(c) ** 2)

  return (
    <Panel className="p-4 sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <ChipToggle
            value={basis}
            onChange={(v) => setBasis(v as BasisKey)}
            options={[
              { value: "z", label: "Z" },
              { value: "x", label: "X" },
              { value: "y", label: "Y" },
            ]}
          />
          <div className="text-xs text-muted-foreground">{b.label}</div>
          <Slider
            label={<Tex>{"\\theta"}</Tex>}
            value={theta}
            min={0}
            max={Math.PI}
            onChange={setTheta}
            format={(v) => `${(v).toFixed(2)} rad`}
            accent="var(--violet)"
          />
          <Slider
            label={<Tex>{"\\phi\\ (\\text{relative phase})"}</Tex>}
            value={phi}
            min={0}
            max={2 * Math.PI}
            onChange={setPhi}
            format={(v) => `${(v).toFixed(2)} rad`}
            accent="var(--cyan)"
          />
          <div className="rounded-lg border border-border bg-secondary/30 p-3 text-sm">
            <div className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">Input state</div>
            <div className="font-mono text-foreground">
              <Tex>{`|\\psi\\rangle=(${fmt(psi[0])})\\,|0\\rangle+(${fmt(psi[1])})\\,|1\\rangle`}</Tex>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">
            Resolve the identity: <Tex>{"|\\psi\\rangle=\\sum_i |i\\rangle\\langle i|\\psi\\rangle"}</Tex>
          </div>
          {b.kets.map(([name], i) => (
            <div key={name} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card/60 px-3 py-2">
              <div className="font-mono text-sm text-foreground/85">
                <Tex>{`\\langle ${name}|\\psi\\rangle`}</Tex>
              </div>
              <div className="font-mono text-sm text-cyan">{fmt(coeffs[i])}</div>
              <div className="ml-auto flex items-center gap-2">
                <div className="h-2 w-24 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-[var(--violet)]" style={{ width: `${probs[i] * 100}%` }} />
                </div>
                <span className="w-12 text-right font-mono text-xs text-muted-foreground">
                  {(probs[i] * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          ))}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Stat
              label="Σ projections"
              value={<Tex>{`(${fmt(reconstruction[0])})|0\\rangle+(${fmt(reconstruction[1])})|1\\rangle`}</Tex>}
              tone="accent"
            />
            <Stat label="reconstruction error" value={err.toFixed(4)} tone={err < 1e-3 ? "good" : "bad"} />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            The sum of the projections returns the original state in <em>every</em> basis — the projectors{" "}
            <Tex>{"P_i=|i\\rangle\\langle i|"}</Tex> add up to the identity. The bars are the Born-rule probabilities{" "}
            <Tex>{"|\\langle i|\\psi\\rangle|^2"}</Tex>, which is why they always total 100%.
          </p>
        </div>
      </div>
    </Panel>
  )
}
