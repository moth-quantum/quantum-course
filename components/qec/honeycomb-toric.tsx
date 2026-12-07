"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Panel, ChipToggle, Slider } from "@/components/lecture/kit"
import { Tex } from "@/components/math"
import { LINK_COLOR } from "./majorana-lattice"

type P2 = [number, number]

const S3 = Math.sqrt(3)
const COLS = 6
const ROWS = 4
const X0 = 0.15
const X1 = COLS * S3 - 0.15
const Y0 = -1.1
const Y1 = 1.5 * (ROWS - 1) + 1.1
const YMID = (Y0 + Y1) / 2
const SIDE_LABELS = ["z", "y", "x", "z", "y", "x"] as const
const VERTEX_PAULI = ["Y", "X", "Z", "Y", "X", "Z"]
const CORNER_PAULI = ["Y", "Z", "Y", "Z"]

const mod2 = (r: number) => ((r % 2) + 2) % 2
const centre = (r: number, c: number): P2 => [c * S3 + (mod2(r) ? S3 / 2 : 0), 1.5 * r]

type Face = { r: number; c: number; white: boolean; p: P2; dimers: P2[] }

const FACES: Face[] = (() => {
  const out: Face[] = []
  for (let r = -3; r <= ROWS + 2; r++)
    for (let c = -2; c <= COLS + 1; c++) {
      const p = centre(r, c)
      out.push({
        r,
        c,
        white: mod2(r) === 0,
        p,
        dimers: [
          [p[0] - S3 / 2, p[1]],
          [p[0], p[1] + 1.5],
          [p[0] + S3 / 2, p[1]],
          [p[0], p[1] - 1.5],
        ],
      })
    }
  return out
})()

const DIMERS: P2[] = (() => {
  const seen = new Map<string, P2>()
  for (const f of FACES)
    for (const d of [f.dimers[0], f.dimers[2]]) seen.set(`${d[0].toFixed(3)},${d[1].toFixed(3)}`, d)
  return [...seen.values()]
})()

type Stage = "honeycomb" | "squashed" | "toric"

