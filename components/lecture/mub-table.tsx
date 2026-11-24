"use client"

import { useState } from "react"
import { c, cabs2, type Complex } from "@/lib/complex"
import { inner, type CVec } from "@/lib/quantum"
import { Tex } from "@/components/math"
import { cn } from "@/lib/utils"

const S = 1 / Math.SQRT2

type St = { key: string; ket: string; amp: string; axis: string; vec: CVec }

const STATES: St[] = [
  { key: "0", ket: "|0\\rangle", amp: "(1,\\,0)", axis: "+\\hat z", vec: [c(1), c(0)] },
  { key: "1", ket: "|1\\rangle", amp: "(0,\\,1)", axis: "-\\hat z", vec: [c(0), c(1)] },
  { key: "+", ket: "|{+}\\rangle", amp: "\\tfrac1{\\sqrt2}(1,\\,1)", axis: "+\\hat x", vec: [c(S), c(S)] },
  { key: "-", ket: "|{-}\\rangle", amp: "\\tfrac1{\\sqrt2}(1,\\,{-1})", axis: "-\\hat x", vec: [c(S), c(-S)] },
  { key: "+i", ket: "|{+}i\\rangle", amp: "\\tfrac1{\\sqrt2}(1,\\,i)", axis: "+\\hat y", vec: [c(S), c(0, S)] },
  { key: "-i", ket: "|{-}i\\rangle", amp: "\\tfrac1{\\sqrt2}(1,\\,{-}i)", axis: "-\\hat y", vec: [c(S), c(0, -S)] },
]

const BASES: { key: string; label: string; b0: CVec }[] = [
  { key: "Z", label: "Z", b0: [c(1), c(0)] },
  { key: "X", label: "X", b0: [c(S), c(S)] },
  { key: "Y", label: "Y", b0: [c(S), c(0, S)] },
]

function result(b0: CVec, psi: CVec): { kind: "up" | "down" | "random"; p: number } {
  const p0 = cabs2(inner(b0, psi) as Complex)
  if (p0 > 0.999) return { kind: "up", p: p0 }
  if (p0 < 0.001) return { kind: "down", p: p0 }
  return { kind: "random", p: p0 }
}

export function MubTable() {
  const [sel, setSel] = useState<string | null>(null)

  return (
    <div className="rounded-xl border border-border bg-card/60 p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>Outcomes in the</span>
        <span className="font-mono text-foreground">±1</span>
        <span>convention:</span>
        <Legend kind="up" text="+1 (certain)" />
        <Legend kind="down" text="−1 (certain)" />
        <Legend kind="random" text="random" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-center">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-3 py-2 text-left font-medium">State</th>
              <th className="px-3 py-2 text-left font-medium">Amplitudes</th>
              <th className="px-3 py-2 font-medium">Bloch</th>
              {BASES.map((b) => (
                <th key={b.key} className="px-3 py-2 font-medium">
                  <Tex>{`${b.label}\\text{ meas.}`}</Tex>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STATES.map((st) => {
              const on = sel === st.key
              return (
                <tr
                  key={st.key}
                  onMouseEnter={() => setSel(st.key)}
                  onClick={() => setSel(on ? null : st.key)}
                  className={cn(
                    "cursor-pointer border-t border-border/60 transition-colors",
                    on ? "bg-secondary/50" : "hover:bg-secondary/25",
                  )}
                >
                  <td className="px-3 py-2 text-left">
                    <Tex>{st.ket}</Tex>
                  </td>
                  <td className="px-3 py-2 text-left text-sm text-muted-foreground">
                    <Tex>{st.amp}</Tex>
                  </td>
                  <td className="px-3 py-2 text-sm">
                    <Tex>{st.axis}</Tex>
                  </td>
                  {BASES.map((b) => {
                    const r = result(b.b0, st.vec)
                    return (
                      <td key={b.key} className="px-3 py-2">
                        <Cell kind={r.kind} />
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">
        Every state is <span className="text-foreground">certain</span> under exactly one measurement and a{" "}
        <span className="text-foreground">fair coin</span> under the other two — the three bases are{" "}
        <em>pairwise mutually unbiased</em>. No state is simultaneously definite for two of them.
      </p>
    </div>
  )
}

function Cell({ kind }: { kind: "up" | "down" | "random" }) {
  if (kind === "random") return <span className="text-sm text-muted-foreground">random</span>
  const up = kind === "up"
  return (
    <span
      className="inline-block rounded-md px-2 py-0.5 font-mono text-sm font-semibold"
      style={{
        color: up ? "var(--emerald)" : "var(--rose)",
        background: `color-mix(in oklch, ${up ? "var(--emerald)" : "var(--rose)"} 15%, transparent)`,
      }}
    >
      {up ? "+1" : "−1"}
    </span>
  )
}

function Legend({ kind, text }: { kind: "up" | "down" | "random"; text: string }) {
  const color = kind === "up" ? "var(--emerald)" : kind === "down" ? "var(--rose)" : "var(--muted-foreground)"
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      <span className="text-xs">{text}</span>
    </span>
  )
}
