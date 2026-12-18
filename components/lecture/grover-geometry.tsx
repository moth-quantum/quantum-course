"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import { Panel, Slider, Stat } from "./kit"
import { Tex } from "@/components/math"

const ROSE = "var(--rose)"
const MUTED = "var(--muted-foreground)"
const AXIS = "var(--border)"

type Frame = { cx: number; cy: number; R: number }

const pt = (f: Frame, ang: number, r = f.R) => ({ x: f.cx + r * Math.cos(ang), y: f.cy - r * Math.sin(ang) })

function arcPath(f: Frame, from: number, to: number, r: number) {
  const a = pt(f, from, r)
  const b = pt(f, to, r)
  const large = Math.abs(to - from) > Math.PI ? 1 : 0
  const sweep = to > from ? 0 : 1
  return `M${a.x},${a.y} A${r},${r} 0 ${large} ${sweep} ${b.x},${b.y}`
}

function Arrow({ f, ang, color, marker, dashed, width = 2.5 }: { f: Frame; ang: number; color: string; marker: string; dashed?: boolean; width?: number }) {
  const p = pt(f, ang)
  return (
    <line
      x1={f.cx}
      y1={f.cy}
      x2={p.x}
      y2={p.y}
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dashed ? "5 4" : undefined}
      markerEnd={`url(#${marker})`}
    />
  )
}

function TexAt({ x, y, children, color = "var(--foreground)", anchor = "start", size = 14 }: { x: number; y: number; children: string; color?: string; anchor?: "start" | "middle" | "end"; size?: number }) {
  const w = 140
  const h = 30
  const left = anchor === "start" ? x : anchor === "middle" ? x - w / 2 : x - w
  const justify = anchor === "start" ? "flex-start" : anchor === "middle" ? "center" : "flex-end"
  return (
    <foreignObject x={left} y={y - h / 2} width={w} height={h} style={{ overflow: "visible" }}>
      <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: justify, color, fontSize: size, whiteSpace: "nowrap" }}>
        <Tex>{children}</Tex>
      </div>
    </foreignObject>
  )
}

function Label({ f, ang, r, children, color, anchor, size }: { f: Frame; ang: number; r: number; children: string; color?: string; anchor?: "start" | "middle" | "end"; size?: number }) {
  const p = pt(f, ang, r)
  return (
    <TexAt x={p.x} y={p.y} color={color} anchor={anchor} size={size}>
      {children}
    </TexAt>
  )
}

function Step({ x, y, n, color }: { x: number; y: number; n: number; color: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={8} fill="var(--background)" stroke={color} strokeWidth={1.2} />
      <text x={x} y={y + 0.5} fill={color} fontSize="10" textAnchor="middle" dominantBaseline="middle" fontWeight={600}>
        {n}
      </text>
    </g>
  )
}

function Markers({ id }: { id: string }) {
  return (
    <defs>
      {[
        ["fg", "var(--foreground)"],
        ["rose", ROSE],
        ["muted", MUTED],
      ].map(([k, c]) => (
        <marker key={k} id={`${id}-${k}`} markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <path d="M0,0 L6,4 L0,8 Z" fill={c} />
        </marker>
      ))}
    </defs>
  )
}

function Axes({ f, id, below = 0, left = 0 }: { f: Frame; id: string; below?: number; left?: number }) {
  return (
    <>
      <line x1={f.cx - left} y1={f.cy} x2={f.cx + f.R + 14} y2={f.cy} stroke={AXIS} strokeWidth={1.5} markerEnd={`url(#${id}-muted)`} />
      <line x1={f.cx} y1={f.cy + below} x2={f.cx} y2={f.cy - f.R - 14} stroke={AXIS} strokeWidth={1.5} markerEnd={`url(#${id}-muted)`} />
      <TexAt x={f.cx + f.R + 18} y={f.cy} color={MUTED}>
        {"|s'\\rangle"}
      </TexAt>
      <TexAt x={f.cx + 8} y={f.cy - f.R - 10} color={MUTED}>
        {"|w\\rangle"}
      </TexAt>
    </>
  )
}

const DRAW_THETA = (20 * Math.PI) / 180

