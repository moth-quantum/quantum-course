"use client"

import { useMemo, useState } from "react"
import { Panel, ChipToggle } from "@/components/lecture/kit"
import { cn } from "@/lib/utils"

/* d = 3 repetition code with T = 2 syndrome rounds, exactly as in the notebook. */
const D = 3
const T = 2

type Raw = { code: number[]; rounds: number[][] }
type Hint = { kind: "link"; index: number; time: number } | { kind: "boundary"; index: number }

const pairStr = (b: number[]) => `${b[1]}${b[0]}`

function parseRaw(s: string): Raw {
  const [c, ...r] = s.split(" ")
  const code = [Number(c[2]), Number(c[1]), Number(c[0])]
  const rounds = Array.from({ length: T }, (_, t) => {
    const str = r[T - 1 - t]
    return [Number(str[1]), Number(str[0])]
  })
  return { code, rounds }
}

function formatRaw(raw: Raw) {
  const rounds = [...raw.rounds].reverse().map(pairStr)
  return `${raw.code[2]}${raw.code[1]}${raw.code[0]} ${rounds.join(" ")}`
}

function analyse(raw: Raw, logical = 0) {
  const finalSyn = [raw.code[0] ^ raw.code[1], raw.code[1] ^ raw.code[2]]
  const syn = [...raw.rounds, finalSyn]
  const changes = syn.map((s, t) => (t === 0 ? s : s.map((b, j) => b ^ syn[t - 1][j])))
  const opinions = `${raw.code[2]} ${raw.code[0]}`
  const p1 = `${opinions}  ${[...syn].reverse().map(pairStr).join(" ")}`
  const p2 = `${opinions}  ${[...changes].reverse().map(pairStr).join(" ")}`
  const hints: Hint[] = []
  changes.forEach((c, t) => c.forEach((b, j) => b && hints.push({ kind: "link", index: j, time: t })))
  if (raw.code[0] !== logical) hints.push({ kind: "boundary", index: 0 })
  if (raw.code[D - 1] !== logical) hints.push({ kind: "boundary", index: 1 })
  return { p1, p2, hints }
}

const hintDict = (h: Hint) =>
  h.kind === "link" ? `{'index': ${h.index}, 'time': ${h.time}}` : `{'index': ${h.index}, 'is_boundary': True}`

/* Graph node ids, matching the notebook's syndrome graph. */
const nodeId = (h: Hint) => (h.kind === "boundary" ? (h.index === 0 ? 0 : 7) : 1 + 3 * h.index + h.time)

type ErrLoc = { row: number; x: number }
const EXAMPLES: { raw: string; label: string; loc: ErrLoc }[] = [
  { raw: "001 01 01", label: "Initialization error on code_qubit[0]", loc: { row: 0, x: 112 } },
  { raw: "001 01 00", label: "code_qubit[0] idle during round 1 measurements", loc: { row: 0, x: 262 } },
  { raw: "001 00 00", label: "code_qubit[0] idle during round 2 measurements", loc: { row: 0, x: 452 } },
  { raw: "010 11 11", label: "Initialization error on code_qubit[1]", loc: { row: 2, x: 112 } },
  { raw: "010 11 00", label: "code_qubit[1] idle during round 1 measurements", loc: { row: 2, x: 262 } },
  { raw: "010 00 00", label: "code_qubit[1] idle during round 2 measurements", loc: { row: 2, x: 452 } },
  { raw: "010 11 01", label: "code_qubit[1] between the CXs of round 1", loc: { row: 2, x: 175 } },
  { raw: "000 00 10", label: "Measurement error on link_qubit[1], round 1", loc: { row: 3, x: 238 } },
  { raw: "000 10 00", label: "Measurement error on link_qubit[1], round 2", loc: { row: 3, x: 428 } },
  { raw: "100 10 10", label: "Initialization error on code_qubit[2]", loc: { row: 4, x: 112 } },
]

const ROW_NAMES = ["code_qubit[0]", "link_qubit[0]", "code_qubit[1]", "link_qubit[1]", "code_qubit[2]"]
const rowY = (r: number) => 28 + 38 * r