export function HoneycombToricLab() {
  const [t, setT] = useState(0)
  const [toric, setToric] = useState(false)
  const [sel, setSel] = useState<[number, number]>([2, 2])
  const squashed = t >= 0.999
  const stage: Stage = squashed ? (toric ? "toric" : "squashed") : "honeycomb"

  const sy = 1 - t * (1 - 1 / S3)
  const h = (1 - t) * sy
  const T = ([x, y]: P2): P2 => [x, YMID + (y - YMID) * sy]
  const svg = ([x, y]: P2): string => `${x.toFixed(3)},${(Y1 + Y0 - y).toFixed(3)}`
  const A = (d: P2): P2 => {
    const s = T(d)
    return [s[0], s[1] - h / 2]
  }
  const B = (d: P2): P2 => {
    const s = T(d)
    return [s[0], s[1] + h / 2]
  }
  const ring = (f: Face): P2[] => [A(f.dimers[0]), B(f.dimers[0]), A(f.dimers[1]), B(f.dimers[2]), A(f.dimers[2]), B(f.dimers[3])]

  const selFace = FACES.find((f) => f.r === sel[0] && f.c === sel[1])!

  const selCentre = T(selFace.p)
  const letterPts = stage === "honeycomb" ? ring(selFace) : selFace.dimers.map(T)
  const letterText =
    stage === "honeycomb" ? VERTEX_PAULI : stage === "squashed" ? CORNER_PAULI : CORNER_PAULI.map(() => (selFace.white ? "X" : "Z"))
  const letters = letterPts.map((q, k) => {
    const dx = selCentre[0] - q[0]
    const dy = selCentre[1] - q[1]
    const len = Math.hypot(dx, dy) || 1
    const pull = stage === "honeycomb" ? 0.34 : 0.3
    return { at: [q[0] + (dx / len) * pull, q[1] + (dy / len) * pull] as P2, text: letterText[k] }
  })

  const readout = {
    honeycomb: {
      tex: "W_p = \\sigma^y_1\\,\\sigma^x_2\\,\\sigma^z_3\\,\\sigma^y_4\\,\\sigma^x_5\\,\\sigma^z_6",
      text: (
        <>
          Six qubits, one per corner. Each <Tex>{"z"}</Tex> link meets the plaquette on two qubits (as{" "}
          <Tex>{"\\sigma^x\\sigma^y"}</Tex>) or on one (as <Tex>{"\\sigma^z"}</Tex>), so it commutes with every dimer.
        </>
      ),
    },
    squashed: {
      tex: "W_p = \\bar Y_L\\,\\bar Y_R\\,\\bar Z_T\\,\\bar Z_B",
      text: (
        <>
          A dimer with <Tex>{"Z_jZ_k = +1"}</Tex> is one effective qubit, with <Tex>{"\\bar Z = Z_j"}</Tex> and{" "}
          <Tex>{"\\bar X = X_jX_k"}</Tex>. Every plaquette is now a four-qubit check on a square lattice.
        </>
      ),
    },
    toric: {
      tex: selFace.white ? "A_v = \\bar X\\,\\bar X\\,\\bar X\\,\\bar X" : "B_p = \\bar Z\\,\\bar Z\\,\\bar Z\\,\\bar Z",
      text: (
        <>
          Rotate each effective qubit by a single-qubit Clifford (one kind on even rows, another on odd rows). White
          plaquettes become vertex operators, black ones become plaquettes: the toric code, with a qubit on every edge.
        </>
      ),
    },
  }[stage]

  return (
    <Panel className="p-5">
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <svg
          viewBox={`${X0} ${Y0} ${X1 - X0} ${Y1 - Y0}`}
          className="h-auto w-full select-none rounded-xl border border-border bg-card/70"
          role="img"
          aria-label="Honeycomb lattice whose z links can be squashed to points, turning it into the toric code"
        >
          <defs>
            <clipPath id="hc-clip">
              <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} />
            </clipPath>
          </defs>
          <g clipPath="url(#hc-clip)">
            {FACES.map((f) => {
              const isSel = f.r === sel[0] && f.c === sel[1]
              return (
                <polygon
                  key={`f${f.r},${f.c}`}
                  points={ring(f).map(svg).join(" ")}
                  fill={isSel ? "var(--primary)" : "var(--foreground)"}
                  fillOpacity={isSel ? 0.16 : f.white ? 0 : 0.06}
                  className="cursor-pointer hover:fill-[var(--primary)] hover:[fill-opacity:0.08]"
                  onClick={() => setSel([f.r, f.c])}
                />
              )
            })}
            {FACES.map((f) => {
              const pts = ring(f)
              return pts.map((q, k) => {
                const w = pts[(k + 1) % 6]
                return (
                  <line
                    key={`s${f.r},${f.c},${k}`}
                    x1={q[0]}
                    y1={Y1 + Y0 - q[1]}
                    x2={w[0]}
                    y2={Y1 + Y0 - w[1]}
                    stroke={LINK_COLOR[SIDE_LABELS[k]]}
                    strokeOpacity={0.8}
                    strokeWidth={0.06}
                    strokeLinecap="round"
                    pointerEvents="none"
                  />
                )
              })
            })}
            {stage === "toric" &&
              FACES.filter((f) => f.white).map((f) => {
                const ctr = T(f.p)
                return (
                  <g key={`t${f.r},${f.c}`} pointerEvents="none">
                    {f.dimers.map((d, k) => {
                      const q = T(d)
                      return (
                        <line
                          key={k}
                          x1={ctr[0]}
                          y1={Y1 + Y0 - ctr[1]}
                          x2={q[0]}
                          y2={Y1 + Y0 - q[1]}
                          stroke="var(--foreground)"
                          strokeOpacity={0.55}
                          strokeWidth={0.05}
                          strokeDasharray="0.12 0.08"
                        />
                      )
                    })}
                    <circle cx={ctr[0]} cy={Y1 + Y0 - ctr[1]} r={0.1} fill="var(--foreground)" fillOpacity={0.7} />
                  </g>
                )
              })}
            {DIMERS.map((d, k) => {
              const a = A(d)
              const b = B(d)
              const c = T(d)
              return (
                <g key={`d${k}`} pointerEvents="none">
                  <line
                    x1={a[0]}
                    y1={Y1 + Y0 - a[1]}
                    x2={b[0]}
                    y2={Y1 + Y0 - b[1]}
                    stroke="var(--foreground)"
                    strokeOpacity={0.28}
                    strokeWidth={0.2}
                    strokeLinecap="round"
                  />
                  {t > 0.6 && (
                    <circle
                      cx={c[0]}
                      cy={Y1 + Y0 - c[1]}
                      r={0.06 + 0.08 * t}
                      fill="var(--foreground)"
                      fillOpacity={(t - 0.6) * 1.6}
                    />
                  )}
                  {t < 0.95 &&
                    [a, b].map((q, i) => (
                      <circle key={i} cx={q[0]} cy={Y1 + Y0 - q[1]} r={0.06} fill="var(--muted-foreground)" />
                    ))}
                </g>
              )
            })}
            <g pointerEvents="none">
              {letters.map((l, k) => (
                <text
                  key={k}
                  x={l.at[0]}
                  y={Y1 + Y0 - l.at[1]}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={0.3}
                  fontWeight={700}
                  fill="var(--foreground)"
                  stroke="var(--card)"
                  strokeWidth={0.07}
                  paintOrder="stroke"
                  className="font-mono"
                >
                  {l.text}
                </text>
              ))}
            </g>
          </g>
        </svg>

        <div className="flex flex-col gap-4">
          <Slider
            label={
              <>
                Squash the <Tex>{"z"}</Tex> links
              </>
            }
            value={t}
            min={0}
            max={1}
            step={0.01}
            onChange={(v) => {
              setT(v)
              if (v < 0.999) setToric(false)
            }}
            format={(v) => `${Math.round(v * 100)}%`}
            accent={LINK_COLOR.z}
          />
          <div className="flex flex-wrap items-center gap-2">
            <ChipToggle
              options={[
                { value: "white", label: "white plaquette" },
                { value: "black", label: "black plaquette" },
              ]}
              value={selFace.white ? "white" : "black"}
              onChange={(v) => setSel(v === "white" ? [2, 2] : [1, 2])}
            />
            <button
              type="button"
              onClick={() => setToric((x) => !x)}
              disabled={!squashed}
              aria-pressed={toric}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-sm transition-colors disabled:opacity-40",
                toric ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary",
              )}
            >
              Draw the toric code
            </button>
          </div>
          <div className="rounded-lg border border-border bg-secondary/30 p-3 text-center">
            <Tex>{readout.tex}</Tex>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{readout.text}</p>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {squashed
              ? "Click any plaquette to see its check."
              : "Click any plaquette, then drag the slider to 100% to merge every dimer into one qubit."}
          </p>
        </div>
      </div>
    </Panel>
  )
}
