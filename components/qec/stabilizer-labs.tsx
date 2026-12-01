"use client"

import type React from "react"
import { useState } from "react"
import { Panel, ChipToggle, Stat, Verdict } from "@/components/lecture/kit"
import { Tex } from "@/components/math"
import { cn } from "@/lib/utils"

type P = "I" | "X" | "Y" | "Z"
const CYCLE: P[] = ["I", "X", "Y", "Z"]
const next = (p: P): P => CYCLE[(CYCLE.indexOf(p) + 1) % 4]

/** Two Pauli strings anticommute iff they disagree (both non-identity) on an odd number of qubits. */
function clashes(a: P[], b: P[]) {
  return a.reduce((n, p, i) => (p !== "I" && b[i] !== "I" && p !== b[i] ? n + 1 : n), 0)
}

function Btn({
  children,
  onClick,
  tone = "default",
  disabled,
}: {
  children: React.ReactNode
  onClick: () => void
  tone?: "default" | "primary"
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "rounded-md border px-3 py-1.5 font-mono text-sm transition-colors disabled:opacity-50",
        tone === "primary"
          ? "border-primary bg-primary text-primary-foreground hover:opacity-90"
          : "border-border bg-secondary/40 text-foreground hover:bg-secondary",
      )}
    >
      {children}
    </button>
  )
}

const PAULI_COLOR: Record<P, string> = {
  I: "var(--muted-foreground)",
  X: "var(--cyan)",
  Y: "var(--amber)",
  Z: "var(--violet)",
}

