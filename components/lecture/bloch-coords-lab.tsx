"use client"

import { useState } from "react"
import { Panel, Slider, Stat } from "./kit"
import { Tex } from "@/components/math"

// The Cartesian coordinates of the Bloch vector, read as measurement biases.
// x, y, z each split into a pair of outcome probabilities on one basis.
export function BlochCoordsLab() {
  const [theta, setTheta] = useState(1.0)
  const [phi, setPhi] = useState(0.6)

  const x = Math.sin(theta) * Math.cos(phi)
  const y = Math.sin(theta) * Math.sin(phi)
  const z = Math.cos(theta)

  const axes = [
    { key: "z", plus: "|0⟩", minus: "|1⟩", p: (1 + z) / 2, color: "var(--violet)" },
    { key: "x", plus: "|+⟩", minus: "|−⟩", p: (1 + x) / 2, color: "var(--cyan)" },
    { key: "y", plus: "|+i⟩", minus: "|−i⟩", p: (1 + y) / 2, color: "var(--emerald)" },
  ]

  return (
    <Panel className="p-5">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            The three Cartesian coordinates of the Bloch vector are exactly the measurement biases along the three
            bases. Drag the polar angles and watch them move.
          </div>
          <Slider
            label={<Tex>{"\\theta"}</Tex>}
            value={theta}
            min={0}
            max={Math.PI}
            onChange={setTheta}
            format={(v) => `${(v / Math.PI).toFixed(2)}π`}
            accent="var(--violet)"
          />
          <Slider
            label={<Tex>{"\\varphi"}</Tex>}
            value={phi}
            min={0}
            max={Math.PI * 2}
            onChange={setPhi}
            format={(v) => `${(v / Math.PI).toFixed(2)}π`}
            accent="var(--cyan)"
          />
          <div className="grid grid-cols-3 gap-3">
            <Stat label={<Tex>{"x"}</Tex>} value={x.toFixed(2)} tone="accent" />
            <Stat label={<Tex>{"y"}</Tex>} value={y.toFixed(2)} tone="accent" />
            <Stat label={<Tex>{"z"}</Tex>} value={z.toFixed(2)} tone="accent" />
          </div>
        </div>

        <div className="space-y-3">
          {axes.map((a) => (
            <div key={a.key} className="rounded-lg border border-border bg-background/40 p-3">
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-foreground">
                  {a.plus}: {(a.p * 100).toFixed(0)}%
                </span>
                <span className="text-muted-foreground">
                  {a.minus}: {((1 - a.p) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="flex h-5 overflow-hidden rounded-md bg-secondary/50">
                <div
                  className="h-full transition-all duration-200"
                  style={{ width: `${a.p * 100}%`, background: a.color }}
                />
              </div>
            </div>
          ))}
          <p className="text-xs leading-relaxed text-muted-foreground">
            Each coordinate is the difference of the two outcome probabilities on that axis — for example{" "}
            <Tex>{"z = P(0) - P(1)"}</Tex>. The polar angles carry the same information; this is just the other way to
            read it.
          </p>
        </div>
      </div>
    </Panel>
  )
}
