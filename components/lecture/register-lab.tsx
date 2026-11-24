"use client"

import { useState } from "react"
import { Panel, Slider, Stat } from "./kit"
import { Tex } from "@/components/math"

export function RegisterLab() {
  const [n, setN] = useState(4)
  const dim = 2 ** n
  const cells = Array.from({ length: Math.min(dim, 256) }, (_, i) => i)

  return (
    <Panel className="p-5">
      <div className="grid gap-6 md:grid-cols-[280px_1fr]">
        <div className="space-y-4">
          <Slider
            label={<Tex>{"n \\text{ qubits}"}</Tex>}
            value={n}
            min={1}
            max={10}
            step={1}
            onChange={(v) => setN(Math.round(v))}
            format={(v) => `${Math.round(v)}`}
          />
          <div className="grid grid-cols-2 gap-3">
            <Stat label="basis states" value={dim.toLocaleString()} tone="accent" />
            <Stat label={<Tex>{"\\dim \\mathcal{H}"}</Tex>} value={<Tex>{`2^{${n}}`}</Tex>} />
          </div>
          <div className="rounded-lg border border-border bg-background/40 p-3 text-center">
            <Tex>{`\\mathcal{H} = (\\mathbb{C}^2)^{\\otimes ${n}} = \\mathbb{C}^{${dim}}`}</Tex>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Each qubit you add <span className="text-foreground">doubles</span> the dimension. At{" "}
            <Tex>{"n=300"}</Tex> there are more amplitudes than atoms in the observable universe — the reason
            simulating quantum systems classically is hard.
          </p>
        </div>

        <div>
          <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
            computational basis {dim > 256 && "(first 256 shown)"}
          </div>
          <div
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${Math.min(dim, 32)}, minmax(0, 1fr))` }}
          >
            {cells.map((i) => (
              <div
                key={i}
                title={`|${i.toString(2).padStart(n, "0")}⟩`}
                className="aspect-square rounded-[3px] transition-colors"
                style={{
                  background: `color-mix(in oklch, var(--primary) ${20 + (i / Math.max(1, cells.length)) * 60}%, transparent)`,
                }}
              />
            ))}
          </div>
          {n <= 4 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {Array.from({ length: dim }, (_, i) => (
                <span key={i} className="rounded bg-secondary/50 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                  |{i.toString(2).padStart(n, "0")}⟩
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Panel>
  )
}
