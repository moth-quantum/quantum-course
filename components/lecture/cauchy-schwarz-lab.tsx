"use client"

import { useMemo, useState } from "react"
import { Panel, Slider, Stat, Verdict } from "./kit"
import { Tex } from "@/components/math"

// Two real 2D vectors, controlled by angle + magnitude, to make Cauchy–Schwarz
// visible geometrically:  |<a|b>| = ||a|| ||b|| |cos θ|  ≤  ||a|| ||b||.
export function CauchySchwarzLab() {
  const [angA, setAngA] = useState(-0.4)
  const [angB, setAngB] = useState(0.9)
  const [magA, setMagA] = useState(1.1)
  const [magB, setMagB] = useState(0.85)

  const { ax, ay, bx, by, dot, na, nb, product, ratio } = useMemo(() => {
    const ax = magA * Math.cos(angA)
    const ay = magA * Math.sin(angA)
    const bx = magB * Math.cos(angB)
    const by = magB * Math.sin(angB)
    const dot = ax * bx + ay * by
    const na = Math.hypot(ax, ay)
    const nb = Math.hypot(bx, by)
    const product = na * nb
    const ratio = product > 1e-9 ? Math.abs(dot) / product : 0
    return { ax, ay, bx, by, dot, na, nb, product, ratio }
  }, [angA, angB, magA, magB])

  // SVG mapping: centre origin, scale so magnitude ~1.5 fills nicely.
  const S = 70
  const cx = 130
  const cy = 110
  const px = (x: number) => cx + x * S
  const py = (y: number) => cy - y * S
  const nearEqual = Math.abs(ratio - 1) < 0.02

  return (
    <Panel className="p-4 sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
        <svg viewBox="0 0 260 220" className="w-full rounded-lg border border-border bg-secondary/20" role="img" aria-label="Two vectors and the angle between them">
          {/* axes */}
          <line x1={20} y1={cy} x2={240} y2={cy} stroke="var(--border)" strokeWidth={1} />
          <line x1={cx} y1={20} x2={cx} y2={200} stroke="var(--border)" strokeWidth={1} />
          {/* vector a */}
          <line x1={cx} y1={cy} x2={px(ax)} y2={py(ay)} stroke="var(--violet)" strokeWidth={2.5} markerEnd="url(#ah)" />
          {/* vector b */}
          <line x1={cx} y1={cy} x2={px(bx)} y2={py(by)} stroke="var(--cyan)" strokeWidth={2.5} markerEnd="url(#bh)" />
          <defs>
            <marker id="ah" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
              <path d="M0,0 L6,4 L0,8 Z" fill="var(--violet)" />
            </marker>
            <marker id="bh" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
              <path d="M0,0 L6,4 L0,8 Z" fill="var(--cyan)" />
            </marker>
          </defs>
          <text x={px(ax)} y={py(ay) - 6} fill="var(--violet)" fontSize="12" fontFamily="monospace">a</text>
          <text x={px(bx) + 4} y={py(by)} fill="var(--cyan)" fontSize="12" fontFamily="monospace">b</text>
        </svg>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Slider label={<Tex>{"\\angle a"}</Tex>} value={angA} min={-Math.PI} max={Math.PI} onChange={setAngA} format={(v) => `${v.toFixed(2)}`} accent="var(--violet)" />
            <Slider label={<Tex>{"\\angle b"}</Tex>} value={angB} min={-Math.PI} max={Math.PI} onChange={setAngB} format={(v) => `${v.toFixed(2)}`} accent="var(--cyan)" />
            <Slider label={<Tex>{"\\|a\\|"}</Tex>} value={magA} min={0.2} max={1.5} onChange={setMagA} accent="var(--violet)" />
            <Slider label={<Tex>{"\\|b\\|"}</Tex>} value={magB} min={0.2} max={1.5} onChange={setMagB} accent="var(--cyan)" />
          </div>

          <div className="space-y-2">
            {/* |<a|b>| bar vs ||a|| ||b|| bar */}
            <div>
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span><Tex>{"|\\langle a|b\\rangle|"}</Tex></span>
                <span className="font-mono">{Math.abs(dot).toFixed(3)}</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-[var(--cyan)] transition-all" style={{ width: `${(Math.abs(dot) / 2.25) * 100}%` }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span><Tex>{"\\|a\\|\\,\\|b\\|"}</Tex></span>
                <span className="font-mono">{product.toFixed(3)}</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-[var(--violet)] transition-all" style={{ width: `${(product / 2.25) * 100}%` }} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Stat label={<Tex>{"|\\langle a|b\\rangle|/\\|a\\|\\|b\\|"}</Tex>} value={ratio.toFixed(3)} tone="accent" />
            <Stat label="inequality" value={<Verdict ok>{nearEqual ? "equality (parallel)" : "≤ holds"}</Verdict>} />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            The cyan bar can never exceed the violet one: <Tex>{"|\\langle a|b\\rangle|\\le\\|a\\|\\,\\|b\\|"}</Tex>.
            They are equal only when the vectors are <strong>parallel</strong> (align the two angles). The ratio is{" "}
            <Tex>{"|\\cos\\theta|"}</Tex> — for normalised states it is the fidelity, and it drops to 0 exactly when
            the states are orthogonal and perfectly distinguishable.
          </p>
        </div>
      </div>
    </Panel>
  )
}
