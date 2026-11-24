"use client"

import { useState } from "react"
import { c } from "@/lib/complex"
import { type CMat, rank2, nullVector2 } from "@/lib/quantum"
import { texC } from "@/lib/complex"
import { ChipToggle, Stat, Verdict } from "@/components/lecture/kit"
import { Tex, TexBlock } from "@/components/math"

function mtex(m: CMat): string {
  return `\\begin{pmatrix} ${texC(m[0][0])} & ${texC(m[0][1])} \\\\ ${texC(m[1][0])} & ${texC(m[1][1])} \\end{pmatrix}`
}

const PRESETS: Record<string, { label: string; m: CMat; blurb: string }> = {
  X: {
    label: "X (NOT)",
    blurb: "A unitary gate: full rank, trivial kernel — nothing is destroyed, so it is reversible.",
    m: [
      [c(0), c(1)],
      [c(1), c(0)],
    ],
  },
  P0: {
    label: "|0⟩⟨0|",
    blurb: "A projector: it collapses |1⟩ to 0, so its kernel is spanned by |1⟩. Not invertible — information is lost.",
    m: [
      [c(1), c(0)],
      [c(0), c(0)],
    ],
  },
  J: {
    label: "all-ones",
    blurb: "Rank 1: both columns are identical, so the kernel is spanned by |0⟩−|1⟩.",
    m: [
      [c(1), c(1)],
      [c(1), c(1)],
    ],
  },
  Z0: {
    label: "0 (zero map)",
    blurb: "Everything maps to the origin: rank 0, kernel is all of ℂ².",
    m: [
      [c(0), c(0)],
      [c(0), c(0)],
    ],
  },
}

export function LinearMapLab() {
  const [key, setKey] = useState("X")
  const p = PRESETS[key]
  const rank = rank2(p.m)
  const nullity = 2 - rank
  const kernel = nullVector2(p.m)
  const invertible = nullity === 0

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_280px]">
      <div className="rounded-xl border border-border bg-card/60 p-4">
        <ChipToggle
          value={key}
          onChange={setKey}
          options={Object.entries(PRESETS).map(([k, v]) => ({ value: k, label: v.label }))}
        />
        <div className="mt-4 flex items-center justify-center">
          <TexBlock>{`A = ${mtex(p.m)}`}</TexBlock>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{p.blurb}</p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-2">
          <Stat label="rank" value={rank} tone="accent" />
          <Stat label="nullity" value={nullity} tone={nullity === 0 ? "good" : "bad"} />
        </div>
        <div className="rounded-lg border border-border bg-secondary/30 px-3 py-2">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">rank–nullity</div>
          <div className="font-mono text-sm text-foreground">
            <Tex>{`${rank} + ${nullity} = 2 = \\dim \\mathbb{C}^2`}</Tex>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-secondary/30 px-3 py-2">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">kernel</div>
          <div className="text-sm text-foreground">
            {kernel ? (
              <Tex>{`\\operatorname{span}\\{\\, ${texC(kernel[0])}\\,|0\\rangle ${kernel[1].re < 0 || kernel[1].im < 0 ? "" : "+"} ${texC(kernel[1])}\\,|1\\rangle \\,\\}`}</Tex>
            ) : rank === 0 ? (
              <Tex>{"\\text{all of } \\mathbb{C}^2"}</Tex>
            ) : (
              <Tex>{"\\{0\\}\\ \\text{(trivial)}"}</Tex>
            )}
          </div>
        </div>
        <Verdict ok={invertible}>{invertible ? "Invertible — a valid gate" : "Not invertible — irreversible"}</Verdict>
        <p className="text-xs text-muted-foreground">
          A linear map is invertible exactly when its kernel is trivial. Quantum gates are unitary, so their nullity is
          always 0 — every computation step is reversible.
        </p>
      </div>
    </div>
  )
}
