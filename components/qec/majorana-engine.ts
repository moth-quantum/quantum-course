// Matching-code engine: a TypeScript port of moth-quantum/majorana-lattice (js/engine.js),
// with route planning from the Python core (matching_code.py). Same pairing rules, sign
// conventions and action log as the original, so runs stay replayable there with Stim.
import LATTICE_DATA from "./majorana-lattices.json"

export type LinkLabel = "x" | "y" | "z"
export type PauliLabel = "X" | "Y" | "Z"

export type LatticeData = {
  period: [number, number]
  positions: [number, number][]
  edges: [number, number, LinkLabel, number, number][]
  faces: { vertices: number[]; edges: number[]; pauli: Record<string, PauliLabel> }[]
}
export type Lattice = LatticeData & { name: string }

export const LATTICES = LATTICE_DATA as unknown as Record<string, LatticeData>
export const LATTICE_NAMES = Object.keys(LATTICES)
export function getLattice(name: string): Lattice {
  return { ...LATTICES[name], name }
}

export function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// A Pauli is bit arrays (x = z = 1 means Y) and a sign bit r (1 = minus).
export type Pauli = { x: Uint8Array; z: Uint8Array; r: number }
export function pauli(n: number): Pauli {
  return { x: new Uint8Array(n), z: new Uint8Array(n), r: 0 }
}
function pcopy(p: Pauli): Pauli {
  return { x: p.x.slice(), z: p.z.slice(), r: p.r }
}
export function setP(p: Pauli, q: number, P: PauliLabel) {
  p.x[q] = P === "X" || P === "Y" ? 1 : 0
  p.z[q] = P === "Z" || P === "Y" ? 1 : 0
}
function g(x1: number, z1: number, x2: number, z2: number) {
  if (!x1 && !z1) return 0
  if (x1 && z1) return z2 - x2
  if (x1) return z2 * (2 * x2 - 1)
  return x2 * (1 - 2 * z2)
}
function anticommutes(a: Pauli, b: Pauli) {
  let s = 0
  for (let q = 0; q < a.x.length; q++) s ^= (a.x[q] & b.z[q]) ^ (a.z[q] & b.x[q])
  return s === 1
}
function pmul(a: Pauli, b: Pauli): Pauli {
  const n = a.x.length
  const out = pauli(n)
  let e = 2 * a.r + 2 * b.r
  for (let q = 0; q < n; q++) {
    e += g(a.x[q], a.z[q], b.x[q], b.z[q])
    out.x[q] = a.x[q] ^ b.x[q]
    out.z[q] = a.z[q] ^ b.z[q]
  }
  e = ((e % 4) + 4) % 4
  if (e === 1 || e === 3) throw new Error("pmul of anticommuting Paulis")
  out.r = e === 2 ? 1 : 0
  return out
}

/** Aaronson–Gottesman tableau: rows 0..n-1 destabilizers, n..2n-1 stabilizers. */
class Tableau {
  rows: Pauli[] = []
  constructor(
    public n: number,
    public rand: () => number,
  ) {
    for (let i = 0; i < 2 * n; i++) {
      const p = pauli(n)
      if (i < n) p.x[i] = 1
      else p.z[i - n] = 1
      this.rows.push(p)
    }
  }
  private rowmul(h: number, i: number) {
    const a = this.rows[i]
    const b = this.rows[h]
    let e = 2 * a.r + 2 * b.r
    for (let q = 0; q < this.n; q++) {
      e += g(a.x[q], a.z[q], b.x[q], b.z[q])
      b.x[q] ^= a.x[q]
      b.z[q] ^= a.z[q]
    }
    b.r = ((e % 4) + 4) % 4 === 2 ? 1 : 0
  }
  private deterministic(P: Pauli) {
    const n = this.n
    const acc = pauli(n)
    for (let i = 0; i < n; i++)
      if (anticommutes(this.rows[i], P)) {
        const s = this.rows[i + n]
        let e = 2 * s.r + 2 * acc.r
        for (let q = 0; q < n; q++) {
          e += g(s.x[q], s.z[q], acc.x[q], acc.z[q])
          acc.x[q] ^= s.x[q]
          acc.z[q] ^= s.z[q]
        }
        acc.r = ((e % 4) + 4) % 4 === 2 ? 1 : 0
      }
    return acc.r ^ P.r
  }
  /** +1 / -1 if P is determined, 0 if a measurement would be random. */
  peek(P: Pauli): 1 | -1 | 0 {
    for (let i = this.n; i < 2 * this.n; i++) if (anticommutes(this.rows[i], P)) return 0
    return this.deterministic(P) ? -1 : 1
  }
  measure(P: Pauli, force: 1 | -1 | null = null): 1 | -1 {
    const n = this.n
    let p = -1
    for (let i = n; i < 2 * n; i++)
      if (anticommutes(this.rows[i], P)) {
        p = i
        break
      }
    if (p < 0) return this.deterministic(P) ? -1 : 1
    for (let i = 0; i < 2 * n; i++) if (i !== p && anticommutes(this.rows[i], P)) this.rowmul(i, p)
    this.rows[p - n] = pcopy(this.rows[p])
    const out = force != null ? force : this.rand() < 0.5 ? 1 : -1
    const np = pcopy(P)
    np.r = P.r ^ (out === -1 ? 1 : 0)
    this.rows[p] = np
    return out
  }
  apply(P: Pauli) {
    for (const row of this.rows) if (anticommutes(row, P)) row.r ^= 1
  }
}

