"use client"

import { useMemo, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { ChipToggle, Slider } from "@/components/lecture/kit"
import { MatchingCode, getLattice, LATTICE_NAMES, type Lattice, type PauliLabel } from "./majorana-engine"

type P2 = [number, number]

export const LINK_COLOR = { x: "var(--rose)", y: "var(--emerald)", z: "var(--cyan)" } as const
export const MAJ_COLOR = "var(--violet)"
export const FERMION_COLOR = "var(--amber)"
export const E_COLOR = "var(--cyan)"
export const M_COLOR = "var(--rose)"

const OFF1 = [-1, 0, 1]
const OFF2 = [-2, -1, 0, 1, 2]

function useGeometry(lat: Lattice) {
  return useMemo(() => {
    const [W, H] = lat.period
    const edges = lat.edges.map(([u, v, , dx, dy]) => ({ u, v, d: [dx, dy] as P2 }))
    const edgeFrom = (e: number, q: number) => {
      const E = edges[e]
      return E.u === q ? { to: E.v, d: E.d } : { to: E.u, d: [-E.d[0], -E.d[1]] as P2 }
    }
    const unwrap = (start: number, path: number[]) => {
      let q = start
      let [x, y] = lat.positions[q]
      const pts: P2[] = [[x, y]]
      for (const e of path) {
        const s = edgeFrom(e, q)
        x += s.d[0]
        y += s.d[1]
        q = s.to
        pts.push([x, y])
      }
      return pts
    }
    const copies = (pts: P2[], offs = OFF1) => {
      let x0 = Infinity
      let x1 = -Infinity
      let y0 = Infinity
      let y1 = -Infinity
      for (const [x, y] of pts) {
        x0 = Math.min(x0, x)
        x1 = Math.max(x1, x)
        y0 = Math.min(y0, y)
        y1 = Math.max(y1, y)
      }
      const out: P2[][] = []
      for (const i of offs)
        for (const j of offs) {
          const dx = i * W
          const dy = j * H
          if (x1 + dx < -0.3 || x0 + dx > W + 0.3 || y1 + dy < -0.3 || y0 + dy > H + 0.3) continue
          out.push(pts.map(([x, y]) => [x + dx, y + dy] as P2))
        }
      return out
    }
    const pstr = (pts: P2[]) => pts.map(([x, y]) => `${x.toFixed(3)},${(H - y).toFixed(3)}`).join(" ")
    const edgePts = edges.map((E) => {
      const p = lat.positions[E.u]
      return [p, [p[0] + E.d[0], p[1] + E.d[1]]] as P2[]
    })
    const faceShapes = lat.faces.map((f) => unwrap(f.vertices[0], f.edges))
    const midpoint = (pts: P2[]): P2 => {
      if (pts.length === 2) return [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2]
      const seg: number[] = []
      let tot = 0
      for (let i = 1; i < pts.length; i++) {
        const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
        seg.push(l)
        tot += l
      }
      let half = tot / 2
      for (let i = 0; i < seg.length; i++) {
        if (half <= seg[i]) {
          const f = half / seg[i]
          return [pts[i][0] + f * (pts[i + 1][0] - pts[i][0]), pts[i][1] + f * (pts[i + 1][1] - pts[i][1])]
        }
        half -= seg[i]
      }
      return pts[pts.length - 1]
    }
    return { W, H, unwrap, copies, pstr, edgePts, faceShapes, midpoint }
  }, [lat])
}

export type Target = "link" | "qubit" | "face" | null

export function MajoranaLatticeView({
  code,
  target = null,
  onLink,
  onQubit,
  onFace,
  ring = [],
  targets = [],
  targetColor = MAJ_COLOR,
  faceRing = null,
  faceTargets = [],
  labels = [],
  shade = true,
  threads = true,
  className,
  label = "Matching code lattice",
  maxVh = 72,
}: {
  maxVh?: number
  code: MatchingCode
  target?: Target
  onLink?: (e: number) => void
  onQubit?: (q: number) => void
  onFace?: (f: number) => void
  ring?: number[]
  targets?: number[]
  targetColor?: string
  faceRing?: number | null
  faceTargets?: { f: number; color: string }[]
  labels?: { q: number; text: string }[]
  shade?: boolean
  threads?: boolean
  className?: string
  label?: string
}) {
  const lat = code.lat
  const G = useGeometry(lat)
  const { W, H, copies, pstr } = G
  const pv = code.plaqValues()
  const { col } = code.colouring()
  const majSet = new Set(code.majoranas())

  const dimers: P2[][] = []
  const majThreads: P2[][] = []
  const badges: P2[] = []
  for (const [id, P] of code.pairs) {
    const pts = G.unwrap(P.a, P.path)
    if (code.isDimer(P)) {
      dimers.push(pts)
      if (code.pairValue(id) === -1) badges.push(G.midpoint(pts))
    } else majThreads.push(pts)
  }
  const dot = (p: P2) => copies([p]).map(([c]) => c)

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={cn("mx-auto h-auto w-full select-none rounded-xl border border-border bg-card/70", className)}
      style={{ maxWidth: `calc(${maxVh}vh * ${(W / H).toFixed(3)})` }}
      role="img"
      aria-label={label}
    >
      <defs>
        <clipPath id={`mj-clip-${lat.name.replace(/\W/g, "")}`}>
          <rect x={0} y={0} width={W} height={H} />
        </clipPath>
        <style>{`.mj-l:hover{stroke:color-mix(in oklch,var(--foreground) 22%,transparent)}.mj-f:hover{fill:color-mix(in oklch,var(--foreground) 10%,transparent)}.mj-q:hover{fill:color-mix(in oklch,var(--foreground) 22%,transparent)}`}</style>
      </defs>
      <g clipPath={`url(#mj-clip-${lat.name.replace(/\W/g, "")})`}>
        <g>
          {lat.faces.map((_, k) => {
            const neg = pv[k] === -1
            const fill = neg ? (col[k] === 0 ? E_COLOR : M_COLOR) : shade && col[k] === 1 ? "var(--foreground)" : null
            if (!fill) return null
            return copies(G.faceShapes[k]).map((pts, i) => (
              <polygon key={`${k}-${i}`} points={pstr(pts)} fill={fill} fillOpacity={neg ? 0.45 : 0.045} />
            ))
          })}
        </g>
        <g>
          {code.edges.map((E, e) =>
            copies(G.edgePts[e]).map((pts, i) => (
              <polyline
                key={`${e}-${i}`}
                points={pstr(pts)}
                stroke={LINK_COLOR[E.label]}
                strokeOpacity={0.75}
                strokeWidth={0.05}
                strokeLinecap="round"
                fill="none"
              />
            )),
          )}
        </g>
        <g>
          {dimers.map((pts, k) =>
            copies(pts).map((c, i) => (
              <polyline
                key={`d${k}-${i}`}
                points={pstr(c)}
                stroke="var(--foreground)"
                strokeOpacity={0.28}
                strokeWidth={0.17}
                strokeLinecap="round"
                fill="none"
              />
            )),
          )}
          {threads &&
            majThreads.map((pts, k) =>
              copies(pts, OFF2).map((c, i) => (
                <polyline
                  key={`t${k}-${i}`}
                  points={pstr(c)}
                  stroke={MAJ_COLOR}
                  strokeOpacity={0.85}
                  strokeWidth={0.05}
                  strokeDasharray="0.1 0.08"
                  fill="none"
                />
              )),
            )}
        </g>
        <g>
          {lat.positions.map((p, q) =>
            dot(p).map((c, i) =>
              majSet.has(q) ? (
                <circle key={`v${q}-${i}`} cx={c[0]} cy={H - c[1]} r={0.12} fill={MAJ_COLOR} stroke="var(--card)" strokeWidth={0.04} />
              ) : (
                <circle key={`v${q}-${i}`} cx={c[0]} cy={H - c[1]} r={0.045} fill="var(--muted-foreground)" />
              ),
            ),
          )}
          {badges.map((m, k) =>
            dot(m).map((c, i) => (
              <g key={`b${k}-${i}`}>
                <circle cx={c[0]} cy={H - c[1]} r={0.15} fill={FERMION_COLOR} stroke="var(--card)" strokeWidth={0.03} />
                <text
                  x={c[0]}
                  y={H - c[1] + 0.005}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={0.22}
                  fontWeight={600}
                  fill="#2a1d05"
                >
                  {"ψ"}
                </text>
              </g>
            )),
          )}
        </g>
        <g pointerEvents="none">
          {ring.map((q) =>
            dot(lat.positions[q]).map((c, i) => (
              <circle key={`r${q}-${i}`} cx={c[0]} cy={H - c[1]} r={0.2} fill="none" stroke="var(--foreground)" strokeWidth={0.04} />
            )),
          )}
          {targets.map((q) =>
            dot(lat.positions[q]).map((c, i) => (
              <circle
                key={`g${q}-${i}`}
                cx={c[0]}
                cy={H - c[1]}
                r={0.17}
                fill="none"
                stroke={targetColor}
                strokeWidth={0.045}
                strokeDasharray="0.08 0.06"
              />
            )),
          )}
          {faceRing != null &&
            copies(G.faceShapes[faceRing]).map((pts, i) => (
              <polygon key={`fr${i}`} points={pstr(pts)} fill="none" stroke="var(--foreground)" strokeWidth={0.06} strokeLinejoin="round" />
            ))}
          {faceTargets.map(({ f, color }) =>
            copies(G.faceShapes[f]).map((pts, i) => (
              <polygon key={`ft${f}-${i}`} points={pstr(pts)} fill="none" stroke={color} strokeWidth={0.05} strokeLinejoin="round" />
            )),
          )}
          {labels.map(({ q, text }) =>
            dot(lat.positions[q]).map((c, i) => (
              <text
                key={`lb${q}-${i}`}
                x={c[0] + 0.16}
                y={H - c[1] - 0.18}
                fontSize={0.3}
                fontWeight={700}
                fill="var(--foreground)"
                stroke="var(--card)"
                strokeWidth={0.06}
                paintOrder="stroke"
                className="font-mono"
              >
                {text}
              </text>
            )),
          )}
        </g>
        {target === "link" &&
          code.edges.map((_, e) =>
            copies(G.edgePts[e]).map((pts, i) => (
              <polyline
                key={`hl${e}-${i}`}
                className="mj-l cursor-pointer"
                points={pstr(pts)}
                stroke="transparent"
                strokeWidth={0.24}
                fill="none"
                onClick={() => onLink?.(e)}
              />
            )),
          )}
        {target === "face" &&
          lat.faces.map((_, k) =>
            copies(G.faceShapes[k]).map((pts, i) => (
              <polygon
                key={`hf${k}-${i}`}
                className="mj-f cursor-pointer"
                points={pstr(pts)}
                fill="transparent"
                onClick={() => onFace?.(k)}
              />
            )),
          )}
        {target === "qubit" &&
          lat.positions.map((p, q) =>
            dot(p).map((c, i) => (
              <circle
                key={`hq${q}-${i}`}
                className="mj-q cursor-pointer"
                cx={c[0]}
                cy={H - c[1]}
                r={0.18}
                fill="transparent"
                onClick={() => onQubit?.(q)}
              />
            )),
          )}
      </g>
    </svg>
  )
}

