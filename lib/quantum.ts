import {
  type Complex,
  c,
  cadd,
  cmul,
  cconj,
  cabs,
  cabs2,
  csub,
  cscale,
  csqrt,
  carg,
  capprox,
} from "./complex"

export type CVec = Complex[]
export type CMat = Complex[][] // row-major, square

// --- vectors -------------------------------------------------------------

// Physics inner product <a|b>: conjugate-linear in the FIRST argument.
export function inner(a: CVec, b: CVec): Complex {
  let sum = c(0, 0)
  for (let i = 0; i < a.length; i++) sum = cadd(sum, cmul(cconj(a[i]), b[i]))
  return sum
}

export function norm(a: CVec): number {
  return Math.sqrt(inner(a, a).re)
}

export function normalize(a: CVec): CVec {
  const n = norm(a)
  if (n === 0) return a.map(() => c(0, 0))
  return a.map((z) => cscale(z, 1 / n))
}

export function vadd(a: CVec, b: CVec): CVec {
  return a.map((z, i) => cadd(z, b[i]))
}

export function vscale(a: CVec, s: Complex): CVec {
  return a.map((z) => cmul(z, s))
}

// outer product |a><b|
export function outer(a: CVec, b: CVec): CMat {
  return a.map((ai) => b.map((bj) => cmul(ai, cconj(bj))))
}

// --- matrices ------------------------------------------------------------

export function matVec(m: CMat, v: CVec): CVec {
  return m.map((row) => row.reduce((acc, mij, j) => cadd(acc, cmul(mij, v[j])), c(0, 0)))
}

export function matMul(a: CMat, b: CMat): CMat {
  const n = a.length
  const p = b[0].length
  const k = b.length
  const out: CMat = Array.from({ length: n }, () => Array.from({ length: p }, () => c(0, 0)))
  for (let i = 0; i < n; i++)
    for (let j = 0; j < p; j++) {
      let s = c(0, 0)
      for (let t = 0; t < k; t++) s = cadd(s, cmul(a[i][t], b[t][j]))
      out[i][j] = s
    }
  return out
}

export function dagger(m: CMat): CMat {
  const n = m.length
  const cols = m[0].length
  const out: CMat = Array.from({ length: cols }, () => Array.from({ length: n }, () => c(0, 0)))
  for (let i = 0; i < n; i++) for (let j = 0; j < cols; j++) out[j][i] = cconj(m[i][j])
  return out
}

export function identity(n: number): CMat {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => c(i === j ? 1 : 0, 0)))
}

// Kronecker (tensor) product of two square matrices.
export function kron(a: CMat, b: CMat): CMat {
  const ra = a.length
  const ca = a[0].length
  const rb = b.length
  const cb = b[0].length
  const out: CMat = Array.from({ length: ra * rb }, () => Array.from({ length: ca * cb }, () => c(0, 0)))
  for (let i = 0; i < ra; i++)
    for (let j = 0; j < ca; j++)
      for (let k = 0; k < rb; k++)
        for (let l = 0; l < cb; l++) out[i * rb + k][j * cb + l] = cmul(a[i][j], b[k][l])
  return out
}

// Kronecker product of two vectors.
export function kronVec(a: CVec, b: CVec): CVec {
  const out: CVec = []
  for (const ai of a) for (const bj of b) out.push(cmul(ai, bj))
  return out
}

export function trace(m: CMat): Complex {
  return m.reduce((acc, row, i) => cadd(acc, row[i]), c(0, 0))
}

export function matEqual(a: CMat, b: CMat, eps = 1e-6): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length; j++) if (!capprox(a[i][j], b[i][j], eps)) return false
  return true
}

export function isHermitian(m: CMat, eps = 1e-6): boolean {
  return matEqual(m, dagger(m), eps)
}

export function isUnitary(m: CMat, eps = 1e-6): boolean {
  return matEqual(matMul(dagger(m), m), identity(m.length), eps)
}

export function isNormal(m: CMat, eps = 1e-6): boolean {
  return matEqual(matMul(m, dagger(m)), matMul(dagger(m), m), eps)
}

// Eigenvalues of a 2x2 complex matrix via the characteristic polynomial.
export function eig2(m: CMat): [Complex, Complex] {
  const [[a, b], [cc, d]] = m
  const tr = cadd(a, d)
  const det = csub(cmul(a, d), cmul(b, cc))
  // disc = tr^2 - 4 det
  const disc = csub(cmul(tr, tr), cscale(det, 4))
  const s = csqrt(disc)
  const l1 = cscale(cadd(tr, s), 0.5)
  const l2 = cscale(csub(tr, s), 0.5)
  return [l1, l2]
}

