export type ErrorEdge = { x0: number; y0: number; x1: number; y1: number }

export type DecodokuSettings = { d: number; k: number; p: number; nonabelian: boolean }

export type Puzzle = {
  size: number
  k: number
  errors: ErrorEdge[]
  /** Charge per cell, indexed [x][y]. Boundary columns are zeroed after their parity is recorded. */
  syndrome: number[][]
  /** Parity (mod k) of the charge the errors deposited on the left and right boundaries. */
  boundaryErrors: [number, number]
}

const randInt = (n: number) => Math.floor(Math.random() * n)

function poisson(lambda: number) {
  const L = Math.exp(-lambda)
  let k = 0
  let p = 1
  do {
    k++
    p *= Math.random()
  } while (p > L)
  return k - 1
}

export const mod = (a: number, k: number) => ((a % k) + k) % k

export const isBoundary = (x: number, size: number) => x === 0 || x === size - 1

export function generatePuzzle({ d, k, p }: DecodokuSettings): Puzzle {
  const size = d + 1
  const syndrome = Array.from({ length: size }, () => Array<number>(size).fill(0))
  const errors: ErrorEdge[] = []

  const errorNum = poisson(p * 2 * size * size)
  for (let i = 0; i < errorNum; i++) {
    const x0 = randInt(size)
    const y0 = randInt(size)
    let x1 = x0
    let y1 = y0
    if (Math.random() < 0.5) {
      const dx = [x0 > 0 ? -1 : null, x0 < size - 1 ? 1 : null].filter((v): v is number => v !== null)
      x1 = x0 + dx[randInt(dx.length)]
    } else {
      const dy = [y0 > 0 ? -1 : null, y0 < size - 1 ? 1 : null].filter((v): v is number => v !== null)
      y1 = y0 + dy[randInt(dy.length)]
    }
    if (isBoundary(x0, size) && isBoundary(x1, size)) continue
    const e = 1 + randInt(k - 1)
    syndrome[x0][y0] += e
    syndrome[x1][y1] += k - e
    errors.push({ x0, y0, x1, y1 })
  }

  const boundaryErrors: [number, number] = [0, 0]
  ;[0, size - 1].forEach((x, side) => {
    for (let y = 0; y < size; y++) {
      boundaryErrors[side] += syndrome[x][y]
      syndrome[x][y] = 0
    }
    boundaryErrors[side] = mod(boundaryErrors[side], k)
  })

  return { size, k, errors, syndrome, boundaryErrors }
}

export function bulkCharge(syndrome: number[][], k: number) {
  const size = syndrome.length
  let total = 0
  for (let x = 1; x < size - 1; x++) for (let y = 0; y < size; y++) total += mod(syndrome[x][y], k) ? 1 : 0
  return total
}

export function boundaryParity(syndrome: number[][], k: number, side: 0 | 1) {
  const x = side === 0 ? 0 : syndrome.length - 1
  return mod(
    syndrome[x].reduce((a, b) => a + b, 0),
    k,
  )
}

export function chargeLabel(value: number, k: number, nonabelian: boolean) {
  const v = mod(value, k)
  if (v === 0 || k === 2) return ""
  if (nonabelian) return v * 2 === k ? "Λ" : "Φ"
  return String(v)
}
