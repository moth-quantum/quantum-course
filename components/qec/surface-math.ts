/**
 * Planar surface code on a (2L-1) x (2L-1) grid of cells (i = row, j = column):
 *   (i + j) even      -> code qubit (an edge of the square lattice)
 *   i even, j odd     -> plaquette, measures Z on its 3-4 neighbouring qubits
 *   i odd,  j even    -> vertex,    measures X on its 3-4 neighbouring qubits
 * Plaquettes are truncated at the top and bottom, vertices at the left and right.
 * Logical Z runs top-to-bottom (column 0), logical X runs left-to-right (row 0).
 */

export type Cell = [number, number]
export type Kind = "q" | "p" | "v"

export function kindOf(i: number, j: number): Kind {
  if ((i + j) % 2 === 0) return "q"
  return i % 2 === 0 ? "p" : "v"
}

export type Code = {
  L: number
  n: number
  qubits: Cell[]
  plaquettes: Cell[]
  vertices: Cell[]
}

export const key = (n: number, i: number, j: number) => i * n + j
export const unkey = (n: number, k: number): Cell => [Math.floor(k / n), k % n]

export function makeCode(L: number): Code {
  const n = 2 * L - 1
  const qubits: Cell[] = []
  const plaquettes: Cell[] = []
  const vertices: Cell[] = []
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const k = kindOf(i, j)
      if (k === "q") qubits.push([i, j])
      else if (k === "p") plaquettes.push([i, j])
      else vertices.push([i, j])
    }
  return { L, n, qubits, plaquettes, vertices }
}

export function neighbours(n: number, i: number, j: number): Cell[] {
  const out: Cell[] = []
  for (const [di, dj] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]) {
    const a = i + di
    const b = j + dj
    if (a >= 0 && b >= 0 && a < n && b < n) out.push([a, b])
  }
  return out
}

/** Stabilizers (plaquettes for X errors, vertices for Z errors) with odd parity. */
export function defects(code: Code, errs: Set<number>, sector: "p" | "v"): Cell[] {
  const list = sector === "p" ? code.plaquettes : code.vertices
  return list.filter(([i, j]) => neighbours(code.n, i, j).filter(([a, b]) => errs.has(key(code.n, a, b))).length % 2 === 1)
}

export function toggle(set: Set<number>, k: number) {
  const next = new Set(set)
  if (next.has(k)) next.delete(k)
  else next.add(k)
  return next
}

export function xorSets(a: Set<number>, b: Set<number>) {
  const out = new Set(a)
  for (const k of b) {
    if (out.has(k)) out.delete(k)
    else out.add(k)
  }
  return out
}

/* ---------------------------------------------------------------- decoding */

export type Pair = { a: number; b: number | "edge" }
export type Decoding = {
  pairs: Pair[]
  /** Qubit keys that receive a correction. */
  correction: Set<number>
  /** True if error x correction contains a logical operator. */
  logicalFailure: boolean
  exact: boolean
}

/**
 * Decode one sector. For the "p" sector (X errors, plaquette defects) the
 * boundaries are left/right; for "v" (Z errors, vertex defects) we transpose
 * so the same left/right logic applies to the top/bottom boundaries.
 */
