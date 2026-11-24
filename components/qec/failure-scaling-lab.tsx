"use client"

import { useState } from "react"
import { Panel, Slider, Stat } from "@/components/lecture/kit"
import { majorityFailure } from "./rep-math"

const DS = Array.from({ length: 13 }, (_, k) => 2 * k + 1)
const W = 520
const H = 260
const PAD = { l: 52, r: 16, t: 14, b: 36 }
const MIN_EXP = -15

/** Logical failure probability versus code distance, on a log scale. */
export function FailureScalingLab() {
  const [p, setP] = useState(0.1)
  const [d, setD] = useState(11)

  const x = (k: number) => PAD.l + ((k - 1) / 24) * (W - PAD.l - PAD.r)
  const y = (v: number) => {
    const e = Math.max(MIN_EXP, Math.log10(Math.max(v, 1e-300)))
    return PAD.t + (-e / -MIN_EXP) * (H - PAD.t - PAD.b)
  }
  const pts = DS.map((k) => ({ k, v: majorityFailure(p, k) }))
  const approx = DS.map((k) => ({ k, v: Math.min(1, (p / (1 - p)) ** (k / 2)) }))
  const chosen = majorityFailure(p, d)
  const fmt = (v: number) => (v < 1e-3 ? v.toExponential(1) : v.toFixed(3))

  return (
    <Panel className="p-5">
      <div className="grid gap-6 md:grid-cols-[1.6fr_1fr]">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Logical failure probability against code distance on a logarithmic axis.">
          {[0, -3, -6, -9, -12, -15].map((e) => (
            <g key={e}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(10 ** e)} y2={y(10 ** e)} stroke="var(--border)" />
              <text x={PAD.l - 6} y={y(10 ** e) + 4} fontSize="11" textAnchor="end" fill="var(--muted-foreground)">
                {e === 0 ? "1" : `1e${e}`}
              </text>
            </g>
          ))}
          {DS.map((k) => (
            <text key={k} x={x(k)} y={H - PAD.b + 18} fontSize="11" textAnchor="middle" fill="var(--muted-foreground)">
              {k}
            </text>
          ))}
          <text x={(W + PAD.l) / 2} y={H - 4} fontSize="12" textAnchor="middle" fill="var(--muted-foreground)">
            distance d
          </text>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(p)} y2={y(p)} stroke="var(--rose)" strokeDasharray="5 4" />
          <text x={W - PAD.r} y={y(p) - 5} fontSize="11" textAnchor="end" fill="var(--rose)">
            unencoded p
          </text>
          <polyline
            points={approx.map((a) => `${x(a.k)},${y(a.v)}`).join(" ")}
            fill="none"
            stroke="var(--muted-foreground)"
            strokeDasharray="2 4"
            strokeWidth="2"
          />
          <polyline points={pts.map((a) => `${x(a.k)},${y(a.v)}`).join(" ")} fill="none" stroke="var(--violet)" strokeWidth="2.5" />
          {pts.map((a) => (
            <circle
              key={a.k}
              cx={x(a.k)}
              cy={y(a.v)}
              r={a.k === d ? 7 : 4}
              fill={a.k === d ? "var(--amber)" : "var(--violet)"}
              className="cursor-pointer"
              onClick={() => setD(a.k)}
            >
              <title>{`d = ${a.k}: ${fmt(a.v)}`}</title>
            </circle>
          ))}
        </svg>
        <div className="space-y-4">
          <Slider label="Physical flip probability p" value={p} min={0.01} max={0.5} step={0.01} onChange={setP} accent="var(--rose)" />
          <Slider
            label="Distance d"
            value={d}
            min={1}
            max={25}
            step={2}
            onChange={setD}
            format={(v) => String(v)}
            accent="var(--amber)"
          />
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Unencoded" value={p.toFixed(2)} tone="bad" />
            <Stat label={`Logical, d=${d}`} value={fmt(chosen)} tone={chosen < p ? "good" : "bad"} />
          </div>
          <p className="text-sm text-muted-foreground">
            Solid: exact majority-vote failure. Dotted: the scaling estimate. Each step in d multiplies the failure
            rate by roughly the same factor, so the curve is a straight line on a log axis. Push p to 0.5 and it goes
            flat: no amount of repetition helps.
          </p>
        </div>
      </div>
    </Panel>
  )
}
