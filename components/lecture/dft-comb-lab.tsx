"use client"

import { useMemo, useState } from "react"
import { ChipToggle, Panel } from "./kit"
import { Tex } from "@/components/math"

const N = 8

function combProbabilities(r: number, x0: number) {
  const support: number[] = []
  for (let x = x0; x < N; x += r) support.push(x)
  const input = Array.from({ length: N }, (_, x) => (support.includes(x) ? 1 / support.length : 0))
  const output = Array.from({ length: N }, (_, k) => {
    let re = 0
    let im = 0
    for (const x of support) {
      const angle = (2 * Math.PI * x * k) / N
      re += Math.cos(angle)
      im += Math.sin(angle)
    }
    return (re * re + im * im) / (N * support.length)
  })
  return { support, input, output }
}

function Bars({ values, label, tone, marks }: { values: number[]; label: string; tone: string; marks?: number[] }) {
  return (
    <div>
      <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="flex h-36 items-end gap-1.5" role="img" aria-label={`${label}: ${values.map((v, i) => `${i}: ${v.toFixed(2)}`).join(", ")}`}>
        {values.map((v, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span className="font-mono text-[11px] text-muted-foreground">{v > 0.005 ? v.toFixed(2) : ""}</span>
            <div
              className="w-full rounded-t-sm transition-all duration-300"
              style={{ height: `${Math.max(v * 100, v > 0.005 ? 2 : 0)}%`, background: tone }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-1.5">
        {values.map((_, i) => (
          <div key={i} className="flex flex-1 flex-col items-center">
            <span className="font-mono text-xs text-foreground/80">{i}</span>
            {marks && (
              <span className="h-1 w-1 rounded-full" style={{ background: marks.includes(i) ? "var(--violet)" : "transparent" }} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export function DftCombLab() {
  const [r, setR] = useState(2)
  const [x0, setX0] = useState(0)
  const offset = Math.min(x0, r - 1)
  const { support, input, output } = useMemo(() => combProbabilities(r, offset), [r, offset])
  const divides = N % r === 0
  const targets = Array.from({ length: r }, (_, s) => (s * N) / r)
  const nearest = [...new Set(targets.map((t) => Math.round(t) % N))]

  return (
    <Panel className="p-5">
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            period <Tex>{"r"}</Tex>
          </span>
          <ChipToggle
            options={[2, 3, 4, 5].map((v) => ({ value: String(v), label: String(v) }))}
            value={String(r)}
            onChange={(v) => setR(Number(v))}
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            offset <Tex>{"x_0"}</Tex>
          </span>
          <ChipToggle
            options={Array.from({ length: r }, (_, v) => ({ value: String(v), label: String(v) }))}
            value={String(offset)}
            onChange={(v) => setX0(Number(v))}
          />
        </div>
        <span className="text-sm text-muted-foreground">
          <Tex>{`N=${N}`}</Tex>
        </span>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Bars values={input} label={`input: support {${support.join(", ")}}`} tone="color-mix(in oklch, var(--foreground) 35%, transparent)" />
        <Bars
          values={output}
          label="after the DFT: probabilities"
          tone="var(--violet)"
          marks={divides ? targets : nearest}
        />
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        {divides ? (
          <>
            <Tex>{`r=${r}`}</Tex> divides <Tex>{"N"}</Tex>: all the weight sits on the multiples of{" "}
            <Tex>{`N/r=${N / r}`}</Tex>, equally. Change <Tex>{"x_0"}</Tex> and the bars do not move; the offset only
            changes phases.
          </>
        ) : (
          <>
            <Tex>{`r=${r}`}</Tex> does not divide <Tex>{"N"}</Tex>. The transform still aims at multiples of{" "}
            <Tex>{`N/r\\approx${(N / r).toFixed(2)}`}</Tex>, i.e. at{" "}
            <Tex>{targets.map((t) => (Number.isInteger(t) ? `${t}` : t.toFixed(2))).join(",\\ ")}</Tex>, so the peaks
            land on the nearest integers (dots) and the rest of the weight leaks onto neighbours.
          </>
        )}
      </p>
    </Panel>
  )
}