// Eigenvector of a 2x2 matrix for a given eigenvalue (normalized).
export function eigvec2(m: CMat, lambda: Complex): CVec {
  const [[a, b], [cc, d]] = m
  let v: CVec
  if (cabs(b) > 1e-9) v = [b, csub(lambda, a)]
  else if (cabs(cc) > 1e-9) v = [csub(lambda, d), cc]
  else v = capprox(lambda, a) ? [c(1), c(0)] : [c(0), c(1)]
  return normalize(v)
}

// Eigenpairs (value + orthonormal-ish eigenvector) of a 2x2 matrix.
export function eigen2(m: CMat): { value: Complex; vector: CVec }[] {
  const [l1, l2] = eig2(m)
  return [
    { value: l1, vector: eigvec2(m, l1) },
    { value: l2, vector: eigvec2(m, l2) },
  ]
}

// Spectral function calculus: f(A) = sum_i f(lambda_i) |v_i><v_i| for a normal A.
export function matFuncNormal(m: CMat, f: (z: Complex) => Complex): CMat {
  const pairs = eigen2(m)
  let out: CMat = [
    [c(0), c(0)],
    [c(0), c(0)],
  ]
  for (const { value, vector } of pairs) {
    const P = outer(vector, vector) // |v><v|
    const fv = f(value)
    out = out.map((row, i) => row.map((z, j) => cadd(z, cmul(fv, P[i][j]))))
  }
  return out
}

// Rank of a 2x2 complex matrix (numerical).
export function rank2(m: CMat, eps = 1e-6): number {
  const [[a, b], [cc, d]] = m
  const det = csub(cmul(a, d), cmul(b, cc))
  if (cabs(det) > eps) return 2
  const allZero = m.every((row) => row.every((z) => cabs(z) < eps))
  if (allZero) return 0
  return 1
}

// A basis vector of the kernel when nullity == 1 (else null).
export function nullVector2(m: CMat): CVec | null {
  if (rank2(m) !== 1) return null
  for (const [a, b] of m) {
    if (cabs(a) > 1e-9 || cabs(b) > 1e-9) return normalize([b, cscale(a, -1)])
  }
  return null
}

// --- single-qubit gates --------------------------------------------------

const INV_SQRT2 = 1 / Math.SQRT2

export const GATES: Record<string, { label: string; matrix: CMat; blurb: string }> = {
  I: {
    label: "I",
    blurb: "Identity — does nothing.",
    matrix: [
      [c(1), c(0)],
      [c(0), c(1)],
    ],
  },
  X: {
    label: "X",
    blurb: "Pauli-X (NOT) — swaps |0> and |1>.",
    matrix: [
      [c(0), c(1)],
      [c(1), c(0)],
    ],
  },
  Y: {
    label: "Y",
    blurb: "Pauli-Y — bit + phase flip.",
    matrix: [
      [c(0), c(0, -1)],
      [c(0, 1), c(0)],
    ],
  },
  Z: {
    label: "Z",
    blurb: "Pauli-Z — phase flip on |1>.",
    matrix: [
      [c(1), c(0)],
      [c(0), c(-1)],
    ],
  },
  H: {
    label: "H",
    blurb: "Hadamard — creates superposition.",
    matrix: [
      [c(INV_SQRT2), c(INV_SQRT2)],
      [c(INV_SQRT2), c(-INV_SQRT2)],
    ],
  },
  S: {
    label: "S",
    blurb: "Phase gate — quarter turn about z.",
    matrix: [
      [c(1), c(0)],
      [c(0), c(0, 1)],
    ],
  },
  T: {
    label: "T",
    blurb: "T gate — eighth turn about z.",
    matrix: [
      [c(1), c(0)],
      [c(0), c(INV_SQRT2, INV_SQRT2)],
    ],
  },
}

// --- Bloch sphere --------------------------------------------------------

export type Bloch = { x: number; y: number; z: number; theta: number; phi: number }

// Map a normalized single-qubit state a|0> + b|1> to a Bloch vector.
export function stateToBloch(alpha: Complex, beta: Complex): Bloch {
  const v = normalize([alpha, beta])
  const [a, b] = v
  // remove global phase so alpha is real & non-negative
  const gp = carg(a)
  const a2 = { re: cabs(a), im: 0 }
  const b2 = { re: b.re * Math.cos(-gp) - b.im * Math.sin(-gp), im: b.re * Math.sin(-gp) + b.im * Math.cos(-gp) }
  const theta = 2 * Math.acos(Math.min(1, Math.max(-1, a2.re)))
  const phi = carg(b2)
  return {
    x: Math.sin(theta) * Math.cos(phi),
    y: Math.sin(theta) * Math.sin(phi),
    z: Math.cos(theta),
    theta,
    phi,
  }
}

export { cabs, cabs2 }