/** The starting state |s⟩ in the plane spanned by |s′⟩ and |w⟩. Angle exaggerated for legibility. */
export function GroverPlaneFigure() {
  const id = useId().replace(/:/g, "")
  const f: Frame = { cx: 40, cy: 200, R: 170 }
  const t = DRAW_THETA
  const s = pt(f, t)
  return (
    <svg viewBox="0 -24 280 254" className="w-full max-w-sm" role="img" aria-label="The uniform state |s⟩ sits at a small angle θ₀ above |s′⟩, in the plane spanned by |s′⟩ and |w⟩">
      <Markers id={id} />
      <path d={arcPath(f, 0, Math.PI / 2, f.R)} fill="none" stroke={AXIS} strokeDasharray="2 4" />
      <Axes f={f} id={id} />
      <line x1={s.x} y1={s.y} x2={s.x} y2={f.cy} stroke={ROSE} strokeOpacity={0.45} strokeDasharray="3 3" />
      <TexAt x={s.x + 6} y={(s.y + f.cy) / 2} color={ROSE} size={12}>
        {"1/\\sqrt N"}
      </TexAt>
      <Arrow f={f} ang={t} color={ROSE} marker={`${id}-rose`} width={3} />
      <path d={arcPath(f, 0, t, 52)} fill="none" stroke={ROSE} strokeWidth={1.5} />
      <Label f={f} ang={t / 2} r={64} color={ROSE}>
        {"\\theta_0"}
      </Label>
      <Label f={f} ang={t + 0.05} r={f.R + 4} color={ROSE}>
        {"|s\\rangle"}
      </Label>
    </svg>
  )
}

/** One Grover iteration: reflect across |s′⟩ (oracle), then across |s⟩ (diffusion). */
export function GroverIterationFigure() {
  const id = useId().replace(/:/g, "")
  const f: Frame = { cx: 40, cy: 175, R: 165 }
  const t = DRAW_THETA
  const sMirror = pt(f, t, f.R + 12)
  const sMirrorBack = pt(f, t + Math.PI, 22)
  return (
    <svg viewBox="0 -24 280 274" className="w-full max-w-sm" role="img" aria-label="Oracle reflects |s⟩ from angle θ₀ to −θ₀ across |s′⟩; diffusion reflects across |s⟩, landing at 3θ₀. Net effect: rotation by 2θ₀.">
      <Markers id={id} />
      <Axes f={f} id={id} below={70} />
      <line x1={sMirrorBack.x} y1={sMirrorBack.y} x2={sMirror.x} y2={sMirror.y} stroke={ROSE} strokeOpacity={0.35} strokeWidth={1} strokeDasharray="6 4" />

      <Arrow f={f} ang={t} color={ROSE} marker={`${id}-rose`} width={2} />
      <Label f={f} ang={t - 0.02} r={f.R + 22} color={ROSE}>
        {"|s\\rangle"}
      </Label>

      <Arrow f={f} ang={-t} color={MUTED} marker={`${id}-muted`} dashed width={2} />
      <Label f={f} ang={-t - 0.04} r={f.R + 6} color={MUTED}>
        {"U_f|s\\rangle"}
      </Label>
      <path d={arcPath(f, t, -t, f.R * 0.82)} fill="none" stroke={MUTED} strokeWidth={1} markerEnd={`url(#${id}-muted)`} />
      <Step x={pt(f, -t * 0.45, f.R * 0.82 + 14).x} y={pt(f, -t * 0.45, f.R * 0.82 + 14).y} n={1} color={MUTED} />

      <Arrow f={f} ang={3 * t} color="var(--foreground)" marker={`${id}-fg`} width={3} />
      <Label f={f} ang={3 * t + 0.05} r={f.R + 4}>
        {"U_sU_f|s\\rangle"}
      </Label>
      <path d={arcPath(f, -t, 3 * t, f.R * 0.62)} fill="none" stroke="var(--foreground)" strokeWidth={1} markerEnd={`url(#${id}-fg)`} />
      <Step x={pt(f, t * 1.7, f.R * 0.62 - 14).x} y={pt(f, t * 1.7, f.R * 0.62 - 14).y} n={2} color="var(--foreground)" />

      <path d={arcPath(f, t, 3 * t, 40)} fill="none" stroke="var(--foreground)" strokeWidth={1.5} />
      <Label f={f} ang={2 * t} r={52}>
        {"2\\theta_0"}
      </Label>
    </svg>
  )
}

