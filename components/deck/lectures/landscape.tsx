"use client"

import type React from "react"
import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex } from "../primitives"
import { QuopLab } from "@/components/lecture/quop-lab"

const B1 = "Block 1 · From codes to quops"
const B2 = "Block 2 · Two islands"
const B3 = "Block 3 · Exploring the landscape"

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

export const landscapeLecture: Lecture = {
  id: "landscape",
  tag: "EX",
  title: "Exploring the landscape",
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
                  ]}
                />
              </Card>
            }
          />
          <Callout variant="idea">
            Fault tolerance changes what is <em>possible</em>, but it also changes the <em>economics</em>. Slow and
            expensive logical cycles favour applications with short circuits and few shots.
          </Callout>
          <Refs ids={["preskill18", "preskill25"]} />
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
            per cycle is about <Tex>{"1/Q"}</Tex>, and the circuit runs reliably when <Tex>{"V \\ll Q"}</Tex>.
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
            them decides the runtime. Two limiting cases:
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
                  <>0.55 s per shot, 15.3 hours for 100,000 shots.</>,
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
            up the killer app. One island was founded by Feynman, the other about ten years later. What have we found in
            the thirty years since?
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
          <Callout variant="note" label="A cautionary tale">
            Quantum machine learning promised exponential advantages until Ewin Tang, then an undergraduate, found an
            efficient classical method for the same task. That classical algorithm never found a use worth its CPU time,
            which suggests no-one would have paid for the QPU time either.
          </Callout>
          <Refs ids={["tang"]} />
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
          <Callout variant="idea">
            AI is a powerful supplement. The exploring, and deciding where to look, is the uniquely human part.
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
          <Bullets
            items={[
              <>Most platforms build applications from big &ldquo;Duplo blocks&rdquo;: phase estimation, variational methods, the Fourier transform, a little Grover.</>,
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
            <Callout variant="idea">
              Today most of our tooling lives at the transpiler level. The missing pieces are the top two layers, and
              the compiler between them should not be AI slop: it should encode what humans understand about the
              problem.
            </Callout>
          }
        />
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
      id: "motte-reach",
      block: B3,
      title: "One road at a time",
      subtitle: "What one consolidation buys you, and what it does not",
      content: (
        <>
          <Lead>
            Ask what comes naturally out of the Motte model and the answer is content generation and imaginary time
            evolution, the two points it started from. It moved us a little way off the simulation island, not across
            the map.
          </Lead>
          <TwoCol
            left={
              <Card title="What it buys" tone="emerald">
                <p className="text-base leading-relaxed text-foreground/90">
                  A short road between two points, built well enough for others to use.
                </p>
              </Card>
            }
            right={
              <Card title="Finding the rest of the language" tone="amber">
                <ol className="flex list-decimal flex-col gap-1 pl-5 text-base leading-relaxed text-foreground/90">
                  <li>Explore somewhere new, usually somewhere strange.</li>
                  <li>Notice when two distant points share a structure.</li>
                  <li>Formalise that structure.</li>
                  <li>Prove it expressive enough to be worth using.</li>
                  <li>Hand it on.</li>
                </ol>
              </Card>
            }
          />
          <Callout variant="idea">The map gets drawn one road at a time, and the roads are the language.</Callout>
        </>
      ),
    },
    {
      id: "nisq",
      block: B3,
      title: "NISQ is not a consolation prize",
      subtitle: "Ask what it is good for, not when it will be good enough",
      content: (
        <>
          <Lead>
            Fast, approximate, cheap quantum computation is genuinely different from classical computation for some
            tasks: coherent noise, structured randomness and quantum-generated content.
          </Lead>
          <Callout variant="note">
            Early fault-tolerant hardware will be slow and expensive. Applications that fit in short circuits with few
            shots are best placed, whichever era they run in.
          </Callout>
        </>
      ),
    },
    {
      id: "needs",
      block: B3,
      title: "What the field needs",
      subtitle: "Two problems, one of which nobody dares to talk about",
      content: (
        <>
          <TwoCol
            left={
              <Card title="Hardware" tone="cyan">
                <p className="text-base leading-relaxed text-foreground/90">
                  Move beyond today&apos;s vacuum-tube-like qubit modalities and find the fast, accessible version of the
                  technology. Many companies claim to be solving this.
                </p>
              </Card>
            }
            right={
              <Card title="Software" tone="emerald">
                <p className="text-base leading-relaxed text-foreground/90">
                  A paradigm that lets use-case discovery truly begin: the languages and compilers that take us beyond
                  the two islands.
                </p>
              </Card>
            }
          />
          <Callout variant="physics" label="Take-home">
            Error correction will get us logical qubits. Whether they are worth building depends on what we find to do
            with them, and finding that is an exploration problem, not just an engineering one.
          </Callout>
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
