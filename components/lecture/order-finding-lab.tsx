"use client"

import { useMemo, useState } from "react"
import { ChipToggle, Panel, Stat, Verdict } from "./kit"
import { Tex } from "@/components/math"
import { cn } from "@/lib/utils"

const MODULI = [15, 21, 33, 35]
const CHART_W = 640
const CHART_H = 120

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b]
  return a
}

function modpow(base: number, exp: number, mod: number): number {
  let result = 1
  let b = base % mod
  let e = exp
  while (e > 0) {
    if (e & 1) result = (result * b) % mod
    b = (b * b) % mod
    e >>= 1
  }
  return result
}

function order(x: number, N: number): number {
  let r = 1
  let v = x % N
  while (v !== 1) {
    v = (v * x) % N
    r++
  }
  return r
}

type Convergent = { a: number; h: number; k: number }

function convergents(p: number, q: number): Convergent[] {
  const out: Convergent[] = []
  let [h2, h1, k2, k1] = [0, 1, 1, 0]
  while (q !== 0) {
    const a = Math.floor(p / q)
    ;[p, q] = [q, p - a * q]
    const h = a * h1 + h2
    const k = a * k1 + k2
    out.push({ a, h, k })
    ;[h2, h1, k2, k1] = [h1, h, k1, k]
  }
  return out
}

/** Probability of reading m when phase estimation runs on |1⟩ = r^{-1/2} Σ_s |u_s⟩. */
function outcomeDistribution(r: number, t: number): Float64Array {
  const M = 2 ** t
  const p = new Float64Array(M)
  for (let m = 0; m < M; m++) {
    let total = 0
    for (let s = 0; s < r; s++) {
      const delta = s / r - m / M
      const sinD = Math.sin(Math.PI * delta)
      total += Math.abs(sinD) < 1e-12 ? 1 : (Math.sin(Math.PI * M * delta) / (M * sinD)) ** 2
    }
    p[m] = total / r
  }
  return p
}