export type Edge = { u: number; v: number; label: LinkLabel; d: [number, number] }
export type Pair = { a: number; b: number; path: number[]; op: Pauli; kind: "string" | "majorana" }
export type LogEntry =
  | { action: "measure_link"; edge: number; outcome: 1 | -1 }
  | { action: "apply_link"; edge: number }
  | { action: "apply_pauli"; qubit: number; pauli: PauliLabel }
  | { action: "release"; qubit: number }
export type Record_ = { lattice: string; seed: number; plaquette_raw: (1 | -1)[]; log: LogEntry[] }

function simplify(path: number[]) {
  const out: number[] = []
  for (const e of path) {
    if (out.length && out[out.length - 1] === e) out.pop()
    else out.push(e)
  }
  return out
}

export class MatchingCode {
  n: number
  edges: Edge[]
  incident: number[][]
  fixRate = 1
  fixRand: () => number
  tab: Tableau
  pairs = new Map<number, Pair>()
  owner: number[]
  next = 0
  log: LogEntry[] = []
  plaq: Pauli[] = []
  plaquetteRaw: (1 | -1)[] = []
  private edgeFaces?: Map<number, number[]>

  constructor(
    public lat: Lattice,
    { seed = 1, plaquetteRaw = null }: { seed?: number; plaquetteRaw?: (1 | -1)[] | null } = {},
  ) {
    this.n = lat.positions.length
    this.edges = lat.edges.map(([u, v, label, dx, dy]) => ({ u, v, label, d: [dx, dy] }))
    this.incident = Array.from({ length: this.n }, () => [] as number[])
    this.edges.forEach((E, e) => {
      this.incident[E.u].push(e)
      this.incident[E.v].push(e)
    })
    this.seed = seed
    this.fixRand = mulberry32((seed ^ 0x9e3779b9) >>> 0)
    this.tab = new Tableau(this.n, mulberry32(seed))
    this.owner = new Array(this.n).fill(-1)
    const seen = new Set<number>()
    for (let q = 0; q < this.n; q++) {
      const e = this.incident[q].find((f) => this.edges[f].label === "z")!
      if (seen.has(e)) continue
      seen.add(e)
      const E = this.edges[e]
      this.add({ a: E.u, b: E.v, path: [e], op: this.linkPauli(e), kind: "string" })
    }
    lat.faces.forEach((f, k) => {
      const p = pauli(this.n)
      for (const [q, P] of Object.entries(f.pauli)) setP(p, +q, P)
      // vacuum = every plaquette at +1, so empty plaquettes carry no flux
      const raw = this.tab.measure(p, plaquetteRaw ? plaquetteRaw[k] : 1)
      this.plaquetteRaw.push(raw)
      if (raw === -1) p.r ^= 1
      this.plaq.push(p)
    })
  }
  seed: number

  linkPauli(e: number) {
    const E = this.edges[e]
    const p = pauli(this.n)
    const L = E.label.toUpperCase() as PauliLabel
    setP(p, E.u, L)
    setP(p, E.v, L)
    return p
  }
  other(P: Pair, q: number) {
    return q === P.a ? P.b : P.a
  }
  edgeOther(e: number, q: number) {
    const E = this.edges[e]
    return E.u === q ? E.v : E.u
  }
  pathFrom(P: Pair, q: number) {
    return q === P.a ? P.path.slice() : P.path.slice().reverse()
  }
  private add(P: Pair) {
    const id = this.next++
    this.pairs.set(id, P)
    this.owner[P.a] = this.owner[P.b] = id
    return id
  }
  private measureOp(op: Pauli, outcome: 1 | -1 | null = null) {
    if (outcome != null && this.tab.peek(op) === 0) return this.tab.measure(op, outcome)
    return this.tab.measure(op)
  }