export function MajoranaLegend({ className, majoranas = true }: { className?: string; majoranas?: boolean }) {
  const item = (swatch: React.ReactNode, text: string) => (
    <li className="flex items-center gap-2">
      {swatch}
      <span>{text}</span>
    </li>
  )
  const line = (c: string, w = 3, o = 1) => (
    <span className="inline-block h-0 w-5 rounded-full" style={{ borderTop: `${w}px solid ${c}`, opacity: o }} />
  )
  const disc = (c: string, s = 10) => <span className="inline-block rounded-full" style={{ width: s, height: s, background: c }} />
  return (
    <ul className={cn("grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-muted-foreground", className)}>
      {item(line(LINK_COLOR.x, 2), "x link")}
      {item(line(LINK_COLOR.y, 2), "y link")}
      {item(line(LINK_COLOR.z, 2), "z link")}
      {item(line("var(--foreground)", 6, 0.3), "dimer (string stabilizer)")}
      {majoranas && item(disc(MAJ_COLOR), "unpaired Majorana")}
      {item(disc(FERMION_COLOR), "fermion ψ on a dimer")}
      {item(disc(`color-mix(in oklch, ${E_COLOR} 55%, transparent)`, 12), "e anyon")}
      {item(disc(`color-mix(in oklch, ${M_COLOR} 55%, transparent)`, 12), "m anyon")}
    </ul>
  )
}

