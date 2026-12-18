"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex, TexBlock } from "../primitives"

const B1 = "Block 1 · Asking an oracle"
const B2 = "Block 2 · Deutsch–Jozsa"
const B3 = "Block 3 · Bernstein–Vazirani"

export const basicAlgsLecture: Lecture = {
  id: "ba",
  tag: "BA",
  group: "algs",
  title: "Basic Algorithms",
  subtitle: "Query complexity, phase oracles, and the first two quantum speed-ups: Deutsch–Jozsa and Bernstein–Vazirani.",
  accent: "var(--amber)",
  wip: true,
  blocks: [
    "The query model, and why every algorithm starts with a Hadamard layer",
    "Deutsch–Jozsa: constant or balanced in a single query",
    "Bernstein–Vazirani: reading a hidden string out of the phases",
  ],
  slides: [
    {
      id: "ba-intro",
      block: B1,
      title: "Counting questions",
      subtitle: "The function is a black box; the cost is how often we ask it",
      content: (
        <>
          <Lead>
            We are handed a function <Tex>{"f:\\{0,1\\}^n\\to\\{0,1\\}"}</Tex> that we cannot look inside. All we may do is
            evaluate it. The <Term>query complexity</Term> of a problem is the number of evaluations needed to answer a
            question about <Tex>{"f"}</Tex>.
          </Lead>
          <TwoCol
            left={
              <Card title="Classically" tone="default">
                <p className="text-sm leading-relaxed">
                  A query is one input <Tex>{"x"}</Tex> in, one bit <Tex>{"f(x)"}</Tex> out. Learning about{" "}
                  <Tex>{"f"}</Tex> means choosing inputs one at a time.
                </p>
              </Card>
            }
            right={
              <Card title="Quantumly" tone="amber">
                <p className="text-sm leading-relaxed">
                  A query is one application of the oracle <Tex>{"U_f"}</Tex>. It is unitary, so it can act on a
                  superposition of inputs.
                </p>
              </Card>
            }
          />
          <Callout variant="warn" label="Fair comparison">
            Querying a superposition is not the same as getting <Tex>{"2^n"}</Tex> answers. A measurement still returns{" "}
            <Tex>{"n"}</Tex> bits. The algorithms in this lecture win by making the amplitudes interfere so that those{" "}
            <Tex>{"n"}</Tex> bits are the ones we want.
          </Callout>
        </>
      ),
    },
    {
      id: "ba-oracles",
      block: B1,
      title: "Two oracles, one function",
      subtitle: "A recap from Gates → Circuits",
      content: (
        <>
          <TwoCol
            left={
              <Card title="Boolean oracle" tone="cyan">
                <TexBlock>{"U_f^b\\,|x\\rangle\\otimes|y\\rangle=|x\\rangle\\otimes|y\\oplus f(x)\\rangle"}</TexBlock>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Any classical program for <Tex>{"f"}</Tex> compiles to this, via compute–copy–uncompute.
                </p>
              </Card>
            }
            right={
              <Card title="Phase oracle" tone="violet">
                <TexBlock>{"U_f^p\\,|x\\rangle=(-1)^{f(x)}|x\\rangle"}</TexBlock>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  The answer is written into a sign, not into a register.
                </p>
              </Card>
            }
          />
          <Formula>{"U_f^b\\,|x\\rangle\\otimes|-\\rangle=(-1)^{f(x)}\\,|x\\rangle\\otimes|-\\rangle"}</Formula>
          <Lead>
            With the target in <Tex>{"|-\\rangle"}</Tex>, phase kickback turns the Boolean oracle into the phase oracle. From
            here on, <Tex>{"U_f"}</Tex> means <Tex>{"U_f^p"}</Tex>, and one use of it counts as one query.
          </Lead>
        </>
      ),
    },
    {
      id: "ba-superposition",
      block: B1,
      title: "Query everything at once",
      subtitle: "…and learn nothing, unless you interfere",
      content: (
        <>
          <Formula>{"U_f\\,H^{\\otimes n}|0\\rangle^{\\otimes n}=\\frac{1}{2^{n/2}}\\sum_{x\\in\\{0,1\\}^n}(-1)^{f(x)}|x\\rangle"}</Formula>
          <Bullets
            items={[
              <>
                One query has stamped every value of <Tex>{"f"}</Tex> onto the state, as a sign on each of the{" "}
                <Tex>{"2^n"}</Tex> basis states.
              </>,
              <>
                Measuring now is useless: every <Tex>{"|x\\rangle"}</Tex> has probability <Tex>{"2^{-n}"}</Tex>, whatever{" "}
                <Tex>{"f"}</Tex> is. Signs are invisible in the computational basis.
              </>,
              <>
                So we must change basis before measuring. The natural choice is another <Tex>{"H^{\\otimes n}"}</Tex>.
              </>,
            ]}
          />
          <Callout variant="idea" label="The identity to remember">
            <TexBlock>{"H^{\\otimes n}|z\\rangle=\\frac{1}{2^{n/2}}\\sum_x(-1)^{z\\cdot x}|x\\rangle,\\qquad z\\cdot x=\\textstyle\\sum_j z_jx_j\\bmod 2"}</TexBlock>
          </Callout>
        </>
      ),
    },
    {
      id: "dj-problem",
      block: B2,
      title: "Constant or balanced?",
      subtitle: "A promise problem",
      content: (
        <TwoCol
          left={
            <>
              <Lead>
                We are promised <Tex>{"f"}</Tex> is one of two kinds, and must say which.
              </Lead>
              <Bullets
                items={[
                  <>
                    <Term>Constant</Term>: <Tex>{"f(x)=b"}</Tex> for all <Tex>{"x"}</Tex>, so either all zeros or all
                    ones.
                  </>,
                  <>
                    <Term>Balanced</Term>: <Tex>{"f(x)=0"}</Tex> on exactly half the inputs and <Tex>{"1"}</Tex> on the
                    other half.
                  </>,
                ]}
              />
            </>
          }
          right={
            <Card title="Classical cost" tone="default">
              <ul className="flex flex-col gap-2 text-sm leading-relaxed">
                <li>
                  Two different outputs prove <Term>balanced</Term> immediately.
                </li>
                <li>
                  Seeing the same output does not prove constant: a balanced function can agree on up to{" "}
                  <Tex>{"2^{n-1}"}</Tex> inputs.
                </li>
                <li>
                  With certainty: <Tex>{"2^{n-1}+1"}</Tex> queries in the worst case.
                </li>
                <li>
                  Allowing error: <Tex>{"k"}</Tex> random queries fail with probability about <Tex>{"2^{1-k}"}</Tex>.
                </li>
              </ul>
            </Card>
          }
        />
      ),
    },
    {
      id: "dj-deutsch",
      block: B2,
      title: "Warm-up: Deutsch, n = 1",
      subtitle: "Four functions on one bit",
      content: (
        <>
          <Lead>
            With <Tex>{"n=1"}</Tex> there are four functions: two constant and two balanced. Run{" "}
            <Tex>{"H\\,U_f\\,H"}</Tex> on <Tex>{"|0\\rangle"}</Tex>.
          </Lead>
          <div className="overflow-x-auto">
            <table className="w-full max-w-3xl border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">f(0), f(1)</th>
                  <th className="py-2 pr-4 font-medium">Kind</th>
                  <th className="py-2 pr-4 font-medium">After U_f H</th>
                  <th className="py-2 font-medium">After H</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className="py-2 pr-4 font-mono">0, 0</td>
                  <td className="py-2 pr-4">Constant</td>
                  <td className="py-2 pr-4"><Tex>{"|+\\rangle"}</Tex></td>
                  <td className="py-2"><Tex>{"|0\\rangle"}</Tex></td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2 pr-4 font-mono">1, 1</td>
                  <td className="py-2 pr-4">Constant</td>
                  <td className="py-2 pr-4"><Tex>{"-|+\\rangle"}</Tex></td>
                  <td className="py-2"><Tex>{"-|0\\rangle"}</Tex></td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2 pr-4 font-mono">0, 1</td>
                  <td className="py-2 pr-4">Balanced</td>
                  <td className="py-2 pr-4"><Tex>{"|-\\rangle"}</Tex></td>
                  <td className="py-2"><Tex>{"|1\\rangle"}</Tex></td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-mono">1, 0</td>
                  <td className="py-2 pr-4">Balanced</td>
                  <td className="py-2 pr-4"><Tex>{"-|-\\rangle"}</Tex></td>
                  <td className="py-2"><Tex>{"-|1\\rangle"}</Tex></td>
                </tr>
              </tbody>
            </table>
          </div>
          <Callout variant="note" label="What happened">
            The global sign carries <Tex>{"f(0)"}</Tex>, which we cannot see and do not need. The relative sign carries{" "}
            <Tex>{"f(0)\\oplus f(1)"}</Tex>, which the final Hadamard turns into a bit. One query; classically you need two.
          </Callout>
        </>
      ),
    },
    {
      id: "dj-general",
      block: B2,
      title: "Deutsch–Jozsa",
      subtitle: "One query, for any n",
      content: (
        <TwoCol
          ratio="1.15fr 1fr"
          left={
            <>
              <Formula>{"H^{\\otimes n}U_fH^{\\otimes n}|0\\rangle^{\\otimes n}=\\frac{1}{2^n}\\sum_{z}\\Big(\\sum_x(-1)^{f(x)+z\\cdot x}\\Big)|z\\rangle"}</Formula>
              <Lead>
                Look only at the all-zeros outcome, <Tex>{"z=0\\cdots0"}</Tex>, where <Tex>{"z\\cdot x=0"}</Tex>:
              </Lead>
              <Formula>{"\\langle 0\\cdots0|\\psi\\rangle=\\frac{1}{2^n}\\sum_x(-1)^{f(x)}"}</Formula>
            </>
          }
          right={
            <>
              <Card title="Constant" tone="emerald">
                <p className="text-sm leading-relaxed">
                  Every term is <Tex>{"(-1)^b"}</Tex>. The amplitude is <Tex>{"\\pm1"}</Tex>, so you always measure{" "}
                  <Tex>{"0\\cdots0"}</Tex>.
                </p>
              </Card>
              <div className="h-3" />
              <Card title="Balanced" tone="rose">
                <p className="text-sm leading-relaxed">
                  Half the terms are <Tex>{"+1"}</Tex>, half are <Tex>{"-1"}</Tex>. The amplitude is exactly{" "}
                  <Tex>{"0"}</Tex>, so you never measure <Tex>{"0\\cdots0"}</Tex>.
                </p>
              </Card>
            </>
          }
        />
      ),
    },
    {
      id: "dj-honest",
      block: B2,
      title: "How big is that speed-up?",
      subtitle: "Exponential, but only against a demanding opponent",
      content: (
        <>
          <Bullets
            items={[
              <>
                Against a <Term>deterministic</Term> classical algorithm: <Tex>{"1"}</Tex> query versus{" "}
                <Tex>{"2^{n-1}+1"}</Tex>. An exponential separation.
              </>,
              <>
                Against a <Term>randomised</Term> one that may err with small probability: a handful of random queries
                already suffices. The gap is constant.
              </>,
              <>
                The quantum answer is exact, with no error at all. That is the property the classical side has to give up.
              </>,
            ]}
          />
          <Callout variant="idea" label="Why it still matters">
            Deutsch–Jozsa answers a <Term>global</Term> question, a sum over every input, by interference. Every later
            algorithm repeats this move: phase oracle, then a change of basis that makes the signs add up somewhere useful.
          </Callout>
        </>
      ),
    },
    {
      id: "bv-problem",
      block: B3,
      title: "A hidden string",
      subtitle: "f(x) = s · x, and we want s",
      content: (
        <TwoCol
          left={
            <>
              <Lead>
                Someone has chosen a secret <Tex>{"s\\in\\{0,1\\}^n"}</Tex> and hands us
              </Lead>
              <Formula>{"f(x)=s\\cdot x=s_1x_1\\oplus s_2x_2\\oplus\\cdots\\oplus s_nx_n"}</Formula>
              <Lead>How many queries does it take to recover <Tex>{"s"}</Tex>?</Lead>
            </>
          }
          right={
            <Card title="Classically" tone="default">
              <ul className="flex flex-col gap-2 text-sm leading-relaxed">
                <li>
                  <span className="font-mono">x = 100…0</span> returns <Tex>{"s_1"}</Tex>
                </li>
                <li>
                  <span className="font-mono">x = 010…0</span> returns <Tex>{"s_2"}</Tex>
                </li>
                <li>
                  <span className="font-mono">x = 000…1</span> returns <Tex>{"s_n"}</Tex>
                </li>
                <li className="pt-2 text-muted-foreground">
                  Each query returns one bit, and <Tex>{"s"}</Tex> has <Tex>{"n"}</Tex> bits, so <Tex>{"n"}</Tex> queries
                  are necessary as well as sufficient.
                </li>
              </ul>
            </Card>
          }
        />
      ),
    },
    {
      id: "bv-solution",
      block: B3,
      title: "Bernstein–Vazirani",
      subtitle: "The same circuit as Deutsch–Jozsa, read differently",
      content: (
        <>
          <Formula>{"U_fH^{\\otimes n}|0\\rangle^{\\otimes n}=\\frac{1}{2^{n/2}}\\sum_x(-1)^{s\\cdot x}|x\\rangle=H^{\\otimes n}|s\\rangle"}</Formula>
          <Lead>
            After one query the register holds exactly <Tex>{"H^{\\otimes n}|s\\rangle"}</Tex>. Hadamard is its own
            inverse, so:
          </Lead>
          <Formula>{"H^{\\otimes n}U_fH^{\\otimes n}|0\\rangle^{\\otimes n}=|s\\rangle"}</Formula>
          <Callout variant="idea" label="The template">
            The secret was stored in the <Term>Fourier domain</Term> of <Tex>{"f"}</Tex>. The final Hadamard layer is the
            transform that brings it back. Replace <Tex>{"H^{\\otimes n}"}</Tex> by the quantum Fourier transform and you
            are on the road to Shor.
          </Callout>
        </>
      ),
    },
    {
      id: "bv-circuit",
      block: B3,
      title: "Opening the box",
      subtitle: "Why the answer just falls out",
      content: (
        <TwoCol
          left={
            <>
              <Lead>
                The Boolean oracle for <Tex>{"s\\cdot x"}</Tex> is a <Term>CNOT</Term> from every qubit{" "}
                <Tex>{"j"}</Tex> with <Tex>{"s_j=1"}</Tex> onto the target. For <Tex>{"s=101"}</Tex>: CNOTs from qubits 1 and
                3.
              </Lead>
              <Lead>
                Sandwich the whole thing in Hadamards, with the target in <Tex>{"|-\\rangle"}</Tex>. Each CNOT flips direction:
              </Lead>
              <Formula>{"(H\\otimes H)\\,\\mathrm{CNOT}_{1\\to2}\\,(H\\otimes H)=\\mathrm{CNOT}_{2\\to1}"}</Formula>
            </>
          }
          right={
            <Card title="Result" tone="amber">
              <p className="text-sm leading-relaxed">
                The target, which is <Tex>{"|1\\rangle"}</Tex> in the Hadamard frame, now controls an <Tex>{"X"}</Tex> on every
                qubit with <Tex>{"s_j=1"}</Tex>. Starting from <Tex>{"|0\\cdots0\\rangle"}</Tex>, the register ends in{" "}
                <Tex>{"|s\\rangle"}</Tex>.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                No magic: the same gates, read in a different basis. Phase kickback is a CNOT pointing the other way.
              </p>
            </Card>
          }
        />
      ),
    },
    {
      id: "ba-summary",
      block: B3,
      title: "What we have, and what is next",
      subtitle: "Two problems, one pattern",
      content: (
        <>
          <div className="overflow-x-auto">
            <table className="w-full max-w-3xl border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Problem</th>
                  <th className="py-2 pr-4 font-medium">Classical queries</th>
                  <th className="py-2 font-medium">Quantum queries</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className="py-2 pr-4">Deutsch–Jozsa</td>
                  <td className="py-2 pr-4"><Tex>{"2^{n-1}+1"}</Tex> (exact)</td>
                  <td className="py-2"><Tex>{"1"}</Tex></td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Bernstein–Vazirani</td>
                  <td className="py-2 pr-4"><Tex>{"n"}</Tex></td>
                  <td className="py-2"><Tex>{"1"}</Tex></td>
                </tr>
              </tbody>
            </table>
          </div>
          <Bullets
            items={[
              <>
                Pattern: <Tex>{"H^{\\otimes n}"}</Tex>, phase oracle, <Tex>{"H^{\\otimes n}"}</Tex>, measure.
              </>,
              <>
                Both problems come with a strong promise about <Tex>{"f"}</Tex>. Remove the structure and the question becomes
                unstructured search.
              </>,
            ]}
          />
          <Callout variant="cs" label="Next">
            Grover&apos;s algorithm: finding one marked item among <Tex>{"N"}</Tex> with no promise at all, in{" "}
            <Tex>{"O(\\sqrt N)"}</Tex> queries.
          </Callout>
        </>
      ),
    },
  ],
}