  /** outcome postselects a random result (replay uses this); a deterministic one never changes. */
  measureLink(e: number, outcome: 1 | -1 | null = null): 1 | -1 {
    const E = this.edges[e]
    const i = E.u
    const j = E.v
    const K = this.linkPauli(e)
    const pi = this.owner[i]
    const pj = this.owner[j]
    let m: 1 | -1
    if (pi === pj) {
      this.pairs.delete(pi)
      m = this.measureOp(K, outcome)
      this.add({ a: i, b: j, path: [e], op: K, kind: "string" })
    } else {
      const A = this.pairs.get(pi)!
      const B = this.pairs.get(pj)!
      this.pairs.delete(pi)
      this.pairs.delete(pj)
      const a = this.other(A, i)
      const b = this.other(B, j)
      const op = pmul(pmul(A.op, B.op), K)
      m = this.measureOp(K, outcome)
      const kind = A.kind === "string" && B.kind === "string" ? "string" : "majorana"
      const path = simplify([...this.pathFrom(A, a), e, ...this.pathFrom(B, j)])
      this.add({ a: i, b: j, path: [e], op: K, kind: "string" })
      this.add({ a, b, path, op, kind })
    }
    this.log.push({ action: "measure_link", edge: e, outcome: m })
    return m
  }
  applyLink(e: number) {
    this.tab.apply(this.linkPauli(e))
    this.log.push({ action: "apply_link", edge: e })
  }
  applyPauli(q: number, P: PauliLabel) {
    const p = pauli(this.n)
    setP(p, q, P)
    this.tab.apply(p)
    this.log.push({ action: "apply_pauli", qubit: q, pauli: P })
  }
  /** Bookkeeping only: relabel a dimer's ends as Majoranas (or back). */
  release(q: number) {
    const P = this.pairs.get(this.owner[q])!
    P.kind = P.kind === "string" ? "majorana" : "string"
    this.log.push({ action: "release", qubit: q })
  }
  measureLabel(L: LinkLabel) {
    const out: (1 | -1)[] = []
    this.edges.forEach((E, e) => {
      if (E.label === L) out.push(this.measureLink(e))
    })
    return out
  }

  /** Majorana at q: measure a link to a neighbour that sits in a dimer of another pair. */
  majoranaMoves(q: number) {
    const out: { edge: number; via: number; to: number }[] = []
    for (const e of this.incident[q]) {
      const j = this.edgeOther(e, q)
      const Pj = this.pairs.get(this.owner[j])!
      if (Pj.kind === "string" && Pj.path.length === 1 && this.owner[j] !== this.owner[q])
        out.push({ edge: e, via: j, to: this.other(Pj, j) })
    }
    return out
  }
  /** On a -1 outcome the paper's fix (apply the old dimer's link) runs with probability `fix`. */
  moveMajorana(q: number, e: number, fix = this.fixRate) {
    const o = this.majoranaMoves(q).find((o) => o.edge === e)
    if (!o) throw new Error(`the Majorana at ${q} cannot move across link ${e}`)
    const Pj = this.pairs.get(this.owner[o.via])!
    const old = this.pathFrom(Pj, o.via)
    const m = this.measureLink(e)
    const fixed = m === -1 && (fix >= 1 || (fix > 0 && this.fixRand() < fix))
    if (fixed) for (const f of old) this.applyLink(f)
    return { to: o.to, via: o.via, outcome: m, fixed }
  }

