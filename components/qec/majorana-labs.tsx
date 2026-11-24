"use client"

import { useMemo, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { ChipToggle } from "@/components/lecture/kit"
import { Tex } from "@/components/math"
import { BraidExperiment, getLattice, linkingRun } from "./majorana-engine"
import { MAJ_COLOR, MajoranaLatticeView } from "./majorana-lattice"

const randSeed = () => (Math.random() * 2 ** 31) >>> 0
const btn = "rounded-lg border border-border px-3 py-1.5 text-sm transition-colors hover:border-primary disabled:opacity-40"
const btnPrimary = "rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"

function parityText(v: number) {
  return v === 1 ? "+1" : v === -1 ? "−1" : "superposition"
}
function parityTone(v: number) {
  return v === 1 ? "text-emerald" : v === -1 ? "text-amber" : "text-muted-foreground"
}

// ------------------------------------------------------------------ braiding on the lattice

const BRAID_LATTICE = "star 6x4"
const OUTCOMES = ["++", "+−", "−+", "−−"] as const

export function BraidLab({ showShots = true }: { showShots?: boolean }) {
  const lat = useMemo(() => getLattice(BRAID_LATTICE), [])
  const expRef = useRef<BraidExperiment | null>(null)
  if (!expRef.current) expRef.current = new BraidExperiment(lat, 3)
  const [, setV] = useState(0)
  const [readout, setReadout] = useState<{ A: number; B: number } | null>(null)
  const exp = expRef.current

  const exchange = () => {
    exp.exchange()
    setV((v) => v + 1)
  }
  const measure = () => {
    const A = exp.code.tab.measure(exp.piA)
    const B = exp.code.tab.measure(exp.piB)
    setReadout({ A, B })
  }
  const reset = () => {
    expRef.current = new BraidExperiment(lat, randSeed())
    setReadout(null)
    setV((v) => v + 1)
  }
  const p = exp.parities()

  return (
    <div className="space-y-5">
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_280px]">
        <MajoranaLatticeView
          code={exp.code}
          ring={[exp.a2, exp.b1]}
          labels={[
            { q: exp.a1, text: "1" },
            { q: exp.a2, text: "2" },
            { q: exp.b1, text: "3" },
            { q: exp.b2, text: "4" },
          ]}
          label="Two Majorana pairs on a star lattice; the inner two are exchanged"
        />
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Pair A is Majoranas 1 and 2, pair B is 3 and 4. Each exchange swaps 2 and 3 by three rounds of teleportation,
            using only link measurements.
          </p>
          <dl className="grid grid-cols-2 gap-2 text-center">
            {[
              { k: "π_A", v: p.A },
              { k: "π_B", v: p.B },
            ].map((s) => (
              <div key={s.k} className="rounded-lg border border-border bg-secondary/30 px-2 py-2">
                <dt className="text-xs text-muted-foreground">
                  <Tex>{s.k.replace("_", "_{") + "}"}</Tex>
                </dt>
                <dd className={cn("font-mono text-base", parityTone(s.v))}>{parityText(s.v)}</dd>
              </div>
            ))}
            <div className="rounded-lg border border-border bg-secondary/30 px-2 py-2">
              <dt className="text-xs text-muted-foreground">exchanges</dt>
              <dd className="font-mono text-base">{exp.exchanges}</dd>
            </div>
            <div className="rounded-lg border border-border bg-secondary/30 px-2 py-2">
              <dt className="text-xs text-muted-foreground">link measurements</dt>
              <dd className="font-mono text-base">{exp.measurements}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={exchange} disabled={!!readout} className={btnPrimary}>
              Exchange 2 ↔ 3
            </button>
            <button type="button" onClick={measure} disabled={!!readout} className={btn}>
              Fuse both pairs
            </button>
            <button type="button" onClick={reset} className={btn}>
              New run
            </button>
          </div>
          <p className="min-h-10 text-sm" aria-live="polite">
            {readout ? (
              <>
                Fusion outcomes: pair A <span className={parityTone(readout.A)}>{parityText(readout.A)}</span>, pair B{" "}
                <span className={parityTone(readout.B)}>{parityText(readout.B)}</span>.
              </>
            ) : (
              <span className="text-muted-foreground">
                {exp.exchanges % 2 === 1
                  ? "An odd number of exchanges: both parities are in superposition, but always equal."
                  : exp.exchanges > 0
                    ? `After ${exp.exchanges} exchanges the parities are definite again.`
                    : "Both pairs start with no fermion."}
              </span>
            )}
          </p>
        </div>
      </div>
      {showShots && <BraidShots />}
    </div>
  )
}