function PauliRow({
  label,
  value,
  onChange,
  highlight,
}: {
  label: React.ReactNode
  value: P[]
  onChange: (v: P[]) => void
  highlight?: boolean[]
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-10 shrink-0 text-right text-sm text-muted-foreground">{label}</span>
      <div className="flex gap-1.5">
        {value.map((p, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Qubit ${i + 1}: ${p}. Click to change.`}
            onClick={() => onChange(value.map((q, j) => (j === i ? next(q) : q)))}
            className={cn(
              "grid h-11 w-11 place-items-center rounded-lg border font-mono text-lg font-bold transition-colors hover:bg-secondary",
              highlight?.[i] ? "border-rose bg-[color-mix(in_oklch,var(--rose)_12%,transparent)]" : "border-border bg-card",
            )}
            style={{ color: PAULI_COLOR[p] }}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ============================================================ Commutation checker */

const COMMUTE_PRESETS: { label: string; a: P[]; b: P[] }[] = [
  { label: "X₁ vs Z₁", a: ["X", "I", "I", "I"], b: ["Z", "I", "I", "I"] },
  { label: "X₁ vs Z₂", a: ["X", "I", "I", "I"], b: ["I", "Z", "I", "I"] },
  { label: "XX vs ZZ", a: ["X", "X", "I", "I"], b: ["Z", "Z", "I", "I"] },
  { label: "XXXX vs ZZZZ", a: ["X", "X", "X", "X"], b: ["Z", "Z", "Z", "Z"] },
  { label: "XXXX vs Z₄", a: ["X", "X", "X", "X"], b: ["I", "I", "I", "Z"] },
]

/** Build two Pauli strings and count where they clash: an odd count means they anticommute. */
export function PauliCommuteLab() {
  const [a, setA] = useState<P[]>(COMMUTE_PRESETS[2].a)
  const [b, setB] = useState<P[]>(COMMUTE_PRESETS[2].b)
  const hl = a.map((p, i) => p !== "I" && b[i] !== "I" && p !== b[i])
  const n = clashes(a, b)
  const commute = n % 2 === 0
  return (
    <Panel className="space-y-4 p-5">
      <div className="flex flex-wrap gap-1.5">
        {COMMUTE_PRESETS.map((p) => (
          <Btn
            key={p.label}
            onClick={() => {
              setA(p.a)
              setB(p.b)
            }}
          >
            {p.label}
          </Btn>
        ))}
      </div>
      <div className="space-y-2">
        <PauliRow label={<Tex>{"M"}</Tex>} value={a} onChange={setA} highlight={hl} />
        <PauliRow label={<Tex>{"N"}</Tex>} value={b} onChange={setB} highlight={hl} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Stat label="Anticommuting positions" value={n} tone={commute ? "good" : "bad"} />
        <Stat label={<Tex>{"MN = \\pm NM"}</Tex>} value={<Tex>{commute ? "+" : "-"}</Tex>} />
        <Verdict ok={commute}>{commute ? "Commute" : "Anticommute"}</Verdict>
      </div>
      <p className="text-sm text-muted-foreground">
        Click a cell to cycle <span className="font-mono">I → X → Y → Z</span>. Each highlighted qubit contributes a factor of{" "}
        <Tex>{"-1"}</Tex>.
      </p>
    </Panel>
  )
}

/* ============================================================ Pauli basis labels */

const REP_STABS: { tex: string; op: P[] }[] = [
  { tex: "S_1 = Z_1Z_2", op: ["Z", "Z", "I"] },
  { tex: "S_2 = Z_2Z_3", op: ["I", "Z", "Z"] },
]
const REP_ZL: P[] = ["Z", "Z", "Z"]
const REP_XL: P[] = ["X", "X", "X"]

/**
 * Apply a Pauli string to |+1,+1,z⟩ of the 3-qubit repetition code and read off the new labels:
 * each label flips exactly when the Pauli anticommutes with the corresponding operator.
 */
export function PauliBasisLab() {
  const [err, setErr] = useState<P[]>(["X", "I", "I"])
  const s = REP_STABS.map((st) => (clashes(err, st.op) % 2 ? -1 : 1))
  const z = clashes(err, REP_ZL) % 2 ? -1 : 1
  const xFlip = clashes(err, REP_XL) % 2 === 1
  const trivial = s.every((v) => v === 1)
  const logical = trivial && (z === -1 || xFlip)
  const sign = (v: number) => (v > 0 ? "+1" : "-1")

  let verdict: { ok: boolean; text: string }
  if (!trivial) verdict = { ok: true, text: "Detected: the syndrome is non-trivial" }
  else if (logical) verdict = { ok: false, text: "Logical error: invisible to the syndrome" }
  else verdict = { ok: true, text: "No effect on the encoded state" }

  return (
    <Panel className="space-y-4 p-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-muted-foreground">
        {REP_STABS.map((st) => (
          <Tex key={st.tex}>{st.tex}</Tex>
        ))}
        <Tex>{"Z_L = Z_1Z_2Z_3"}</Tex>
        <Tex>{"X_L = X_1X_2X_3"}</Tex>
      </div>
      <PauliRow label={<Tex>{"\\Pi"}</Tex>} value={err} onChange={setErr} />
      <div className="rounded-lg border border-border bg-secondary/30 p-4 text-center">
        <Tex>{`\\Pi\\,|s_1,s_2,z_L\\rangle = \\Pi\\,|{+1},{+1},{+1}\\rangle \\;\\to\\; |${sign(s[0])},${sign(s[1])},${sign(z)}\\rangle`}</Tex>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Stat label={<Tex>{"s_1"}</Tex>} value={sign(s[0])} tone={s[0] > 0 ? "default" : "bad"} />
        <Stat label={<Tex>{"s_2"}</Tex>} value={sign(s[1])} tone={s[1] > 0 ? "default" : "bad"} />
        <Stat label={<Tex>{"z_L"}</Tex>} value={sign(z)} tone={z > 0 ? "default" : "bad"} />
        <Stat label={<Tex>{"\\text{flips } X_L"}</Tex>} value={xFlip ? "yes" : "no"} tone={xFlip ? "bad" : "default"} />
      </div>
      <Verdict ok={verdict.ok}>{verdict.text}</Verdict>
    </Panel>
  )
}

/* ============================================================ Ancilla measurement */

const BITS = Array.from({ length: 16 }, (_, i) => i.toString(2).padStart(4, "0"))
const parity = (s: string) => [...s].filter((c) => c === "1").length % 2

const ANCILLA_PRESETS: { label: string; set: string[] }[] = [
  { label: "Ex 1", set: ["0000"] },
  { label: "Ex 2", set: ["1000"] },
  { label: "Ex 3", set: ["1100"] },
  { label: "Ex 4", set: ["0000", "1111", "0001", "1000"] },
  { label: "Slide 8", set: ["0000", "0101", "0011"] },
]

/**
 * Pick computational (or X) basis states to put in an equal superposition, entangle with an ancilla via four CNOTs,
 * then measure the ancilla. The surviving branch keeps its superposition.
 */
export function AncillaMeasureLab() {
  const [type, setType] = useState<"A" | "B">("A")
  const [set, setSet] = useState<string[]>(ANCILLA_PRESETS[3].set)
  const [outcome, setOutcome] = useState<number | null>(null)

  const sym = (s: string) => (type === "A" ? s : s.replace(/0/g, "+").replace(/1/g, "-"))
  const ket = (s: string) => (type === "A" ? `|${s}\\rangle` : `|${[...sym(s)].map((c) => `{${c}}`).join("")}\\rangle`)
  const anc = (b: number) => (type === "A" ? `|${b}\\rangle_a` : `|${b ? "-" : "+"}\\rangle_a`)

  const groups = [0, 1].map((p) => set.filter((s) => parity(s) === p))
  const prob = (p: number) => (set.length ? groups[p].length / set.length : 0)

  const toggleState = (s: string) => {
    setOutcome(null)
    setSet((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s].sort()))
  }
  const measure = () => {
    if (!set.length) return
    const r = Math.random() < prob(0) ? 0 : 1
    setOutcome(r)
    setSet(groups[r])
  }
  const branch = (p: number) =>
    groups[p].length ? `\\big(${groups[p].map(ket).join(" + ")}\\big)\\,${anc(p)}` : `0\\cdot${anc(p)}`

  return (
    <Panel className="space-y-4 p-5">
      <div className="flex flex-wrap items-center gap-3">
        <ChipToggle
          options={[
            { value: "A", label: "A = ZZZZ" },
            { value: "B", label: "B = XXXX" },
          ]}
          value={type}
          onChange={(v) => {
            setType(v as "A" | "B")
            setOutcome(null)
          }}
        />
        <div className="flex flex-wrap gap-1.5">
          {ANCILLA_PRESETS.map((p) => (
            <Btn
              key={p.label}
              onClick={() => {
                setSet(p.set)
                setOutcome(null)
              }}
            >
              {p.label}
            </Btn>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm text-muted-foreground">
          Basis states in the superposition (equal amplitudes). Cyan: even, so <Tex>{type === "A" ? "A" : "B"}</Tex>{" "}
          <Tex>{"= +1"}</Tex>. Rose: odd, so <Tex>{"-1"}</Tex>.
        </p>
        <div className="grid grid-cols-8 gap-1">
          {BITS.map((s) => {
            const on = set.includes(s)
            const odd = parity(s) === 1
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => toggleState(s)}
                className={cn(
                  "rounded-md border px-1 py-1.5 font-mono text-xs transition-colors",
                  on
                    ? odd
                      ? "border-rose bg-[color-mix(in_oklch,var(--rose)_16%,transparent)] text-rose"
                      : "border-cyan bg-[color-mix(in_oklch,var(--cyan)_16%,transparent)] text-cyan"
                    : "border-border text-muted-foreground hover:bg-secondary",
                )}
              >
                {sym(s)}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-2 rounded-lg border border-border bg-secondary/30 p-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">After the four CNOTs (unnormalised)</p>
        <div className="overflow-x-auto text-sm">
          <Tex>{`${branch(0)} \\;+\\; ${branch(1)}`}</Tex>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Stat label={<Tex>{`P(${type === "A" ? "0" : "+"})`}</Tex>} value={prob(0).toFixed(2)} tone="accent" />
        <Stat label={<Tex>{`P(${type === "A" ? "1" : "-"})`}</Tex>} value={prob(1).toFixed(2)} />
        <Btn tone="primary" onClick={measure} disabled={!set.length || prob(0) === 1 || prob(1) === 1}>
          Measure ancilla
        </Btn>
        {outcome !== null && (
          <Verdict ok>
            {`Ancilla ${type === "A" ? outcome : outcome ? "−" : "+"}: ${type} = ${outcome ? "−1" : "+1"}, superposition of ${set.length} state${set.length === 1 ? "" : "s"} kept`}
          </Verdict>
        )}
      </div>
    </Panel>
  )
}

/* ============================================================ Projector construction */

type V4 = [number, number, number, number]
const h = 0.5
const START: { label: string; tex: string; v: V4 }[] = [
  { label: "00", tex: "|00\\rangle", v: [1, 0, 0, 0] },
  { label: "01", tex: "|01\\rangle", v: [0, 1, 0, 0] },
  { label: "11", tex: "|11\\rangle", v: [0, 0, 0, 1] },
  { label: "++", tex: "|{+}{+}\\rangle", v: [h, h, h, h] },
  { label: "--", tex: "|{-}{-}\\rangle", v: [h, -h, -h, h] },
  { label: "+-", tex: "|{+}{-}\\rangle", v: [h, -h, h, -h] },
]
const PROJ: { key: string; tex: string; apply: (v: V4) => V4 }[] = [
  { key: "z+", tex: "\\mathbb{P}_z^+", apply: (v) => [v[0], 0, 0, v[3]] },
  { key: "z-", tex: "\\mathbb{P}_z^-", apply: (v) => [0, v[1], v[2], 0] },
  { key: "x+", tex: "\\mathbb{P}_x^+", apply: (v) => [(v[0] + v[3]) / 2, (v[1] + v[2]) / 2, (v[2] + v[1]) / 2, (v[3] + v[0]) / 2] },
  { key: "x-", tex: "\\mathbb{P}_x^-", apply: (v) => [(v[0] - v[3]) / 2, (v[1] - v[2]) / 2, (v[2] - v[1]) / 2, (v[3] - v[0]) / 2] },
]
const r2 = Math.SQRT1_2
const BELLS: { tex: string; v: V4 }[] = [
  { tex: "\\Phi^+", v: [r2, 0, 0, r2] },
  { tex: "\\Phi^-", v: [r2, 0, 0, -r2] },
  { tex: "\\Psi^+", v: [0, r2, r2, 0] },
  { tex: "\\Psi^-", v: [0, r2, -r2, 0] },
]

function frac(x: number) {
  const s = x < 0 ? "-" : "+"
  const a = Math.abs(x)
  const known: [number, string][] = [
    [1, "1"],
    [0.5, "\\tfrac12"],
    [0.25, "\\tfrac14"],
    [0.75, "\\tfrac34"],
  ]
  const hit = known.find(([k]) => Math.abs(a - k) < 1e-9)
  return { s, t: hit ? hit[1] : a.toFixed(3) }
}

function vecTex(v: V4) {
  const terms = v
    .map((a, i) => ({ a, k: ["00", "01", "10", "11"][i] }))
    .filter(({ a }) => Math.abs(a) > 1e-9)
    .map(({ a, k }, j) => {
      const { s, t } = frac(a)
      const coeff = t === "1" ? "" : t
      return `${j === 0 && s === "+" ? "" : s}${coeff}|${k}\\rangle`
    })
  return terms.length ? terms.join("") : "0"
}

/** Start from an eigenstate of one operator and apply projectors of the other to land in a mutual eigenstate. */
export function ProjectorLab() {
  const [start, setStart] = useState(0)
  const [ops, setOps] = useState<string[]>(["x+"])
  const v = ops.reduce<V4>((acc, k) => PROJ.find((p) => p.key === k)!.apply(acc), START[start].v)
  const norm = Math.hypot(...v)
  const bell =
    norm > 1e-9
      ? BELLS.find((b) => {
          const d = b.v.reduce((s, x, i) => s + x * (v[i] / norm), 0)
          return Math.abs(Math.abs(d) - 1) < 1e-9
        })
      : undefined
  const opsTex = [...ops].reverse().map((k) => PROJ.find((p) => p.key === k)!.tex).join("")

  return (
    <Panel className="space-y-4 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">Start</span>
        {START.map((s, i) => (
          <button
            key={s.label}
            type="button"
            aria-pressed={i === start}
            onClick={() => {
              setStart(i)
              setOps([])
            }}
            className={cn(
              "rounded-md border px-2.5 py-1 text-sm transition-colors",
              i === start ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-secondary",
            )}
          >
            <Tex>{s.tex}</Tex>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">Apply</span>
        {PROJ.map((p) => (
          <Btn key={p.key} onClick={() => setOps((o) => [...o, p.key].slice(-4))}>
            <Tex>{p.tex}</Tex>
          </Btn>
        ))}
        <Btn onClick={() => setOps([])}>Clear</Btn>
      </div>
      <div className="rounded-lg border border-border bg-secondary/30 p-4 text-center">
        <Tex>{`${opsTex}\\,${START[start].tex} = ${vecTex(v)}`}</Tex>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Stat label="Norm" value={norm.toFixed(3)} />
        {norm < 1e-9 ? (
          <Verdict ok={false}>Zero: the start state has no overlap with that eigenspace</Verdict>
        ) : bell ? (
          <Verdict ok>
            <span>
              Proportional to <Tex>{`|${bell.tex}\\rangle`}</Tex>
            </span>
          </Verdict>
        ) : (
          <span className="text-sm text-muted-foreground">Not yet a mutual eigenstate of ZZ and XX</span>
        )}
      </div>
    </Panel>
  )
}