export function decode(code: Code, errs: Set<number>, sector: "p" | "v", exactLimit = 16): Decoding {
  const { n } = code
  const T = sector === "v"
  const tr = ([i, j]: Cell): Cell => (T ? [j, i] : [i, j])
  const ds = defects(code, errs, sector).map(tr)
  const m = ds.length

  const pairW = (a: number, b: number) => (Math.abs(ds[a][0] - ds[b][0]) + Math.abs(ds[a][1] - ds[b][1])) / 2
  const edgeW = (a: number) => Math.min((ds[a][1] + 1) / 2, (n - ds[a][1]) / 2)

  const pairs: Pair[] = []
  const exact = m <= exactLimit
  if (exact) {
    const full = (1 << m) - 1
    const memo = new Float64Array(1 << m).fill(-1)
    const choice = new Int32Array(1 << m)
    const f = (mask: number): number => {
      if (mask === full) return 0
      if (memo[mask] >= 0) return memo[mask]
      let i = 0
      while (mask & (1 << i)) i++
      let best = edgeW(i) + f(mask | (1 << i))
      let bestJ = -1
      for (let j = i + 1; j < m; j++) {
        if (mask & (1 << j)) continue
        const c = pairW(i, j) + f(mask | (1 << i) | (1 << j))
        if (c < best) {
          best = c
          bestJ = j
        }
      }
      memo[mask] = best
      choice[mask] = bestJ
      return best
    }
    f(0)
    let mask = 0
    while (mask !== full) {
      let i = 0
      while (mask & (1 << i)) i++
      const j = choice[mask]
      if (j < 0) {
        pairs.push({ a: i, b: "edge" })
        mask |= 1 << i
      } else {
        pairs.push({ a: i, b: j })
        mask |= (1 << i) | (1 << j)
      }
    }
  } else {
    const left = new Set(ds.map((_, i) => i))
    while (left.size) {
      let best = Number.POSITIVE_INFINITY
      let pick: Pair = { a: -1, b: "edge" }
      for (const a of left) {
        if (edgeW(a) < best) {
          best = edgeW(a)
          pick = { a, b: "edge" }
        }
        for (const b of left)
          if (b > a && pairW(a, b) < best) {
            best = pairW(a, b)
            pick = { a, b }
          }
      }
      pairs.push(pick)
      left.delete(pick.a)
      if (pick.b !== "edge") left.delete(pick.b)
    }
    // Greedy matching alone is poor at large syndromes; refine with local re-pairing moves.
    const cost = (x: number, y: number) => (y < 0 ? edgeW(x) : x < 0 ? edgeW(y) : pairW(x, y))
    const P = pairs.map((p) => [p.a, p.b === "edge" ? -1 : p.b] as [number, number])
    for (let improved = true, guard = 0; improved && guard < 50; guard++) {
      improved = false
      for (let u = 0; u < P.length; u++) {
        const [a, b] = P[u]
        if (b >= 0 && edgeW(a) + edgeW(b) < pairW(a, b) - 1e-9) {
          P[u] = [a, -1]
          P.push([b, -1])
          improved = true
          continue
        }
        for (let w = u + 1; w < P.length; w++) {
          const [c, d] = P[w]
          const now = cost(a, b) + cost(c, d)
          const opts: [number, number, number, number][] = [
            [a, c, b, d],
            [a, d, b, c],
          ]
          for (const [x1, y1, x2, y2] of opts) {
            if ((x1 < 0 && y1 < 0) || (x2 < 0 && y2 < 0)) {
              const s = x1 < 0 && y1 < 0 ? [x2, y2] : [x1, y1]
              if (s[0] < 0 || s[1] < 0) continue
              if (pairW(s[0], s[1]) < now - 1e-9) {
                P[u] = [s[0], s[1]]
                P.splice(w, 1)
                improved = true
                break
              }
              continue
            }
            if (cost(x1, y1) + cost(x2, y2) < now - 1e-9) {
              P[u] = x1 < 0 ? [y1, -1] : [x1, y1]
              P[w] = x2 < 0 ? [y2, -1] : [x2, y2]
              improved = true
              break
            }
          }
          if (improved) break
        }
      }
    }
    pairs.length = 0
    for (const [x, y] of P) pairs.push({ a: x, b: y < 0 ? "edge" : y })
  }

  // Build the correction in transposed coordinates, then map back.
  const corr = new Set<number>()
  const flip = (i: number, j: number) => {
    const [a, b] = tr([i, j])
    const k = key(n, a, b)
    if (corr.has(k)) corr.delete(k)
    else corr.add(k)
  }
  for (const p of pairs) {
    const [i1, j1] = ds[p.a]
    if (p.b === "edge") {
      if ((j1 + 1) / 2 <= (n - j1) / 2) for (let j = j1 - 1; j >= 0; j -= 2) flip(i1, j)
      else for (let j = j1 + 1; j <= n - 1; j += 2) flip(i1, j)
    } else {
      const [i2, j2] = ds[p.b]
      const sj = Math.sign(j2 - j1)
      for (let j = j1 + sj; sj !== 0 && (j - j2) * sj < 0; j += 2 * sj) flip(i1, j)
      const si = Math.sign(i2 - i1)
      for (let i = i1 + si; si !== 0 && (i - i2) * si < 0; i += 2 * si) flip(i, j2)
    }
  }

  // Residual error has no defects; it is logical iff it crosses column 0 (transposed) an odd number of times.
  const residual = xorSets(errs, corr)
  let crossings = 0
  for (let i = 0; i < n; i += 2) {
    const [a, b] = tr([i, 0])
    if (residual.has(key(n, a, b))) crossings++
  }

  // Map pair indices back to the un-transposed defect order (same order, defects() is deterministic).
  return { pairs, correction: corr, logicalFailure: crossings % 2 === 1, exact }
}

/** Sample iid X errors with probability p on every qubit. */
export function sampleErrors(code: Code, p: number, rand = Math.random) {
  const s = new Set<number>()
  for (const [i, j] of code.qubits) if (rand() < p) s.add(key(code.n, i, j))
  return s
}

/* ------------------------------------------------------- two-qubit states */

/** Real 2-qubit state over |00>,|01>,|10>,|11> (qubit 1 is the left bit). */
export type Vec4 = [number, number, number, number]
export type Pauli2 = "Z1" | "X1" | "Z2" | "X2" | "ZZ" | "XX"

function applyPauli(op: Pauli2, v: Vec4): Vec4 {
  const out: Vec4 = [0, 0, 0, 0]
  for (let b = 0; b < 4; b++) {
    const q1 = (b >> 1) & 1
    const q2 = b & 1
    let target = b
    let sign = 1
    if (op === "Z1") sign = q1 ? -1 : 1
    if (op === "Z2") sign = q2 ? -1 : 1
    if (op === "ZZ") sign = q1 ^ q2 ? -1 : 1
    if (op === "X1") target = b ^ 2
    if (op === "X2") target = b ^ 1
    if (op === "XX") target = b ^ 3
    out[target] += sign * v[b]
  }
  return out
}

/** Projective measurement of a Pauli observable. Returns outcome bit (0 = +1 eigenvalue). */
export function measurePauli(op: Pauli2, v: Vec4, rand = Math.random) {
  const pv = applyPauli(op, v)
  const expect = v.reduce((s, a, k) => s + a * pv[k], 0)
  const p0 = Math.min(1, Math.max(0, (1 + expect) / 2))
  const bit = rand() < p0 ? 0 : 1
  const sgn = bit === 0 ? 1 : -1
  const nv = v.map((a, k) => (a + sgn * pv[k]) / 2) as Vec4
  const norm = Math.hypot(...nv) || 1
  return { bit, p0, state: nv.map((a) => a / norm) as Vec4 }
}

const R = Math.SQRT1_2
export const BELL: { label: string; vec: Vec4 }[] = [
  { label: "\\Phi^+", vec: [R, 0, 0, R] },
  { label: "\\Phi^-", vec: [R, 0, 0, -R] },
  { label: "\\Psi^+", vec: [0, R, R, 0] },
  { label: "\\Psi^-", vec: [0, R, -R, 0] },
]

export function bellAmplitudes(v: Vec4) {
  return BELL.map((b) => b.vec.reduce((s, a, k) => s + a * v[k], 0))
}