  /** Shortest route of moves on the current pairing that never reuses a vertex. */
  plan(src: number, dst: number, avoid: Set<number> = new Set()) {
    const best = new Map<number, { steps: [number, number][]; used: Set<number> }>()
    best.set(src, { steps: [], used: new Set([src]) })
    const dq = [src]
    while (dq.length) {
      const q = dq.shift()!
      const { steps, used } = best.get(q)!
      if (q === dst) return steps
      for (const { edge: e, to: k } of this.majoranaMoves(q)) {
        const j = this.edgeOther(e, q)
        if (used.has(j) || used.has(k) || avoid.has(k) || avoid.has(j) || best.has(k)) continue
        best.set(k, { steps: [...steps, [q, e]], used: new Set([...used, j, k]) })
        dq.push(k)
      }
    }
    return null
  }
  routeMajorana(src: number, dst: number, avoid: Set<number> = new Set(), fix = this.fixRate) {
    if (this.isDimer(this.pairs.get(this.owner[src])!)) throw new Error(`vertex ${src} is not a Majorana`)
    const plan = this.plan(src, dst, avoid)
    if (!plan) throw new Error(`no route from ${src} to ${dst}`)
    const route = [src]
    const outcomes: (1 | -1)[] = []
    for (const [, e] of plan) {
      const r = this.moveMajorana(route[route.length - 1], e, fix)
      route.push(r.to)
      outcomes.push(r.outcome)
    }
    return { route, outcomes }
  }

  fermionMoves(q: number) {
    const id = this.owner[q]
    const P = this.pairs.get(id)!
    const out: { edge: number; to: number; pair: number }[] = []
    for (const end of [P.a, P.b])
      for (const e of this.incident[end]) {
        const j = this.edgeOther(e, end)
        if (this.owner[j] !== id) out.push({ edge: e, to: j, pair: this.owner[j] })
      }
    return out
  }
  moveFermion(q: number, e: number) {
    const o = this.fermionMoves(q).find((o) => o.edge === e)
    if (!o) throw new Error(`the fermion on the pair holding ${q} cannot move across link ${e}`)
    this.applyLink(e)
    return o
  }

  private faceOfEdge() {
    if (!this.edgeFaces) {
      const m = new Map<number, number[]>()
      this.lat.faces.forEach((F, k) =>
        F.edges.forEach((e) => {
          if (!m.has(e)) m.set(e, [])
          m.get(e)!.push(k)
        }),
      )
      this.edgeFaces = m
    }
    return this.edgeFaces
  }
  /** Moves for the e/m anyon on plaquette f that keep its type and land on an empty plaquette. */
  anyonMoves(f: number) {
    const pv = this.plaqValues()
    if (pv[f] !== -1) return []
    const ef = this.faceOfEdge()
    const { col } = this.colouring()
    const out: { edge: number; to: number; qubit: number; pauli: PauliLabel }[] = []
    for (const e of new Set(this.lat.faces[f].edges)) {
      const fs = ef.get(e)!
      if (fs.length !== 2 || fs[0] === fs[1]) continue
      const h = fs[0] === f ? fs[1] : fs[0]
      const E = this.edges[e]
      if (col[h] === col[f] && pv[h] === 1)
        out.push({ edge: e, to: h, qubit: E.u, pauli: E.label.toUpperCase() as PauliLabel })
    }
    return out
  }
  moveAnyon(f: number, e: number) {
    const o = this.anyonMoves(f).find((o) => o.edge === e)
    if (!o) throw new Error(`the anyon on plaquette ${f} cannot move across link ${e}`)
    this.applyPauli(o.qubit, o.pauli)
    return o
  }

  isDimer(P: Pair) {
    return P.kind === "string" && P.path.length === 1
  }
  majoranas() {
    const out: number[] = []
    for (const P of this.pairs.values()) if (!this.isDimer(P)) out.push(P.a, P.b)
    return out.sort((a, b) => a - b)
  }
  pairValue(id: number) {
    return this.tab.peek(this.pairs.get(id)!.op)
  }
  peek(op: Pauli) {
    return this.tab.peek(op)
  }
  plaqValues() {
    return this.plaq.map((p) => this.tab.peek(p))
  }
  /** Two-colour the plaquettes; plaquettes either side of a string link swap roles. */
  colouring() {
    const count = new Array(this.edges.length).fill(0)
    for (const P of this.pairs.values()) for (const e of P.path) count[e]++
    const owners = this.faceOfEdge()
    const nb: [number, number][][] = this.lat.faces.map(() => [])
    for (const [e, fs] of owners)
      if (fs.length === 2 && fs[0] !== fs[1]) {
        nb[fs[0]].push([fs[1], e])
        nb[fs[1]].push([fs[0], e])
      }
    const col = new Array(this.lat.faces.length).fill(-1)
    let ok = true
    for (let s = 0; s < col.length; s++) {
      if (col[s] >= 0) continue
      col[s] = 0
      const st = [s]
      while (st.length) {
        const f = st.pop()!
        for (const [h, e] of nb[f]) {
          const want = count[e] % 2 ? col[f] : 1 - col[f]
          if (col[h] < 0) {
            col[h] = want
            st.push(h)
          } else if (col[h] !== want) ok = false
        }
      }
    }
    return { col: col as number[], ok }
  }
  record(): Record_ {
    return { lattice: this.lat.name, seed: this.seed, plaquette_raw: this.plaquetteRaw, log: this.log }
  }
  static replay(lat: Lattice, rec: Record_, upTo = rec.log.length) {
    const c = new MatchingCode(lat, { seed: rec.seed, plaquetteRaw: rec.plaquette_raw })
    for (const s of rec.log.slice(0, upTo)) {
      if (s.action === "measure_link") c.measureLink(s.edge, s.outcome)
      else if (s.action === "apply_link") c.applyLink(s.edge)
      else if (s.action === "apply_pauli") c.applyPauli(s.qubit, s.pauli)
      else if (s.action === "release") c.release(s.qubit)
    }
    return c
  }
}