// ------------------------------------------------------------------ explorer

export type ToolId = "measure" | "apply" | "release" | "majorana" | "fermion" | "anyon" | PauliLabel

const TOOLS: { id: ToolId; name: string; target: Exclude<Target, null>; desc: string }[] = [
  {
    id: "measure",
    name: "Measure link",
    target: "link",
    desc: "Measure a link operator. This is code deformation: the link becomes a stabilizer and replaces the dimers it anticommutes with.",
  },
  {
    id: "apply",
    name: "Apply link",
    target: "link",
    desc: "Apply a link operator as a gate. It flips the dimers at its two ends: it creates, moves or annihilates fermions.",
  },
  {
    id: "release",
    name: "Split dimer",
    target: "qubit",
    desc: "Drop a dimer from the stabilizer. Its two ends become unpaired Majoranas. Click a split pair again to join it back.",
  },
  {
    id: "majorana",
    name: "Move Majorana",
    target: "qubit",
    desc: "Teleport a Majorana across a neighbouring dimer by measuring one link, then fix a −1 outcome.",
  },
  {
    id: "fermion",
    name: "Move fermion",
    target: "qubit",
    desc: "Hop the fermion on a dimer onto a neighbouring dimer by applying the link between them.",
  },
  {
    id: "anyon",
    name: "Move e / m",
    target: "face",
    desc: "Move a plaquette anyon to a neighbouring plaquette of the same colour with a single-qubit Pauli.",
  },
  { id: "X", name: "X", target: "qubit", desc: "Apply X to one qubit. It creates plaquette anyons, and sometimes a fermion too." },
  { id: "Y", name: "Y", target: "qubit", desc: "Apply Y to one qubit. It creates plaquette anyons, and sometimes a fermion too." },
  { id: "Z", name: "Z", target: "qubit", desc: "Apply Z to one qubit. It creates plaquette anyons, and sometimes a fermion too." },
]