function BraidShots() {
  const lat = useMemo(() => getLattice(BRAID_LATTICE), [])
  const [n, setN] = useState("1")
  const [counts, setCounts] = useState<number[] | null>(null)
  const [running, setRunning] = useState(false)
  const SHOTS = 40

  const run = () => {
    const k = Number(n)
    const tally = [0, 0, 0, 0]
    let done = 0
    setRunning(true)
    setCounts(tally.slice())
    const step = () => {
      for (let i = 0; i < 4 && done < SHOTS; i++, done++) {
        const b = new BraidExperiment(lat, randSeed())
        for (let j = 0; j < k; j++) b.exchange()
        const A = b.code.tab.measure(b.piA)
        const B = b.code.tab.measure(b.piB)
        tally[(A === 1 ? 0 : 2) + (B === 1 ? 0 : 1)]++
      }
      setCounts(tally.slice())
      if (done < SHOTS) setTimeout(step, 0)
      else setRunning(false)
    }
    setTimeout(step, 0)
  }
  const total = counts ? counts.reduce((a, b) => a + b, 0) : 0

  return (
    <div className="rounded-xl border border-border bg-card/60 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted-foreground">Exchanges per shot</span>
        <ChipToggle options={["0", "1", "2", "3", "4"].map((v) => ({ value: v, label: v }))} value={n} onChange={setN} />
        <button type="button" onClick={run} disabled={running} className={btnPrimary}>
          {running ? `Running ${total}/${SHOTS}` : `Run ${SHOTS} shots`}
        </button>
      </div>
      <div className="mt-4 grid grid-cols-4 gap-3">
        {OUTCOMES.map((o, i) => {
          const c = counts?.[i] ?? 0
          const frac = total ? c / total : 0
          return (
            <div key={o} className="flex flex-col items-center gap-1.5">
              <div className="flex h-24 w-full items-end rounded-md bg-secondary/40">
                <div className="w-full rounded-md transition-all" style={{ height: `${frac * 100}%`, background: MAJ_COLOR }} />
              </div>
              <span className="font-mono text-sm">
                <Tex>{`(${o[0] === "+" ? "+" : "-"},${o[1] === "+" ? "+" : "-"})`}</Tex>
              </span>
              <span className="font-mono text-xs text-muted-foreground">{counts ? c : "–"}</span>
            </div>
          )
        })}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Fusion outcomes <Tex>{"(\\pi_A, \\pi_B)"}</Tex> over fresh runs. Mixed outcomes never appear: each exchange applies{" "}
        <Tex>{"(1 + i\\pi)/\\sqrt{2}"}</Tex>, which only ever flips both parities together.
      </p>
    </div>
  )
}

// ------------------------------------------------------------------ linking and fusion

