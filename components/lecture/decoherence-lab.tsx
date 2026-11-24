"use client"

import { useState } from "react"
import { Slider, Stat } from "@/components/lecture/kit"
import { Tex } from "@/components/math"

// Bloch-vector decay starting from |+> = (1,0,0):
//   x(t) = e^{-t/T2},  z(t) = 1 - e^{-t/T1}
export function DecoherenceLab() {
  const [t1, setT1] = useState(60) // µs
  const [t2, setT2] = useState(40) // µs (capped at 2*T1)
  const [t, setT] = useState(0)

  const t2c = Math.min(t2, 2 * t1)
  const x = Math.exp(-t / t2c)
  const z = 1 - Math.exp(-t / t1)
  const r = Math.hypot(x, z)
  const purity = (1 + r * r) / 2

  // draw the x–z plane cross-section of the Bloch sphere
  const C = 110
  const R = 90
  const px = C + x * R
  const pz = C - z * R

  return (
    <div className="grid gap-4 md:grid-cols-[220px_1fr]">
      <div className="rounded-xl border border-border bg-card/60 p-4">
        <svg viewBox="0 0 220 220" className="w-full" role="img" aria-label="Bloch vector decaying under relaxation and dephasing">
          <circle cx={C} cy={C} r={R} fill="color-mix(in oklch, var(--violet) 8%, transparent)" stroke="var(--border)" />
          <line x1={C - R} y1={C} x2={C + R} y2={C} stroke="var(--border)" strokeDasharray="3 4" />
          <line x1={C} y1={C - R} x2={C} y2={C + R} stroke="var(--border)" strokeDasharray="3 4" />
          <text x={C + R - 6} y={C - 6} fill="var(--muted-foreground)" fontSize={11}>
            x
          </text>
          <text x={C + 6} y={C - R + 12} fill="var(--muted-foreground)" fontSize={11}>
            |0⟩
          </text>
          <text x={C + 6} y={C + R - 4} fill="var(--muted-foreground)" fontSize={11}>
            |1⟩
          </text>
          {/* start marker at |+> */}
          <circle cx={C + R} cy={C} r={3} fill="var(--muted-foreground)" />
          {/* current vector */}
          <line x1={C} y1={C} x2={px} y2={pz} stroke="var(--cyan)" strokeWidth={2.5} />
          <circle cx={px} cy={pz} r={5} fill="var(--cyan)" />
        </svg>
        <p className="mt-1 text-center text-xs text-muted-foreground">
          x–z cross-section · start at <Tex>{"|{+}\\rangle"}</Tex>
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Slider label={<span><Tex>{"T_1"}</Tex> relaxation (µs)</span>} value={t1} min={5} max={120} step={1} onChange={setT1} format={(v) => `${v.toFixed(0)}`} accent="var(--emerald)" />
        <Slider label={<span><Tex>{"T_2"}</Tex> dephasing (µs)</span>} value={t2} min={5} max={120} step={1} onChange={setT2} format={() => `${t2c.toFixed(0)}`} accent="var(--rose)" />
        <Slider label="elapsed time t (µs)" value={t} min={0} max={200} step={1} onChange={setT} format={(v) => v.toFixed(0)} />
        <div className="grid grid-cols-3 gap-2">
          <Stat label={<Tex>{"|r|"}</Tex>} value={r.toFixed(3)} tone={r > 0.9 ? "good" : r > 0.4 ? "accent" : "bad"} />
          <Stat label="purity" value={purity.toFixed(3)} />
          <Stat label="x, z" value={`${x.toFixed(2)}, ${z.toFixed(2)}`} />
        </div>
        <p className="text-xs text-muted-foreground">
          <strong style={{ color: "var(--emerald)" }}>T₁</strong> carries the vector toward <Tex>{"|0\\rangle"}</Tex>;{" "}
          <strong style={{ color: "var(--rose)" }}>T₂</strong> shrinks the equatorial component. As{" "}
          <Tex>{"|r|<1"}</Tex> the qubit becomes <em>mixed</em> and moves <em>inside</em> the sphere — no longer of the
          form <Tex>{"\\alpha|0\\rangle+\\beta|1\\rangle"}</Tex>. The figure of merit for computing is the ratio{" "}
          <Tex>{"T_2/t_{\\text{gate}}"}</Tex>, not <Tex>{"T_2"}</Tex> itself.
        </p>
      </div>
    </div>
  )
}