// ------------------------------------------------------------------ scripted experiments

export type Pt = [number, number]
function d2(lat: Lattice, q: number, [x, y]: Pt) {
  const [W, H] = lat.period
  let dx = Math.abs(lat.positions[q][0] - x)
  let dy = Math.abs(lat.positions[q][1] - y)
  dx = Math.min(dx, W - dx)
  dy = Math.min(dy, H - dy)
  return dx * dx + dy * dy
}
export function nearest(lat: Lattice, p: Pt, exclude: Set<number> = new Set()) {
  let best = -1
  let bd = Infinity
  for (let q = 0; q < lat.positions.length; q++) {
    if (exclude.has(q)) continue
    const d = d2(lat, q, p)
    if (d < bd) {
      bd = d
      best = q
    }
  }
  return best
}
function outsideDisc(lat: Lattice, c: Pt, r: number) {
  const s = new Set<number>()
  for (let q = 0; q < lat.positions.length; q++) if (d2(lat, q, c) > r * r) s.add(q)
  return s
}
/** Move the Majorana at p to the closest reachable vertex near target. */
function goNear(c: MatchingCode, p: number, target: Pt, avoid: Set<number>) {
  const order = [...Array(c.n).keys()].sort((a, b) => d2(c.lat, a, target) - d2(c.lat, b, target)).slice(0, 40)
  for (const t of order) {
    if (avoid.has(t)) continue
    if (!c.plan(p, t, avoid)) continue
    return c.routeMajorana(p, t, avoid).route.at(-1)!
  }
  throw new Error("no reachable vertex near the target")
}

/**
 * The braid experiment from the repository's examples/braid.py: two dimers are split into
 * Majorana pairs A = (a1, a2) and B = (b1, b2); the outer ends go far out, and the inner ends
 * a2, b1 can then be exchanged inside a small disc, by three teleportations each time.
 */
export class BraidExperiment {
  code: MatchingCode
  a1: number
  a2: number
  b1: number
  b2: number
  piA: Pauli
  piB: Pauli
  outside: Set<number>
  exchanges = 0
  measurements = 0

  constructor(lat: Lattice, seed: number) {
    const c = new MatchingCode(lat, { seed })
    this.code = c
    const [W, H] = lat.period
    const C: Pt = [W / 2, H / 2]
    const A = c.pairs.get(c.owner[nearest(lat, [C[0] - 0.6, C[1]])])!
    const B = c.pairs.get(c.owner[nearest(lat, [C[0] + 0.6, C[1]], new Set([A.a, A.b]))])!
    let [a1, a2] = [A.a, A.b].sort((p, q) => lat.positions[p][0] - lat.positions[q][0])
    let [b1, b2] = [B.a, B.b].sort((p, q) => lat.positions[p][0] - lat.positions[q][0])
    c.release(a1)
    c.release(b1)
    const reach = Math.min(W, H) / 2 - 0.6
    const far = outsideDisc(lat, C, reach)
    a1 = goNear(c, a1, [C[0] - reach + 0.8, C[1]], new Set([a2, b1, b2, ...far]))
    b2 = goNear(c, b2, [C[0] + reach - 0.8, C[1]], new Set([a1, a2, b1, ...far]))
    this.a1 = a1
    this.a2 = a2
    this.b1 = b1
    this.b2 = b2
    this.piA = pcopy(c.pairs.get(c.owner[a1])!.op)
    this.piB = pcopy(c.pairs.get(c.owner[b2])!.op)
    const mid: Pt = [(lat.positions[a2][0] + lat.positions[b1][0]) / 2, (lat.positions[a2][1] + lat.positions[b1][1]) / 2]
    this.outside = outsideDisc(lat, mid, 3)
    this.measurements = c.log.filter((l) => l.action === "measure_link").length
  }
  parities() {
    return { A: this.code.peek(this.piA), B: this.code.peek(this.piB) }
  }
  /** Exchange the inner Majoranas a2 and b1: park p, move q to p, move the parked one to q. */
  exchange() {
    const c = this.code
    const p = this.a2
    const q = this.b1
    const others = new Set([this.a1, this.b2, ...this.outside])
    const before = c.log.length
    let t = -1
    for (const { to } of c.majoranaMoves(p)) {
      if (others.has(to) || to === q) continue
      if (c.plan(p, to, new Set([...others, q]))) {
        t = to
        break
      }
    }
    if (t < 0) throw new Error("no parking spot")
    t = c.routeMajorana(p, t, new Set([...others, q])).route.at(-1)!
    c.routeMajorana(q, p, new Set([...others, t]))
    c.routeMajorana(t, q, new Set([...others, p]))
    this.exchanges++
    this.measurements += c.log.slice(before).filter((l) => l.action === "measure_link").length
  }
}

