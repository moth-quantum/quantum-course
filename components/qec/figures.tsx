"use client"

import { useId } from "react"
import { Panel } from "@/components/lecture/kit"

const CYAN = "var(--cyan)"
const ROSE = "var(--rose)"
const EMERALD = "var(--emerald)"
const AMBER = "var(--amber)"
const VIOLET = "var(--violet)"

function Arrow({
  x1,
  y1,
  x2,
  y2,
  color,
  marker,
  width = 2,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  color: string
  marker: string
  width?: number
}) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} markerEnd={`url(#${marker})`} />
}

function ArrowMarkers({ prefix }: { prefix: string }) {
  const colors: Record<string, string> = { c: CYAN, r: ROSE, e: EMERALD, m: "var(--muted-foreground)" }
  return (
    <defs>
      {Object.entries(colors).map(([k, c]) => (
        <marker
          key={k}
          id={`${prefix}-${k}`}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 z" fill={c} />
        </marker>
      ))}
    </defs>
  )
}

/** The error-correction cycle: encode, suffer noise, decode, repeat n times. */
export function QecCycle({ variant = "generic" }: { variant?: "generic" | "bits" }) {
  const id = useId().replace(/:/g, "")
  const bits = variant === "bits"
  const font = bits ? "var(--font-mono)" : "var(--font-display)"
  return (
    <Panel className="p-4">
      <svg
        viewBox="0 0 800 240"
        className="h-auto w-full"
        role="img"
        aria-label={
          bits
            ? "Repetition code cycle: 0 or 1 is encoded as 000 or 111, noise flips a bit giving 001 or 110, decoding identifies and fixes the flipped bit, repeated n times, then output 0 or 1."
            : "Error-correction cycle: input is encoded, a noisy operation acts, decoding fixes errors, the loop repeats n times, then the output is produced."
        }
      >
        <ArrowMarkers prefix={id} />
        <ellipse cx="400" cy="125" rx="240" ry="105" fill="none" stroke={VIOLET} strokeWidth="2.5" />
        <g fontFamily={font} fontWeight="700" fill="var(--foreground)" textAnchor="middle" fontSize={bits ? 28 : 26}>
          <text x="58" y="160">
            {bits ? "0/1" : "Input"}
          </text>
          <text x="262" y="160">
            {bits ? "000 / 111" : "Encoding"}
          </text>
          <text x="400" y="62">
            {bits ? "001 / 110" : "Noisy operation"}
          </text>
          {bits ? (
            <text x="540" y="160">
              <tspan>00</tspan>
              <tspan fill={ROSE}>1</tspan>
              <tspan> / 11</tspan>
              <tspan fill={ROSE}>0</tspan>
            </text>
          ) : (
            <text x="540" y="160">
              Decoding
            </text>
          )}
          <text x="742" y="160">
            {bits ? "0/1" : "Output"}
          </text>
        </g>
        <text x="668" y="110" fontSize="24" fontStyle="italic" fill="var(--foreground)" fontFamily="var(--font-sans)">
          {"\u00d7 n"}
        </text>
        <Arrow x1={100} y1={150} x2={152} y2={150} color={CYAN} marker={`${id}-c`} />
        <Arrow x1={285} y1={125} x2={340} y2={78} color={ROSE} marker={`${id}-r`} />
        <Arrow x1={460} y1={78} x2={515} y2={125} color={bits ? CYAN : EMERALD} marker={bits ? `${id}-c` : `${id}-e`} />
        <Arrow x1={470} y1={150} x2={340} y2={150} color={bits ? EMERALD : CYAN} marker={bits ? `${id}-e` : `${id}-c`} />
        <Arrow x1={648} y1={150} x2={700} y2={150} color={CYAN} marker={`${id}-c`} />
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded" style={{ background: ROSE }} /> noise
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded" style={{ background: EMERALD }} /> correction
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded" style={{ background: CYAN }} /> flow of information
        </span>
      </div>
    </Panel>
  )
}

