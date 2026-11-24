"use client"

import { useState } from "react"
import { Panel, Slider, Stat } from "./kit"
import { Tex } from "@/components/math"
import { c, cexpi, cscale, cabs2, fmtC } from "@/lib/complex"

// Amplitude → probability lab. A qubit |psi> = alpha|0> + beta|1> with
// alpha, beta given in polar form. Shows normalization + the Born rule.
export function AmplitudeLab() {
  const [rA, setRA] = useState(0.8)
  const [rB, setRB] = useState(0.6)
  const [phA, setPhA] = useState(0)
  const [phB, setPhB] = useState(0.9)

  const rawA = cscale(cexpi(phA), rA)
  const rawB = cscale(cexpi(phB), rB)
  const nrm = Math.hypot(rA, rB) || 1
  const alpha = cscale(rawA, 1 / nrm)
  const beta = cscale(rawB, 1 / nrm)
  const p0 = cabs2(alpha)
  const p1 = cabs2(beta)

  return (
    <Panel className="p-5">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            Amplitudes are complex numbers. Drag them and watch the state renormalize.
          </div>
          <Slider label={<Tex>{"|\\alpha| \\text{ (mag. of } |0\\rangle)"}</Tex>} value={rA} min={0} max={1} onChange={setRA} accent="var(--violet)" />
          <Slider label={<Tex>{"\\arg\\alpha"}</Tex>} value={phA} min={0} max={Math.PI * 2} onChange={setPhA} format={(v) => `${(v / Math.PI).toFixed(2)}π`} accent="var(--violet)" />
          <Slider label={<Tex>{"|\\beta| \\text{ (mag. of } |1\\rangle)"}</Tex>} value={rB} min={0} max={1} onChange={setRB} accent="var(--cyan)" />
          <Slider label={<Tex>{"\\arg\\beta"}</Tex>} value={phB} min={0} max={Math.PI * 2} onChange={setPhB} format={(v) => `${(v / Math.PI).toFixed(2)}π`} accent="var(--cyan)" />
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-background/40 p-4 text-center">
            <Tex className="text-lg">
              {`|\\psi\\rangle = (${fmtC(alpha)})\\,|0\\rangle + (${fmtC(beta)})\\,|1\\rangle`}
            </Tex>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Stat label={<Tex>{"P(0)=|\\alpha|^2"}</Tex>} value={p0.toFixed(3)} tone="accent" />
            <Stat label={<Tex>{"P(1)=|\\beta|^2"}</Tex>} value={p1.toFixed(3)} tone="accent" />
          </div>

          {/* Probability bars */}
          <div className="space-y-2">
            {[
              { label: "|0⟩", p: p0, color: "var(--violet)" },
              { label: "|1⟩", p: p1, color: "var(--cyan)" },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-3">
                <span className="w-8 font-mono text-sm text-muted-foreground">{row.label}</span>
                <div className="h-6 flex-1 overflow-hidden rounded-md bg-secondary/50">
                  <div
                    className="h-full rounded-md transition-all duration-200"
                    style={{ width: `${row.p * 100}%`, background: row.color }}
                  />
                </div>
                <span className="w-14 text-right font-mono text-sm">{(row.p * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-border bg-secondary/20 p-3 text-center text-sm">
            <Tex>{`|\\alpha|^2 + |\\beta|^2 = ${(p0 + p1).toFixed(3)}`}</Tex>
            <span className="ml-2 text-emerald">normalized ✓</span>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Only relative phase between <Tex>{"\\alpha"}</Tex> and <Tex>{"\\beta"}</Tex> is physical — a global phase{" "}
            <Tex>{"e^{i\\gamma}"}</Tex> leaves every measurement probability unchanged.
          </p>
        </div>
      </div>
    </Panel>
  )
}