/**
 * Fusion of two pairs made from vacuum (examples/linking.py). Linked order: open V, open H,
 * close V, close H. Unlinked: open V, close V, open H, close H.
 */
export function linkingRun(lat: Lattice, seed: number, linked: boolean) {
  const c = new MatchingCode(lat, { seed })
  const [W, H] = lat.period
  const C: Pt = [W / 2, H / 2]
  const R = Math.min(2.2, Math.min(W, H) / 2 - 1.6)
  const OUT = outsideDisc(lat, C, R + 1.4)
  const createPair = (): number[] => {
    let best = -1
    let bd = Infinity
    c.edges.forEach((E, e) => {
      if (c.owner[E.u] === c.owner[E.v]) return
      if (![E.u, E.v].every((q) => c.isDimer(c.pairs.get(c.owner[q])!))) return
      const d = d2(lat, E.u, C)
      if (d < bd) {
        bd = d
        best = e
      }
    })
    const E = c.edges[best]
    const A = c.pairs.get(c.owner[E.u])!
    const B = c.pairs.get(c.owner[E.v])!
    const ends = [c.other(A, E.u), c.other(B, E.v)]
    const old = A.path[0]
    if (c.measureLink(best) === -1) c.applyLink(old)
    return ends
  }
  const move = (p: number, [x, y]: Pt, avoid: number[]) => {
    let blocked = new Set([...avoid, ...OUT])
    for (let extra = 0; extra < 8; extra++) {
      const t = nearest(lat, [x + 0.3 * extra, y], blocked)
      if (c.plan(p, t, blocked)) return c.routeMajorana(p, t, blocked).route.at(-1)!
      blocked = new Set([...blocked, t])
    }
    throw new Error("no route")
  }
  const fuse = ([p0, q]: number[], avoid: number[]) => {
    let p = p0
    for (const f of c.incident[q]) {
      const t = c.edgeOther(f, q)
      if (avoid.includes(t) || OUT.has(t)) continue
      if (p === t) break
      const blocked = new Set([...avoid, q, ...OUT])
      if (c.plan(p, t, blocked)) {
        p = c.routeMajorana(p, t, blocked).route.at(-1)!
        break
      }
    }
    const e = c.incident[p].find((f) => c.edgeOther(f, p) === q)
    if (e == null) throw new Error("could not bring the pair together")
    return c.measureLink(e)
  }
  let V = createPair()
  V = [move(V[0], [C[0], C[1] + R], V), move(V[1], [C[0], C[1] - R], V)]
  let v: number
  let h: number
  if (linked) {
    let Hp = createPair()
    Hp = [move(Hp[0], [C[0] + R, C[1]], [...V, ...Hp]), move(Hp[1], [C[0] - R, C[1]], [...V, ...Hp])]
    v = fuse(V, Hp)
    h = fuse(Hp, [])
  } else {
    v = fuse(V, [])
    let Hp = createPair()
    Hp = [move(Hp[0], [C[0] + R, C[1]], Hp), move(Hp[1], [C[0] - R, C[1]], Hp)]
    h = fuse(Hp, [])
  }
  return { v, h }
}