export function LinkingLab() {
  const lat = useMemo(() => getLattice("star 6x6"), [])
  const RUNS = 8
  const [res, setRes] = useState<{ linked: number[]; unlinked: number[] } | null>(null)
  const [running, setRunning] = useState(false)

  const run = () => {
    const out = { linked: [0, 0], unlinked: [0, 0] }
    const jobs: boolean[] = []
    for (let i = 0; i < RUNS; i++) jobs.push(false, true)
    setRunning(true)
    setRes({ linked: [0, 0], unlinked: [0, 0] })
    const step = () => {
      const linked = jobs.shift()!
      try {
        const r = linkingRun(lat, randSeed(), linked)
        const fermions = (r.v === -1 ? 1 : 0) + (r.h === -1 ? 1 : 0)
        const bucket = linked ? out.linked : out.unlinked
        bucket[fermions === 2 ? 1 : 0]++
      } catch {
        // a rare seed can leave no free route; just skip it
      }
      setRes({ linked: out.linked.slice(), unlinked: out.unlinked.slice() })
      if (jobs.length) setTimeout(step, 0)
      else setRunning(false)
    }
    setTimeout(step, 0)
  }

  const row = (title: string, desc: string, c: number[] | undefined) => (
    <div className="rounded-xl border border-border bg-card/60 p-4">
      <p className="font-display text-sm font-semibold uppercase tracking-wide text-violet">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg border border-border bg-secondary/30 py-2">
          <dt className="text-xs text-muted-foreground">both vacuum</dt>
          <dd className="font-mono text-lg text-emerald">{c ? c[0] : "–"}</dd>
        </div>
        <div className="rounded-lg border border-border bg-secondary/30 py-2">
          <dt className="text-xs text-muted-foreground">both fermions</dt>
          <dd className="font-mono text-lg text-amber">{c ? c[1] : "–"}</dd>
        </div>
      </dl>
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {row("Unlinked", "Open the vertical pair and close it again, then do the same with the horizontal pair.", res?.unlinked)}
        {row("Linked", "Open the vertical pair, open the horizontal pair through it, then close both.", res?.linked)}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={run} disabled={running} className={btnPrimary}>
          {running ? "Running…" : `Run ${RUNS} of each`}
        </button>
        <span className="text-xs text-muted-foreground">
          Every step is a link measurement on a 216-qubit star lattice, simulated exactly in your browser.
        </span>
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ minimal three-qubit demonstration

type C = [number, number]
type Vec = C[]
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const cadd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]]

/** Apply a Pauli string (qubit 1 is the most significant bit). */
function applyPauli(psi: Vec, ops: string): Vec {
  const n = ops.length
  const out: Vec = psi.map(() => [0, 0])
  psi.forEach((amp, idx) => {
    let j = idx
    let ph: C = [1, 0]
    for (let q = 0; q < n; q++) {
      const bit = (idx >> (n - 1 - q)) & 1
      const P = ops[q]
      if (P === "X" || P === "Y") j ^= 1 << (n - 1 - q)
      if (P === "Z" && bit) ph = cmul(ph, [-1, 0])
      if (P === "Y") ph = cmul(ph, bit ? [0, -1] : [0, 1])
    }
    out[j] = cadd(out[j], cmul(ph, amp))
  })
  return out
}
function project(psi: Vec, ops: string) {
  const P = applyPauli(psi, ops)
  const v = psi.map((a, i) => [(a[0] + P[i][0]) / 2, (a[1] + P[i][1]) / 2] as C)
  const p = v.reduce((s, a) => s + a[0] * a[0] + a[1] * a[1], 0)
  const r = Math.sqrt(p)
  return { psi: v.map((a) => [a[0] / r, a[1] / r] as C), p }
}
function fmt([re, im]: C) {
  const r = (x: number) => (Math.abs(x) < 1e-9 ? 0 : Math.round(x * 1000) / 1000)
  const a = r(re)
  const b = r(im)
  if (!a && !b) return "0"
  if (!b) return `${a}`
  if (!a) return `${b === 1 ? "" : b === -1 ? "−" : b}i`
  return `${a} ${b < 0 ? "−" : "+"} ${Math.abs(b)}i`
}

const STEPS = [
  { ops: "XYI", tex: "X_1 Y_2", name: "D" },
  { ops: "IXX", tex: "X_2 X_3", name: "E" },
  { ops: "IZI", tex: "Z_2", name: "S" },
] as const

