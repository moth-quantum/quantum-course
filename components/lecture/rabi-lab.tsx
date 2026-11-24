"use client"

import { useMemo, useState } from "react"
import { Slider, Stat } from "@/components/lecture/kit"
import { Tex } from "@/components/math"

// p(1) for a (possibly detuned) resonant drive:
//   p(1) = (Ω²/Ω_eff²) · sin²(Ω_eff t / 2),  Ω_eff = √(Ω²+Δ²)
function p1(omega: number, delta: number, t: number) {
  const eff = Math.hypot(omega, delta)
  if (eff === 0) return 0
  const s = Math.sin((eff * t) / 2)
  return (omega * omega) / (eff * eff) * s * s
}

export function RabiLab() {
  const [omega, setOmega] = useState(1) // Rabi frequency (drive amplitude)
  const [delta, setDelta] = useState(0) // detuning
  const [t, setT] = useState(Math.PI) // pulse duration

  const eff = Math.hypot(omega, delta)
  const area = omega * t // pulse area on resonance
  const tilt = (Math.atan2(delta, omega) * 180) / Math.PI
  const pNow = p1(omega, delta, t)

  const W = 520
  const H = 200
  const tMax = 4 * Math.PI

  const path = useMemo(() => {
    const pts: string[] = []
    const N = 240
    for (let i = 0; i <= N; i++) {
      const tt = (i / N) * tMax
      const x = (tt / tMax) * W
      const y = H - p1(omega, delta, tt) * (H - 20) - 10
      pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    }
    return pts.join(" ")
  }, [omega, delta])

  const markX = (t / tMax) * W
  const markY = H - pNow * (H - 20) - 10

  // ticks at multiples of π (on-resonance π-pulse markers)
  const piTicks = [Math.PI, 2 * Math.PI, 3 * Math.PI, 4 * Math.PI]

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_260px]">
      <div className="rounded-xl border border-border bg-card/60 p-4">
        <svg viewBox={`0 0 ${W} ${H + 28}`} className="w-full" role="img" aria-label="Rabi oscillation of excited-state probability versus pulse duration">
          {/* grid lines at p=0,0.5,1 */}
          {[0, 0.5, 1].map((p) => {
            const y = H - p * (H - 20) - 10
            return (
              <g key={p}>
                <line x1={0} y1={y} x2={W} y2={y} stroke="var(--border)" strokeDasharray="3 4" />
                <text x={2} y={y - 3} fill="var(--muted-foreground)" fontSize={10} fontFamily="var(--font-mono)">
                  {p}
                </text>
              </g>
            )
          })}
          {/* pi ticks */}
          {piTicks.map((pt, i) => {
            const x = (pt / tMax) * W
            return (
              <g key={i}>
                <line x1={x} y1={0} x2={x} y2={H} stroke="var(--border)" strokeDasharray="2 5" opacity={0.6} />
                <text x={x} y={H + 14} fill="var(--muted-foreground)" fontSize={10} textAnchor="middle" fontFamily="var(--font-mono)">
                  {i === 0 ? "π" : `${i + 1}π`}
                </text>
              </g>
            )
          })}
          <text x={W} y={H + 14} fill="var(--muted-foreground)" fontSize={10} textAnchor="end">
            Ω·t
          </text>
          <path d={path} fill="none" stroke="var(--cyan)" strokeWidth={2.5} />
          {/* current marker */}
          <line x1={markX} y1={0} x2={markX} y2={H} stroke="var(--primary)" strokeWidth={1} opacity={0.5} />
          <circle cx={markX} cy={markY} r={5} fill="var(--primary)" />
        </svg>
        <p className="mt-2 text-sm text-muted-foreground">
          Starting from <Tex>{"|0\\rangle"}</Tex>, the probability of finding <Tex>{"|1\\rangle"}</Tex> is{" "}
          <Tex>{"p(1)=\\tfrac{\\Omega^2}{\\Omega_{\\text{eff}}^2}\\sin^2\\!\\big(\\tfrac{\\Omega_{\\text{eff}} t}{2}\\big)"}</Tex>. Sweeping the
          duration traces the Rabi oscillation; its first peak calibrates the <Tex>{"\\pi"}</Tex>-pulse.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Slider label={<Tex>{"\\Omega\\;\\text{(drive amplitude)}"}</Tex>} value={omega} min={0.2} max={2} step={0.05} onChange={setOmega} accent="var(--cyan)" />
        <Slider label={<Tex>{"\\Delta\\;\\text{(detuning)}"}</Tex>} value={delta} min={-2} max={2} step={0.05} onChange={setDelta} accent="var(--amber)" />
        <Slider label={<Tex>{"t\\;\\text{(duration)}"}</Tex>} value={t} min={0} max={tMax} step={0.05} onChange={setT} format={(v) => v.toFixed(2)} />
        <div className="grid grid-cols-2 gap-2">
          <Stat label={<Tex>{"p(1)"}</Tex>} value={pNow.toFixed(3)} tone="accent" />
          <Stat label={<Tex>{"\\Theta=\\Omega t"}</Tex>} value={area.toFixed(2)} />
          <Stat label={<Tex>{"\\Omega_{\\text{eff}}"}</Tex>} value={eff.toFixed(2)} />
          <Stat label="axis tilt" value={`${tilt.toFixed(0)}°`} tone={Math.abs(delta) < 0.001 ? "good" : "bad"} />
        </div>
        <p className="text-xs text-muted-foreground">
          The drive <strong>amplitude</strong> sets the rotation rate <Tex>{"\\Omega"}</Tex>; its <strong>phase</strong>{" "}
          picks the equatorial axis; the <strong>duration</strong> fixes the angle. Detuning tilts the axis toward{" "}
          <Tex>{"\\hat z"}</Tex> and caps <Tex>{"p(1)"}</Tex> below 1.
        </p>
      </div>
    </div>
  )
}