/** Interactive: watch the state rotate by 2θ₀ per iteration, and overshoot. */
export function GroverRotationLab() {
  const id = useId().replace(/:/g, "")
  const [n, setN] = useState(4)
  const N = 2 ** n
  const theta0 = Math.asin(1 / Math.sqrt(N))
  const tOpt = Math.max(1, Math.round(Math.PI / (4 * theta0) - 0.5))
  const tMax = Math.max(4, tOpt * 2 + 1)
  const [tRaw, setT] = useState(3)
  const t = Math.min(tRaw, tMax)

  const [anim, setAnim] = useState<{ phase: 1 | 2; angle: number; from: number } | null>(null)
  const rafRef = useRef<number | null>(null)

  const stop = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    setAnim(null)
  }
  useEffect(() => () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
  }, [])

  const f: Frame = { cx: 150, cy: 150, R: 118 }
  const iterates = useMemo(() => Array.from({ length: t + 1 }, (_, k) => (2 * k + 1) * theta0), [t, theta0])
  const restAngle = iterates[t]
  const angle = anim ? anim.angle : restAngle
  const p = Math.sin(angle) ** 2
  const tip = pt(f, angle)
  const canStep = !anim && t < tMax

  const playIteration = () => {
    if (!canStep) return
    const a0 = restAngle
    const a1 = -a0
    const a2 = a1 + 2 * (theta0 - a1)
    const next = t + 1
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(next)
      return
    }
    const FLIP = 900
    const HOLD = 350
    const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2)
    const start = performance.now()
    const tick = (now: number) => {
      const e = now - start
      if (e < FLIP) {
        setAnim({ phase: 1, from: a0, angle: a0 + (a1 - a0) * ease(e / FLIP) })
      } else if (e < FLIP + HOLD) {
        setAnim({ phase: 1, from: a0, angle: a1 })
      } else if (e < 2 * FLIP + HOLD) {
        setAnim({ phase: 2, from: a1, angle: a1 + (a2 - a1) * ease((e - FLIP - HOLD) / FLIP) })
      } else if (e < 2 * FLIP + 2 * HOLD) {
        setAnim({ phase: 2, from: a1, angle: a2 })
      } else {
        rafRef.current = null
        setAnim(null)
        setT(next)
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  const sMirrorA = pt(f, theta0, f.R + 10)
  const sMirrorB = pt(f, theta0 + Math.PI, f.R + 10)
  const ghost = anim ? pt(f, anim.from) : null

  return (
    <Panel className="p-4 sm:p-5">
      <div className="grid items-center gap-5 md:grid-cols-[280px_1fr]">
        <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-72 rounded-lg border border-border bg-secondary/20" role="img" aria-label={`State after ${t} Grover iterations at angle ${((angle * 180) / Math.PI).toFixed(1)} degrees from |s′⟩, success probability ${p.toFixed(3)}`}>
          <Markers id={id} />
          <circle cx={f.cx} cy={f.cy} r={f.R} fill="none" stroke={AXIS} strokeDasharray="2 4" />
          <line
            x1={f.cx - f.R - 10}
            y1={f.cy}
            x2={f.cx + f.R + 10}
            y2={f.cy}
            stroke={anim?.phase === 1 ? MUTED : AXIS}
            strokeWidth={anim?.phase === 1 ? 2.5 : 1}
            style={{ transition: "stroke 200ms, stroke-width 200ms" }}
          />
          <line
            x1={sMirrorB.x}
            y1={sMirrorB.y}
            x2={sMirrorA.x}
            y2={sMirrorA.y}
            stroke={anim?.phase === 2 ? "var(--foreground)" : ROSE}
            strokeOpacity={anim?.phase === 2 ? 0.9 : 0.3}
            strokeWidth={anim?.phase === 2 ? 2 : 1}
            strokeDasharray="6 4"
            style={{ transition: "stroke 200ms, stroke-opacity 200ms, stroke-width 200ms" }}
          />
          <line x1={f.cx} y1={f.cy + f.R + 10} x2={f.cx} y2={f.cy - f.R - 10} stroke={AXIS} />
          <TexAt x={f.cx + f.R + 4} y={f.cy - 12} color={MUTED} anchor="end" size={16}>
            {"|s'\\rangle"}
          </TexAt>
          <TexAt x={f.cx + 8} y={f.cy - f.R + 2} color={MUTED} size={16}>
            {"|w\\rangle"}
          </TexAt>
          <rect x={f.cx - 3} y={f.cy - f.R - 3} width={6} height={6} fill={ROSE} opacity={0.6} transform={`rotate(45 ${f.cx} ${f.cy - f.R})`} />

          {iterates.slice(0, -1).map((a, k) => {
            const q = pt(f, a)
            return <circle key={k} cx={q.x} cy={q.y} r={3} fill={MUTED} opacity={0.35 + (0.5 * k) / Math.max(1, t)} />
          })}
          {!anim && <path d={arcPath(f, theta0, angle, 28)} fill="none" stroke={ROSE} strokeOpacity={0.5} strokeWidth={1.5} />}
          {ghost && <line x1={f.cx} y1={f.cy} x2={ghost.x} y2={ghost.y} stroke={MUTED} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="4 4" />}
          <line x1={tip.x} y1={tip.y} x2={tip.x} y2={f.cy} stroke={ROSE} strokeOpacity={0.4} strokeDasharray="3 3" />
          <line x1={f.cx} y1={f.cy} x2={tip.x} y2={tip.y} stroke={ROSE} strokeWidth={3} markerEnd={`url(#${id}-rose)`} />
          {anim && (
            <TexAt x={f.cx} y={f.cy + f.R + 2} anchor="middle" color={anim.phase === 1 ? MUTED : "var(--foreground)"} size={13}>
              {anim.phase === 1 ? "U_f:\\ \\text{reflect across } |s'\\rangle" : "U_s:\\ \\text{reflect across } |s\\rangle"}
            </TexAt>
          )}
        </svg>

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={playIteration}
              disabled={!canStep}
              className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {anim ? (anim.phase === 1 ? "Oracle flip…" : "Diffusion flip…") : "Animate one iteration"}
            </button>
            <button
              type="button"
              onClick={() => {
                stop()
                setT(0)
              }}
              className="rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Reset to t = 0
            </button>
            <span className="text-xs text-muted-foreground" aria-live="polite">
              {anim ? (
                anim.phase === 1 ? (
                  <>Step 1: <Tex>{"U_f"}</Tex> flips the sign of the <Tex>{"|w\\rangle"}</Tex> amplitude</>
                ) : (
                  <>Step 2: <Tex>{"U_s"}</Tex> reflects about the mean</>
                )
              ) : null}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Slider label={<>qubits <Tex>{"n"}</Tex></>} value={n} min={2} max={8} step={1} onChange={(v) => {
                stop()
                setN(Math.round(v))
              }} format={(v) => `${v}  (N = ${2 ** v})`} accent={ROSE} />
            <Slider label={<>iterations <Tex>{"t"}</Tex></>} value={t} min={0} max={tMax} step={1} onChange={(v) => {
                stop()
                setT(Math.round(v))
              }} format={(v) => `${v}`} accent={ROSE} />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label={<span className="normal-case"><Tex>{"\\theta_0"}</Tex></span>} value={`${((theta0 * 180) / Math.PI).toFixed(2)}°`} />
            <Stat label={<span className="normal-case"><Tex>{anim ? "\\text{angle}" : "(2t+1)\\theta_0"}</Tex></span>} value={`${((angle * 180) / Math.PI).toFixed(1)}°`} />
            <Stat label="best t" value={tOpt} />
            <Stat label="p(success)" value={p.toFixed(3)} tone={p > 0.9 ? "good" : p < 0.3 ? "bad" : "accent"} />
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Each iteration turns the state by <Tex>{"2\\theta_0"}</Tex>. The dots are the earlier iterates. Push{" "}
            <Tex>{"t"}</Tex> past the best value and the arrow swings past <Tex>{"|w\\rangle"}</Tex> and the success
            probability falls again.
          </p>
        </div>
      </div>
    </Panel>
  )
}