const sign = (m: number) => (m === 1 ? "+1" : "−1")
const prettyLattice = (n: string) => n.charAt(0).toUpperCase() + n.slice(1) + " cells"

export type ExplorerSetup = (c: MatchingCode) => void

export function MajoranaExplorer({
  lattice = "star 4x4",
  tools = TOOLS.map((t) => t.id),
  initialTool,
  setup,
  allowLattice = false,
  showFix = false,
  showRounds = false,
  showLog = true,
  showMajoranas = true,
  side = true,
  maxVh = 72,
  className,
}: {
  maxVh?: number
  showMajoranas?: boolean
  lattice?: string
  tools?: ToolId[]
  initialTool?: ToolId
  setup?: ExplorerSetup
  allowLattice?: boolean
  showFix?: boolean
  showRounds?: boolean
  showLog?: boolean
  side?: boolean
  className?: string
}) {
  const [latName, setLatName] = useState(lattice)
  const lat = useMemo(() => getLattice(latName), [latName])
  const make = (l: Lattice, seed: number) => {
    const c = new MatchingCode(l, { seed })
    setup?.(c)
    return c
  }
  const codeRef = useRef<MatchingCode | null>(null)
  const baseRef = useRef(0)
  if (!codeRef.current) {
    codeRef.current = make(lat, 7)
    baseRef.current = codeRef.current.log.length
  }
  const [, setVersion] = useState(0)
  const bump = () => setVersion((v) => v + 1)
  const [tool, setToolState] = useState<ToolId>(initialTool ?? tools[0])
  const [selected, setSelected] = useState<number | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const [history, setHistory] = useState<{ logLen: number; text: string }[]>([])
  const [fix, setFix] = useState(1)

  const code = codeRef.current
  code.fixRate = fix
  const T = TOOLS.find((t) => t.id === tool)!
  const toolList = TOOLS.filter((t) => tools.includes(t.id))

  const reset = (l = lat) => {
    codeRef.current = make(l, (Math.random() * 2 ** 31) >>> 0)
    baseRef.current = codeRef.current.log.length
    setHistory([])
    setSelected(null)
    setHint(null)
    bump()
  }
  const commit = (text: string) => {
    setHistory((h) => [...h, { logLen: code.log.length, text }])
    bump()
  }
  const undo = () => {
    if (!history.length) return
    const prev = history.length > 1 ? history[history.length - 2].logLen : baseRef.current
    codeRef.current = MatchingCode.replay(lat, code.record(), prev)
    setHistory((h) => h.slice(0, -1))
    setSelected(null)
    bump()
  }
  const setTool = (id: ToolId) => {
    setToolState(id)
    setSelected(null)
    setHint(null)
  }

  const onLink = (e: number) => {
    const E = code.edges[e]
    if (tool === "measure") commit(`Measured ${E.label} link ${E.u}–${E.v}: ${sign(code.measureLink(e))}`)
    else {
      code.applyLink(e)
      commit(`Applied ${E.label} link ${E.u}–${E.v}`)
    }
  }
  const onQubit = (q: number) => {
    if (tool === "X" || tool === "Y" || tool === "Z") {
      code.applyPauli(q, tool)
      commit(`Applied ${tool} to qubit ${q}`)
      return
    }
    const P = code.pairs.get(code.owner[q])!
    if (tool === "release") {
      if (P.path.length !== 1) {
        setHint("Only dimers and freshly split dimers can be split or joined. Measure a link to fuse other Majoranas.")
        return
      }
      code.release(q)
      setHint(null)
      commit(P.kind === "majorana" ? `Split dimer ${P.a}–${P.b} into two Majoranas` : `Joined Majoranas ${P.a}–${P.b} into a dimer`)
      return
    }
    if (tool === "majorana") {
      if (selected != null) {
        const o = code.majoranaMoves(selected).find((o) => o.to === q)
        if (o) {
          const E = code.edges[o.edge]
          const from = selected
          const r = code.moveMajorana(selected, o.edge)
          setSelected(r.to)
          setHint(null)
          commit(
            `Moved Majorana ${from} → ${r.to} by measuring ${E.label} link ${E.u}–${E.v}: ${sign(r.outcome)}${
              r.outcome === -1 ? (r.fixed ? ", fixed" : ", fermions left behind") : ""
            }`,
          )
          return
        }
      }
      const isMaj = !code.isDimer(P)
      setSelected(isMaj ? q : null)
      setHint(isMaj ? "Click a ringed destination." : "That qubit sits in a dimer. Pick one of the violet Majoranas.")
      return
    }
    if (tool === "fermion") {
      if (selected != null) {
        const o = code.fermionMoves(selected).find((o) => o.pair === code.owner[q])
        if (o) {
          const E = code.edges[o.edge]
          code.moveFermion(selected, o.edge)
          setSelected(o.to)
          setHint(null)
          commit(`Moved a fermion across ${E.label} link ${E.u}–${E.v}`)
          return
        }
      }
      setSelected(q)
      setHint("Click a ringed neighbour.")
    }
  }
  const onFace = (k: number) => {
    const o = selected != null ? code.anyonMoves(selected).find((o) => o.to === k) : undefined
    if (o && selected != null) {
      const type = code.colouring().col[selected] === 0 ? "e" : "m"
      code.moveAnyon(selected, o.edge)
      setSelected(k)
      setHint(null)
      commit(`Moved ${type} anyon with ${o.pauli} on qubit ${o.qubit}`)
      return
    }
    const holds = code.plaqValues()[k] === -1
    setSelected(holds ? k : null)
    setHint(holds ? "Click a ringed neighbour." : "No anyon there. Pick a coloured plaquette.")
  }

  // highlights
  let ring: number[] = []
  let targets: number[] = []
  let targetColor = MAJ_COLOR
  let faceRing: number | null = null
  let faceTargets: { f: number; color: string }[] = []
  const { col, ok } = code.colouring()
  if (tool === "majorana" && selected != null) {
    ring = [selected]
    targets = code.majoranaMoves(selected).map((o) => o.to)
  } else if (tool === "fermion" && selected != null) {
    const SP = code.pairs.get(code.owner[selected])!
    ring = [SP.a, SP.b]
    targets = code.fermionMoves(selected).map((o) => o.to)
    targetColor = FERMION_COLOR
  } else if (tool === "anyon" && selected != null) {
    faceRing = selected
    faceTargets = code.anyonMoves(selected).map((o) => ({ f: o.to, color: col[o.to] === 0 ? E_COLOR : M_COLOR }))
  }

  const pv = code.plaqValues()
  let ne = 0
  let nm = 0
  pv.forEach((v, k) => {
    if (v === -1) col[k] === 0 ? ne++ : nm++
  })
  let nf = 0
  const majPairs: { id: number; a: number; b: number; v: number }[] = []
  for (const [id, P] of code.pairs) {
    const v = code.pairValue(id)
    if (v === -1 && code.isDimer(P)) nf++
    if (!code.isDimer(P)) majPairs.push({ id, a: P.a, b: P.b, v })
  }

  const board = (
    <MajoranaLatticeView
      code={code}
      target={T.target}
      onLink={onLink}
      onQubit={onQubit}
      onFace={onFace}
      ring={ring}
      targets={targets}
      targetColor={targetColor}
      faceRing={faceRing}
      faceTargets={faceTargets}
      maxVh={maxVh}
    />
  )

  const panel = (
    <div className="space-y-4">
      {toolList.length > 1 && (
        <ChipToggle options={toolList.map((t) => ({ value: t.id, label: t.name }))} value={tool} onChange={(v) => setTool(v as ToolId)} />
      )}
      <p className="text-sm leading-relaxed text-muted-foreground">{T.desc}</p>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {hint ??
          `Click a ${T.target === "face" ? "plaquette" : T.target === "link" ? "link operator" : T.target}. The board wraps around at the edges.`}
      </p>
      <dl className={cn("grid gap-2 text-center", showMajoranas ? "grid-cols-4" : "grid-cols-3")}>
        {[
          ...(showMajoranas ? [{ k: "Majoranas", v: majPairs.length * 2, c: MAJ_COLOR }] : []),
          { k: "fermions", v: nf, c: FERMION_COLOR },
          { k: "e", v: ne, c: E_COLOR },
          { k: "m", v: nm, c: M_COLOR },
        ].map((s) => (
          <div key={s.k} className="rounded-lg border border-border bg-secondary/30 px-1 py-1.5">
            <dt className="text-[10px] uppercase tracking-wide text-muted-foreground">{s.k}</dt>
            <dd className="font-mono text-lg" style={{ color: s.v ? s.c : undefined }}>
              {s.v}
            </dd>
          </div>
        ))}
      </dl>
      {!ok && (
        <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
          The strings no longer give a consistent two-colouring, so e and m labels are ambiguous here.
        </p>
      )}
      {majPairs.length > 0 && (
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Majorana pairs</p>
          <ul className="space-y-1 text-sm">
            {majPairs.slice(0, 6).map((p) => (
              <li key={p.id} className="flex justify-between gap-2 font-mono">
                <span>
                  {p.a} · {p.b}
                </span>
                <span className={p.v === 1 ? "text-emerald" : p.v === -1 ? "text-amber" : "text-muted-foreground"}>
                  {p.v === 1 ? "no fermion" : p.v === -1 ? "fermion" : "superposition"}
                </span>
              </li>
            ))}
            {majPairs.length > 6 && <li className="text-xs text-muted-foreground">and {majPairs.length - 6} more</li>}
          </ul>
        </div>
      )}
      {showFix && (
        <Slider
          label="Fix −1 outcomes"
          value={fix}
          min={0}
          max={1}
          step={0.05}
          onChange={setFix}
          format={(v) => `${Math.round(v * 100)}%`}
          accent={MAJ_COLOR}
        />
      )}
      {showRounds && (
        <div className="flex flex-wrap items-center gap-1.5 text-sm">
          <span className="text-xs text-muted-foreground">Measure all</span>
          {(["x", "y", "z"] as const).map((L) => (
            <button
              key={L}
              type="button"
              onClick={() => {
                const out = code.measureLabel(L)
                commit(`Measured all ${L} links: ${out.filter((m) => m === -1).length} of ${out.length} gave −1`)
              }}
              className="rounded-md border border-border px-2.5 py-1 font-mono hover:border-primary"
              style={{ color: LINK_COLOR[L] }}
            >
              {L}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={undo}
          disabled={!history.length}
          className="rounded-lg border border-border px-3 py-1.5 text-sm hover:border-primary disabled:opacity-40"
        >
          Undo
        </button>
        <button type="button" onClick={() => reset()} className="rounded-lg border border-border px-3 py-1.5 text-sm hover:border-primary">
          Reset
        </button>
        {allowLattice && (
          <select
            aria-label="Lattice size"
            value={latName}
            onChange={(e) => {
              setLatName(e.target.value)
              reset(getLattice(e.target.value))
            }}
            className="rounded-lg border border-border bg-card px-2 py-1.5 text-sm"
          >
            {LATTICE_NAMES.map((n) => (
              <option key={n} value={n}>
                {prettyLattice(n)}
              </option>
            ))}
          </select>
        )}
      </div>
      {showLog && history.length > 0 && (
        <ol className="max-h-32 space-y-1 overflow-y-auto border-t border-border/60 pt-2 font-mono text-xs text-muted-foreground">
          {history
            .slice()
            .reverse()
            .map((h, i) => (
              <li key={history.length - i}>{h.text}</li>
            ))}
        </ol>
      )}
    </div>
  )

  if (!side)
    return (
      <div className={cn("space-y-4", className)}>
        {board}
        {panel}
      </div>
    )
  return (
    <div className={cn("grid gap-5 md:grid-cols-[minmax(0,1fr)_300px]", className)}>
      <div className="min-w-0">{board}</div>
      {panel}
    </div>
  )
}

/** Split the dimer closest to the centre so the lab starts with a Majorana pair. */
export const splitCentre: ExplorerSetup = (c) => {
  const [W, H] = c.lat.period
  let best = 0
  let bd = Infinity
  c.lat.positions.forEach(([x, y], q) => {
    const d = (x - W / 2) ** 2 + (y - H / 2) ** 2
    if (d < bd) {
      bd = d
      best = q
    }
  })
  c.release(best)
}
