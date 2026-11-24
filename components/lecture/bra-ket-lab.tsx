"use client"

import { useState } from "react"
import { Panel, Slider } from "./kit"
import { Tex } from "@/components/math"
import { cexpi, cscale, cconj, fmtC } from "@/lib/complex"

// Kets as columns, bras as conjugate rows. Drag the amplitudes and watch the
// two representations stay conjugate-transpose to each other.
export function BraKetLab() {
  const [rA, setRA] = useState(0.8)
  const [rB, setRB] = useState(0.6)
  const [phA, setPhA] = useState(0)
  const [phB, setPhB] = useState(0.9)

  const nrm = Math.hypot(rA, rB) || 1
  const alpha = cscale(cexpi(phA), rA / nrm)
  const beta = cscale(cexpi(phB), rB / nrm)
  const aBar = cconj(alpha)
  const bBar = cconj(beta)

  return (
    <Panel className="p-5">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            One state, two ways to write it. Drag the amplitudes: the ket is a column, and its bra is the same numbers
            laid on their side and conjugated.
          </div>
          <Slider
            label={<Tex>{"|\\alpha|"}</Tex>}
            value={rA}
            min={0}
            max={1}
            onChange={setRA}
            accent="var(--violet)"
          />
          <Slider
            label={<Tex>{"\\arg\\alpha"}</Tex>}
            value={phA}
            min={0}
            max={Math.PI * 2}
            onChange={setPhA}
            format={(v) => `${(v / Math.PI).toFixed(2)}π`}
            accent="var(--violet)"
          />
          <Slider
            label={<Tex>{"|\\beta|"}</Tex>}
            value={rB}
            min={0}
            max={1}
            onChange={setRB}
            accent="var(--cyan)"
          />
          <Slider
            label={<Tex>{"\\arg\\beta"}</Tex>}
            value={phB}
            min={0}
            max={Math.PI * 2}
            onChange={setPhB}
            format={(v) => `${(v / Math.PI).toFixed(2)}π`}
            accent="var(--cyan)"
          />
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-background/40 p-4">
            <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">ket — a column vector</div>
            <Tex className="text-base">
              {`|\\psi\\rangle = ${fmtC(alpha)}\\,|0\\rangle + ${fmtC(beta)}\\,|1\\rangle = \\begin{pmatrix} ${fmtC(alpha)} \\\\ ${fmtC(beta)} \\end{pmatrix}`}
            </Tex>
          </div>
          <div className="rounded-lg border border-border bg-background/40 p-4">
            <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">bra — a conjugate row vector</div>
            <Tex className="text-base">
              {`\\langle\\psi| = ${fmtC(aBar)}\\,\\langle0| + ${fmtC(bBar)}\\,\\langle1| = \\begin{pmatrix} ${fmtC(aBar)} & ${fmtC(bBar)} \\end{pmatrix}`}
            </Tex>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            The bra is the <span className="text-foreground">conjugate transpose</span> of the ket: stand the column up
            as a row, then flip the sign of every imaginary part. Watch <Tex>{"\\arg\\alpha"}</Tex> — the bra&apos;s
            entry turns the opposite way.
          </p>
        </div>
      </div>
    </Panel>
  )
}
