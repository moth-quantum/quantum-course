"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex } from "../primitives"
import { GroverHistogram, LevelDiagram, QecCycle, SurfaceCodeD3, SyndromeCircuit } from "@/components/qec/figures"
import { RepChannelLab } from "@/components/qec/rep-channel-lab"
import { FailureScalingLab } from "@/components/qec/failure-scaling-lab"
import { DomainWallLab } from "@/components/qec/domain-wall-lab"
import { ParityCheckLab } from "@/components/qec/parity-check-lab"
import { SyndromeHistoryLab } from "@/components/qec/syndrome-history-lab"
import { MatchingGraphLab } from "@/components/qec/matching-graph-lab"
import { OutputPipelineLab, ProcessPlayground, SyndromeGraphLab } from "@/components/qec/rep-output-labs"

const B1 = "Block I · Why error correction"
const B2 = "Block II · The repetition code"
const B3 = "Block III · Syndromes & decoding"
const B4 = "Block IV · Circuits & their outputs"
const B5 = "Block V · Logical operations & beyond"

function Code({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl border border-border bg-secondary/40 p-4 font-mono text-xs leading-relaxed">
      {children}
    </pre>
  )
}

export const repetitionLecture: Lecture = {
  id: "qec1",
  tag: "RC",
  title: "The repetition code",
  subtitle: "From repeating yourself on a phone call to protecting qubits with parity measurements.",
  accent: "var(--rose)",
  group: "qec",
  blocks: [
    "Why physical qubits need correcting",
    "The repetition code & parity measurements",
    "Syndromes, defects & matching decoders",
    "Running the circuits & reading their outputs",
    "Logical gates, benchmarks & Shor's code",
  ],
  slides: [
    {
      id: "journey",
      block: B1,
      title: "The journey ahead",
      subtitle: "Classical first, then quantum",
      content: (
        <div className="space-y-5">
          <Lead>
            We follow roughly the historical route: start with simple classical methods for error correction, adapt
            them to qubits, see where they work and where they break, and then find genuinely quantum methods that do
            everything we need.
          </Lead>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="1 · Classical" tone="cyan">
              <p className="text-sm text-muted-foreground">Repetition and majority voting on a noisy line.</p>
            </Card>
            <Card title="2 · Quantum-ish" tone="violet">
              <p className="text-sm text-muted-foreground">
                The same code on qubits, made safe by measuring parities instead of values.
              </p>
            </Card>
            <Card title="3 · Truly quantum" tone="rose">
              <p className="text-sm text-muted-foreground">
                Codes that protect against every error type: Shor&apos;s code now, the surface code next time.
              </p>
            </Card>
          </div>
          <Callout variant="note" label="First question">
            What are quantum errors, and why do they need correcting?
          </Callout>
        </div>
      ),
    },
    {
      id: "realqubits",
      block: B1,
      title: "Why real qubits fall short",
      content: (
        <TwoCol
          ratio="1.4fr 1fr"
          left={
            <div className="space-y-4">
              <Lead>
                A qubit is an abstract idea: an ideal two-level quantum system. We build qubits out of physical
                systems, and those are never quite that ideal.
              </Lead>
              <Bullets
                marker="var(--rose)"
                items={[
                  <>
                    <Term>Extra levels.</Term> A superconducting qubit is an anharmonic oscillator. It has many levels;
                    we just use the bottom two. Ending up higher is <Term>leakage</Term>: the qubit stops playing the
                    game.
                  </>,
                  <>
                    <Term>Energy differences.</Term> The ground state is favoured, so we see{" "}
                    <Tex>{"|1\\rangle \\to |0\\rangle"}</Tex> decay that the ideal theory says should not happen.
                  </>,
                  <>
                    <Term>Imperfect gates</Term> and external pokes: radiation, thermal noise, crosstalk.
                  </>,
                  <>
                    <Term>Measurements lie.</Term> We classify a noisy analogue signal as 0 or 1, and neighbours leak in.
                  </>,
                ]}
              />
              <Callout variant="warn" label="The upshot">
                Superconducting, spin, photonic, topological: any qubit made from a real physical system will be at
                least a little bit rubbish. Our job is to craft the perfect qubits algorithms assume out of these noisy
                ones.
              </Callout>
            </div>
          }
          right={<LevelDiagram />}
        />
      ),
    },
    {
      id: "paulis",
      block: B1,
      title: "Reducing every error to X and Z",
      content: (
        <div className="space-y-5">
          <Lead>
            Suppose a gremlin applies some unknown unitary somewhere in the circuit. Any single-qubit matrix can be
            expanded in Paulis:
          </Lead>
          <Formula>{"U = \\alpha\\, I + \\beta\\, X + \\gamma\\, Y + \\delta\\, Z"}</Formula>
          <Formula>{"U|\\psi\\rangle = \\alpha|\\psi\\rangle + \\beta\\, X|\\psi\\rangle + \\gamma\\, Y|\\psi\\rangle + \\delta\\, Z|\\psi\\rangle"}</Formula>
          <p className="text-base leading-relaxed text-foreground/90">
            So an arbitrary error acts like a superposition of &quot;nothing&quot;, an <Tex>X</Tex>, a <Tex>Y</Tex>{" "}
            or a <Tex>Z</Tex>. And since <Tex>{"Y = iXZ"}</Tex>, it is enough to detect <Tex>X</Tex>s and{" "}
            <Tex>Z</Tex>s.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Bit flip · X" tone="cyan">
              <Formula>{"X|0\\rangle = |1\\rangle,\\quad X|1\\rangle = |0\\rangle"}</Formula>
            </Card>
            <Card title="Phase flip · Z" tone="violet">
              <Formula>{"Z|{+}\\rangle = |{-}\\rangle,\\quad Z|{-}\\rangle = |{+}\\rangle"}</Formula>
            </Card>
          </div>
          <Callout>Detect and correct bit flips and phase flips, and you can correct essentially everything.</Callout>
        </div>
      ),
    },
    {
      id: "why",
      block: B1,
      title: "Why we need quantum error correction",
      content: (
        <TwoCol
          ratio="1fr 1.2fr"
          left={
            <div className="space-y-4">
              <Lead>
                Shor&apos;s and Grover&apos;s algorithms assume perfect qubits. On noisy ones, imperfections build up
                until the output is nonsense.
              </Lead>
              <p className="text-base leading-relaxed text-foreground/90">
                Three-qubit Grover searching for two marked strings, <Tex>101</Tex> and <Tex>110</Tex>. Ideally each
                gets 50%. On hardware they get about a third each, and strings that should never appear show up
                anyway.
              </p>
              <p className="text-base leading-relaxed text-foreground/90">
                And this is a trivial search over eight options. Scale up and the wrong answers grow while the right
                ones shrink.
              </p>
              <Callout>
                We need <Term>logical qubits</Term>: flawless incarnations of quantum information, built from noisy
                physical qubits.
              </Callout>
            </div>
          }
          right={<GroverHistogram />}
        />
      ),
    },
    {
      id: "logical",
      block: B1,
      title: "Physical qubits and logical qubits",
      content: (
        <TwoCol
          ratio="1.2fr 1fr"
          left={
            <div className="space-y-4">
              <Lead>
                A <Term>physical qubit</Term> is the noisy thing on the chip. A <Term>logical qubit</Term> is the
                perfect thing you assume when writing an algorithm. We make one from many of the other.
              </Lead>
              <p className="text-base leading-relaxed text-foreground/90">
                The figure is a distance-3 surface code: 17 qubits and a lot of controlled operations, all of which
                must be repeated in every syndrome measurement round. We will meet syndrome rounds shortly.
              </p>
              <p className="text-base leading-relaxed text-foreground/90">
                And this is the minimal example: enough to show errors can be reduced a little, not enough to reduce
                them a lot, and before any computation on the encoded qubit.
              </p>
              <Callout variant="note">
                Fault tolerance needs many qubits and many gates, so it is a long-term goal, as are the algorithms
                that require it.
              </Callout>
              <Callout variant="warn" label="Read the small print">
                &quot;Logical qubit&quot; is also used for any encoded qubit, however small and weak the code. And some
                qubit counts include couplers and readout elements. Always ask how good the logical qubits are, and
                what was counted.
              </Callout>
            </div>
          }
          right={<SurfaceCodeD3 />}
        />
      ),
    },
    {
      id: "mitigation",
      block: B1,
      title: "Mitigation now, correction later",
      content: (
        <div className="space-y-5">
          <Lead>
            QEC proves scalable, fault-tolerant computing is possible given enough qubits. The overhead means that in
            the near term we mitigate instead: quicker, dirtier clean-up.
          </Lead>
          <div className="rounded-xl border border-border bg-card/60 p-5">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span className="text-amber">Error mitigation</span>
              <span className="text-emerald">Error correction</span>
            </div>
            <div className="my-3 h-2 rounded-full bg-gradient-to-r from-amber to-emerald" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>quick, dirty, available now</span>
              <span>clean, provable, huge overheads</span>
            </div>
          </div>
          <p className="text-base leading-relaxed text-foreground/90">
            We can hope for a continuous transition from one to the other, but it may well be abrupt: the day codes
            are good enough to count as error correction. In these lectures we focus on correction:
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            <Card title="Codes" tone="rose">
              <p className="text-sm text-muted-foreground">
                The <Term>repetition code</Term>, and the <Term>surface code</Term> as its generalisation.
              </p>
            </Card>
            <Card title="Techniques" tone="cyan">
              <p className="text-sm text-muted-foreground">
                <Term>Syndrome measurement</Term>, <Term>decoding</Term>, and <Term>logical operations</Term> for
                each code.
              </p>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "phone",
      block: B2,
      title: "Error correction on a phone call",
      content: (
        <div className="space-y-5">
          <Lead>
            You are on a noisy phone line and must answer a question with yes or no: one bit of information.
          </Lead>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title={<Tex>p</Tex>} tone="rose">
              <p className="text-sm text-muted-foreground">
                The probability a yes sounds like a no, or vice versa. A strange error model (real noise sounds like
                gibberish) but a simple one.
              </p>
            </Card>
            <Card title={<Tex>{"P_a"}</Tex>} tone="emerald">
              <p className="text-sm text-muted-foreground">
                The maximum acceptable chance of being misunderstood. Small talk: you do not care. Matters of life and
                death: you care a lot.
              </p>
            </Card>
          </div>
          <p className="text-base leading-relaxed text-foreground/90">
            Usually <Tex>{"p \\ll P_a"}</Tex> and there is nothing to worry about. But what if it is not, and we
            still need to be understood?
          </p>
        </div>
      ),
    },
    {
      id: "repetition",
      block: B2,
      title: "The repetition code",
      subtitle: "Say it again, and again",
      content: (
        <div className="space-y-5">
          <Lead>
            We repeat ourselves. &quot;No, no, no, no, no&quot; might arrive as &quot;no, no, yes, no, no&quot;, which
            still sounds pretty negative.
          </Lead>
          <p className="text-base leading-relaxed text-foreground/90">
            We have <Term>encoded</Term> one bit into many, making it tolerant to small faults. The receiver{" "}
            <Term>decodes</Term> by majority vote. Try it:
          </p>
          <RepChannelLab />
        </div>
      ),
    },
    {
      id: "scaling",
      block: B2,
      title: "How the failure probability scales",
      content: (
        <div className="space-y-5">
          <p className="text-base leading-relaxed text-foreground/90">
            A misunderstanding needs a majority of the copies to flip. Once: failure is <Tex>p</Tex>. Twice: a single
            flip is detectable but ambiguous. Three times: two flips are needed, so failure goes as <Tex>{"p^2"}</Tex>.
          </p>
          <Formula>
            {"P = \\sum_{n=\\lceil d/2\\rceil}^{d}\\binom{d}{n}p^n(1-p)^{d-n} \\;\\sim\\; \\left(\\frac{p}{1-p}\\right)^{\\lceil d/2\\rceil}"}
          </Formula>
          <FailureScalingLab />
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Threshold" tone="amber">
              <p className="text-sm text-muted-foreground">
                The binomial factor sets how low <Tex>p</Tex> must be. For repetition, just below 1/2. For quantum
                codes the combinatorics bite harder: about 1% for the surface code.
              </p>
            </Card>
            <Card title="Code distance" tone="violet">
              <p className="text-sm text-muted-foreground">
                We want <Tex>P</Tex> to fall exponentially in <Tex>d</Tex>, with <Tex>d</Tex> growing as a power of
                the qubit count. Repetition: <Tex>d</Tex> is the number of copies. Surface code:{" "}
                <Tex>{"d \\approx \\sqrt{n}"}</Tex>.
              </p>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "ingredients",
      block: B2,
      title: "Encoding and decoding",
      subtitle: "The four ingredients of any error-correction protocol",
      content: (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-4">
            <Card title="Input" tone="cyan">
              <p className="text-sm text-muted-foreground">Some information to protect.</p>
            </Card>
            <Card title="Encoding" tone="violet">
              <p className="text-sm text-muted-foreground">Transform it so it is easier to protect.</p>
            </Card>
            <Card title="Errors" tone="rose">
              <p className="text-sm text-muted-foreground">Random perturbations of the encoded message.</p>
            </Card>
            <Card title="Decoding" tone="emerald">
              <p className="text-sm text-muted-foreground">Deduce the input from the perturbed message.</p>
            </Card>
          </div>
          <Callout variant="note">
            The phone call was <Term>communication</Term>: send once, suffer errors once, decode once. Computation is
            different.
          </Callout>
        </div>
      ),
    },
    {
      id: "computation",
      block: B2,
      title: "Computation: correct as you go",
      content: (
        <div className="space-y-5">
          <Lead>
            In a computation every operation introduces errors, and how we perform the next operation often depends on
            there being none. So we must catch errors as they arise: constantly decode and re-encode.
          </Lead>
          <QecCycle />
        </div>
      ),
    },
    {
      id: "bitcycle",
      block: B2,
      title: "The repetition code for a bit",
      content: (
        <div className="space-y-5">
          <p className="text-base leading-relaxed text-foreground/90">
            Encode <Tex>0</Tex> as <Tex>000</Tex> and <Tex>1</Tex> as <Tex>111</Tex>. The &quot;operation&quot; is
            just waiting, during which the right-hand bit flips. Decoding spots the odd one out, flips it back, and the
            cycle continues.
          </p>
          <QecCycle variant="bits" />
          <Callout>
            We never fully decode and re-encode. We only do enough to find and fix the errors. That will matter a great
            deal for qubits.
          </Callout>
        </div>
      ),
    },
    {
      id: "fails",
      block: B2,
      title: "Why this fails for qubits",
      content: (
        <div className="space-y-5">
          <Lead>Encode a superposition the same way and we get an entangled state:</Lead>
          <Formula>{"a|0\\rangle + b|1\\rangle \\;\\to\\; a|000\\rangle + b|111\\rangle"}</Formula>
          <p className="text-base leading-relaxed text-foreground/90">
            Decoding needs information about the errors, and the only way to get information out is to measure. But
            measuring the bit values collapses the superposition.
          </p>
          <Callout variant="warn">
            To protect against bit flips we did something worse than a phase flip: we destroyed the superposition
            altogether.
          </Callout>
        </div>
      ),
    },
    {
      id: "parities",
      block: B2,
      title: "Measuring parities instead of values",
      content: (
        <div className="space-y-5">
          <Lead>
            We do not need the bit values. We only need to know which bits disagree with their neighbours. So we
            measure the <Term>parity of each neighbouring pair</Term>: same or different?
          </Lead>
          <DomainWallLab />
          <Callout>
            The parities are identical for encoded 0 and encoded 1: they reveal the errors and nothing about the
            message. The <Tex>{"\\neq"}</Tex> marks are the <Term>walls of the error domains</Term>, little flags
            saying &quot;a run of errors starts or ends here&quot;.
          </Callout>
        </div>
      ),
    },
    {
      id: "auxiliary",
      block: B3,
      title: "Parity measurements with auxiliary qubits",
      content: (
        <div className="space-y-5">
          <p className="text-base leading-relaxed text-foreground/90">
            Add one auxiliary qubit per neighbouring pair, start it in <Tex>{"|0\\rangle"}</Tex>, and target it with a
            CX from each code qubit in the pair:
          </p>
          <Formula>{"\\text{CX}|00\\rangle = |00\\rangle,\\; \\text{CX}|01\\rangle = |01\\rangle,\\; \\text{CX}|10\\rangle = |11\\rangle,\\; \\text{CX}|11\\rangle = |10\\rangle"}</Formula>
          <ParityCheckLab />
          <p className="text-base leading-relaxed text-foreground/90">
            Same values flip the auxiliary qubit zero or two times; different values flip it once. Net effect: a
            measurement of <Tex>{"Z_jZ_{j+1}"}</Tex>, the parity, without the values.
          </p>
        </div>
      ),
    },
    {
      id: "bell",
      block: B3,
      title: "The Bell states and their parities",
      subtitle: "Every combination of even and odd, in both bases",
      content: (
        <TwoCol
          ratio="1.15fr 1fr"
          left={
            <div className="space-y-4">
              <Formula>{"|\\Phi^\\pm\\rangle = \\tfrac{1}{\\sqrt2}\\big(|00\\rangle \\pm |11\\rangle\\big),\\quad |\\Psi^\\pm\\rangle = \\tfrac{1}{\\sqrt2}\\big(|01\\rangle \\pm |10\\rangle\\big)"}</Formula>
              <Formula>{"|\\Phi^+\\rangle = \\tfrac{1}{\\sqrt2}\\big(|{+}{+}\\rangle + |{-}{-}\\rangle\\big),\\quad |\\Phi^-\\rangle = \\tfrac{1}{\\sqrt2}\\big(|{+}{-}\\rangle + |{-}{+}\\rangle\\big)"}</Formula>
              <Formula>{"|\\Psi^+\\rangle = \\tfrac{1}{\\sqrt2}\\big(|{+}{+}\\rangle - |{-}{-}\\rangle\\big),\\quad |\\Psi^-\\rangle = \\tfrac{1}{\\sqrt2}\\big(|{-}{+}\\rangle - |{+}{-}\\rangle\\big)"}</Formula>
            </div>
          }
          right={
            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-center">
                <thead className="bg-secondary/50 text-sm text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">State</th>
                    <th className="px-3 py-2 font-medium">
                      <Tex>{"Z"}</Tex> parity
                    </th>
                    <th className="px-3 py-2 font-medium">
                      <Tex>{"X"}</Tex> parity
                    </th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {[
                    ["\\Phi^+", "even", "even"],
                    ["\\Phi^-", "even", "odd"],
                    ["\\Psi^+", "odd", "even"],
                    ["\\Psi^-", "odd", "odd"],
                  ].map(([s, z, x]) => (
                    <tr key={s} className="border-t border-border">
                      <td className="px-3 py-2.5">
                        <Tex>{`|${s}\\rangle`}</Tex>
                      </td>
                      <td className={z === "even" ? "text-cyan" : "text-rose"}>{z}</td>
                      <td className={x === "even" ? "text-cyan" : "text-rose"}>{x}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          }
        />
      ),
    },
    {
      id: "nodisturb",
      block: B3,
      title: "Parity measurements don't disturb superpositions",
      content: (
        <div className="space-y-5">
          <Lead>
            A parity measurement distinguishes the subspace spanned by <Tex>{"|00\\rangle, |11\\rangle"}</Tex> from the one
            spanned by <Tex>{"|01\\rangle, |10\\rangle"}</Tex>. It extracts no information about which state within a
            subspace we have, only something true for both, so it has no reason to disturb a superposition inside it.
          </Lead>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Outcome 0 · even" tone="cyan">
              <p className="text-sm text-muted-foreground">
                <Tex>{"|00\\rangle"}</Tex>, <Tex>{"|11\\rangle"}</Tex>, or any superposition, including{" "}
                <Tex>{"|\\Phi^+\\rangle"}</Tex> and <Tex>{"|\\Phi^-\\rangle"}</Tex>. Afterwards we still have exactly the same
                state.
              </p>
            </Card>
            <Card title="Outcome 1 · odd" tone="rose">
              <p className="text-sm text-muted-foreground">
                <Tex>{"|01\\rangle"}</Tex>, <Tex>{"|10\\rangle"}</Tex>, or any superposition, including{" "}
                <Tex>{"|\\Psi^\\pm\\rangle"}</Tex>, which also survive untouched.
              </p>
            </Card>
          </div>
          <Callout variant="note">
            Only a superposition of even-parity states <em>with</em> odd-parity states forces the measurement to choose and
            disturb it. This is why syndrome measurements leave an encoded superposition like{" "}
            <Tex>{"\\tfrac{1}{\\sqrt2}(|000\\rangle + |111\\rangle)"}</Tex> intact.
          </Callout>
        </div>
      ),
    },
    {
      id: "syndrome",
      block: B3,
      title: "Syndrome measurement",
      content: (
        <TwoCol
          ratio="1.2fr 1fr"
          left={<SyndromeCircuit />}
          right={
            <div className="space-y-4">
              <p className="text-base leading-relaxed text-foreground/90">
                Encode with <Tex>{"X^b"}</Tex>, repeat the parity round <Tex>n</Tex> times, measure the code qubits,
                and apply a final correction <Tex>{"X^c"}</Tex>.
              </p>
              <p className="text-base leading-relaxed text-foreground/90">
                These checks are a <Term>syndrome measurement</Term> and their outcomes are the{" "}
                <Term>syndrome</Term>. Every code has them. Usually 0 means fine and 1 means &quot;warning, some
                error happened&quot;.
              </p>
              <Callout>
                A classical <Term>decoding algorithm</Term> solves the puzzle: given the clues, what errors most
                likely happened and how do we undo them?
              </Callout>
            </div>
          }
        />
      ),
    },
    {
      id: "between",
      block: B3,
      title: "Decoding when errors happen between rounds",
      content: (
        <div className="space-y-4">
          <p className="text-base leading-relaxed text-foreground/90">
            An unrealistically simple model first: errors strike only between parity rounds, never during them. Time
            runs upward. Rather than reading the raw syndrome, look at what has <Term>changed</Term> since the round
            below; those changes are the <Term>defects</Term>.
          </p>
          <SyndromeHistoryLab preset="A" view="syndrome" />
          <Callout>
            Each bit flip creates a pair of defects either side of one bit. Even a flip that later undoes itself is
            caught: we expected a warning and did not see one.
          </Callout>
        </div>
      ),
    },
    {
      id: "lies",
      block: B3,
      title: "Decoding when measurements can lie",
      content: (
        <div className="space-y-4">
          <p className="text-base leading-relaxed text-foreground/90">
            Now each parity measurement can also randomly report the wrong value. Switch to <em>Changes</em> to see
            the difference.
          </p>
          <SyndromeHistoryLab preset="B" view="defects" />
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Bit flip" tone="cyan">
              <p className="text-sm text-muted-foreground">
                Defects with <Term>space-like</Term> separation: a horizontal pair.
              </p>
            </Card>
            <Card title="Measurement error" tone="violet">
              <p className="text-sm text-muted-foreground">
                Defects with <Term>time-like</Term> separation: a vertical pair.
              </p>
            </Card>
          </div>
          <Callout variant="note">
            Pairing is now a 2D problem in space plus time, so majority voting no longer works. For the surface code it
            becomes 3D, with essentially the same algorithm.
          </Callout>
        </div>
      ),
    },
    {
      id: "mwpm",
      block: B3,
      title: "Minimum weight perfect matching",
      content: (
        <div className="space-y-4">
          <p className="text-base leading-relaxed text-foreground/90">
            A <Term>graph</Term> is a set of nodes joined by edges. A <Term>perfect matching</Term> picks edges so that
            every node is touched by exactly one. Give edges weights, and the <Term>minimum weight</Term> perfect
            matching is the one with the smallest total.
          </p>
          <MatchingGraphLab />
        </div>
      ),
    },
    {
      id: "matching",
      block: B3,
      title: "Matching defects",
      content: (
        <div className="space-y-4">
          <p className="text-base leading-relaxed text-foreground/90">
            Defects are nodes. The weight of an edge is the number of errors needed to create that pair: one step per
            bit flip sideways, one per lying measurement upward. A defect can also pair with an end of the chain. The
            minimum-weight matching is the smallest set of errors that explains everything.
          </p>
          <SyndromeHistoryLab preset="B" view="matching" />
          <Callout>
            This is efficiently computable with Edmonds&apos; <Term>Blossom</Term> algorithm. Try adding errors until
            the matching guesses wrong: that is a logical error.
          </Callout>
        </div>
      ),
    },
    {
      id: "memory",
      block: B4,
      title: "Memory experiments: building the circuit",
      subtitle: "d = 3 code qubits, T syndrome rounds",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <p className="text-base leading-relaxed text-foreground/90">
                In fault-tolerant computation, syndrome results arrive <em>while</em> the algorithm runs. For now we run{" "}
                <Term>memory experiments</Term>: store a logical value, measure the syndrome repeatedly, read out the
                logical qubit, and fix the errors in post-processing.
              </p>
              <p className="text-base leading-relaxed text-foreground/90">
                Add <Tex>d</Tex> code qubits and <Tex>d-1</Tex> <Term>link qubits</Term>, each sitting between and
                linking a pair of code qubits. Each round targets every link qubit with two CXs, so it holds{" "}
                <Tex>{"Z_jZ_{j+1}"}</Tex>, then measures it into a fresh register and resets it.
              </p>
              <Callout variant="note">
                <code className="font-mono text-sm">transpile(qc, initial_layout=[0,2,4,1,3])</code> puts each link qubit between the
                code qubits it compares, as drawn on the next slide.
              </Callout>
            </div>
          }
          right={
            <Code>{`code_qubit = QuantumRegister(d, 'code_qubit')
link_qubit = QuantumRegister(d-1, 'link_qubit')
qc.add_register(code_qubit)
qc.add_register(link_qubit)

# one syndrome round (run T times)
qc.barrier()
for j in range(d-1):
    qc.cx(code_qubit[j], link_qubit[j])
for j in range(d-1):
    qc.cx(code_qubit[j+1], link_qubit[j])

link_bit = ClassicalRegister(d-1, 'round_'+str(T)+'_link_bit')
qc.add_register(link_bit)
for j in range(d-1):
    qc.measure(link_qubit[j], link_bit[j])
    qc.reset(link_qubit[j])
T += 1

# final readout
code_bit = ClassicalRegister(d, 'code_bit')
qc.add_register(code_bit)
for j in range(d):
    qc.measure(code_qubit[j], code_bit[j])`}</Code>
          }
        />
      ),
    },
    {
      id: "process-steps",
      block: B4,
      title: "process_1 and process_2",
      subtitle: "Two steps that reshape the raw output string",
      content: (
        <div className="space-y-4">
          <p className="text-base leading-relaxed text-foreground/90">
            The raw string from Qiskit is not yet in the space-time picture we decode. Two short steps convert it. Take{" "}
            <Tex>d=3</Tex>, <Tex>T=2</Tex>, and an <Tex>X</Tex> on the middle code qubit between rounds 0 and 1:
          </p>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/60 text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-2 font-medium">
                    Step
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    String
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    What it holds
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-border">
                  <td className="px-4 py-2 font-mono text-muted-foreground">raw</td>
                  <td className="whitespace-pre px-4 py-2 font-mono text-foreground">{"010 11 00"}</td>
                  <td className="px-4 py-2 text-muted-foreground">final code readout, round 1, round 0</td>
                </tr>
                <tr className="border-t border-border">
                  <td className="px-4 py-2 font-mono text-[var(--cyan)]">process_1</td>
                  <td className="whitespace-pre px-4 py-2 font-mono text-foreground">{"0 0  11 11 00"}</td>
                  <td className="px-4 py-2 text-muted-foreground">
                    two logical bits, then final syndrome, round 1, round 0
                  </td>
                </tr>
                <tr className="border-t border-border">
                  <td className="px-4 py-2 font-mono text-[var(--violet)]">process_2</td>
                  <td className="whitespace-pre px-4 py-2 font-mono text-foreground">{"0 0  00 11 00"}</td>
                  <td className="px-4 py-2 text-muted-foreground">
                    two logical bits, then the change in each round
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="process_1: use the final readout" tone="cyan">
              <p className="text-sm text-muted-foreground">
                The final measurement of the code qubits plays two roles. Comparing neighbouring bits gives one last
                syndrome round, which cannot lie because it comes straight from the bits. Its two end bits are the
                logical value, kept twice, once from each end of the chain. A double space separates the logical part
                from the syndrome part.
              </p>
            </Card>
            <Card title="process_2: keep only the changes" tone="violet">
              <p className="text-sm text-muted-foreground">
                XOR each syndrome round with the round before it, leaving round 0 as it is. A <Tex>1</Tex> now marks
                where the syndrome changed, which is a defect from the earlier slides. Here the single error gives one
                pair of defects, both in round 1.
              </p>
            </Card>
          </div>
          <Callout variant="note">
            The names <code className="font-mono">process_1</code> and <code className="font-mono">process_2</code>{" "}
            are ours, but the output format they produce is a convention from <Term>qiskit-qec</Term>: logical readout
            first, a double space, then syndrome changes with the newest round on the left. Its{" "}
            <code className="font-mono">RepetitionCodeCircuit</code> does both steps internally, and its decoders read
            strings in this form.
          </Callout>
        </div>
      ),
    },
    {
      id: "outputs",
      block: B4,
      title: "From raw output to defects",
      subtitle: "Ten circuits, each with one X inserted by hand",
      content: (
        <div className="space-y-4">
          <p className="text-base leading-relaxed text-foreground/90">
            Without errors, every shot gives <code className="font-mono">{"'000 00 00'"}</code>. Qiskit lists
            registers right to left in the order they were added, highest index first within each: the final code
            readout on the left, then the syndrome rounds with round 0 on the right. Pick an inserted error to see
            its output.
          </p>
          <OutputPipelineLab />
        </div>
      ),
    },
    {
      id: "processing",
      block: B4,
      title: "Processing: final syndrome, logical value, changes",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <Card title="process_1" tone="cyan">
                <p className="text-sm text-muted-foreground">
                  The final code readout gives two things: a last, inferred syndrome round (compare neighbouring bits),
                  and the logical value. Keep <em>two</em> opinions on it, one from each end of the code.
                </p>
              </Card>
              <Card title="process_2" tone="violet">
                <p className="text-sm text-muted-foreground">
                  It is the <Term>changes</Term> in syndrome that matter. Replace each round with its XOR against the
                  round before, exactly the defects from earlier.
                </p>
              </Card>
              <ProcessPlayground />
            </div>
          }
          right={
            <Code>{`def process_1(output):
    output = output.split(' ')
    logical = output[0][0]+' '+output[0][-1]
    final = ''
    for j in range(d-1):
        if output[0][j]==output[0][j+1]:
            final += '0'
        else:
            final += '1'
    output[0] = final
    return logical + '  ' + ' '.join(output)

def process_2(output):
    output = output.split('  ')
    logical = output[0]
    syndrome = output[1].split(' ')[::-1]
    changes = [syndrome[0]]
    for t in range(T):
        change = ''
        for j in range(d-1):
            if syndrome[t][j]==syndrome[t+1][j]:
                change += '0'
            else:
                change += '1'
        changes.append(change)
    return logical + '  ' + ' '.join(changes[::-1])`}</Code>
          }
        />
      ),
    },
    {
      id: "syndromegraph",
      block: B4,
      title: "From defects to a syndrome graph",
      subtitle: "Nodes are defects; an edge joins the two defects made by one error",
      content: (
        <div className="space-y-4">
          <p className="text-base leading-relaxed text-foreground/90">
            Build the graph with <code className="font-mono">rustworkx</code>: one edge per example error. To explain an
            output, find its nodes, then a set of edges forming paths that end on them. Those edges are a set of errors
            that could have caused it.
          </p>
          <SyndromeGraphLab />
          <Callout>
            For <code className="font-mono">{"'010 01 00'"}</code>, nodes 2 and 6 are not neighbours, but errors 4 and 8
            together connect them via node 5: their outputs add bitwise to exactly this string. Choosing the cheapest
            such set is minimum weight perfect matching.
          </Callout>
        </div>
      ),
    },
    {
      id: "logicalops",
      block: B5,
      title: "Logical operations",
      content: (
        <div className="space-y-5">
          <Lead>Protecting a qubit is not enough; we also need to compute with it.</Lead>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Logical X · easy" tone="emerald">
              <Formula>{"\\bar X = X_0X_1X_2,\\qquad \\bar X|000\\rangle = |111\\rangle"}</Formula>
              <p className="mt-2 text-sm text-muted-foreground">
                Flip every qubit. Imperfect <Tex>X</Tex> gates just add a few more errors, which the following
                syndrome rounds catch as usual.
              </p>
            </Card>
            <Card title="Logical Rx · hard" tone="rose">
              <Formula>{"\\cos\\theta\\,|0\\rangle - i\\sin\\theta\\,|1\\rangle \\to \\cos\\theta\\,|000\\rangle - i\\sin\\theta\\,|111\\rangle"}</Formula>
              <p className="mt-2 text-sm text-muted-foreground">
                Needs entangling gates between code qubits that can spread errors, or taking the code apart, which
                leaves the qubit unprotected.
              </p>
            </Card>
          </div>
          <Callout variant="warn">
            Too few fault-tolerant gates, and no protection against phase flips. The repetition code is a good first
            example, but it cannot give us fault-tolerant quantum computation.
          </Callout>
        </div>
      ),
    },
    {
      id: "logicalz",
      block: B5,
      title: "Logical Z",
      subtitle: "Leave 0 alone, give 1 a minus sign",
      content: (
        <div className="space-y-5">
          <Lead>
            We want <Tex>{"\\bar Z|\\bar 0\\rangle = |\\bar 0\\rangle"}</Tex> and{" "}
            <Tex>{"\\bar Z|\\bar 1\\rangle = -|\\bar 1\\rangle"}</Tex>. There is more than one way to get it.
          </Lead>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Option 1 · Z on every qubit" tone="cyan">
              <Formula>{"Z^{\\otimes d}|0\\cdots0\\rangle = |0\\cdots0\\rangle,\\quad Z^{\\otimes d}|1\\cdots1\\rangle = (-1)^d|1\\cdots1\\rangle"}</Formula>
              <p className="mt-2 text-sm text-muted-foreground">
                Each <Tex>Z</Tex> leaves 0 alone and gives 1 a minus sign, so <Tex>{"|1\\cdots1\\rangle"}</Tex> picks up{" "}
                <Tex>{"(-1)^d"}</Tex>. That is a logical <Tex>Z</Tex> only when <Tex>d</Tex> is odd.
              </p>
            </Card>
            <Card title="Option 2 · Z on one qubit" tone="rose">
              <Formula>{"Z_j|0\\cdots0\\rangle = |0\\cdots0\\rangle,\\quad Z_j|1\\cdots1\\rangle = -|1\\cdots1\\rangle"}</Formula>
              <p className="mt-2 text-sm text-muted-foreground">
                A single <Tex>Z</Tex> on any qubit <Tex>j</Tex> does the job for any <Tex>d</Tex>. Simpler, and a warning
                sign.
              </p>
            </Card>
          </div>
          <Callout variant="warn">
            If one physical <Tex>Z</Tex> is a logical <Tex>Z</Tex>, then one phase-flip error is a logical error. The
            repetition code gives no protection against phase flips at all.
          </Callout>
        </div>
      ),
    },
    {
      id: "goodcode",
      block: B5,
      title: "Towards a good quantum code",
      subtitle: "The repetition code treats z very differently from x",
      content: (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="1 · States" tone="cyan">
              <p className="mb-2 text-sm text-muted-foreground">Z states are products, X states are entangled.</p>
              <Formula>{"|{+}\\rangle \\to \\tfrac{1}{\\sqrt2}\\big(|000\\rangle+|111\\rangle\\big)"}</Formula>
            </Card>
            <Card title="2 · Measurement" tone="violet">
              <p className="text-sm text-muted-foreground">
                Distinguishing logical <Tex>{"|0\\rangle"}</Tex>, <Tex>{"|1\\rangle"}</Tex> needs one qubit.
                Distinguishing <Tex>{"|{+}\\rangle"}</Tex>, <Tex>{"|{-}\\rangle"}</Tex> needs all <Tex>d</Tex>.
              </p>
            </Card>
            <Card title="3 · Flips" tone="rose">
              <p className="mb-2 text-sm text-muted-foreground">
                A logical bit flip takes <Tex>d</Tex> gates; a logical phase flip takes one, on any qubit:
              </p>
              <Formula>{"Z_j\\,\\tfrac{1}{\\sqrt2}\\big(|000\\rangle+|111\\rangle\\big) = \\tfrac{1}{\\sqrt2}\\big(|000\\rangle-|111\\rangle\\big)"}</Formula>
            </Card>
          </div>
          <Callout>
            It is not good when things are too easy, because they are easy for errors too. A truly quantum code must
            make <em>every</em> logical operation hard for noise to perform by accident.
          </Callout>
        </div>
      ),
    },
    {
      id: "benchmark",
      block: B5,
      title: "Where the repetition code is useful: benchmarking",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <p className="text-base leading-relaxed text-foreground/90">
                It cannot protect a universal computation, but it is the simplest way to test the whole QEC pipeline on
                hardware: encode, measure syndromes, decode. Minimum size: 3 code qubits plus 2 auxiliary, and it is
                very flexible about connectivity.
              </p>
              <p className="text-base leading-relaxed text-foreground/90">
                Run two circuits, one encoding 0 and one encoding 1, with the syndrome round repeated{" "}
                <Tex>{"T/\\Delta t"}</Tex> times. Qiskit post-processes the raw bit strings into only the syndrome{" "}
                <em>changes</em>, exactly the defects we decode.
              </p>
              <Callout variant="note" label="Choose your qubits">
                Pick a line of physically connected qubits on the device and alternate code and link qubits along
                it, so every CX acts on neighbours. Fix this choice with an <Term>initial layout</Term>.
              </Callout>
            </div>
          }
          right={
            <div className="space-y-4">
              <pre className="overflow-x-auto rounded-xl border border-border bg-secondary/40 p-4 font-mono text-xs leading-relaxed">
                {`line = [13,14,0,1,2,12,11,3,4,10,9,5,6,8,7]

initial_layout = {}
for j in range(d):
    initial_layout[code.code_qubit[j]] = line[2*j]
for j in range(d-1):
    initial_layout[code.link_qubit[j]] = line[2*j+1]`}
              </pre>
              <Card title="43-qubit experiment" tone="amber">
                <p className="text-sm text-muted-foreground">
                  Codes from <Tex>{"d=3"}</Tex> to <Tex>{"d=23"}</Tex> on a 53-qubit superconducting device. The
                  logical error rate was bumpier than theory, but consistent with exponential decay in <Tex>d</Tex>.
                </p>
                <a
                  href="https://doi.org/10.1088/2058-9565/aba038"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-xs text-primary underline underline-offset-2"
                >
                  J. R. Wootton, Quantum Sci. Technol. (2020)
                </a>
              </Card>
            </div>
          }
        />
      ),
    },
    {
      id: "shor",
      block: B5,
      title: "Concatenation, phase-flip codes and Shor's code",
      content: (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Concatenation" tone="cyan">
              <p className="text-sm text-muted-foreground">
                Encode three qubits into one better qubit. Do it three times, then encode those three. Nine qubits,
                better protected still. Repeat as needed.
              </p>
            </Card>
            <Card title="Phase-flip code" tone="violet">
              <p className="mb-2 text-sm text-muted-foreground">Repeat in the X basis instead:</p>
              <Formula>{"|{+}\\rangle \\to |{+}{+}{+}\\rangle,\\quad |{-}\\rangle \\to |{-}{-}{-}\\rangle"}</Formula>
              <p className="mt-2 text-sm text-muted-foreground">Parities now compare pairs in the X basis.</p>
            </Card>
            <Card title="Shor's 9-qubit code" tone="rose">
              <p className="text-sm text-muted-foreground">
                Concatenate a phase-flip code with bit-flip codes and you are protected against both.
              </p>
            </Card>
          </div>
          <Callout>
            Each code protects against one error type. Shor&apos;s idea (1995) was to put one inside the other.
          </Callout>
        </div>
      ),
    },
    {
      id: "phaseflip",
      block: B5,
      title: "The phase-flip code",
      subtitle: "The repetition code, seen through Hadamards",
      content: (
        <div className="space-y-5">
          <Lead>
            A phase flip on <Tex>{"|{\\pm}\\rangle"}</Tex> acts exactly like a bit flip on <Tex>{"|0\\rangle,|1\\rangle"}</Tex>:
          </Lead>
          <Formula>{"Z|{+}\\rangle = |{-}\\rangle,\\qquad Z|{-}\\rangle = |{+}\\rangle,\\qquad HZH = X"}</Formula>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Encode" tone="cyan">
              <p className="mb-2 text-sm text-muted-foreground">
                Bit-flip encoder, then <Tex>H</Tex> on every qubit:
              </p>
              <Formula>{"\\alpha|0\\rangle+\\beta|1\\rangle \\to \\alpha|{+}{+}{+}\\rangle+\\beta|{-}{-}{-}\\rangle"}</Formula>
            </Card>
            <Card title="Measure" tone="violet">
              <p className="mb-2 text-sm text-muted-foreground">
                Parities in the X basis instead of the Z basis:
              </p>
              <Formula>{"X_0X_1,\\qquad X_1X_2"}</Formula>
            </Card>
            <Card title="Correct" tone="emerald">
              <p className="text-sm text-muted-foreground">
                Same syndrome table as before: the outcomes point to the qubit with the phase flip. Undo it with{" "}
                <Tex>Z</Tex> on that qubit.
              </p>
            </Card>
          </div>
          <Callout variant="warn">
            The trade-off flips too: now a single <Tex>X</Tex> on one qubit is a logical error. One code alone cannot
            protect against both error types.
          </Callout>
        </div>
      ),
    },
    {
      id: "shorcode",
      block: B5,
      title: "Shor's 9-qubit code",
      subtitle: "A phase-flip code made of bit-flip codes",
      content: (
        <div className="space-y-5">
          <Lead>
            Encode with the phase-flip code, then encode each of its three qubits with a bit-flip code. Inner blocks
            catch <Tex>X</Tex> errors, the outer layer catches <Tex>Z</Tex> errors.
          </Lead>
          <Formula>{"|0_L\\rangle = \\frac{1}{2\\sqrt2}\\big(|000\\rangle+|111\\rangle\\big)^{\\otimes 3},\\qquad |1_L\\rangle = \\frac{1}{2\\sqrt2}\\big(|000\\rangle-|111\\rangle\\big)^{\\otimes 3}"}</Formula>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Bit-flip checks · 6 of them" tone="cyan">
              <p className="mb-2 text-sm text-muted-foreground">Two Z parities inside each block of three:</p>
              <Formula>{"Z_1Z_2,\\ Z_2Z_3,\\quad Z_4Z_5,\\ Z_5Z_6,\\quad Z_7Z_8,\\ Z_8Z_9"}</Formula>
            </Card>
            <Card title="Phase-flip checks · 2 of them" tone="violet">
              <p className="mb-2 text-sm text-muted-foreground">Compare the signs of neighbouring blocks:</p>
              <Formula>{"X_1X_2X_3X_4X_5X_6,\\qquad X_4X_5X_6X_7X_8X_9"}</Formula>
            </Card>
          </div>
          <Callout variant="note" label="Parameters">
            9 physical qubits, 1 logical qubit, distance 3: written <Tex>{"[[9,1,3]]"}</Tex>. Logical operators need
            weight 3, for example <Tex>{"\\bar X = Z_1Z_4Z_7"}</Tex> and <Tex>{"\\bar Z = X_1X_2X_3"}</Tex>.
          </Callout>
        </div>
      ),
    },
    {
      id: "shorcorrect",
      block: B5,
      title: "Correcting any single-qubit error",
      content: (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="X on one qubit" tone="cyan">
              <p className="text-sm text-muted-foreground">
                The two Z checks of its block point to it, exactly as in the bit-flip code. Undo it with <Tex>X</Tex>.
              </p>
            </Card>
            <Card title="Z on one qubit" tone="violet">
              <p className="text-sm text-muted-foreground">
                It flips the sign of its whole block. The X checks find <em>which block</em>, not which qubit, and
                that is enough: <Tex>Z</Tex> on any qubit of that block fixes it.
              </p>
            </Card>
            <Card title="Y on one qubit" tone="rose">
              <p className="text-sm text-muted-foreground">
                Since <Tex>{"Y \\propto XZ"}</Tex>, both kinds of check fire. Correct the <Tex>X</Tex> and the{" "}
                <Tex>Z</Tex> parts separately.
              </p>
            </Card>
          </div>
          <TwoCol
            left={
              <Callout variant="physics" label="Degeneracy">
                <Tex>{"Z_1"}</Tex> and <Tex>{"Z_2"}</Tex> have the same effect on the code, because{" "}
                <Tex>{"Z_1Z_2"}</Tex> is a check and leaves code states alone. Different errors can need the same
                correction, which has no classical analogue.
              </Callout>
            }
            right={
              <Callout variant="note" label="Any error at all">
                Any single-qubit error is a combination of <Tex>I, X, Y, Z</Tex>. Measuring the checks collapses it
                onto one of them, so correcting those four corrects everything, including small rotations.
              </Callout>
            }
          />
          <Callout variant="physics" label="Next time">
            Shor&apos;s code kick-started quantum error correction. Next we meet the <Term>surface code</Term>: the
            generalisation of the repetition code that protects against both bit and phase flips, and the one we
            actually want to build.
          </Callout>
        </div>
      ),
    },
  ],
}