/** The distance-3 surface code: 9 data qubits, 8 auxiliary qubits. */
export function SurfaceCodeD3() {
  const s = 110
  const o = 90
  const P = (i: number, j: number) => [o + i * s, o + j * s] as const
  type Link = { to: [number, number]; c: string }
  const typeA = (ci: number, cj: number): Link[] => [
    { to: [ci - 0.5, cj - 0.5], c: EMERALD },
    { to: [ci + 0.5, cj - 0.5], c: ROSE },
    { to: [ci - 0.5, cj + 0.5], c: CYAN },
    { to: [ci + 0.5, cj + 0.5], c: AMBER },
  ]
  const typeB = (ci: number, cj: number): Link[] => [
    { to: [ci - 0.5, cj - 0.5], c: AMBER },
    { to: [ci + 0.5, cj - 0.5], c: ROSE },
    { to: [ci - 0.5, cj + 0.5], c: CYAN },
    { to: [ci + 0.5, cj + 0.5], c: EMERALD },
  ]
  const ancillas: { at: [number, number]; links: Link[] }[] = [
    { at: [0.5, 0.5], links: typeA(0.5, 0.5) },
    { at: [1.5, 0.5], links: typeB(1.5, 0.5) },
    { at: [0.5, 1.5], links: typeB(0.5, 1.5) },
    { at: [1.5, 1.5], links: typeA(1.5, 1.5) },
    { at: [0.5, -0.5], links: [ { to: [0, 0], c: CYAN }, { to: [1, 0], c: EMERALD } ] },
    { at: [2.5, 0.5], links: [ { to: [2, 0], c: EMERALD }, { to: [2, 1], c: CYAN } ] },
    { at: [-0.5, 1.5], links: [ { to: [0, 1], c: ROSE }, { to: [0, 2], c: AMBER } ] },
    { at: [1.5, 2.5], links: [ { to: [1, 2], c: AMBER }, { to: [2, 2], c: ROSE } ] },
  ]
  const r = s / 2
  const arc = (a: [number, number], b: [number, number]) => {
    const [x0, y0] = P(...a)
    const [x1, y1] = P(...b)
    return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`
  }
  const grid = "var(--muted-foreground)"
  return (
    <Panel className="p-4">
      <svg
        viewBox="0 0 400 400"
        className="mx-auto h-auto w-full max-w-sm"
        role="img"
        aria-label="Distance-3 surface code: a 3 by 3 grid of data qubits with eight auxiliary qubits, four in the square faces and four on the boundary."
      >
        <g stroke={grid} strokeOpacity="0.6" strokeWidth="2.5" fill="none">
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <line x1={P(0, k)[0]} y1={P(0, k)[1]} x2={P(2, k)[0]} y2={P(2, k)[1]} />
              <line x1={P(k, 0)[0]} y1={P(k, 0)[1]} x2={P(k, 2)[0]} y2={P(k, 2)[1]} />
            </g>
          ))}
          <path d={arc([0, 0], [1, 0])} />
          <path d={arc([2, 0], [2, 1])} />
          <path d={arc([2, 2], [1, 2])} />
          <path d={arc([0, 2], [0, 1])} />
        </g>
        {ancillas.map((a, k) => {
          const [ax, ay] = P(...a.at)
          return (
            <g key={k}>
              {a.links.map((l, m) => {
                const [dx, dy] = P(...l.to)
                const t0 = 0.24
                const t1 = 0.74
                return (
                  <line
                    key={m}
                    x1={ax + (dx - ax) * t0}
                    y1={ay + (dy - ay) * t0}
                    x2={ax + (dx - ax) * t1}
                    y2={ay + (dy - ay) * t1}
                    stroke={l.c}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                )
              })}
              <circle cx={ax} cy={ay} r="13" fill="var(--card)" stroke="var(--foreground)" strokeWidth="4" />
            </g>
          )
        })}
        {[0, 1, 2].flatMap((i) =>
          [0, 1, 2].map((j) => <circle key={`${i}${j}`} cx={P(i, j)[0]} cy={P(i, j)[1]} r="17" fill="var(--foreground)" />),
        )}
      </svg>
      <div className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-foreground" /> 9 data qubits
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border-2 border-foreground" /> 8 auxiliary qubits
        </span>
        <span>coloured links: scheduled interactions</span>
      </div>
    </Panel>
  )
}

/** Anharmonic energy levels: only the bottom two are the qubit. */
export function LevelDiagram() {
  const levels = [
    { y: 250, label: "|0\u27e9", q: true },
    { y: 170, label: "|1\u27e9", q: true },
    { y: 105, label: "|2\u27e9", q: false },
    { y: 52, label: "|3\u27e9", q: false },
  ]
  const well = (y: number) => {
    const half = Math.sqrt(Math.max(0, 290 - y)) * 9.5
    return [200 - half, 200 + half] as const
  }
  const pts = Array.from({ length: 61 }, (_, k) => {
    const x = 60 + (k / 60) * 280
    const u = (x - 200) / 140
    const y = 290 - 255 * (1 - Math.cos(u * Math.PI * 0.62)) / (1 - Math.cos(Math.PI * 0.62))
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
  return (
    <Panel className="p-4">
      <svg
        viewBox="0 0 400 300"
        className="mx-auto h-auto w-full max-w-xs"
        role="img"
        aria-label="Energy levels of an anharmonic oscillator. The lowest two levels form the qubit; higher levels exist and are unevenly spaced."
      >
        <polyline points={pts.join(" ")} fill="none" stroke="var(--muted-foreground)" strokeWidth="2" strokeOpacity="0.7" />
        {levels.map((l) => {
          const [a, b] = well(l.y)
          return (
            <g key={l.label}>
              <line
                x1={a}
                x2={b}
                y1={l.y}
                y2={l.y}
                stroke={l.q ? VIOLET : "var(--muted-foreground)"}
                strokeWidth={l.q ? 4 : 2.5}
                strokeDasharray={l.q ? undefined : "6 5"}
                strokeLinecap="round"
              />
              <text
                x={b + 12}
                y={l.y + 6}
                fontSize="18"
                fontFamily="var(--font-mono)"
                fill={l.q ? "var(--foreground)" : "var(--muted-foreground)"}
              >
                {l.label}
              </text>
            </g>
          )
        })}
        <g fontSize="13" fill="var(--muted-foreground)" fontFamily="var(--font-sans)">
          <text x="18" y="214">
            {"\u03c9\u2080\u2081"}
          </text>
          <text x="18" y="142">
            {"\u03c9\u2081\u2082 < \u03c9\u2080\u2081"}
          </text>
        </g>
      </svg>
      <p className="mt-1 text-center text-xs text-muted-foreground">
        The qubit is only the bottom two levels. The rest are still there.
      </p>
    </Panel>
  )
}

const GROVER = [
  { s: "000", p: 0.02 },
  { s: "001", p: 0.02 },
  { s: "010", p: 0.02 },
  { s: "011", p: 0.02 },
  { s: "100", p: 0.093 },
  { s: "101", p: 0.381, good: true },
  { s: "110", p: 0.388, good: true },
  { s: "111", p: 0.058 },
]

/** Output histogram of a 3-qubit Grover run on noisy hardware. */
export function GroverHistogram() {
  const H = 200
  const max = 0.45
  const bw = 46
  const gap = 14
  return (
    <Panel className="p-4">
      <svg
        viewBox={`0 0 ${8 * (bw + gap) + 50} ${H + 50}`}
        className="h-auto w-full"
        role="img"
        aria-label="Grover search on hardware: 101 measured 38.1 percent and 110 measured 38.8 percent, the marked outputs. 100 gave 9.3 percent, 111 gave 5.8 percent, the remaining four share about 8 percent."
      >
        {[0, 0.1, 0.2, 0.3, 0.4].map((t) => (
          <g key={t}>
            <line x1="40" x2={8 * (bw + gap) + 46} y1={H - (t / max) * H + 10} y2={H - (t / max) * H + 10} stroke="var(--border)" />
            <text x="34" y={H - (t / max) * H + 14} fontSize="11" textAnchor="end" fill="var(--muted-foreground)">
              {t.toFixed(1)}
            </text>
          </g>
        ))}
        {GROVER.map((g, k) => {
          const h = (g.p / max) * H
          const x = 46 + k * (bw + gap)
          return (
            <g key={g.s}>
              <rect x={x} y={H - h + 10} width={bw} height={h} rx="4" fill={g.good ? EMERALD : ROSE} fillOpacity={g.good ? 0.9 : 0.55} />
              <text x={x + bw / 2} y={H + 30} fontSize="13" textAnchor="middle" fontFamily="var(--font-mono)" fill="var(--foreground)">
                {g.s}
              </text>
              {g.p > 0.05 && (
                <text x={x + bw / 2} y={H - h + 2} fontSize="12" textAnchor="middle" fill="var(--foreground)">
                  {g.p.toFixed(3)}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <p className="mt-1 text-xs text-muted-foreground">
        Marked outputs in green. The ideal result would put all the probability there; the remaining four strings
        share the last few percent.
      </p>
    </Panel>
  )
}

function Cnot({ x, c, t, color = CYAN }: { x: number; c: number; t: number; color?: string }) {
  return (
    <g>
      <line x1={x} x2={x} y1={c} y2={t} stroke={color} strokeWidth="5" />
      <circle cx={x} cy={c} r="8" fill={color} />
      <circle cx={x} cy={t} r="18" fill={color} />
      <line x1={x - 9} x2={x + 9} y1={t} y2={t} stroke="white" strokeWidth="3" />
      <line x1={x} x2={x} y1={t - 9} y2={t + 9} stroke="white" strokeWidth="3" />
    </g>
  )
}

export function MeasureBox({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 19} y={y - 19} width="38" height="38" rx="3" fill={ROSE} />
      <path d={`M ${x - 11} ${y + 7} A 11 11 0 0 1 ${x + 11} ${y + 7}`} stroke="white" strokeWidth="2.5" fill="none" />
      <line x1={x} y1={y + 7} x2={x + 7} y2={y - 8} stroke="white" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  )
}

export function XBox({ x, y, label = "X", color = EMERALD }: { x: number; y: number; label?: string; color?: string }) {
  return (
    <g>
      <rect x={x - 21} y={y - 19} width="42" height="38" rx="3" fill={color} />
      <text x={x} y={y + 6} textAnchor="middle" fontSize="17" fill="white" fontFamily="var(--font-sans)" fontWeight="600">
        {label}
      </text>
    </g>
  )
}

export { Cnot }

/** The full repetition-code memory experiment: encode, n rounds of syndrome extraction, read out. */
export function SyndromeCircuit() {
  const code = [50, 170, 290]
  const anc = [110, 230]
  const ket = (x: number, y: number) => (
    <text x={x} y={y + 7} textAnchor="end" fontSize="20" fontFamily="var(--font-mono)" fill="var(--foreground)">
      {"|0\u27e9"}
    </text>
  )
  return (
    <Panel className="p-4">
      <svg
        viewBox="0 0 680 340"
        className="h-auto w-full"
        role="img"
        aria-label="Repetition code circuit. Three code qubits start in 0 and get X to the b. Inside a bracket repeated n times, two auxiliary qubits each take two CNOTs from neighbouring code qubits and are measured. Finally the code qubits are measured and a classical correction X to the c is applied."
      >
        <g stroke="var(--foreground)" strokeWidth="2.5">
          {code.map((y) => (
            <line key={y} x1="56" x2="560" y1={y} y2={y} />
          ))}
          {anc.map((y) => (
            <line key={y} x1="196" x2="430" y1={y} y2={y} strokeWidth="1.8" />
          ))}
          <line x1="560" x2="610" y1={code[0]} y2={code[0]} />
        </g>
        {code.map((y) => (
          <g key={y}>
            {ket(52, y)}
            <XBox x={100} y={y} label={"X\u1d47"} />
          </g>
        ))}
        {anc.map((y) => (
          <g key={y}>{ket(192, y)}</g>
        ))}
        <path d="M 160 20 L 150 20 L 150 320 L 160 320" stroke="var(--muted-foreground)" strokeWidth="2.5" fill="none" />
        <path d="M 470 20 L 480 20 L 480 320 L 470 320" stroke="var(--muted-foreground)" strokeWidth="2.5" fill="none" />
        <text x="486" y="334" fontSize="20" fill="var(--foreground)" fontStyle="italic">
          {"\u00d7 n"}
        </text>
        <Cnot x={260} c={code[0]} t={anc[0]} />
        <Cnot x={260} c={code[1]} t={anc[1]} />
        <Cnot x={350} c={code[1]} t={anc[0]} />
        <Cnot x={350} c={code[2]} t={anc[1]} />
        {anc.map((y) => (
          <MeasureBox key={y} x={430} y={y} />
        ))}
        {code.map((y) => (
          <MeasureBox key={y} x={540} y={y} />
        ))}
        <XBox x={630} y={code[0]} label={"X\u1d9c"} />
      </svg>
    </Panel>
  )
}
