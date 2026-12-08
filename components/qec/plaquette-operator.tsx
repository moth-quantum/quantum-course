import { LINK_COLOR } from "./majorana-lattice"

type L = "x" | "y" | "z"

const R = 1
const LEG = 0.55
const ANGLES = [90, 30, -30, -90, -150, 150]
const OUT: L[] = ["z", "x", "y", "z", "x", "y"]
const EDGE: L[] = ["y", "z", "x", "y", "z", "x"]

const pt = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180
  return [r * Math.cos(a), -r * Math.sin(a)] as const
}

export function PlaquetteOperator({ className }: { className?: string }) {
  const V = ANGLES.map((a) => pt(a, R))
  return (
    <svg
      viewBox="-2.05 -2.05 4.1 4.1"
      className={className}
      role="img"
      aria-label="Plaquette operator on a hexagon: each vertex carries the Pauli of its outward link, giving sigma z, x, y, z, x, y going clockwise from the top."
    >
      <polygon
        points={V.map((p) => p.join(",")).join(" ")}
        fill="color-mix(in oklch, var(--violet) 14%, transparent)"
        stroke="none"
      />
      {V.map((p, i) => {
        const q = V[(i + 1) % 6]
        return (
          <line key={`e${i}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={LINK_COLOR[EDGE[i]]} strokeWidth={0.07} strokeLinecap="round" />
        )
      })}
      {ANGLES.map((a, i) => {
        const p = V[i]
        const o = pt(a, R + LEG)
        const t = pt(a, R + LEG + 0.32)
        return (
          <g key={`v${i}`}>
            <line x1={p[0]} y1={p[1]} x2={o[0]} y2={o[1]} stroke={LINK_COLOR[OUT[i]]} strokeWidth={0.07} strokeDasharray="0.12 0.08" />
            <circle cx={p[0]} cy={p[1]} r={0.11} fill="var(--foreground)" />
            <text
              x={t[0]}
              y={t[1]}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={0.34}
              fontStyle="italic"
              fill={LINK_COLOR[OUT[i]]}
              fontWeight={600}
            >
              {"σ"}
              <tspan fontSize={0.22} dy={-0.12}>
                {OUT[i]}
              </tspan>
            </text>
          </g>
        )
      })}
      <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontSize={0.42} fill="var(--violet)" fontWeight={600}>
        W
        <tspan fontSize={0.26} dy={0.1}>
          p
        </tspan>
      </text>
    </svg>
  )
}