function CircuitFigure({ loc }: { loc: ErrLoc | null }) {
  const rounds = [
    { a: 150, b: 200, m: 262, r: 290 },
    { a: 340, b: 390, m: 452, r: 480 },
  ]
  return (
    <svg viewBox="0 0 600 205" className="h-auto w-full" role="img" aria-label="The d=3, T=2 repetition code circuit with the inserted error marked.">
      {ROW_NAMES.map((n, r) => (
        <g key={n}>
          <text x="96" y={rowY(r) + 4} textAnchor="end" fontSize="10.5" fontFamily="var(--font-mono)" fill={r % 2 ? "var(--violet)" : "var(--foreground)"}>
            {n}
          </text>
          <line x1="100" x2="580" y1={rowY(r)} y2={rowY(r)} stroke="var(--border)" strokeWidth="1.5" />
        </g>
      ))}
      {[125, 315, 505].map((x) => (
        <line key={x} x1={x} x2={x} y1="14" y2="190" stroke="var(--muted-foreground)" strokeOpacity="0.4" strokeDasharray="3 4" />
      ))}
      {rounds.map((rd, k) => (
        <g key={k}>
          {[
            [rd.a, 0, 1],
            [rd.a, 2, 3],
            [rd.b, 2, 1],
            [rd.b, 4, 3],
          ].map(([x, c, t], i) => (
            <g key={i}>
              <line x1={x} x2={x} y1={rowY(c)} y2={rowY(t)} stroke="var(--foreground)" strokeWidth="1.5" />
              <circle cx={x} cy={rowY(c)} r="4" fill="var(--foreground)" />
              <circle cx={x} cy={rowY(t)} r="8" fill="var(--card)" stroke="var(--foreground)" strokeWidth="1.5" />
              <line x1={x - 8} x2={x + 8} y1={rowY(t)} y2={rowY(t)} stroke="var(--foreground)" strokeWidth="1.5" />
              <line x1={x} x2={x} y1={rowY(t) - 8} y2={rowY(t) + 8} stroke="var(--foreground)" strokeWidth="1.5" />
            </g>
          ))}
          {[1, 3].map((r) => (
            <g key={r}>
              <rect x={rd.m - 10} y={rowY(r) - 10} width="20" height="20" rx="3" fill="var(--card)" stroke="var(--violet)" strokeWidth="1.5" />
              <text x={rd.m} y={rowY(r) + 4} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="var(--violet)">M</text>
              <text x={rd.r} y={rowY(r) + 4} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--muted-foreground)">{"|0>"}</text>
            </g>
          ))}
          <text x={(rd.a + rd.r) / 2} y="200" textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">
            round {k}
          </text>
        </g>
      ))}
      {[0, 2, 4].map((r) => (
        <g key={r}>
          <rect x="540" y={rowY(r) - 10} width="20" height="20" rx="3" fill="var(--card)" stroke="var(--rose)" strokeWidth="1.5" />
          <text x="550" y={rowY(r) + 4} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="var(--rose)">M</text>
        </g>
      ))}
      {loc && (
        <g>
          <circle cx={loc.x} cy={rowY(loc.row)} r="10" fill="var(--amber)" />
          <text x={loc.x} y={rowY(loc.row) + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--background)">X</text>
        </g>
      )}
    </svg>
  )
}

