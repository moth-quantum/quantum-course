"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex, TexBlock } from "../primitives"

const B1 = "Block 1 · Asking an oracle"
const B2 = "Block 2 · Deutsch–Jozsa"
const B3 = "Block 3 · Bernstein–Vazirani"
const B4 = "Block 4 · Simon"

export const basicAlgsLecture: Lecture = {
  id: "ba",
  tag: "BA",
  group: "algs",
  title: "Basic Algorithms",
  subtitle:
    "Query complexity, phase oracles, and the first quantum speed-ups: Deutsch–Jozsa, Bernstein–Vazirani and Simon.",
  accent: "var(--amber)",
  wip: true,
  blocks: [
    "The query model, and why every algorithm starts with a Hadamard layer",
    "Deutsch–Jozsa: constant or balanced in a single query",
    "Bernstein–Vazirani: reading a hidden string out of the phases",
    "Simon: a hidden period, and the first exponential separation",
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
          <Formula>{"U_f^b\\,|x\\rangle|-\\rangle=\\tfrac{1}{\\sqrt2}\\big(|x\\rangle|f(x)\\rangle-|x\\rangle|1\\oplus f(x)\\rangle\\big)=(-1)^{f(x)}\\,|x\\rangle|-\\rangle"}</Formula>
          <Lead>
            If <Tex>{"f(x)=0"}</Tex> the bracket is <Tex>{"|-\\rangle"}</Tex>; if <Tex>{"f(x)=1"}</Tex> it is{" "}
            <Tex>{"-|-\\rangle"}</Tex>. The target stays a separable <Tex>{"|-\\rangle"}</Tex> and can be forgotten. One
            Boolean query gives one phase query, so the two models cost the same. From here on, <Tex>{"U_f"}</Tex> means{" "}
            <Tex>{"U_f^p"}</Tex>, and one use of it counts as one query.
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
        </>
      ),
    },
    {
      id: "ba-hadamard",
      block: B1,
      title: "Hadamards on a bit string",
      subtitle: "The layer every algorithm in this lecture begins and ends with",
      content: (
        <>
          <Formula>{"H^{\\otimes n}|s\\rangle=\\frac{1}{2^{n/2}}\\sum_{x\\in\\{0,1\\}^n}(-1)^{s\\cdot x}|x\\rangle,\\qquad s\\cdot x=\\sum_j s_jx_j \\bmod 2"}</Formula>
          <TwoCol
            left={
              <Card title="Proof" tone="amber">
                <p className="text-sm leading-relaxed">
                  <Tex>{"|s\\rangle"}</Tex> and <Tex>{"H^{\\otimes n}"}</Tex> are both separable, so act qubit by qubit:
                </p>
                <TexBlock>{"H|s_j\\rangle=\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+(-1)^{s_j}|1\\rangle\\big)=\\tfrac{1}{\\sqrt2}\\sum_{x_j=0}^{1}(-1)^{s_jx_j}|x_j\\rangle"}</TexBlock>
                <p className="mt-2 text-sm leading-relaxed">
                  Take the tensor product over <Tex>{"j"}</Tex>; the signs multiply into <Tex>{"(-1)^{s\\cdot x}"}</Tex>.
                </p>
              </Card>
            }
            right={
              <>
                <Lead className="text-base">
                  A superposition of every bit string, with signs, and still a product state. The signs turn{" "}
                  <Tex>{"\\oplus"}</Tex> into multiplication:{" "}
                  <Tex>{"(-1)^{s\\cdot(x\\oplus y)}=(-1)^{s\\cdot x}(-1)^{s\\cdot y}"}</Tex>.
                </Lead>
                <div className="h-3" />
                <Callout variant="idea">
                  <Tex>{"H^{\\otimes n}"}</Tex> is a Fourier transform: the one over the group{" "}
                  <Tex>{"(\\mathbb Z_2)^n"}</Tex>, and a very cheap one, with depth 1. The Fourier Transform lecture builds
                  the transform over <Tex>{"\\mathbb Z_N"}</Tex>.
                </Callout>
              </>
            }
          />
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
              <>
                But a real quantum computer has noise, so the fair comparison is noisy against error-tolerant, and the gap
                mostly disappears. The cost of building <Tex>{"U_f"}</Tex> is also hidden in the word &ldquo;query&rdquo;.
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
          <Formula>{"H^{\\otimes n}U_fH^{\\otimes n}|0\\rangle^{\\otimes n}=\\frac{1}{2^n}\\sum_z\\Big(\\sum_x(-1)^{(z\\oplus s)\\cdot x}\\Big)|z\\rangle=|s\\rangle"}</Formula>
          <Lead>
            Seen term by term: for <Tex>{"z\\neq s"}</Tex>, half the <Tex>{"x"}</Tex> give <Tex>{"+1"}</Tex> and half give{" "}
            <Tex>{"-1"}</Tex>, so every other amplitude cancels. One query, and the measurement returns <Tex>{"s"}</Tex>{" "}
            every time.
          </Lead>
          <Callout variant="idea" label="The template">
            The oracle wrote the whole <Term>lookup table</Term> of <Tex>{"f"}</Tex> into signs, but the secret is a global
            property, stored in the <Term>Fourier domain</Term> of <Tex>{"f"}</Tex>. The final Hadamard layer is the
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
      id: "simon-problem",
      block: B4,
      title: "Simon’s problem",
      subtitle: "Finding a period over (ℤ₂)ⁿ",
      content: (
        <TwoCol
          ratio="1.1fr 1fr"
          left={
            <>
              <Lead>
                Now <Tex>{"f:\\{0,1\\}^n\\to\\{0,1\\}^m"}</Tex>, with the promise that for some{" "}
                <Tex>{"c\\in\\{0,1\\}^n"}</Tex>
              </Lead>
              <Formula>{"f(x)=f(y)\\iff y=x\\ \\text{or}\\ y=x\\oplus c"}</Formula>
              <Lead>
                Find <Tex>{"c"}</Tex>.
              </Lead>
            </>
          }
          right={
            <Bullets
              items={[
                <>
                  If <Tex>{"c=0\\cdots0"}</Tex>, <Tex>{"f"}</Tex> is one-to-one. Otherwise it is two-to-one onto{" "}
                  <Tex>{"2^{n-1}"}</Tex> values, so <Tex>{"m\\ge n-1"}</Tex>, and <Tex>{"c"}</Tex> is unique.
                </>,
                <>
                  <Tex>{"c"}</Tex> is a period: <Tex>{"f(x\\oplus c)=f(x)"}</Tex>. A <Tex>{"(\\mathbb Z_2)^n"}</Tex> period
                  calls for a <Tex>{"(\\mathbb Z_2)^n"}</Tex> Fourier transform, and we have one.
                </>,
                <>
                  Classically this is collision hunting: by the birthday argument, <Tex>{"\\Omega(2^{n/2})"}</Tex> queries.
                </>,
              ]}
            />
          }
        />
      ),
    },
    {
      id: "simon",
      block: B4,
      title: "Simon’s algorithm",
      subtitle: "The first exponential separation",
      content: (
        <TwoCol
          ratio="1.1fr 1fr"
          left={
            <>
              <Lead className="text-base">
                Start in <Tex>{"|0\\rangle^{\\otimes n}|0\\rangle^{\\otimes m}"}</Tex>, apply <Tex>{"H^{\\otimes n}"}</Tex> to
                the first register, the Boolean oracle, <Tex>{"H^{\\otimes n}"}</Tex> again, and measure the first
                register.
              </Lead>
              <Formula>{"|\\psi_2\\rangle=\\frac{1}{2^{n/2}}\\sum_x|x\\rangle|f(x)\\rangle"}</Formula>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Fix one output value <Tex>{"f(x_0)"}</Tex>: the first register is{" "}
                <Tex>{"\\tfrac{1}{\\sqrt2}(|x_0\\rangle+|x_0\\oplus c\\rangle)"}</Tex>. So <Tex>{"c"}</Tex> is already in{" "}
                <Tex>{"\\psi_2"}</Tex>, but measuring returns <Tex>{"x_0"}</Tex> or <Tex>{"x_0\\oplus c"}</Tex> for an unknown,
                random <Tex>{"x_0"}</Tex>. Not exploitable as is.
              </p>
              <Formula>{"\\xrightarrow{H^{\\otimes n}}\\ \\frac{1}{\\sqrt{2^{n+1}}}\\sum_y(-1)^{x_0\\cdot y}\\big[1+(-1)^{c\\cdot y}\\big]|y\\rangle"}</Formula>
            </>
          }
          right={
            <>
              <Bullets
                items={[
                  <>
                    The unknown offset <Tex>{"x_0"}</Tex> is demoted to an invisible sign.
                  </>,
                  <>
                    The bracket is 2 if <Tex>{"c\\cdot y=0"}</Tex> and 0 otherwise: each run returns a random{" "}
                    <Tex>{"y"}</Tex> with <Tex>{"c\\cdot y=0\\bmod 2"}</Tex>, one linear equation.
                  </>,
                  <>
                    Collect <Tex>{"n-1"}</Tex> linearly independent <Tex>{"y"}</Tex> (<Tex>{"O(n)"}</Tex> runs) and solve by
                    Gaussian elimination mod 2, <Tex>{"O(n^3)"}</Tex>. The solutions are <Tex>{"0"}</Tex> and one non-zero{" "}
                    <Tex>{"c"}</Tex>.
                  </>,
                  <>
                    One last check, <Tex>{"f(0)=f(c)"}</Tex>?, tells which. If not, <Tex>{"f"}</Tex> is one-to-one and{" "}
                    <Tex>{"c=0"}</Tex>.
                  </>,
                ]}
              />
              <Callout variant="idea" label="Total">
                <Tex>{"O(n)"}</Tex> queries and <Tex>{"O(n^3)"}</Tex> classical work, against{" "}
                <Tex>{"\\Omega(2^{n/2})"}</Tex> classical queries.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "ba-template",
      block: B4,
      title: "The moral",
      subtitle: "Speed-ups come from hidden global structure, not doing many things at once",
      content: (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Prepare & query" tone="amber">
              Uniform superposition, then one query: the oracle writes the whole lookup table of <Tex>{"f"}</Tex> into the
              state.
            </Card>
            <Card title="The obstruction" tone="rose">
              Many tables share the same global property (a period, a hidden string). The particular table, here an
              unknown offset, makes a direct measurement useless.
            </Card>
            <Card title="Fourier transform" tone="cyan">
              Turns the particulars into phases no measurement can see; the global property becomes visible in the
              support. Here the right transform was <Tex>{"(\\mathbb Z_2)^n"}</Tex>, just Hadamards.
            </Card>
            <Card title="Measure & post-process" tone="emerald">
              One random constraint per run; repeat as needed and finish with classical algebra.
            </Card>
          </div>
          <Callout variant="note" label="Looking ahead">
            Not &ldquo;quantum parallelism&rdquo;: we never evaluated <Tex>{"f"}</Tex> everywhere and read the results. Shor is
            these four steps with <Tex>{"(\\mathbb Z_2)^n\\to\\mathbb Z_N"}</Tex>, <Tex>{"\\oplus c\\to+r"}</Tex>, and Gaussian
            elimination <Tex>{"\\to"}</Tex> continued fractions.
          </Callout>
        </>
      ),
    },
    {
      id: "ba-summary",
      block: B4,
      title: "What we have, and what is next",
      subtitle: "Three problems, one pattern",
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
                <tr className="border-b border-border">
                  <td className="py-2 pr-4">Bernstein–Vazirani</td>
                  <td className="py-2 pr-4"><Tex>{"n"}</Tex></td>
                  <td className="py-2"><Tex>{"1"}</Tex></td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Simon</td>
                  <td className="py-2 pr-4"><Tex>{"\\Omega(2^{n/2})"}</Tex></td>
                  <td className="py-2"><Tex>{"O(n)"}</Tex></td>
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