export function OrderFindingLab() {
  const [N, setN] = useState(21)
  const units = useMemo(() => Array.from({ length: N - 2 }, (_, i) => i + 2).filter((x) => gcd(x, N) === 1), [N])
  const [xRaw, setX] = useState(2)
  const x = units.includes(xRaw) ? xRaw : units[0]

  const L = Math.ceil(Math.log2(N))
  const t = 2 * L + 1
  const M = 2 ** t
  const r = order(x, N)

  const dist = useMemo(() => outcomeDistribution(r, t), [r, t])
  const peaks = useMemo(() => Array.from({ length: r }, (_, s) => ({ s, m: Math.round((M * s) / r) % M })), [r, M])

  const [mRaw, setM] = useState(341)
  const m = Math.min(Math.max(0, mRaw), M - 1)

  const bins = useMemo(() => {
    const perBin = M / CHART_W
    const out: { m: number; p: number }[] = []
    for (let b = 0; b < CHART_W; b++) {
      let best = { m: Math.floor(b * perBin), p: 0 }
      for (let j = Math.floor(b * perBin); j < Math.floor((b + 1) * perBin); j++) if (dist[j] > best.p) best = { m: j, p: dist[j] }
      out.push(best)
    }
    return out
  }, [dist, M])
  const pMax = useMemo(() => Math.max(...bins.map((b) => b.p)), [bins])

  const sample = () => {
    let u = Math.random()
    for (let j = 0; j < M; j++) {
      u -= dist[j]
      if (u <= 0) return setM(j)
    }
    setM(M - 1)
  }

  const cf = useMemo(() => convergents(m, M), [m, M])
  const candidate = [...cf].reverse().find((c) => c.k < N) ?? cf[0]
  const rPrime = candidate.k
  const checkOk = modpow(x, rPrime, N) === 1
  const even = rPrime % 2 === 0
  const y = even ? modpow(x, rPrime / 2, N) : null
  const minusOne = y === N - 1
  const factors = checkOk && even && !minusOne && y !== null ? [gcd(y - 1, N), gcd(y + 1, N)] : null

  const selectN = (v: number) => {
    setN(v)
    const nextUnits = Array.from({ length: v - 2 }, (_, i) => i + 2).filter((u) => gcd(u, v) === 1)
    const nextX = nextUnits.includes(x) ? x : nextUnits[0]
    const nextT = 2 * Math.ceil(Math.log2(v)) + 1
    setM(Math.round(2 ** nextT / order(nextX, v)))
  }
  const selectX = (v: number) => {
    setX(v)
    setM(Math.round(M / order(v, N)) % M)
  }

  const markerX = ((m + 0.5) / M) * CHART_W

  return (
    <Panel className="p-4 sm:p-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              <Tex>{"N"}</Tex>
            </span>
            <ChipToggle
              options={MODULI.map((v) => ({ value: String(v), label: String(v) }))}
              value={String(N)}
              onChange={(v) => selectN(Number(v))}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">
              base <Tex>{"x"}</Tex>
            </span>
            <ChipToggle
              options={units.map((v) => ({ value: String(v), label: String(v) }))}
              value={String(x)}
              onChange={(v) => selectX(Number(v))}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label={<span className="normal-case"><Tex>{"L=\\lceil\\log_2N\\rceil"}</Tex></span>} value={L} />
          <Stat label={<span className="normal-case"><Tex>{"t=2L+1"}</Tex></span>} value={`${t}  (2^t = ${M})`} />
          <Stat label="true order r" value={r} tone="accent" />
          <Stat label="measured m" value={m} />
        </div>

        <div>
          <svg
            viewBox={`0 0 ${CHART_W} ${CHART_H + 18}`}
            className="w-full rounded-lg border border-border bg-secondary/20"
            role="img"
            aria-label={`Outcome distribution of the counting register for N = ${N}, x = ${x}: ${r} peaks near multiples of ${M}/${r}. Selected outcome ${m}.`}
          >
            {bins.map((b, i) =>
              b.p > pMax * 0.002 ? (
                <rect
                  key={i}
                  x={i}
                  y={CHART_H - (b.p / pMax) * (CHART_H - 6)}
                  width={1}
                  height={(b.p / pMax) * (CHART_H - 6)}
                  fill="var(--rose)"
                  opacity={0.8}
                  onClick={() => setM(b.m)}
                  className="cursor-pointer"
                />
              ) : null,
            )}
            <line x1={0} y1={CHART_H} x2={CHART_W} y2={CHART_H} stroke="var(--border)" />
            <line x1={markerX} y1={0} x2={markerX} y2={CHART_H} stroke="var(--foreground)" strokeDasharray="3 3" strokeOpacity={0.7} />
            <text x={2} y={CHART_H + 14} fontSize={11} fill="var(--muted-foreground)" fontFamily="var(--font-mono)">
              0
            </text>
            <text x={CHART_W - 2} y={CHART_H + 14} fontSize={11} fill="var(--muted-foreground)" textAnchor="end" fontFamily="var(--font-mono)">
              {M - 1}
            </text>
          </svg>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={sample}
              className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Run once and measure
            </button>
            <span className="text-xs text-muted-foreground">or pick a peak:</span>
            {peaks.map(({ s, m: pm }) => (
              <button
                key={s}
                type="button"
                onClick={() => setM(pm)}
                className={cn(
                  "rounded-md border border-border px-2 py-1 font-mono text-xs transition-colors",
                  pm === m ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                s={s} → {pm}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Outcomes of the counting register after <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex>, with the work register started in{" "}
            <Tex>{"|1\\rangle"}</Tex>. There are <Tex>{"r"}</Tex> peaks, one per <Tex>{"s"}</Tex>, each holding probability{" "}
            <Tex>{"1/r"}</Tex> in total. Click the chart or a chip to choose the measured integer.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Continued fraction expansion of the measured phase</caption>
              <thead className="bg-secondary/30 text-muted-foreground">
                <tr>
                  <th className="px-3 py-1.5 font-medium">i</th>
                  <th className="px-3 py-1.5 font-medium">
                    <Tex>{"a_i"}</Tex>
                  </th>
                  <th className="px-3 py-1.5 font-medium">
                    <Tex>{"h_i/k_i"}</Tex>
                  </th>
                  <th className="px-3 py-1.5 font-medium">value</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {cf.map((c, i) => (
                  <tr
                    key={i}
                    className={cn("border-t border-border", c === candidate && "bg-[color-mix(in_oklch,var(--rose)_12%,transparent)]")}
                  >
                    <td className="px-3 py-1.5 text-muted-foreground">{i}</td>
                    <td className="px-3 py-1.5">{c.a}</td>
                    <td className={cn("px-3 py-1.5", c.k >= N && "text-muted-foreground")}>
                      {c.h}/{c.k}
                    </td>
                    <td className="px-3 py-1.5 text-muted-foreground">{(c.h / c.k).toFixed(6)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-border px-3 py-2 text-xs leading-relaxed text-muted-foreground">
              <Tex>{`\\varphi=${m}/${M}=${(m / M).toFixed(6)}`}</Tex>. Keep the last convergent with denominator below{" "}
              <Tex>{`N=${N}`}</Tex>.
            </p>
          </div>

          <div className="flex flex-col gap-3 text-sm leading-relaxed">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                Candidate <Tex>{`r'=${rPrime}`}</Tex>. Check <Tex>{`${x}^{${rPrime}}\\bmod ${N}=${modpow(x, rPrime, N)}`}</Tex>
              </span>
              <Verdict ok={checkOk}>{checkOk ? "passes" : "fails"}</Verdict>
            </div>
            {!checkOk && (
              <p className="text-muted-foreground">
                {m === 0 || rPrime === 1
                  ? "This outcome came from s = 0, or is too far from any peak: it carries no information. Run again with the same x."
                  : `r' = ${rPrime} is a proper divisor of r, which happens when s and r share a factor. Run again with the same x.`}
              </p>
            )}
            {checkOk && !even && (
              <p className="text-muted-foreground">
                The order is odd, so there is no <Tex>{"x^{r/2}"}</Tex>. The base is unlucky: draw a new <Tex>{"x"}</Tex>.
              </p>
            )}
            {checkOk && even && y !== null && (
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  <Tex>{`y=${x}^{${rPrime / 2}}\\bmod ${N}=${y}`}</Tex>
                </span>
                <Verdict ok={!minusOne}>{minusOne ? "y = N − 1" : "y ≠ N − 1"}</Verdict>
              </div>
            )}
            {minusOne && (
              <p className="text-muted-foreground">
                <Tex>{"x^{r/2}\\equiv-1"}</Tex>: the excluded case of Theorem 7.6. The base is unlucky: draw a new{" "}
                <Tex>{"x"}</Tex>.
              </p>
            )}
            {factors && y !== null && (
              <Panel className="px-3 py-2">
                <Tex>{`\\gcd(${y - 1},${N})=${factors[0]},\\quad\\gcd(${y + 1},${N})=${factors[1]}`}</Tex>
                <div className="mt-1 font-mono text-emerald">
                  {N} = {Math.min(...factors.filter((f) => f > 1 && f < N))} × {N / Math.min(...factors.filter((f) => f > 1 && f < N))}
                </div>
              </Panel>
            )}
          </div>
        </div>
      </div>
    </Panel>
  )
}
