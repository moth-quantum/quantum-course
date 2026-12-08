"use client"

import { useId, useState } from "react"

const LANDMARKS = [
  { v: 1e3, label: "Today's QEC experiments", color: "var(--muted-foreground)" },
  { v: 1e6, label: "Megaquop (FTQC entry)", color: "var(--emerald)" },
  { v: 4.5e6, label: "48-site Hubbard spectra", color: "var(--cyan)" },
  { v: 1e8, label: "256-bit ECDLP", color: "var(--amber)" },
  { v: 3e9, label: "FeMoCo catalysis", color: "var(--rose)" },
]

const ARCH = [
  { name: "Superconducting", layer: 10e-6, note: "~10 µs reaction time" },
  { name: "Trapped ion", layer: 6e-3, note: "~6 ms per layer" },
]

const SHOTS = [1, 1e3, 1e5]
const MIN_EXP = 2
const MAX_EXP = 11

function sci(x: number) {
  const e = Math.floor(Math.log10(x))
  const m = x / 10 ** e
  return `${m.toFixed(m < 9.95 ? 1 : 0)} × 10^${e}`
}

function duration(s: number) {
  if (s < 1) return `${(s * 1000).toFixed(0)} ms`
  if (s < 120) return `${s.toFixed(s < 10 ? 1 : 0)} s`
  if (s < 7200) return `${(s / 60).toFixed(0)} min`
  if (s < 172800) return `${(s / 3600).toFixed(1)} h`
  if (s < 3.15e7 * 2) return `${(s / 86400).toFixed(0)} days`
  return `${(s / 3.15e7).toFixed(0)} years`
}

export function QuopLab() {
  const [wExp, setWExp] = useState(2)
  const [dExp, setDExp] = useState(4)
  const [shots, setShots] = useState(1e3)
  const wId = useId()
  const dId = useId()

  const w = Math.round(10 ** wExp)
  const d = Math.round(10 ** dExp)
  const v = w * d
  const pos = (x: number) => ((Math.log10(x) - MIN_EXP) / (MAX_EXP - MIN_EXP)) * 100
  const needed = 1 / v

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-border bg-card/60 p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <label htmlFor={wId} className="flex flex-col gap-2">
          <span className="flex justify-between text-sm text-muted-foreground">
            Logical qubits <span className="font-mono text-foreground">w = {w}</span>
          </span>
          <input
            id={wId}
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={wExp}
            onChange={(e) => setWExp(Number(e.target.value))}
            className="accent-[var(--emerald)]"
          />
        </label>
        <label htmlFor={dId} className="flex flex-col gap-2">
          <span className="flex justify-between text-sm text-muted-foreground">
            Logical depth <span className="font-mono text-foreground">d = {sci(d)}</span>
          </span>
          <input
            id={dId}
            type="range"
            min={1}
            max={8}
            step={0.05}
            value={dExp}
            onChange={(e) => setDExp(Number(e.target.value))}
            className="accent-[var(--emerald)]"
          />
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">Spacetime volume V = w × d</span>
          <span className="font-mono text-lg font-semibold text-foreground">{sci(v)} quops</span>
        </div>
        <div className="relative h-24" aria-hidden="true">
          <div className="absolute inset-x-0 top-10 h-1.5 rounded-full bg-secondary" />
          {LANDMARKS.map((m, i) => (
            <div
              key={m.label}
              className="absolute flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${pos(m.v)}%`, top: i % 2 === 0 ? 0 : 52 }}
            >
              {i % 2 === 1 && <span className="h-3 w-0.5" style={{ background: m.color }} />}
              <span className="whitespace-nowrap text-[11px] font-medium" style={{ color: m.color }}>
                {m.label}
              </span>
              {i % 2 === 0 && <span className="h-6 w-0.5" style={{ background: m.color }} />}
            </div>
          ))}
          <div
            className="absolute top-8 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-background bg-foreground shadow transition-[left]"
            style={{ left: `${Math.min(100, Math.max(0, pos(v)))}%` }}
          />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          To run this reliably the code needs a logical error rate per qubit per cycle well below{" "}
          <span className="font-mono text-foreground">{sci(needed)}</span>.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <div role="group" aria-label="Number of shots" className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Shots:</span>
          {SHOTS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setShots(s)}
              aria-pressed={shots === s}
              className="rounded-md border border-border px-2.5 py-1 font-mono text-xs transition-colors aria-pressed:border-[var(--emerald)] aria-pressed:text-[var(--emerald)]"
            >
              {s.toLocaleString("en-US")}
            </button>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {ARCH.map((a) => (
            <div key={a.name} className="rounded-lg border border-border bg-background/40 p-3">
              <div className="text-sm font-semibold text-foreground">{a.name}</div>
              <div className="text-xs text-muted-foreground">Reaction-limited, {a.note}</div>
              <div className="mt-2 flex items-baseline justify-between font-mono text-sm">
                <span className="text-muted-foreground">1 shot</span>
                <span className="text-foreground">{duration(d * a.layer)}</span>
              </div>
              <div className="flex items-baseline justify-between font-mono text-sm">
                <span className="text-muted-foreground">{shots.toLocaleString("en-US")} shots</span>
                <span className="text-foreground">{duration(d * a.layer * shots)}</span>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Optimistic case: enough magic-state factories that only classical reaction time limits each layer. With a
          single factory, multiply by roughly 600 to 3,600 (see the factory-limited table).
        </p>
      </div>
    </div>
  )
}
