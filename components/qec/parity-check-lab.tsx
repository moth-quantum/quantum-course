"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { ChipToggle, Panel } from "@/components/lecture/kit"
import { Cnot, MeasureBox, XBox } from "./figures"

const CODE = [50, 170, 290]
const ANC = [110, 230]
const ORANGE = "var(--amber)"
const CORRECT: Record<string, number | null> = { "00": null, "10": 0, "11": 1, "01": 2 }

/** One round of parity measurement on a 3-bit repetition code, with an optional bit-flip. */
export function ParityCheckLab() {
  const [b, setB] = useState(0)
  const [err, setErr] = useState<number | null>(2)

  const bits = [b, b, b].map((v, k) => (k === err ? 1 - v : v))
  const s = [bits[0] ^ bits[1], bits[1] ^ bits[2]]
  const key = s.join("")
  const fix = CORRECT[key]
  const out = bits.map((v, k) => (k === fix ? 1 - v : v))
  const tone = (k: number) => (bits[k] === 1 ? ORANGE : "var(--cyan)")

  const label = (x: number, y: number, v: number | string, color: string, anchor: "end" | "start") => (
    <text key={`${x}-${y}`} x={x} y={y + 8} textAnchor={anchor} fontSize="24" fontFamily="var(--font-mono)" fill={color}>
      {v}
    </text>
  )

  return (
    <Panel className="p-5">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Encoded bit</span>
          <ChipToggle
            options={[
              { value: "0", label: "000" },
              { value: "1", label: "111" },
            ]}
            value={String(b)}
            onChange={(v) => setB(Number(v))}
          />
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Bit-flip on</span>
          <ChipToggle
            options={[
              { value: "n", label: "none" },
              { value: "0", label: "q1" },
              { value: "1", label: "q2" },
              { value: "2", label: "q3" },
            ]}
            value={err === null ? "n" : String(err)}
            onChange={(v) => setErr(v === "n" ? null : Number(v))}
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[1.7fr_1fr]">
        <svg
          viewBox="0 0 620 340"
          className="h-auto w-full"
          role="img"
          aria-label={`Parity check circuit. Code bits ${bits.join("")}, auxiliary outcomes ${s.join(" and ")}, ${fix === null ? "no correction" : `correction on qubit ${fix + 1}`}, output ${out.join("")}.`}
        >
          <g stroke="var(--foreground)" strokeWidth="2.5">
            {CODE.map((y) => (
              <line key={y} x1="60" x2="560" y1={y} y2={y} />
            ))}
            {ANC.map((y) => (
              <line key={y} x1="60" x2="390" y1={y} y2={y} strokeWidth="1.8" />
            ))}
          </g>
          {CODE.map((y, k) =>
            label(48, y, bits[k], k === err ? "var(--rose)" : "var(--cyan)", "end"),
          )}
          {ANC.map((y) => label(48, y, 0, "var(--muted-foreground)", "end"))}
          <Cnot x={170} c={CODE[0]} t={ANC[0]} color={tone(0)} />
          <Cnot x={170} c={CODE[1]} t={ANC[1]} color={tone(1)} />
          <Cnot x={280} c={CODE[1]} t={ANC[0]} color={tone(1)} />
          <Cnot x={280} c={CODE[2]} t={ANC[1]} color={tone(2)} />
          {ANC.map((y, k) => (
            <g key={y}>
              <MeasureBox x={390} y={y} />
              {label(418, y, s[k], s[k] ? "var(--amber)" : "var(--muted-foreground)", "start")}
            </g>
          ))}
          {fix !== null && (
            <>
              {ANC.map((y, k) =>
                s[k] ? (
                  <line
                    key={y}
                    x1="440"
                    y1={y}
                    x2="482"
                    y2={CODE[fix] + (CODE[fix] > y ? -20 : 20)}
                    stroke="var(--muted-foreground)"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                ) : null,
              )}
              <XBox x={490} y={CODE[fix]} />
            </>
          )}
          {CODE.map((y, k) => label(572, y, out[k], "var(--cyan)", "start"))}
        </svg>

        <div className="space-y-3">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">Syndrome lookup</div>
          <div className="overflow-hidden rounded-lg border border-border text-sm">
            {[
              ["00", "no error"],
              ["10", "flip q1"],
              ["11", "flip q2"],
              ["01", "flip q3"],
            ].map(([k, v]) => (
              <div
                key={k}
                className={cn(
                  "flex justify-between border-b border-border px-3 py-1.5 last:border-b-0",
                  k === key && "bg-amber/15 font-semibold",
                )}
              >
                <span className="font-mono">{k}</span>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            The auxiliary qubits only ever learn <em>whether neighbours agree</em>. Switch between 000 and 111: the
            outcomes do not change, so the encoded value is never revealed.
          </p>
        </div>
      </div>
    </Panel>
  )
}