function RawEditor({ raw, onToggle }: { raw: Raw; onToggle?: (group: "code" | number, i: number) => void }) {
  const Bit = ({ v, onClick, tone, label }: { v: number; onClick?: () => void; tone: string; label: string }) => {
    const className = cn(
      "flex h-9 w-7 items-center justify-center rounded-md border font-mono text-base font-semibold transition-colors",
      v ? "text-background" : "bg-card text-foreground",
      onClick && !v && "hover:bg-secondary",
    )
    const style = v ? { background: tone, borderColor: tone } : { borderColor: "var(--border)" }
    return onClick ? (
      <button type="button" onClick={onClick} aria-label={`${label}, currently ${v}. Click to flip.`} className={className} style={style}>
        {v}
      </button>
    ) : (
      <span aria-label={`${label}: ${v}`} className={className} style={style}>
        {v}
      </span>
    )
  }
  const groups = [
    { key: "code" as const, name: "code_bit", tone: "var(--rose)", bits: [2, 1, 0], vals: raw.code },
    ...Array.from({ length: T }, (_, k) => {
      const t = T - 1 - k
      return { key: t, name: `round_${t}_link_bit`, tone: t ? "var(--cyan)" : "var(--violet)", bits: [1, 0], vals: raw.rounds[t] }
    }),
  ]
  return (
    <div className="flex flex-wrap items-end gap-4">
      {groups.map((g) => (
        <div key={String(g.key)} className="space-y-1">
          <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: g.tone }}>
            {g.name}
          </div>
          <div className="flex gap-1">
            {g.bits.map((i) => (
              <Bit key={i} v={g.vals[i]} tone={g.tone} label={`${g.name}[${i}]`} onClick={onToggle && (() => onToggle(g.key, i))} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function toggleRaw(raw: Raw, group: "code" | number, i: number): Raw {
  if (group === "code") return { ...raw, code: raw.code.map((b, k) => (k === i ? b ^ 1 : b)) }
  return { ...raw, rounds: raw.rounds.map((r, t) => (t === group ? r.map((b, k) => (k === i ? b ^ 1 : b)) : r)) }
}

/* ---------- space-time graph ---------- */

const NODE_POS: [number, number][] = [
  [55, 135],
  [175, 215],
  [175, 135],
  [175, 55],
  [305, 215],
  [305, 135],
  [305, 55],
  [425, 135],
]
const NODE_NAME = ["boundary @ code 0", "link 0, t0", "link 0, t1", "link 0, t2", "link 1, t0", "link 1, t1", "link 1, t2", "boundary @ code 2"]

type Edge = { a: number; b: number; label: string; type: "meas" | "end" | "mid" | "diag" }
const EXAMPLE_EDGES: Edge[] = (
  [
    [0, 1, "end"],
    [0, 2, "end"],
    [0, 3, "end"],
    [1, 4, "mid"],
    [2, 5, "mid"],
    [3, 6, "mid"],
    [1, 5, "diag"],
    [4, 5, "meas"],
    [5, 6, "meas"],
    [7, 4, "end"],
  ] as const
).map(([a, b, type], k) => ({ a, b, type, label: String(k) }))

const FULL_EDGES: Edge[] = (
  [
    [1, 2, "meas"],
    [2, 3, "meas"],
    [4, 5, "meas"],
    [5, 6, "meas"],
    [0, 1, "end"],
    [0, 2, "end"],
    [0, 3, "end"],
    [7, 4, "end"],
    [7, 5, "end"],
    [7, 6, "end"],
    [1, 4, "mid"],
    [2, 5, "mid"],
    [3, 6, "mid"],
    [1, 5, "diag"],
    [2, 6, "diag"],
  ] as const
).map(([a, b, type]) => ({ a, b, type, label: "" }))

const TYPE_TONE: Record<Edge["type"], string> = {
  meas: "var(--violet)",
  end: "var(--rose)",
  mid: "var(--cyan)",
  diag: "var(--emerald)",
}
const TYPE_NAME: Record<Edge["type"], string> = {
  meas: "measurement error",
  end: "end code qubit",
  mid: "middle code qubit",
  diag: "mid-round error",
}

function SpaceTimeGraph({ active, edges, used, label }: { active: Set<number>; edges: Edge[]; used?: Set<number>; label: string }) {
  return (
    <svg viewBox="0 0 510 250" className="h-auto w-full" role="img" aria-label={label}>
      {[0, 1, 2].map((t) => (
        <text key={t} x="505" y={NODE_POS[1 + t][1] + 4} textAnchor="end" fontSize="10" fill="var(--muted-foreground)">
          t = {t}
        </text>
      ))}
      <text x="175" y="245" textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">link 0</text>
      <text x="305" y="245" textAnchor="middle" fontSize="10" fill="var(--muted-foreground)">link 1</text>
      {edges.map((e, k) => {
        const [x1, y1] = NODE_POS[e.a]
        const [x2, y2] = NODE_POS[e.b]
        const on = used?.has(k)
        const dim = used && used.size > 0 && !on
        return (
          <g key={k}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={TYPE_TONE[e.type]}
              strokeWidth={on ? 6 : 2.5}
              strokeOpacity={dim ? 0.25 : on ? 1 : 0.75}
            />
            {e.label && (
              <g opacity={dim ? 0.35 : 1}>
                <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r="9" fill="var(--card)" stroke={TYPE_TONE[e.type]} />
                <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 3.5} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--foreground)">
                  {e.label}
                </text>
              </g>
            )}
          </g>
        )
      })}
      {NODE_POS.map(([x, y], k) => {
        const boundary = k === 0 || k === 7
        const on = active.has(k)
        return (
          <g key={k}>
            {boundary ? (
              <rect x={x - 13} y={y - 13} width="26" height="26" rx="5" fill={on ? "var(--amber)" : "var(--card)"} stroke={on ? "var(--amber)" : "var(--border)"} strokeWidth="2" />
            ) : (
              <circle cx={x} cy={y} r="13" fill={on ? "var(--amber)" : "var(--card)"} stroke={on ? "var(--amber)" : "var(--border)"} strokeWidth="2" />
            )}
            <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill={on ? "var(--background)" : "var(--muted-foreground)"}>
              {k}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** Raw Qiskit output → process_1 → process_2 → nodes, for the ten hand-inserted errors (or any edited string). */
export function OutputPipelineLab() {
  const [example, setExample] = useState<number | null>(3)
  const [raw, setRaw] = useState<Raw>(() => parseRaw(EXAMPLES[3].raw))
  const { p1, p2, hints } = useMemo(() => analyse(raw), [raw])
  const active = new Set(hints.map(nodeId))

  const pick = (k: number | null) => {
    setExample(k)
    setRaw(parseRaw(k === null ? "000 00 00" : EXAMPLES[k].raw))
  }

  return (
    <Panel className="space-y-4 p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-medium text-muted-foreground">Example</span>
        <ChipToggle
          options={[{ value: "none", label: "none" }, ...EXAMPLES.map((_, k) => ({ value: String(k), label: String(k) }))]}
          value={example !== null ? String(example) : formatRaw(raw) === "000 00 00" ? "none" : ""}
          onChange={(v) => pick(v === "none" ? null : Number(v))}
        />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">
            {example !== null ? `${example} · ${EXAMPLES[example].label}` : "Edited output (no single inserted error)"}
          </p>
          <CircuitFigure loc={example !== null ? EXAMPLES[example].loc : null} />
          <RawEditor raw={raw} />
        </div>
        <div className="space-y-3">
          <dl className="space-y-1.5 rounded-xl border border-border bg-secondary/40 p-3 font-mono text-sm">
            {[
              ["counts", `'${formatRaw(raw)}'`],
              ["process_1", `'${p1}'`],
              ["process_2", `'${p2}'`],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-wrap gap-x-3">
                <dt className="w-24 shrink-0 text-muted-foreground">{k}</dt>
                <dd className="whitespace-pre text-foreground">{v}</dd>
              </div>
            ))}
            <div className="flex flex-wrap gap-x-3">
              <dt className="w-24 shrink-0 text-muted-foreground">make_nodes</dt>
              <dd className="text-foreground">
                {hints.length ? (
                  <ul>
                    {hints.map((h, k) => (
                      <li key={k}>{hintDict(h)}</li>
                    ))}
                  </ul>
                ) : (
                  "[]"
                )}
              </dd>
            </div>
          </dl>
          <SpaceTimeGraph active={active} edges={[]} label="Space-time positions of the defects produced by this output." />
        </div>
      </div>
    </Panel>
  )
}

/** Editable raw output with its process_1 and process_2 strings, for the slide that explains the processing. */
export function ProcessPlayground() {
  const [raw, setRaw] = useState<Raw>(() => parseRaw("010 11 00"))
  const { p1, p2, hints } = useMemo(() => analyse(raw), [raw])

  return (
    <Panel className="space-y-3 p-4">
      <RawEditor raw={raw} onToggle={(g, i) => setRaw((r) => toggleRaw(r, g, i))} />
      <dl className="space-y-1 rounded-xl border border-border bg-secondary/40 p-3 font-mono text-sm">
        {[
          ["counts", `'${formatRaw(raw)}'`],
          ["process_1", `'${p1}'`],
          ["process_2", `'${p2}'`],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-wrap gap-x-3">
            <dt className="w-24 shrink-0 text-muted-foreground">{k}</dt>
            <dd className="whitespace-pre text-foreground">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-start justify-between gap-3 text-xs leading-relaxed text-muted-foreground">
        <p>
          Click any bit to flip it. The ideal output for a stored 0 is{" "}
          <span className="whitespace-pre font-mono text-foreground">{"'0 0  00 00 00'"}</span>. Any single Pauli error, in a
          code of any size and any number of rounds, flips it in exactly two places:{" "}
          <strong className="text-foreground">a pair of defects for each error</strong>.
        </p>
        <span className="shrink-0 font-mono text-foreground">{hints.length} defects</span>
      </div>
    </Panel>
  )
}

function decode(nodes: number[], edges: Edge[]) {
  const adj = new Map<number, { to: number; e: number }[]>()
  edges.forEach((e, k) => {
    adj.set(e.a, [...(adj.get(e.a) ?? []), { to: e.b, e: k }])
    adj.set(e.b, [...(adj.get(e.b) ?? []), { to: e.a, e: k }])
  })
  const path = (s: number, t: number): number[] | null => {
    const prev = new Map<number, { from: number; e: number }>([[s, { from: -1, e: -1 }]])
    const q = [s]
    while (q.length) {
      const u = q.shift()!
      if (u === t) break
      for (const { to, e } of adj.get(u) ?? []) if (!prev.has(to)) (prev.set(to, { from: u, e }), q.push(to))
    }
    if (!prev.has(t)) return null
    const out: number[] = []
    for (let v = t; v !== s; v = prev.get(v)!.from) out.push(prev.get(v)!.e)
    return out
  }
  const best = (rest: number[]): { cost: number; edges: number[] } | null => {
    if (!rest.length) return { cost: 0, edges: [] }
    const [a, ...others] = rest
    let top: { cost: number; edges: number[] } | null = null
    others.forEach((b, i) => {
      const p = path(a, b)
      const sub = p && best(others.filter((_, j) => j !== i))
      if (p && sub && (!top || p.length + sub.cost < top.cost)) top = { cost: p.length + sub.cost, edges: [...p, ...sub.edges] }
    })
    return top
  }
  const res = best(nodes)
  if (!res) return null
  const parity = new Map<number, number>()
  res.edges.forEach((e) => parity.set(e, (parity.get(e) ?? 0) ^ 1))
  return [...parity].filter(([, p]) => p).map(([e]) => e).sort((x, y) => x - y)
}

const GRAPH_PRESETS = ["000 00 00", "001 01 01", "101 11 11", "010 01 00"]

/** The syndrome graph from the ten examples, and the full decoding graph, used to explain an output. */
export function SyndromeGraphLab() {
  const [full, setFull] = useState(false)
  const [raw, setRaw] = useState<Raw>(() => parseRaw(GRAPH_PRESETS[0]))
  const edges = full ? FULL_EDGES : EXAMPLE_EDGES
  const { hints } = useMemo(() => analyse(raw), [raw])
  const nodes = [...new Set(hints.map(nodeId))].sort((a, b) => a - b)
  const used = decode(nodes, edges)
  const usedSet = new Set(used ?? [])
  const str = formatRaw(raw)

  return (
    <Panel className="space-y-4 p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-medium text-muted-foreground">Graph</span>
        <ChipToggle
          options={[
            { value: "ex", label: "Our 10 examples" },
            { value: "full", label: "All single errors (15)" },
          ]}
          value={full ? "full" : "ex"}
          onChange={(v) => setFull(v === "full")}
        />
        <span className="ml-3 mr-1 text-xs font-medium text-muted-foreground">Output</span>
        <ChipToggle options={GRAPH_PRESETS.map((p) => ({ value: p, label: p }))} value={str} onChange={(p) => setRaw(parseRaw(p))} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <SpaceTimeGraph
          active={new Set(nodes)}
          edges={edges}
          used={usedSet}
          label="Syndrome graph in space and time. Highlighted nodes are the defects from the current output; thick edges are the errors that explain them."
        />
        <div className="space-y-3">
          <RawEditor raw={raw} onToggle={(g, i) => setRaw((r) => toggleRaw(r, g, i))} />
          <div className="rounded-xl border border-border bg-secondary/40 p-3 text-sm">
            <p className="font-mono text-foreground">
              nodes = [{nodes.join(", ")}]
            </p>
            <p className="mt-1 text-muted-foreground">{nodes.map((n) => NODE_NAME[n]).join(" · ") || "No defects: nothing to explain."}</p>
          </div>
          {nodes.length > 0 && (
            <div className="rounded-xl border border-border p-3 text-sm">
              <p className="mb-1.5 font-medium text-foreground">Most likely explanation</p>
              {used ? (
                <ul className="space-y-1">
                  {used.map((k) => (
                    <li key={k} className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TYPE_TONE[edges[k].type] }} />
                      <span className="text-foreground">
                        {full ? `${NODE_NAME[edges[k].a]} – ${NODE_NAME[edges[k].b]}` : `Error ${k}: ${EXAMPLES[k].label}`}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground">No set of edges in this graph explains these nodes.</p>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {(Object.keys(TYPE_NAME) as Edge["type"][]).map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <span className="h-1 w-4 rounded" style={{ background: TYPE_TONE[t] }} />
                {TYPE_NAME[t]}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  )
}
