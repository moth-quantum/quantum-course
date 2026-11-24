/**
 * Exact minimum-weight perfect matching by bitmask DP. Each node can pair with
 * another node (weight w(i,j)) or, if boundary weights are given, with the boundary.
 * Fine for the handful of nodes these demos produce.
 */
export function minWeightMatching(
  n: number,
  w: (i: number, j: number) => number,
  boundary?: (i: number) => number,
): { pairs: [number, number | null][]; weight: number } | null {
  if (n === 0) return { pairs: [], weight: 0 }
  if (n > 18) return null
  const full = (1 << n) - 1
  const memo = new Float64Array(1 << n).fill(Number.NaN)
  const choice = new Int32Array(1 << n).fill(-2)
  const solve = (mask: number): number => {
    if (mask === full) return 0
    if (!Number.isNaN(memo[mask])) return memo[mask]
    let i = 0
    while (mask & (1 << i)) i++
    let best = Number.POSITIVE_INFINITY
    let pick = -2
    if (boundary) {
      const c = boundary(i) + solve(mask | (1 << i))
      if (c < best) {
        best = c
        pick = -1
      }
    }
    for (let j = i + 1; j < n; j++) {
      if (mask & (1 << j)) continue
      const wij = w(i, j)
      if (!Number.isFinite(wij)) continue
      const c = wij + solve(mask | (1 << i) | (1 << j))
      if (c < best) {
        best = c
        pick = j
      }
    }
    memo[mask] = best
    choice[mask] = pick
    return best
  }
  const weight = solve(0)
  if (!Number.isFinite(weight)) return null
  const pairs: [number, number | null][] = []
  let mask = 0
  while (mask !== full) {
    let i = 0
    while (mask & (1 << i)) i++
    const j = choice[mask]
    if (j === -1) {
      pairs.push([i, null])
      mask |= 1 << i
    } else {
      pairs.push([i, j])
      mask |= (1 << i) | (1 << j)
    }
  }
  return { pairs, weight }
}
