"use client"

import type React from "react"
import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex } from "../primitives"
import { QuopLab } from "@/components/lecture/quop-lab"

const B1 = "Block 1 · From codes to quops"
const B2 = "Block 2 · Two islands"
const B3 = "Block 3 · Towards quantum value"

function Table({ head, rows, highlight }: { head: string[]; rows: React.ReactNode[][]; highlight?: number }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card/50">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
            {head.map((h) => (
              <th key={h} scope="col" className="px-3 py-2 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={i}
              className={i === highlight ? "bg-[color-mix(in_oklch,var(--emerald)_12%,transparent)]" : "border-t border-border/60"}
            >
              {r.map((c, j) => (
                <td key={j} className={j === 0 ? "px-3 py-2 font-medium text-foreground" : "px-3 py-2 font-mono text-foreground/90"}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const REFS = {
  proctor: "T. Proctor, O. Hart, O. Widzowski Maupin et al., “Benchmarking the computational power of quantum computers,” arXiv:2609.12146 (2026).",
  preskill25: "J. Preskill, “Beyond NISQ: The Megaquop Machine,” ACM Trans. Quantum Comput. (2025).",
  preskill18: "J. Preskill, “Quantum Computing in the NISQ era and beyond,” Quantum 2, 79 (2018).",
  gross: "Gross et al., “Tour de Gross,” arXiv:2506.03094 (2025); timing analysis in J. Wootton, “FTQC Non-Clifford Gate Overhead: A Summary” (unpublished note, 2026).",
  ionq: "IonQ, “Fault-Tolerant Quantum Computing with Trapped Ions: The Walking Cat Architecture,” arXiv:2604.19481 (2026).",
  babbush: "Babbush, Zalcman, Gidney et al., elliptic curve cryptanalysis resource estimates (2026).",
  riverlane: "C. Erickson, A. Ray, A. V. Ivanov, J. Kunjummen et al., “Quantum computing at the MegaQuOp scale,” arXiv:2611.41716 (2026).",
  feynman: "R. P. Feynman, “Simulating physics with computers,” Int. J. Theor. Phys. 21, 467 (1982).",
  shor: "P. W. Shor, “Algorithms for quantum computation: discrete logarithms and factoring,” Proc. 35th FOCS, 124 (1994).",
  ibmUtility: "Y. Kim et al., “Evidence for the utility of quantum computing before fault tolerance,” Nature 618, 500 (2023).",
  tindall: "J. Tindall, M. Fishman, E. M. Stoudenmire, D. Sels, “Efficient tensor network simulation of IBM’s Eagle kicked Ising experiment,” PRX Quantum 5, 010308 (2024).",
  tang: "E. Tang, “A quantum-inspired classical algorithm for recommendation systems,” Proc. 51st STOC, 217 (2019); arXiv:1807.04271.",
  motta: "M. Motta et al., “Determining eigenstates and thermal states on a quantum computer using quantum imaginary time evolution,” Nat. Phys. 16, 205 (2020).",
  motte: "The Motte model, arXiv:2605.22744 (2026).",
} as const

function Refs({ ids }: { ids: (keyof typeof REFS)[] }) {
  return (
    <footer className="mt-auto border-t border-border/60 pt-2">
      <ol className="flex flex-col gap-0.5 text-xs leading-relaxed text-muted-foreground">
        {ids.map((id) => (
          <li key={id}>{REFS[id]}</li>
        ))}
      </ol>
    </footer>
  )
}

function Stack({ layers }: { layers: { name: string; body: string; color: string }[] }) {
  return (
    <ol className="flex flex-col gap-2" aria-label="Software stack, top to bottom">
      {layers.map((l, i) => (
        <li key={l.name} className="flex flex-col gap-1">
          <div className="rounded-lg border border-border bg-card/60 px-4 py-3" style={{ borderLeftColor: l.color, borderLeftWidth: 4 }}>
            <div className="font-display text-sm font-semibold" style={{ color: l.color }}>
              {l.name}
            </div>
            <div className="text-sm leading-relaxed text-muted-foreground">{l.body}</div>
          </div>
          {i < layers.length - 1 && (
            <span className="self-center font-mono text-xs text-muted-foreground" aria-hidden="true">
              ↓
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}

const GHZ_QUBITS = ["A", "B", "C", "D"]

function GhzPanel({
  title,
  coupling,
  cnots,
  color,
}: {
  title: string
  coupling: [number, number][]
  cnots: [number, number][]
  color: string
}) {
  const rowY = (q: number) => 24 + q * 30
  const colX = (layer: number) => 70 + layer * 50
  const nodes = coupling.length === 3 && coupling.every(([a]) => a === 0)
    ? [{ x: 40, y: 40 }, { x: 10, y: 10 }, { x: 70, y: 10 }, { x: 40, y: 75 }]
    : [{ x: 5, y: 40 }, { x: 28, y: 40 }, { x: 51, y: 40 }, { x: 74, y: 40 }]
  return (
    <figure className="flex flex-1 flex-col gap-2 rounded-xl border border-border bg-card/50 p-3">
      <figcaption className="font-display text-sm font-semibold" style={{ color }}>
        {title}
      </figcaption>
      <div className="flex items-center gap-3">
        <svg viewBox="-5 0 90 85" className="w-20 shrink-0 text-foreground" aria-hidden="true">
          {coupling.map(([a, b]) => (
            <line key={`${a}${b}`} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke="currentColor" strokeOpacity={0.4} />
          ))}
          {nodes.map((n, i) => (
            <g key={i}>
              <circle cx={n.x} cy={n.y} r={7} fill="var(--card)" stroke={color} strokeWidth={1.5} />
              <text x={n.x} y={n.y + 3} textAnchor="middle" className="fill-foreground font-mono text-[8px]">
                {GHZ_QUBITS[i]}
              </text>
            </g>
          ))}
        </svg>
        <svg
          viewBox="0 0 260 120"
          className="w-full text-foreground"
          role="img"
          aria-label={`Hadamard on A, then CNOTs ${cnots.map(([c, t]) => `${GHZ_QUBITS[c]} to ${GHZ_QUBITS[t]}`).join(", ")}.`}
        >
          {GHZ_QUBITS.map((q, i) => (
            <g key={q}>
              <text x={8} y={rowY(i) + 4} className="fill-muted-foreground font-mono text-[10px]">
                {q}
              </text>
              <line x1={22} x2={250} y1={rowY(i)} y2={rowY(i)} stroke="currentColor" strokeOpacity={0.35} />
            </g>
          ))}
          <rect x={30} y={rowY(0) - 9} width={18} height={18} rx={3} fill="var(--card)" stroke={color} strokeWidth={1.5} />
          <text x={39} y={rowY(0) + 4} textAnchor="middle" className="fill-foreground font-mono text-[10px]">
            H
          </text>
          {cnots.map(([c, t], i) => {
            const x = colX(i + 1)
            return (
              <g key={i} stroke={color} fill="none" strokeWidth={1.6}>
                <line x1={x} x2={x} y1={rowY(c)} y2={rowY(t) + 8} />
                <circle cx={x} cy={rowY(c)} r={4} fill={color} />
                <circle cx={x} cy={rowY(t)} r={8} />
                <line x1={x - 8} x2={x + 8} y1={rowY(t)} y2={rowY(t)} />
              </g>
            )
          })}
        </svg>
      </div>
    </figure>
  )
}

function GhzTranspile() {
  return (
    <div className="flex flex-col gap-3 md:flex-row">
      <GhzPanel
        title="Line device: run directly"
        coupling={[[0, 1], [1, 2], [2, 3]]}
        cnots={[[0, 1], [1, 2], [2, 3]]}
        color="var(--emerald)"
      />
      <GhzPanel
        title="Star device: CNOTs only from A"
        coupling={[[0, 1], [0, 2], [0, 3]]}
        cnots={[[0, 1], [0, 2], [0, 3]]}
        color="var(--amber)"
      />
    </div>
  )
}

const DEPTH_GATES: { c: number; t: number; layer: number }[] = [
  { c: 0, t: 1, layer: 1 },
  { c: 2, t: 3, layer: 1 },
  { c: 1, t: 2, layer: 2 },
  { c: 2, t: 3, layer: 3 },
  { c: 1, t: 2, layer: 4 },
  { c: 4, t: 5, layer: 4 },
]

function DepthCircuit() {
  const rowY = (q: number) => 28 + q * 30
  const colX = (layer: number) => 70 + layer * 80
  return (
    <figure className="flex flex-col gap-2">
      <svg
        viewBox="0 0 480 200"
        className="w-full max-w-xl text-foreground"
        role="img"
        aria-label="Six-qubit circuit. Layer 1 has two parallel CNOTs on qubits 0-1 and 2-3, then CNOTs on 1-2, 2-3 and 1-2 in layers 2 to 4. A separate CNOT on qubits 4-5 is drawn in layer 4 but is independent and could move to layer 1."
      >
        {[1, 2, 3, 4].map((l) => (
          <text key={l} x={colX(l)} y={12} textAnchor="middle" className="fill-muted-foreground font-mono text-[10px]">
            {l}
          </text>
        ))}
        {[0, 1, 2, 3, 4, 5].map((q) => (
          <g key={q}>
            <text x={18} y={rowY(q) + 4} className="fill-muted-foreground font-mono text-[10px]">
              {`q${q}`}
            </text>
            <line x1={40} x2={460} y1={rowY(q)} y2={rowY(q)} stroke="currentColor" strokeOpacity={0.35} />
          </g>
        ))}
        <line x1={40} x2={460} y1={rowY(3.5)} y2={rowY(3.5)} stroke="currentColor" strokeOpacity={0.2} strokeDasharray="3 4" />
        {DEPTH_GATES.map((g, i) => {
          const x = colX(g.layer)
          const color = g.c >= 4 ? "var(--amber)" : "var(--emerald)"
          return (
            <g key={i} stroke={color} fill="none" strokeWidth={1.6}>
              <line x1={x} x2={x} y1={rowY(g.c)} y2={rowY(g.t) + 8} />
              <circle cx={x} cy={rowY(g.c)} r={4} fill={color} />
              <circle cx={x} cy={rowY(g.t)} r={8} />
              <line x1={x - 8} x2={x + 8} y1={rowY(g.t)} y2={rowY(g.t)} />
            </g>
          )
        })}
      </svg>
      <figcaption className="text-sm leading-relaxed text-muted-foreground">
        Width 6, two-qubit depth 4. The amber CNOT touches no other qubit, so it could slide back to layer 1: really
        this is two independent circuits, of depth 4 and depth 1.
      </figcaption>
    </figure>
  )
}

export const landscapeLecture: Lecture = {
  id: "landscape",
  tag: "EX",
  title: "Towards quantum value",
  subtitle: "What fault-tolerant hardware will actually buy us, and why we need new ways to look for uses.",
  accent: "var(--emerald)",
  group: "vision",
  blocks: [
    "From logical qubits to quops: what the hardware can do",
    "Two islands: crypto, simulation and the classical threat",
    "Exploring beyond circuits: languages, compilers, creativity",
  ],
  slides: [
    {
      id: "bridge",
      block: B1,
      title: "You can build a logical qubit. Now what?",
      subtitle: "From the last lecture to the rest of the field",
      content: (
        <>
          <Lead>
            We spent the error correction lectures learning how to protect information: stabilizers, anyons, lattice
            surgery, code deformation. That gets us logical qubits. This lecture asks the uncomfortable follow-up
            question: what are they for, and when will there be enough of them?
          </Lead>
          <TwoCol
            left={
              <Card title="The question we can answer" tone="emerald">
                <p className="text-base leading-relaxed text-foreground/90">
                  How much computation can a fault-tolerant machine do, and how long does it take? This is resource
                  estimation, and we now have the tools to follow it.
                </p>
              </Card>
            }
            right={
              <Card title="The question nobody can answer yet" tone="amber">
                <p className="text-base leading-relaxed text-foreground/90">
                  What will people actually pay to run on it? After 40 years the honest answer is still: two things.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "timeline",
      block: B1,
      title: "Fault tolerance by 2029?",
      subtitle: "Big players and scrappy startups are naming the same year",
      content: (
        <>
          <Lead>
            Many hardware companies now say a fault-tolerant quantum computer will arrive around 2029. It is no
            coincidence that US government funding programmes ask for exactly that timeline, but it does mean the whole
            field is pushing in the same direction.
          </Lead>
          <TwoCol
            left={
              <Card title="IBM" tone="cyan">
                <p className="text-base leading-relaxed text-foreground/90">
                  The giant of 1980s computing, and in quantum from the start: IBM co-organised the 1981 conference where
                  Feynman argued for a quantum computer. Still one of the biggest players, and it says 2029.
                </p>
              </Card>
            }
            right={
              <Card title="QuEra" tone="amber">
                <p className="text-base leading-relaxed text-foreground/90">
                  A Harvard spin-out using Rydberg atoms, a neutral-atom modality where trapped atoms are the qubits.
                  A far smaller team, and it also says 2029.
                </p>
              </Card>
            }
          />
          <Callout variant="idea">
            A realistic expectation: the <em>beginnings</em> of fault tolerance around 2029 or, more likely, 2030. The
            question for this lecture is what we will do with it.
          </Callout>
        </>
      ),
    },
    {
      id: "eras",
      block: B1,
      title: "Two eras",
      subtitle: "NISQ and fault tolerance are different regimes, not just a matter of scale",
      content: (
        <>
          <TwoCol
            left={
              <Card title="NISQ" tone="cyan">
                <Bullets
                  marker="var(--cyan)"
                  items={[
                    <>Physical error rate per gate around <Tex>{"10^{-3}"}</Tex> to <Tex>{"10^{-2}"}</Tex>.</>,
                    <>Fast: thousands of shots per second.</>,
                    <>Uses physical qubits directly, with error <em>mitigation</em>: statistics to undo noise, not correction.</>,
                    <>Errors are not corrected, so results degrade with circuit size.</>,
                  ]}
                />
              </Card>
            }
            right={
              <Card title="FTQC" tone="emerald">
                <Bullets
                  marker="var(--emerald)"
                  items={[
                    <>Each logical qubit is many physical qubits, corrected in real time.</>,
                    <>Logical error rates can be pushed far below physical ones.</>,
                    <>The price: far more qubits and much slower logical clock cycles.</>,
                    <>A sentient qubit would think its whole life was syndrome CNOTs. Logical gates are small hacks slipped in between rounds.</>,
                  ]}
                />
              </Card>
            }
          />
          <Callout variant="idea" label="Continuous or discontinuous?">
            Hardware companies prefer to describe a smooth transition, partly because nobody wants a rival to win
            &ldquo;the revolution&rdquo;. But fault tolerance needs a different way of thinking: Paulis and CNOTs are easy
            on encoded data, arbitrary rotations need magic states. Expect something closer to Nokia brick to iPhone.
            And slow, expensive logical cycles favour applications with short circuits and few shots.
          </Callout>
          <Refs ids={["preskill18", "preskill25"]} />
        </>
      ),
    },
    {
      id: "depth",
      block: B1,
      title: "Width and depth",
      subtitle: "The two sliders that size a computation",
      content: (
        <>
          <Lead>
            <Term>Width</Term> is the number of qubits. <Term>Depth</Term> should mean two-qubit depth: count layers of
            two-qubit gates, where gates on disjoint qubits share a layer. Single-qubit gates are cheap and ignored.
          </Lead>
          <DepthCircuit />
          <Table
            head={["Milestone", "Width × depth", "Quops"]}
            rows={[
              ["Today", "—", "~10³ (kiloquop)"],
              ["Megaquop: start of the fault-tolerant era", "1,000 × 1,000", "10⁶"],
              ["Cryptographically relevant", "~1,000 × 10⁵", "~10⁸"],
              ["Important quantum chemistry", "—", "~10¹² (teraquop)"],
            ]}
            highlight={1}
          />
          <Refs ids={["preskill25"]} />
        </>
      ),
    },
    {
      id: "quops",
      block: B1,
      title: "Counting computation in quops",
      subtitle: "One logical qubit for one logical clock cycle",
      content: (
        <>
          <Lead>
            A circuit on <Tex>{"w"}</Tex> logical qubits at depth <Tex>{"d"}</Tex> has spacetime volume{" "}
            <Tex>{"V = w \\times d"}</Tex> quops. A code supports <Tex>{"Q"}</Tex> quops if its logical error per qubit
            per cycle is about <Tex>{"1/Q"}</Tex>, and the circuit runs reliably when <Tex>{"V \\ll Q"}</Tex>. So a
            megaquop needs logical error rates near <Tex>{"10^{-6}"}</Tex>; today&apos;s machines can already run a
            million gates, they just return noise.
          </Lead>
          <QuopLab />
          <Refs ids={["preskill25", "riverlane", "babbush", "gross", "ionq"]} />
        </>
      ),
    },
    {
      id: "today",
      block: B1,
      title: "Where we are today",
      subtitle: "QUOPS benchmark, September 2026",
      content: (
        <>
          <Table
            head={["Machine", "Architecture", "QUOPS score", "QUOPS rate"]}
            highlight={4}
            rows={[
              ["Google Willow", "105 transmons", "216", "2.0 × 10⁷ /s"],
              ["IBM ibm_boston", "156 transmons", "204", "3.1 × 10⁵ /s"],
              ["Quantinuum H2-1", "56 ions", "1,320", "353 /s"],
              ["Quantinuum Helios-1", "98 ions", "1,504", "303 /s"],
              ["Quantinuum Helios-1", "Logical, ⟦7,1,3⟧", "40", "4.9 /s"],
            ]}
          />
          <Bullets
            items={[
              <><Term>Score</Term>: how many operations before errors take over. <Term>Rate</Term>: how many per second. Superconductors are fast and dirty, ions are clean but slow.</>,
              <>Physical machines are roughly five orders of magnitude short of utility scale (<Tex>{"10^8"}</Tex> to <Tex>{"10^9"}</Tex>).</>,
              <>The logical row is post-selected and not a like-for-like comparison, but it shows the scale of the overhead.</>,
            ]}
          />
          <Refs ids={["proctor"]} />
        </>
      ),
    },
    {
      id: "time",
      block: B1,
      title: "How long does a megaquop take?",
      subtitle: "Magic states set the pace",
      content: (
        <>
          <Lead>
            Clifford gates are comparatively cheap. Non-Clifford gates need magic states, and how fast we can supply
            them decides the runtime. <Term>Factory-limited</Term>: logical qubits are scarce, so factories make magic
            states one after another, which is cheap in qubits. <Term>Reaction-limited</Term>: enough qubits to run many
            factories in parallel, which is cheap in time. Early fault tolerance will be factory-limited.
          </Lead>
          <TwoCol
            ratio="1.2fr 1fr"
            left={
              <Card title="Factory-limited (one factory)" tone="rose">
                <Table
                  head={["Architecture", "1 shot", "1,000 shots"]}
                  rows={[
                    ["Superconducting, p = 10⁻³", "~6 min", "~4 days"],
                    ["Superconducting, p = 10⁻⁴", "~1 min", "~17 h"],
                    ["Trapped ion (CH2)", "~11 h", "~15 months"],
                  ]}
                />
              </Card>
            }
            right={
              <Card title="Reaction-limited (many factories)" tone="emerald">
                <Table
                  head={["Architecture", "1 shot", "1,000 shots"]}
                  rows={[
                    ["Superconducting", "~0.1 s", "~100 s"],
                    ["Trapped ion", "~1 min", "~17 h"],
                  ]}
                />
              </Card>
            }
          />
          <Callout variant="note" label="The real-time stack">
            Reaction-limited operation needs the syndrome cycle, the decoder and logical feedforward all to close
            inside the reaction window. That is the decoding problem from earlier lectures, now with a stopwatch.
          </Callout>
          <Refs ids={["gross", "ionq", "babbush"]} />
        </>
      ),
    },
    {
      id: "example",
      block: B1,
      title: "A worked example at the megaquop scale",
      subtitle: "Magnetic spectra of a 48-site Hubbard model (Riverlane, 2026)",
      content: (
        <>
          <TwoCol
            left={
              <Bullets
                marker="var(--emerald)"
                items={[
                  <>96 logical qubits, about <Tex>{"4.5\\times 10^6"}</Tex> quops per shot.</>,
                  <>Surface code at distance 15: about 77,000 physical qubits at <Tex>{"p = 10^{-3}"}</Tex>.</>,
                  <>0.55 s per shot, 15.3 hours for 100,000 shots: assuming 1,000 shots elsewhere was optimistic.</>,
                ]}
              />
            }
            right={
              <Bullets
                marker="var(--cyan)"
                items={[
                  <><Term>No factory bottleneck:</Term> each rotation gets its own small cultivation patches.</>,
                  <><Term>Cheap rotations:</Term> about 12 T gates each.</>,
                  <><Term>New bottleneck:</Term> space and lattice surgery, not magic.</>,
                ]}
              />
            }
          />
          <Callout variant="warn" label="Hold on to this: it is simulation">
            The first credible useful megaquop application is quantum simulation, and its bar is &ldquo;cannot be done
            trivially by exact diagonalisation&rdquo;, not &ldquo;beats the best classical method&rdquo;. The authors call
            designing megaquop applications of real interest &ldquo;a significant challenge&rdquo;.
          </Callout>
          <Refs ids={["riverlane"]} />
        </>
      ),
    },
    {
      id: "slow",
      block: B1,
      title: "Quantum computers are not fast computers",
      subtitle: "Fast only compared with a planet-sized supercomputer",
      content: (
        <>
          <Lead>
            Nobody will play GTA 6 on a QPU. Quantum computers are for tasks a classical machine could do only in
            principle: for cryptographically relevant Shor, a planet-sized supercomputer running for the age of the
            universe. Against that, a room-sized machine taking a month is extremely fast.
          </Lead>
          <TwoCol
            left={
              <Card title="The first generation" tone="rose">
                <p className="text-base leading-relaxed text-foreground/90">
                  Spend $100,000, wait a day for the answer. Better magic state distillation may shave off an order of
                  magnitude here and there, but not change the paradigm.
                </p>
              </Card>
            }
            right={
              <Card title="Vacuum tubes, not transistors" tone="cyan">
                <p className="text-base leading-relaxed text-foreground/90">
                  This is the 1940s of quantum computing: room-sized, slow and mostly about cryptography. Qubits are
                  small, but fridges and control electronics are not. Nobody has invented the quantum transistor yet.
                </p>
              </Card>
            }
          />
          <Callout variant="note">
            Functionally, using a QPU will feel like submitting a job to a supercomputer, in cost, runtime and footprint.
            Think of it as an entire supercomputer, not as a CPU or GPU.
          </Callout>
        </>
      ),
    },
    {
      id: "islands",
      block: B2,
      title: "Two islands",
      subtitle: "Forty years in, the field still stands on two pillars",
      content: (
        <>
          <TwoCol
            left={
              <Card title="Crypto" tone="amber">
                <p className="text-base leading-relaxed text-foreground/90">
                  Shor&apos;s algorithm, built from the Fourier transform and phase estimation. Strategically vital to
                  governments, and the paper that launched a thousand grants.
                </p>
              </Card>
            }
            right={
              <Card title="Simulation" tone="cyan">
                <p className="text-base leading-relaxed text-foreground/90">
                  Hamiltonian simulation, imaginary time evolution and their relatives. A genuinely useful tool for
                  scientists, but scientists are not a lucrative market.
                </p>
              </Card>
            }
          />
          <Lead>
            The hope has always been that these are two islands in a larger landscape, and that exploring it will turn
            up the killer app. One island was founded by Feynman, the other about ten years later. Either way the money
            comes from governments, directly or through research grants. Classical computers also began with crypto and
            science, and found other uses once people had them in their hands. But a $100,000, day-long job is not a
            rapid experimentation loop.
          </Lead>
          <Callout variant="warn" label="Back to the worked example">
            The Hubbard-model calculation from the last slide sits squarely on the simulation island. Even the first
            useful megaquop application is one Feynman would have recognised.
          </Callout>
          <Refs ids={["feynman", "shor", "riverlane"]} />
        </>
      ),
    },
    {
      id: "classical",
      block: B2,
      title: "The classical threat",
      subtitle: "We are competing with a supercomputer, not a laptop",
      content: (
        <>
          <Lead>
            A fault-tolerant machine is comparable to HPC in size, cost and runtime, so a supercomputer is the natural
            competitor. Quadrillions of transistors against a few hundred logical qubits is a tall order.
          </Lead>
          <Formula>{"\\text{structure} \\;\\Rightarrow\\; \\text{clever classical method} \\qquad \\text{no structure} \\;\\Rightarrow\\; \\text{nobody pays}"}</Formula>
          <TwoCol
            left={
              <Callout variant="note" label="Utility, then rebuttal">
                IBM&apos;s 2023 Nature paper simulated quantum dynamics on a 127-qubit device and claimed utility before
                fault tolerance. Within weeks, classical groups reproduced the results with tensor-network methods.
                Problems people care about have structure, and structure helps classical algorithms too.
              </Callout>
            }
            right={
              <Callout variant="note" label="A cautionary tale">
                Quantum machine learning promised exponential advantages until Ewin Tang, then an undergraduate, found
                an efficient classical method. That algorithm never found a use worth its CPU time, so no-one would have
                paid for the QPU time either.
              </Callout>
            }
          />
          <Refs ids={["ibmUtility", "tindall", "tang"]} />
        </>
      ),
    },
    {
      id: "ai",
      block: B2,
      title: "Will AI fix it?",
      subtitle: "AI finds patterns inside the map, not beyond it",
      content: (
        <>
          <Lead>
            In late November 2026 an AI discovered a new algorithm that threatens post-quantum cryptography. That is a
            genuine new quantum algorithm, but it sits squarely on the crypto island.
          </Lead>
          <TwoCol
            left={
              <Card title="What AI is good at" tone="emerald">
                <p className="text-base leading-relaxed text-foreground/90">
                  Taking everything we know and finding patterns that humans miss because we cannot hold that much
                  context at once.
                </p>
              </Card>
            }
            right={
              <Card title="What it cannot do" tone="rose">
                <p className="text-base leading-relaxed text-foreground/90">
                  Tell us about a region of the map nobody has visited. It has no data about &ldquo;down there&rdquo;.
                </p>
              </Card>
            }
          />
          <Bullets
            items={[
              <>The recent AI proof of the Riemann hypothesis came from finding connections across a huge body of existing work.</>,
              <>
                In quantum computing we have spent twenty years plugging together the same components. Ask an AI for a
                quantum algorithm and you will likely get Grover, or a transverse-field Ising model simulation: the
                &ldquo;Hello, World!&rdquo; of the field.
              </>,
            ]}
          />
          <Callout variant="idea">
            AI is a powerful supplement. The exploring, and deciding where to look, is the uniquely human part.
          </Callout>
        </>
      ),
    },
    {
      id: "complexity",
      block: B2,
      title: "P, NP and BQP",
      subtitle: "What the rumours would have meant, and what actually happened",
      content: (
        <>
          <Lead>
            The rumours ran as far as a proof that <Tex>{"\\mathrm{P} = \\mathrm{NP}"}</Tex>, or even{" "}
            <Tex>{"\\mathrm{P} = \\mathrm{BQP}"}</Tex>. Neither happened.
          </Lead>
          <div className="grid gap-3 md:grid-cols-3">
            <Card title="P" tone="emerald">
              <p className="text-base leading-relaxed text-foreground/90">Problems solvable classically in polynomial time.</p>
            </Card>
            <Card title="NP" tone="amber">
              <p className="text-base leading-relaxed text-foreground/90">
                Problems whose solutions can be verified in polynomial time. Factoring: multiplying primes is easy, finding
                them is believed hard.
              </p>
            </Card>
            <Card title="BQP" tone="cyan">
              <p className="text-base leading-relaxed text-foreground/90">
                Problems a quantum computer solves efficiently, including simulation of quantum dynamics in general.
              </p>
            </Card>
          </div>
          <TwoCol
            left={
              <Callout variant="cs" label="If P = NP">
                An efficient classical algorithm could factor and break RSA, with no quantum computer needed. Unless the
                polynomial has degree 100.
              </Callout>
            }
            right={
              <Callout variant="cs" label="If P = BQP">
                Almost everything we want from a quantum computer could be done efficiently on a classical one.
              </Callout>
            }
          />
          <Callout variant="warn" label="What we actually got">
            A new quantum algorithm, found with Anthropic&apos;s AI, that weakens one of the proposed post-quantum
            cryptography schemes meant to replace RSA. Days later, the tech industry still pushed to move to
            post-quantum cryptography as fast as possible.
          </Callout>
        </>
      ),
    },
    {
      id: "turing",
      block: B3,
      title: "Circuits are our Turing machine",
      subtitle: "Complete, foundational and the wrong language for exploring",
      content: (
        <>
          <Lead>
            Turing&apos;s tape and head defined what computation is and let us prove what is possible. Nobody programs
            one today. Quantum circuits played the same role for theorems and proofs, but they will not help us explore.
          </Lead>
          <TwoCol
            left={
              <Card title="Turing model" tone="cyan">
                <p className="text-base leading-relaxed text-foreground/90">
                  A tape passes through a device that reads and writes symbols. It was built for reasoning and proving
                  results about what computers can and cannot do.
                </p>
              </Card>
            }
            right={
              <Card title="Von Neumann and Boolean gates" tone="emerald">
                <p className="text-base leading-relaxed text-foreground/90">
                  How real computers are built. A different model, but an equivalent one: a Turing machine could emulate
                  a MacBook, though nobody should try.
                </p>
              </Card>
            }
          />
          <Bullets
            items={[
              <>Circuits guide how we build hardware and let us prove a quantum advantage, but nobody sits down and writes software in circuits the way they write Python.</>,
              <>Most platforms build applications from big &ldquo;Duplo blocks&rdquo;: phase estimation, variational methods, the Fourier transform, Trotterization, a little Grover. Some startups, such as Horizon Quantum and Classiq, are built on this approach.</>,
              <>Building only from existing blocks keeps us on the two islands we already know.</>,
              <>We need something still close to circuits, fully expressive and close to the metal, but not circuits.</>,
            ]}
          />
        </>
      ),
    },
    {
      id: "stack",
      block: B3,
      title: "Language, compiler, transpiler",
      subtitle: "Circuits stay as the target, not as the way we think",
      content: (
        <TwoCol
          ratio="1fr 1fr"
          left={
            <Stack
              layers={[
                { name: "Language", body: "An abstraction above circuits, designed for exploring.", color: "var(--emerald)" },
                { name: "Compiler", body: "Language to circuits. Human insight first, AI where it helps.", color: "var(--cyan)" },
                { name: "Transpiler", body: "Circuits to better circuits for a specific device.", color: "var(--amber)" },
                { name: "Hardware", body: "Circuit-based, and staying that way for now.", color: "var(--muted-foreground)" },
              ]}
            />
          }
          right={
            <div className="flex flex-col gap-3">
              <Callout variant="idea">
                Today most of our tooling lives at the hardware and transpiler levels. The missing pieces are the top two
                layers, and the compiler between them should not be AI slop: it should encode what humans understand
                about the problem.
              </Callout>
              <Callout variant="cs" label="Compile vs transpile">
                Compilation goes down a level of abstraction. Transpilation goes from circuits to circuits, adapting
                them to what a specific device can do.
              </Callout>
            </div>
          }
        />
      ),
    },
    {
      id: "transpile",
      block: B3,
      title: "Transpiling a GHZ state",
      subtitle: "The same state on two devices with different connectivity",
      content: (
        <>
          <Lead>
            A GHZ state is all zeros plus all ones. Make it with a Hadamard and a chain of CNOTs.
          </Lead>
          <Formula>{"|\\mathrm{GHZ}\\rangle = \\tfrac{1}{\\sqrt 2}\\left(|0000\\rangle + |1111\\rangle\\right)"}</Formula>
          <GhzTranspile />
          <Callout variant="note">
            A naive transpiler fixes the star layout with SWAPs around each CNOT. Two seconds of thought gives the better
            circuit: every CNOT from <Tex>{"A"}</Tex>.
          </Callout>
        </>
      ),
    },
    {
      id: "imaginary",
      block: B3,
      title: "Imaginary time evolution",
      subtitle: "Same equation, imaginary time, and the dynamics become a filter",
      content: (
        <>
          <TwoCol
            left={
              <div className="flex flex-col gap-3">
                <p className="text-base leading-relaxed text-foreground/90">
                  The Hamiltonian <Tex>{"H"}</Tex> describes how the particles interact. Its eigenvalues are energies, its
                  eigenstates the energy eigenstates. Real time evolution:
                </p>
                <Formula>{"U(t) = e^{-iHt}"}</Formula>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  You can go many years in this field without remembering whether that sign is plus or minus.
                </p>
              </div>
            }
            right={
              <div className="flex flex-col gap-3">
                <p className="text-base leading-relaxed text-foreground/90">
                  Set <Tex>{"t = -i\\tau"}</Tex> with <Tex>{"\\tau"}</Tex> real:
                </p>
                <Formula>{"e^{-H\\tau} = \\sum_j e^{-E_j \\tau}\\,|E_j\\rangle\\langle E_j|"}</Formula>
                <p className="text-base leading-relaxed text-foreground/90">
                  Every term decays, and the lowest energy decays slowest. After normalising, the ground state
                  dominates.
                </p>
              </div>
            }
          />
          <TwoCol
            left={
              <Card title="Real time: easy" tone="emerald">
                <p className="text-base leading-relaxed text-foreground/90">
                  Trotterization, known since the 1990s.
                </p>
              </Card>
            }
            right={
              <Card title="Imaginary time: harder" tone="amber">
                <p className="text-base leading-relaxed text-foreground/90">
                  <Tex>{"e^{-H\\tau}"}</Tex> is not unitary, so it is not a gate. Instead, measure the energy, adjust the
                  circuit to bring it down a little, and repeat: by gradient descent or other methods.
                </p>
              </Card>
            }
          />
          <Refs ids={["motta"]} />
        </>
      ),
    },
    {
      id: "motte",
      block: B3,
      title: "A worked example: two distant points",
      subtitle: "Procedural generation meets imaginary time evolution",
      content: (
        <>
          <Lead>
            The Motte model came out of a coincidence between two points on the map, a long way apart.
          </Lead>
          <TwoCol
            left={
              <Card title="Procedural content generation" tone="emerald">
                <p className="text-base leading-relaxed text-foreground/90">
                  Steer the state by saying what should be true: this region should lean more towards{" "}
                  <Tex>{"X"}</Tex>, these two should be correlated, that one left alone. Read small groups of qubits by
                  tomography, work out the local gate that moves them towards the targets, apply, repeat. A designer
                  never sees a gate.
                </p>
              </Card>
            }
            right={
              <Card title="Quantum imaginary time evolution" tone="cyan">
                <p className="text-base leading-relaxed text-foreground/90">
                  Firmly on the simulation island. A step of <Tex>{"e^{-\\Delta\\tau H}"}</Tex> is not unitary, so it
                  cannot be applied directly. Measure the local reduced state, solve for the local unitary that best
                  reproduces the step, apply, repeat.
                </p>
              </Card>
            }
          />
          <Callout variant="idea" label="The same procedure">
            In both, the program is a sequence of statements about local Pauli observables, and the device&apos;s report
            of the current local state fixes the gate. Only the source of the targets differs: a designer&apos;s intent,
            or a Hamiltonian.
          </Callout>
          <Refs ids={["motta"]} />
        </>
      ),
    },
    {
      id: "motte-model",
      block: B3,
      title: "Consolidating: the Motte model",
      subtitle: "Programming by statements about observables",
      content: (
        <>
          <TwoCol
            ratio="1.1fr 1fr"
            left={
              <div className="flex flex-col gap-3">
                <Bullets
                  items={[
                    <>Each layer comes with a pairwise or <Tex>{"k"}</Tex>-local tomography report of the device.</>,
                    <>Gates are specified by constraints on Pauli observables, and the report fixes them exactly.</>,
                    <>A classical controller reads each report and can choose new targets at every step.</>,
                  ]}
                />
                <Callout variant="note" label="Dynamics, not destinations">
                  It describes turn-by-turn updates in a game, or a phrase of music answering the one before.
                  Optimisation is one thing you can build with it, not what it is.
                </Callout>
                <Card title="Universal for BQP" tone="emerald">
                  <p className="text-base leading-relaxed text-foreground/90">
                    Equivalent to the circuit model on the device&apos;s coupling graph. With three-body tomography on a
                    bounded-degree graph, a depth-<Tex>{"D"}</Tex> circuit on <Tex>{"N"}</Tex> qubits costs{" "}
                    <Tex>{"O(D^2 N \\log N)"}</Tex> elementary operations. Robust to sampling and readout noise in the
                    tomography; gate noise is outside the proof.
                  </p>
                </Card>
              </div>
            }
            right={
              <div className="flex flex-col gap-3">
                <Stack
                  layers={[
                    { name: "Language", body: "Statements about observables.", color: "var(--emerald)" },
                    { name: "Compiler", body: "From those statements, through tomography, to gates.", color: "var(--cyan)" },
                    { name: "Machine code", body: "Circuits.", color: "var(--amber)" },
                  ]}
                />
                <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                  Nothing is lost by not writing circuits, and something is gained: you program in terms of what you
                  observe, which suits humans and AI alike.
                </p>
              </div>
            }
          />
          <Refs ids={["motte"]} />
        </>
      ),
    },
    {
      id: "steering",
      block: B3,
      title: "Steering Pauli expectation values",
      subtitle: "Variables you set, which do not stay independent",
      content: (
        <>
          <Lead>
            Instead of &ldquo;I have a qubit and I want a Hadamard&rdquo;, think of the Pauli expectation values as the
            variables your quantum computer holds.
          </Lead>
          <Formula>{"\\langle Z \\rangle = p(0) - p(1)"}</Formula>
          <Bullets
            items={[
              <>Measure the expectation values of <Tex>{"X"}</Tex>, <Tex>{"Z"}</Tex> and their correlations.</>,
              <>Issue commands: change that value to this, and that one to that.</>,
              <>The compiler adds gates that push the values towards their targets. Then measure again, and repeat.</>,
            ]}
          />
          <Callout variant="physics" label="Where the interesting dynamics come from">
            The variables do not commute, so they cannot all be well defined at once. Setting one moves the others.
          </Callout>
          <Callout variant="idea">
            More abstract than circuits, but not much more: still single qubits and pairs, not a Fourier transform on
            the whole QPU. It needs a compiler, and it is universal.
          </Callout>
        </>
      ),
    },
    {
      id: "challenge",
      block: B3,
      title: "The challenge",
      subtitle: "Find a new way of expressing quantum computing",
      content: (
        <>
          <Lead>
            The Motte model shows that a language between circuits and big building blocks is possible. It is not the
            answer, but it is a template for what one could look like.
          </Lead>
          <Bullets
            items={[
              <>Be less conservative: spend less time looking inward and finding new ways to plug together what we already have.</>,
              <>Look outward, try strange new things, and use AI to help.</>,
              <>Formalise what works into a language that makes it easier for humans and AI to build new applications together.</>,
            ]}
          />
        </>
      ),
    },
    {
      id: "sources",
      block: B3,
      title: "Sources",
      subtitle: "Everything cited in this lecture",
      content: (
        <ol className="flex list-decimal flex-col gap-2 pl-6 text-sm leading-relaxed text-foreground/90">
          {(Object.keys(REFS) as (keyof typeof REFS)[]).map((id) => (
            <li key={id} className="text-pretty">
              {REFS[id]}
            </li>
          ))}
        </ol>
      ),
    },
  ],
}
