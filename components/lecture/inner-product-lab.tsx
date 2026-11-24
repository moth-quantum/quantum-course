"use client"

import { useState } from "react"
import { Panel, Slider, Stat, Verdict } from "./kit"
import { Tex, TexBlock } from "@/components/math"
import { c, cexpi, cscale, cabs, fmtC } from "@/lib/complex"
import { inner, norm, type CVec } from "@/lib/quantum"

// Dirac notation lab: build |a> and |b> as 2D complex vectors and inspect
// <a|b>, which is conjugate-linear in the bra (first) slot.
export function InnerProductLab() {
  // |a> = cos(ta)|0> + e^{i pa} sin(ta)|1>, likewise |b>
  const [ta, setTa] = useState(0.6)
  const [pa, setPa] = useState(0)
  const [tb, setTb] = useState(1.2)
  const [pb, setPb] = useState(1.1)

  const a: CVec = [c(Math.cos(ta)), cscale(cexpi(pa), Math.sin(ta))]
  const b: CVec = [c(Math.cos(tb)), cscale(cexpi(pb), Math.sin(tb))]

  const ab = inner(a, b) // <a|b>
  const ba = inner(b, a) // <b|a>  == conj(<a|b>)
  const overlap = cabs(ab) ** 2
  const orthogonal = cabs(ab) < 1e-3

  return (
    <Panel className="p-5">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            Two normalized states. The bra <Tex>{"\\langle a|"}</Tex> conjugates <Tex>{"|a\\rangle"}</Tex>.
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="font-mono text-sm text-violet">|a⟩</div>
              <Slider label={<Tex>{"\\theta_a"}</Tex>} value={ta} min={0} max={Math.PI} onChange={setTa} format={(v) => `${(v / Math.PI).toFixed(2)}π`} accent="var(--violet)" />
              <Slider label={<Tex>{"\\varphi_a"}</Tex>} value={pa} min={0} max={Math.PI * 2} onChange={setPa} format={(v) => `${(v / Math.PI).toFixed(2)}π`} accent="var(--violet)" />
            </div>
            <div className="space-y-3">
              <div className="font-mono text-sm text-cyan">|b⟩</div>
              <Slider label={<Tex>{"\\theta_b"}</Tex>} value={tb} min={0} max={Math.PI} onChange={setTb} format={(v) => `${(v / Math.PI).toFixed(2)}π`} accent="var(--cyan)" />
              <Slider label={<Tex>{"\\varphi_b"}</Tex>} value={pb} min={0} max={Math.PI * 2} onChange={setPb} format={(v) => `${(v / Math.PI).toFixed(2)}π`} accent="var(--cyan)" />
            </div>
          </div>
          <div className="space-y-3 rounded-lg border border-border bg-background/40 p-3">
            <div className="space-y-1">
              <TexBlock>{"|a\\rangle = \\cos\\theta_a\\,|0\\rangle + e^{i\\varphi_a}\\sin\\theta_a\\,|1\\rangle"}</TexBlock>
              <div className="font-mono text-sm text-violet">|a⟩ = [{fmtC(a[0])}, {fmtC(a[1])}]ᵀ</div>
            </div>
            <div className="space-y-1">
              <TexBlock>{"|b\\rangle = \\cos\\theta_b\\,|0\\rangle + e^{i\\varphi_b}\\sin\\theta_b\\,|1\\rangle"}</TexBlock>
              <div className="font-mono text-sm text-cyan">|b⟩ = [{fmtC(b[0])}, {fmtC(b[1])}]ᵀ</div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <TexBlock>
            {`\\langle a|b\\rangle = \\bar a_0 b_0 + \\bar a_1 b_1 = ${fmtC(ab)}`}
          </TexBlock>
          <div className="grid grid-cols-2 gap-3">
            <Stat label={<Tex>{"\\langle a|b\\rangle"}</Tex>} value={fmtC(ab)} tone="accent" />
            <Stat label={<Tex>{"\\langle b|a\\rangle"}</Tex>} value={fmtC(ba)} tone="accent" />
            <Stat label={<Tex>{"|\\langle a|b\\rangle|^2"}</Tex>} value={overlap.toFixed(3)} />
            <Stat label={<Tex>{"\\||a\\rangle\\|"}</Tex>} value={norm(a).toFixed(3)} tone="good" />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Verdict ok>{"⟨b|a⟩ = conj(⟨a|b⟩)"}</Verdict>
            <Verdict ok={orthogonal}>{orthogonal ? "orthogonal" : "not orthogonal"}</Verdict>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            The overlap <Tex>{"|\\langle a|b\\rangle|^2"}</Tex> is the probability of measuring{" "}
            <Tex>{"|a\\rangle"}</Tex> in state <Tex>{"|b\\rangle"}</Tex> — the Born rule. Set the sliders so the
            states are orthogonal to make it vanish.
          </p>
        </div>
      </div>
    </Panel>
  )
}
