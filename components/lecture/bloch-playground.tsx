"use client"

import { useRef, useState } from "react"
import { Panel, Stat } from "./kit"
import { Tex } from "@/components/math"
import { c, cscale, cexpi, cabs2, fmtC, type Complex } from "@/lib/complex"
import { GATES, matVec, normalize, stateToBloch, type CVec } from "@/lib/quantum"

type V3 = { x: number; y: number; z: number }

// rotate a 3D point by yaw (around y) then pitch (around x), then project to 2D.
function project(p: V3, yaw: number, pitch: number, R: number) {
  // yaw about vertical (y)
  let x = p.x * Math.cos(yaw) + p.z * Math.sin(yaw)
  let z = -p.x * Math.sin(yaw) + p.z * Math.cos(yaw)
  let y = p.y
  // pitch about horizontal (x)
  const y2 = y * Math.cos(pitch) - z * Math.sin(pitch)
  const z2 = y * Math.sin(pitch) + z * Math.cos(pitch)
  y = y2
  z = z2
  return { sx: x * R, sy: -y * R, depth: z, x, y, z }
}

const GATE_KEYS = ["I", "X", "Y", "Z", "H", "S", "T"] as const

export function BlochPlayground() {
  const [state, setState] = useState<CVec>([c(1), c(0)]) // |0>
  const [yaw, setYaw] = useState(0.6)
  const [pitch, setPitch] = useState(-0.35)
  const [history, setHistory] = useState<string[]>([])
  const drag = useRef<{ x: number; y: number } | null>(null)

  const norm = normalize(state)
  const bloch = stateToBloch(norm[0], norm[1])
  const p0 = cabs2(norm[0])
  const p1 = cabs2(norm[1])

  const applyGate = (key: string) => {
    setState((s) => normalize(matVec(GATES[key].matrix, s)))
    setHistory((h) => [...h, key].slice(-14))
  }
  const reset = () => {
    setState([c(1), c(0)])
    setHistory([])
  }

  const R = 92
  const size = 260
  const cx = size / 2
  const cy = size / 2

  // build sphere wireframe (a few latitude/longitude circles)
  const circles: { pts: { sx: number; sy: number; depth: number }[]; kind: string }[] = []
  const seg = 48
  for (const lat of [-0.6, 0, 0.6]) {
    const pts = []
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2
      const r = Math.cos(Math.asin(lat))
      pts.push(project({ x: r * Math.cos(a), y: lat, z: r * Math.sin(a) }, yaw, pitch, R))
    }
    circles.push({ pts, kind: "lat" })
  }
  for (const lon of [0, Math.PI / 2]) {
    const pts = []
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2
      pts.push(project({ x: Math.cos(a) * Math.cos(lon), y: Math.sin(a), z: Math.cos(a) * Math.sin(lon) }, yaw, pitch, R))
    }
    circles.push({ pts, kind: "lon" })
  }

  // coordinate axes: project input is (bloch.x, bloch.z, bloch.y),
  // so +x → |+⟩, the "z=1" project input → |+i⟩ (bloch y), vertical → |0⟩/|1⟩ (bloch z)
  const axes = [
    {
      pos: project({ x: 1, y: 0, z: 0 }, yaw, pitch, R),
      neg: project({ x: -1, y: 0, z: 0 }, yaw, pitch, R),
      label: "x",
      ket: "|+⟩",
    },
    {
      pos: project({ x: 0, y: 0, z: 1 }, yaw, pitch, R),
      neg: project({ x: 0, y: 0, z: -1 }, yaw, pitch, R),
      label: "y",
      ket: "|i⟩",
    },
  ]

  const vec = project({ x: bloch.x, y: bloch.z, z: bloch.y }, yaw, pitch, R)
  const top = project({ x: 0, y: 1, z: 0 }, yaw, pitch, R)
  const bot = project({ x: 0, y: -1, z: 0 }, yaw, pitch, R)

  const onDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY }
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    const dy = e.clientY - drag.current.y
    setYaw((y) => y + dx * 0.01)
    setPitch((p) => Math.max(-1.4, Math.min(1.4, p + dy * 0.01)))
    drag.current = { x: e.clientX, y: e.clientY }
  }
  const onUp = () => {
    drag.current = null
  }

  return (
    <Panel className="p-5">
      <div className="grid gap-6 md:grid-cols-[260px_1fr]">
        <div className="flex flex-col items-center gap-3">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="touch-none cursor-grab select-none active:cursor-grabbing"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={onUp}
          >
            <defs>
              <radialGradient id="sphereFill" cx="38%" cy="35%" r="75%">
                <stop offset="0%" stopColor="color-mix(in oklch, var(--violet) 34%, transparent)" />
                <stop offset="70%" stopColor="color-mix(in oklch, var(--violet) 8%, transparent)" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
            </defs>
            <circle cx={cx} cy={cy} r={R} fill="url(#sphereFill)" stroke="var(--border)" strokeWidth={1} />
            {circles.map((circ, ci) => (
              <polyline
                key={ci}
                points={circ.pts.map((p) => `${cx + p.sx},${cy + p.sy}`).join(" ")}
                fill="none"
                stroke="var(--border)"
                strokeWidth={0.75}
                opacity={0.7}
              />
            ))}
            {/* x and y coordinate axes (near half solid, far half faded for depth) */}
            {axes.map((ax) => (
              <g key={ax.label}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx + ax.neg.sx}
                  y2={cy + ax.neg.sy}
                  stroke="var(--border)"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  opacity={0.55}
                />
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx + ax.pos.sx}
                  y2={cy + ax.pos.sy}
                  stroke="var(--muted-foreground)"
                  strokeWidth={1}
                  opacity={0.8}
                />
                <text
                  x={cx + ax.pos.sx * 1.12}
                  y={cy + ax.pos.sy * 1.12 + 3}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[10px]"
                >
                  {ax.ket}
                </text>
              </g>
            ))}

            {/* poles (z axis / computational) */}
            <line x1={cx + top.sx} y1={cy + top.sy} x2={cx + bot.sx} y2={cy + bot.sy} stroke="var(--muted-foreground)" strokeWidth={1} opacity={0.8} />
            <text x={cx + top.sx} y={cy + top.sy - 8} textAnchor="middle" className="fill-muted-foreground text-[10px]">|0⟩</text>
            <text x={cx + bot.sx} y={cy + bot.sy + 14} textAnchor="middle" className="fill-muted-foreground text-[10px]">|1⟩</text>

            {/* state vector */}
            <line
              x1={cx}
              y1={cy}
              x2={cx + vec.sx}
              y2={cy + vec.sy}
              stroke="var(--cyan)"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <circle cx={cx + vec.sx} cy={cy + vec.sy} r={5} fill="var(--cyan)" />
            <circle cx={cx} cy={cy} r={2.5} fill="var(--foreground)" />
          </svg>
          <span className="text-xs text-muted-foreground">drag to rotate</span>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {GATE_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => applyGate(k)}
                title={GATES[k].blurb}
                className="h-10 w-10 rounded-lg border border-border bg-secondary/50 font-mono text-sm font-semibold transition-all hover:border-primary hover:bg-primary/20 hover:text-primary"
              >
                {k}
              </button>
            ))}
            <button
              type="button"
              onClick={reset}
              className="h-10 rounded-lg border border-border bg-secondary/30 px-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              reset
            </button>
          </div>

          <div className="rounded-lg border border-border bg-background/40 p-3 text-center">
            <Tex className="text-base">
              {`|\\psi\\rangle = (${fmtC(norm[0])})|0\\rangle + (${fmtC(norm[1])})|1\\rangle`}
            </Tex>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Stat label="P(0)" value={p0.toFixed(3)} tone="accent" />
            <Stat label="P(1)" value={p1.toFixed(3)} tone="accent" />
            <Stat label={<Tex>{"\\theta,\\varphi"}</Tex>} value={`${(bloch.theta / Math.PI).toFixed(2)}π, ${(bloch.phi / Math.PI).toFixed(2)}π`} />
          </div>

          <div className="min-h-[2.5rem] rounded-lg border border-border bg-secondary/20 p-2">
            <div className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">circuit</div>
            <div className="flex flex-wrap gap-1">
              {history.length === 0 ? (
                <span className="text-xs text-muted-foreground">apply gates to build a circuit…</span>
              ) : (
                history.map((g, i) => (
                  <span key={i} className="rounded bg-primary/20 px-1.5 py-0.5 font-mono text-xs text-primary">
                    {g}
                  </span>
                ))
              )}
            </div>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Every gate is a <span className="text-foreground">unitary</span> — it rotates the Bloch vector without
            changing its length, so <Tex>{"|\\alpha|^2+|\\beta|^2"}</Tex> stays 1. Try <span className="font-mono">H</span> then{" "}
            <span className="font-mono">Z</span> then <span className="font-mono">H</span> — it equals <span className="font-mono">X</span>.
          </p>
        </div>
      </div>
    </Panel>
  )
}
