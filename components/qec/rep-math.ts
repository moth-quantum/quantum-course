function binom(n: number, k: number) {
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
  return r
}

/** Probability that majority vote over d copies fails, each flipped independently with probability p. */
export function majorityFailure(p: number, d: number) {
  let total = 0
  for (let k = Math.floor(d / 2) + 1; k <= d; k++) total += binom(d, k) * p ** k * (1 - p) ** (d - k)
  return total
}