export function MinimalBraidLab() {
  const [kA, setKA] = useState("+")
  const [kB, setKB] = useState("+")
  const init = (a = kA, b = kB): Vec => {
    const v: Vec = Array.from({ length: 8 }, () => [0, 0] as C)
    v[((a === "+" ? 0 : 1) << 2) | (b === "+" ? 0 : 1)] = [1, 0]
    return v
  }
  const [psi, setPsi] = useState<Vec>(() => init())
  const [step, setStep] = useState(0)
  const [prob, setProb] = useState(1)
  const [exchanges, setExchanges] = useState(0)

  const restart = (a = kA, b = kB) => {
    setPsi(init(a, b))
    setStep(0)
    setProb(1)
    setExchanges(0)
  }
  const doStep = () => {
    const r = project(psi, STEPS[step].ops)
    setPsi(r.psi)
    setProb((p) => p * r.p)
    if (step === 2) setExchanges((e) => e + 1)
    setStep((s) => (s + 1) % 3)
  }
  const fullExchange = () => {
    let v = psi
    let p = prob
    for (let s = step; s < 3; s++) {
      const r = project(v, STEPS[s].ops)
      v = r.psi
      p *= r.p
    }
    setPsi(v)
    setProb(p)
    setStep(0)
    setExchanges((e) => e + 1)
  }

  const rows: { label: string; idx: number[] }[] = [
    { label: "|{+},{+}\\rangle", idx: [0b000] },
    { label: "|{+},{-}\\rangle", idx: [0b001] },
    { label: "|{-},{+}\\rangle", idx: [0b100] },
    { label: "|{-},{-}\\rangle", idx: [0b101] },
  ]
  const offCode = psi.some((a, i) => (i & 0b010) !== 0 && Math.hypot(a[0], a[1]) > 1e-9)

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-muted-foreground">
            Prepare <Tex>{"k_A"}</Tex>
          </span>
          <ChipToggle
            options={[
              { value: "+", label: "+1" },
              { value: "-", label: "−1" },
            ]}
            value={kA}
            onChange={(v) => {
              setKA(v)
              restart(v, kB)
            }}
          />
          <span className="text-muted-foreground">
            <Tex>{"k_B"}</Tex>
          </span>
          <ChipToggle
            options={[
              { value: "+", label: "+1" },
              { value: "-", label: "−1" },
            ]}
            value={kB}
            onChange={(v) => {
              setKB(v)
              restart(kA, v)
            }}
          />
        </div>
        <ol className="space-y-2">
          {STEPS.map((s, i) => (
            <li
              key={s.name}
              className={cn(
                "flex items-center justify-between rounded-lg border px-3 py-2 text-sm",
                i === step ? "border-primary bg-primary/5" : "border-border",
              )}
            >
              <span>
                {i + 1}. Measure <Tex>{`K_${s.name} \\to ${s.tex}`}</Tex>
              </span>
              <span className="text-xs text-muted-foreground">postselect +1</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={doStep} className={btn}>
            Measure step {step + 1}
          </button>
          <button type="button" onClick={fullExchange} className={btnPrimary}>
            {step === 0 ? "Exchange (R)" : "Finish exchange"}
          </button>
          <button type="button" onClick={() => restart()} className={btn}>
            Reset
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          Postselecting every outcome on +1 succeeds with probability {(prob * 100).toFixed(prob < 0.01 ? 2 : 1)}%. A real
          run would instead correct the −1 outcomes, as in teleportation.
        </p>
      </div>
      <div className="rounded-xl border border-border bg-card/60 p-4">
        <div className="mb-3 flex items-baseline justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Fusion space</p>
          <p className="font-mono text-xs text-muted-foreground">
            {exchanges} exchange{exchanges === 1 ? "" : "s"}
            {step ? ` + ${step}/3` : ""}
          </p>
        </div>
        {offCode ? (
          <p className="text-sm text-muted-foreground">
            Mid-exchange: the background pair is not stabilized right now, so the state has left the code space. Finish the
            exchange.
          </p>
        ) : (
          <ul className="space-y-2">
            {rows.map((r) => {
              const a = psi[r.idx[0]]
              const mag = Math.hypot(a[0], a[1])
              return (
                <li key={r.label} className="flex items-center gap-3">
                  <span className="w-20 shrink-0">
                    <Tex>{r.label}</Tex>
                  </span>
                  <div className="h-2.5 flex-1 rounded-full bg-secondary/50">
                    <div className="h-full rounded-full" style={{ width: `${mag * mag * 100}%`, background: MAJ_COLOR }} />
                  </div>
                  <span className="w-24 text-right font-mono text-sm">{fmt(a)}</span>
                </li>
              )
            })}
          </ul>
        )}
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Qubits 1 and 3 hold the parities <Tex>{"\\pi_A = Z_1"}</Tex> and <Tex>{"\\pi_B = Z_3"}</Tex>, and qubit 2 is the
          background pair <Tex>{"S = Z_2"}</Tex>. The two link measurements entangle them.
        </p>
      </div>
    </div>
  )
}
