"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex, TexBlock } from "../primitives"
import { DftCombLab } from "@/components/lecture/dft-comb-lab"

const B1 = "Block 1 · Where speed-ups come from"
const B2 = "Block 2 · The discrete Fourier transform"
const B3 = "Block 3 · The quantum Fourier transform"

export const fourierLecture: Lecture = {
  id: "qft",
  tag: "FT",
  group: "algs",
  title: "The Fourier Transform",
  subtitle: "Query complexity, Deutsch–Jozsa to Simon, the DFT, and the O(n²) quantum Fourier transform.",
  accent: "var(--violet)",
  wip: true,
  blocks: [
    "What “faster” means: Deutsch–Jozsa, Bernstein–Vazirani, Simon",
    "The discrete Fourier transform and the roots-of-unity lemma",
    "The QFT: product form, circuit, cost and caveats",
  ],
  slides: [
    {
      id: "qft-intro",
      block: B1,
      title: "What is the machine good for?",
      subtitle: "Bad at telling you a list of numbers, very good at telling you a phase",
      content: (
        <>
          <Lead>
            A register of <Tex>{"n"}</Tex> qubits holds <Tex>{"2^n"}</Tex> amplitudes, so a quantum computer
            evaluates a function on every input at once. Every clause of that sentence is true except the
            conclusion that it is therefore exponentially fast.
          </Lead>
          <Callout variant="warn" label="The catch">
            A measurement returns <Tex>{"n"}</Tex> bits, not <Tex>{"2^n"}</Tex> amplitudes. Whatever the machine
            computed in superposition, you keep one string of <Tex>{"n"}</Tex> bits.
          </Callout>
          <p className="max-w-3xl text-muted-foreground">
            An algorithm is therefore a way of arranging for the amplitudes to <Term>interfere</Term>, so that
            the single string you may read is one you actually wanted. These three lectures are building blocks that
            escalate to <Term>Shor&apos;s algorithm</Term>: the period-finding core of a factoring algorithm, and RSA keys
            are safe only as long as factoring large numbers is hard. Along the way we take a few side paths to other
            algorithms worth knowing.
          </p>
        </>
      ),
    },
    {
      id: "big-o",
      block: B1,
      title: "Counting resources",
      subtitle: "Only the scaling survives a change of units",
      content: (
        <TwoCol
          ratio="1fr 1fr"
          left={
            <>
              <Formula>{"f(n)=O(g(n))\\iff \\exists\\,C,n_0<\\infty:\\ |f(n)|\\le C|g(n)|\\ \\forall n>n_0"}</Formula>
              <Bullets
                items={[
                  <>
                    Loosely: <Tex>{"|f/g|"}</Tex> stays <Term>bounded</Term>. If it goes to zero, that is{" "}
                    <Tex>{"o(g)"}</Tex>; if <Tex>{"f"}</Tex> and <Tex>{"g"}</Tex> grow alike, <Tex>{"\\Theta(g)"}</Tex>. We
                    write <Tex>{"O"}</Tex> throughout, sometimes where <Tex>{"\\Theta"}</Tex> would be sharper.
                  </>,
                  <>
                    Multiplicative constants go into <Tex>{"C"}</Tex> and are dropped. Compiling one AND gate into a
                    handful of basis gates is <Tex>{"O(1)"}</Tex>, whether the handful is three or six.
                  </>,
                  <>
                    <Term>Efficient</Term> means <Tex>{"O(n^p)"}</Tex> for some finite <Tex>{"p"}</Tex>. &ldquo;Not
                    exponential&rdquo; is not enough: the best classical factoring algorithm is sub-exponential and still
                    inefficient.
                  </>,
                ]}
              />
            </>
          }
          right={
            <>
              <Card title="The ladder" tone="violet">
                <ul className="flex flex-col gap-2 text-sm leading-relaxed">
                  <li><Tex>{"O(1)"}</Tex> — compiling one AND gate; one Deutsch–Jozsa query</li>
                  <li><Tex>{"O(\\log n)"}</Tex> — binary search in a sorted list</li>
                  <li><Tex>{"O(n)"}</Tex> — adding two <Tex>{"n"}</Tex>-bit numbers; Simon&apos;s queries</li>
                  <li><Tex>{"O(n^2)"}</Tex> — schoolbook multiplication; the QFT</li>
                  <li><Tex>{"O(n^3)"}</Tex> — Gaussian elimination; modular exponentiation</li>
                  <li><Tex>{"O(2^n)"}</Tex> — evaluating <Tex>{"f"}</Tex> from a lookup table</li>
                </ul>
              </Card>
              <div className="h-3" />
              <Callout variant="warn" label="Only as n → ∞">
                The constant can be huge. At <Tex>{"n=3"}</Tex>, <Tex>{"2\\cdot2^n=16"}</Tex> steps beat a polynomial
                method with constant <Tex>{"10^4"}</Tex>. Big-O tells you who wins eventually, not who wins today.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "three-costs",
      block: B1,
      title: "Three things to count",
      subtitle: "Time, space, and how often you ask",
      content: (
        <TwoCol
          ratio="1.1fr 1fr"
          left={
            <>
              <Bullets
                items={[
                  <>
                    <Term>Gate complexity</Term>: the number of gates, a proxy for run time. Gates on different qubits
                    run in parallel, so the <Term>depth</Term> (number of layers) is the better proxy. Two-qubit gates are
                    the slow and noisy ones, so the <Term>two-qubit depth</Term> is often all that is counted.
                  </>,
                  <>
                    <Term>Space complexity</Term>: the memory, i.e. the number of bits or qubits. It can often be traded
                    against gate complexity.
                  </>,
                  <>
                    <Term>Query complexity</Term>: the number of calls to the oracle (a subroutine we treat as a black
                    box). This is the cost in this block. The number of <Term>shots</Term>, repetitions of the whole
                    circuit, is a related cost; when each shot queries once, the two agree.
                  </>,
                ]}
              />
            </>
          }
          right={
            <Card title="Counting one circuit" tone="violet">
              <ul className="flex flex-col gap-2 text-sm leading-relaxed">
                <li>
                  Layer 1: <Tex>{"X_1,\\ X_2,\\ H_3"}</Tex>
                </li>
                <li>
                  Layer 2: <Tex>{"\\mathrm{CNOT}_{1\\to2},\\ Z_3"}</Tex>
                </li>
                <li>
                  Layer 3: <Tex>{"\\mathrm{SWAP}_{23}"}</Tex>
                </li>
              </ul>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-border pt-3 text-sm">
                <span className="text-muted-foreground">gates</span>
                <span className="font-mono">6</span>
                <span className="text-muted-foreground">depth</span>
                <span className="font-mono">3</span>
                <span className="text-muted-foreground">two-qubit depth</span>
                <span className="font-mono">2</span>
                <span className="text-muted-foreground">space</span>
                <span className="font-mono">3 qubits</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                The CNOT and SWAP share qubit 2, so they cannot overlap. Compiled to hardware, the SWAP becomes three
                CNOTs and the two-qubit depth becomes 4.
              </p>
            </Card>
          }
        />
      ),
    },
    {
      id: "complexity-classes",
      block: B1,
      title: "P, NP and BQP",
      subtitle: "Three names you will meet everywhere",
      content: (
        <TwoCol
          ratio="1.1fr 1fr"
          left={
            <Bullets
              items={[
                <>
                  <Term>P</Term>: problems with an algorithm that finds the solution in <Tex>{"O(n^p)"}</Tex> steps.
                </>,
                <>
                  <Term>NP</Term>: <em>non-deterministic</em> polynomial, not &ldquo;not P&rdquo;. A proposed solution can be{" "}
                  <em>checked</em> in polynomial time, even if no polynomial way to <em>find</em> one is known. Told the
                  answer is 42, you can verify it; deriving 42 may be another matter. <Tex>{"P\\subseteq NP"}</Tex>; whether
                  they are equal is open.
                </>,
                <>
                  <Term>NP-complete</Term>: the hardest problems in NP. A polynomial algorithm for any one of them would
                  give <Tex>{"P=NP"}</Tex>.
                </>,
                <>
                  <Term>BQP</Term>: <em>bounded-error</em> quantum polynomial. A polynomial-size quantum circuit answers
                  correctly with error at most <Tex>{"1/3"}</Tex>. Any fixed bound below <Tex>{"1/2"}</Tex>, the score of a
                  coin flip, works equally well: repeat and take a majority vote. <Tex>{"P\\subseteq BQP"}</Tex>.
                </>,
              ]}
            />
          }
          right={
            <>
              <Card title="Where factoring sits" tone="violet">
                <p className="text-sm leading-relaxed">
                  Factoring (as a yes/no question) <Term>is in NP</Term>, indeed in NP ∩ coNP: a claimed factor is checked
                  by one division. It is <Term>not known to be NP-complete</Term>, and is believed not to be. No classical
                  polynomial algorithm is known; Shor&apos;s algorithm puts it in BQP.
                </p>
              </Card>
              <div className="h-3" />
              <Callout variant="warn" label="What quantum does not do">
                No quantum algorithm is known that solves an <Term>NP-complete</Term> problem in polynomial time. Expect
                exponential speed-ups on problems with hidden structure, like factoring, not on the travelling salesman.
                How BQP relates to NP is unknown.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "query-model",
      block: B1,
      title: "The query model",
      subtitle: "Every problem in this block has the same shape",
      content: (
        <>
          <Lead>
            Something is unknown. We may query a function <Tex>{"f:\\{0,1\\}^n\\to\\{0,1\\}"}</Tex> that comes with a
            promise, and must answer one question about it. The cost is the number of queries.
          </Lead>
          <TwoCol
            left={
              <Card title="Boolean and phase oracles" tone="violet">
                <TexBlock>{"U_f\\,|x\\rangle|y\\rangle=|x\\rangle|y\\oplus f(x)\\rangle\\qquad U_f^{\\pm}|x\\rangle=(-1)^{f(x)}|x\\rangle"}</TexBlock>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Here <Tex>{"x\\in\\{0,1\\}^n"}</Tex>, <Tex>{"y\\in\\{0,1\\}"}</Tex>, and <Tex>{"\\oplus"}</Tex> is addition
                  mod 2. A phase like <Tex>{"(-1)^{f(x)}"}</Tex> only means something for quantum states.
                </p>
              </Card>
            }
            right={
              <Card title="Phase kickback" tone="cyan">
                <TexBlock>{"U_f|x\\rangle|-\\rangle=\\tfrac{1}{\\sqrt2}\\big(|x\\rangle|f(x)\\rangle-|x\\rangle|1\\oplus f(x)\\rangle\\big)=(-1)^{f(x)}|x\\rangle|-\\rangle"}</TexBlock>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  If <Tex>{"f(x)=0"}</Tex> the bracket is <Tex>{"|-\\rangle"}</Tex>; if <Tex>{"f(x)=1"}</Tex> it is{" "}
                  <Tex>{"-|-\\rangle"}</Tex>. The target stays a separable <Tex>{"|-\\rangle"}</Tex> and can be forgotten.
                  One Boolean query gives one phase query, so the two models cost the same.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "hadamard-layer",
      block: B1,
      title: "Hadamards on a bit string",
      subtitle: "The layer every algorithm in this block begins and ends with",
      content: (
        <>
          <Formula>{"H^{\\otimes n}|s\\rangle=\\frac{1}{2^{n/2}}\\sum_{x\\in\\{0,1\\}^n}(-1)^{s\\cdot x}|x\\rangle,\\qquad s\\cdot x=\\sum_j s_jx_j \\bmod 2"}</Formula>
          <TwoCol
            left={
              <Card title="Proof" tone="violet">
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
                  <Tex>{"\\oplus"}</Tex> into multiplication: <Tex>{"(-1)^{s\\cdot(x\\oplus y)}=(-1)^{s\\cdot x}(-1)^{s\\cdot y}"}</Tex>.
                </Lead>
                <div className="h-3" />
                <Callout variant="idea">
                  <Tex>{"H^{\\otimes n}"}</Tex> is a Fourier transform: the one over the group <Tex>{"(\\mathbb Z_2)^n"}</Tex>,
                  and a very cheap one, with depth 1. Blocks 2 and 3 build the transform over <Tex>{"\\mathbb Z_N"}</Tex>.
                </Callout>
              </>
            }
          />
        </>
      ),
    },
    {
      id: "deutsch-jozsa",
      block: B1,
      title: "Deutsch–Jozsa",
      subtitle: "Constant or balanced? One query instead of 2ⁿ⁻¹ + 1",
      content: (
        <TwoCol
          left={
            <>
              <Lead>
                Promise: <Tex>{"f"}</Tex> is <Term>constant</Term>, or <Term>balanced</Term> (0 on exactly{" "}
                <Tex>{"2^{n-1}"}</Tex> inputs). Prepare <Tex>{"|0\\rangle^{\\otimes n}"}</Tex>, apply{" "}
                <Tex>{"H^{\\otimes n}"}</Tex>, the phase oracle <Tex>{"U_f^{\\pm}"}</Tex>, then <Tex>{"H^{\\otimes n}"}</Tex>{" "}
                again:
              </Lead>
              <Formula>{"H^{\\otimes n}|\\psi\\rangle=\\frac{1}{2^n}\\sum_s\\sum_x(-1)^{s\\cdot x+f(x)}|s\\rangle"}</Formula>
              <Formula>{"p(0\\cdots0)=\\Big|\\frac{1}{2^n}\\sum_x(-1)^{f(x)}\\Big|^2"}</Formula>
            </>
          }
          right={
            <>
              <Bullets
                items={[
                  <>Constant: every sign agrees, <Tex>{"p(0\\cdots0)=1"}</Tex>.</>,
                  <>Balanced: signs cancel exactly, <Tex>{"p(0\\cdots0)=0"}</Tex>.</>,
                  <>Classically, with certainty, you need <Tex>{"2^{n-1}+1"}</Tex> queries in the worst case: <Tex>{"O(2^n)"}</Tex>.</>,
                ]}
              />
              <Callout variant="warn" label="A fragile advantage">
                Allow the classical side a small error and a few random queries suffice. A real quantum computer has
                noise, so the fair comparison is noisy against error-tolerant, and the gap mostly disappears. The cost of
                building <Tex>{"U_f"}</Tex> is also hidden in the word &ldquo;query&rdquo;.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "bernstein-vazirani",
      block: B1,
      title: "Bernstein–Vazirani",
      subtitle: "A hidden string, recovered in one query",
      content: (
        <>
          <Lead>
            Given <Tex>{"f(x)=s_0\\cdot x"}</Tex>, find <Tex>{"s_0"}</Tex>. Classically, query the unit strings{" "}
            <Tex>{"e_i"}</Tex> (a single 1 at position <Tex>{"i"}</Tex>): each returns one bit of <Tex>{"s_0"}</Tex>, so{" "}
            <Tex>{"O(n)"}</Tex> queries. The same circuit as Deutsch–Jozsa gives
          </Lead>
          <Formula>{"H^{\\otimes n}|\\psi\\rangle=\\frac{1}{2^n}\\sum_s\\Big(\\sum_x(-1)^{(s\\oplus s_0)\\cdot x}\\Big)|s\\rangle=|s_0\\rangle"}</Formula>
          <TwoCol
            left={
              <p className="text-base leading-relaxed text-foreground/90">
                For <Tex>{"s\\neq s_0"}</Tex>, half the <Tex>{"x"}</Tex> give <Tex>{"+1"}</Tex> and half give{" "}
                <Tex>{"-1"}</Tex>, so every other amplitude cancels. One query, and the measurement returns{" "}
                <Tex>{"s_0"}</Tex> every time.
              </p>
            }
            right={
              <Callout variant="idea">
                The oracle wrote the whole <Term>lookup table</Term> of <Tex>{"f"}</Tex> into signs. Its global property,{" "}
                <Tex>{"s_0"}</Tex>, sits in the Fourier domain, and the final <Tex>{"H^{\\otimes n}"}</Tex> brings it back.
                Only <Tex>{"n\\to1"}</Tex>, but it is a template.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "simon-problem",
      block: B1,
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
              <Lead>Find <Tex>{"c"}</Tex>.</Lead>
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
      block: B1,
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
                  <>The unknown offset <Tex>{"x_0"}</Tex> is demoted to an invisible sign.</>,
                  <>The bracket is 2 if <Tex>{"c\\cdot y=0"}</Tex> and 0 otherwise: each run returns a random <Tex>{"y"}</Tex> with <Tex>{"c\\cdot y=0\\bmod 2"}</Tex>, one linear equation.</>,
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
      id: "simon-template",
      block: B1,
      title: "The moral of Block 1",
      subtitle: "Speed-ups come from hidden global structure, not doing many things at once",
      content: (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Prepare & query" tone="violet">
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
      id: "dft",
      block: B2,
      title: "From the integral to the matrix",
      subtitle: "Periodicity in time is a spike in frequency",
      content: (
        <>
          <TwoCol
            left={
              <Card title="Continuous" tone="default">
                <TexBlock>{"\\hat f(k)=\\int_{-\\infty}^{\\infty}f(t)\\,e^{-2\\pi ikt}\\,dt"}</TexBlock>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Well defined for integrable <Tex>{"f"}</Tex>. A periodic <Tex>{"f"}</Tex> is not integrable on the line;
                  that case is the Fourier series.
                </p>
              </Card>
            }
            right={
              <Card title="Discrete" tone="violet">
                <TexBlock>{"\\mathrm{DFT}\\,|j\\rangle=\\frac{1}{\\sqrt N}\\sum_{k=0}^{N-1}\\omega_N^{jk}|k\\rangle,\\qquad \\omega_N=e^{2\\pi i/N}"}</TexBlock>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  On a vector <Tex>{"\\sum_j f_j|j\\rangle"}</Tex>: <Tex>{"\\hat f_k=\\tfrac{1}{\\sqrt N}\\sum_j\\omega_N^{jk}f_j"}</Tex>,
                  the familiar formula for sequences with the ket replaced by <Tex>{"u(j)"}</Tex>.
                </p>
              </Card>
            }
          />
          <Bullets
            items={[
              <>
                The DFT is in <Tex>{"U(N)"}</Tex>. Its inverse swaps <Tex>{"j"}</Tex> and <Tex>{"k"}</Tex> and flips the sign
                of the phase: <Tex>{"\\omega_N\\to\\bar\\omega_N=\\omega_N^{-1}"}</Tex>.
              </>,
              <>
                Some texts put <Tex>{"1"}</Tex> in front of one transform and <Tex>{"1/N"}</Tex> in front of the other. Only
                the symmetric <Tex>{"1/\\sqrt N"}</Tex> makes it <Term>unitary</Term>, and circuits are unitaries, so we use it.
              </>,
            ]}
          />
        </>
      ),
    },
    {
      id: "roots-lemma",
      block: B2,
      title: "The one lemma",
      subtitle: "A geometric sum that drives every algorithm in these three lectures",
      content: (
        <>
          <Formula>{"\\sum_{k=0}^{N-1}\\omega_N^{ak}=\\begin{cases}N & a\\equiv0\\pmod N\\\\0 & \\text{otherwise}\\end{cases}\\qquad a\\in\\mathbb Z"}</Formula>
          <TwoCol
            left={
              <Lead className="text-base">
                It is the sum of a geometric sequence with ratio <Tex>{"\\omega_N^a"}</Tex>. When the ratio is 1 every term
                is 1; otherwise the sum is <Tex>{"(\\omega_N^{aN}-1)/(\\omega_N^a-1)=0"}</Tex>.
              </Lead>
            }
            right={
              <Callout variant="note" label="Do this one at home">
                Write the proof out yourself. The early steps of that computation reappear in nearly every derivation that
                follows, far more often than the result itself. It also proves that the DFT is unitary.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "periodic-vector",
      block: B2,
      title: "The transform of a periodic vector",
      subtitle: "A comb becomes a comb; the offset becomes a phase",
      content: (
        <>
          <Formula>{"\\sqrt{\\tfrac rN}\\sum_{m=0}^{N/r-1}|x_0+mr\\rangle\\;\\xrightarrow{\\;\\mathrm{DFT}\\;}\\;\\frac{1}{\\sqrt r}\\sum_{s=0}^{r-1}\\omega_N^{x_0sN/r}\\Big|\\tfrac{sN}{r}\\Big\\rangle\\qquad(r\\mid N,\\ x_0<r)"}</Formula>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Comb → comb" tone="violet">
              <Tex>{"N/r"}</Tex> points spaced <Tex>{"r"}</Tex> become <Tex>{"r"}</Tex> points spaced <Tex>{"N/r"}</Tex>. The
              uncertainty principle in its simplest form.
            </Card>
            <Card title="Offset → phase" tone="cyan">
              The unknown <Tex>{"x_0"}</Tex> appears only in phases, invisible to measurement — exactly as in Simon.
            </Card>
            <Card title="Random multiple" tone="emerald">
              Measuring gives <Tex>{"k=sN/r"}</Tex> with <Tex>{"s"}</Tex> uniform, so <Tex>{"k/N=s/r"}</Tex>.
            </Card>
          </div>
        </>
      ),
    },
    {
      id: "periodic-example",
      block: B2,
      title: "Commensurate or not",
      subtitle: "N = 8: try r = 2, then r = 3",
      content: (
        <>
          <Lead className="text-base">
            With <Tex>{"r=2,\\ x_0=0"}</Tex> the input is <Tex>{"|0\\rangle+|2\\rangle+|4\\rangle+|6\\rangle"}</Tex> (normalised)
            and the output is <Tex>{"\\tfrac{1}{\\sqrt2}(|0\\rangle+|4\\rangle)"}</Tex>. With <Tex>{"r=3"}</Tex> the DFT still
            exists, but <Tex>{"8/3"}</Tex> is not an integer.
          </Lead>
          <DftCombLab />
          <Callout variant="warn" label="Leakage">
            When <Tex>{"r\\nmid N"}</Tex> the peaks sit near, not on, multiples of <Tex>{"N/r"}</Tex> and weight smears onto
            neighbours. In Lecture 9 this is the generic case.
          </Callout>
        </>
      ),
    },
    {
      id: "fft",
      block: B2,
      title: "The honest baseline",
      subtitle: "The fast Fourier transform",
      content: (
        <>
          <TwoCol
            left={
              <Card title="As a matrix" tone="default">
                <p className="text-sm leading-relaxed">
                  Multiply the <Tex>{"N\\times N"}</Tex> DFT matrix into the input:
                </p>
                <TexBlock>{"O(N^2)=O(2^{2n}),\\qquad N=2^n"}</TexBlock>
              </Card>
            }
            right={
              <Card title="FFT" tone="violet">
                <p className="text-sm leading-relaxed">
                  The matrix has structure: split it in half, recurse.
                </p>
                <TexBlock>{"T(N)=2T(N/2)+O(N)\\Rightarrow O(N\\log N)=O(n\\,2^n)"}</TexBlock>
              </Card>
            }
          />
          <Lead>
            For a generic input this is the one to beat. Against the length <Tex>{"N"}</Tex> of the data it is essentially
            optimal; against the number of bits <Tex>{"n"}</Tex> needed to index it, it is exponential. The QFT will cost{" "}
            <Tex>{"O(n^2)"}</Tex>, which is not directly comparable, as we will see.
          </Lead>
        </>
      ),
    },
    {
      id: "two-transforms",
      block: B2,
      title: "Closing the loop",
      subtitle: "The transform we used, and the one we need",
      content: (
        <>
          <div className="overflow-x-auto">
            <table className="w-full max-w-3xl border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 pr-4 font-medium" scope="col"></th>
                  <th className="py-2 pr-4 font-medium" scope="col">Block 1</th>
                  <th className="py-2 font-medium" scope="col">Blocks 2 and 3</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <th className="py-2 pr-4 text-left font-medium text-muted-foreground" scope="row">Group</th>
                  <td className="py-2 pr-4"><Tex>{"(\\mathbb Z_2)^n"}</Tex></td>
                  <td className="py-2"><Tex>{"\\mathbb Z_N"}</Tex></td>
                </tr>
                <tr className="border-b border-border">
                  <th className="py-2 pr-4 text-left font-medium text-muted-foreground" scope="row">Phase</th>
                  <td className="py-2 pr-4"><Tex>{"(-1)^{s\\cdot x}"}</Tex></td>
                  <td className="py-2"><Tex>{"\\omega_N^{jk}"}</Tex></td>
                </tr>
                <tr>
                  <th className="py-2 pr-4 text-left font-medium text-muted-foreground" scope="row">Transform</th>
                  <td className="py-2 pr-4"><Tex>{"H^{\\otimes n}"}</Tex>, depth 1</td>
                  <td className="py-2">DFT, as a circuit: to be built</td>
                </tr>
              </tbody>
            </table>
          </div>
          <Callout variant="idea">
            The period inside factoring lives in <Tex>{"\\mathbb Z_N"}</Tex>. Hadamards came for free; this transform we
            must build ourselves.
          </Callout>
        </>
      ),
    },
    {
      id: "qft-def",
      block: B3,
      title: "The quantum Fourier transform",
      subtitle: "Same map, realised as a circuit",
      content: (
        <>
          <Formula>{"\\mathrm{QFT}\\,|j\\rangle=\\frac{1}{\\sqrt{N}}\\sum_{k=0}^{N-1}e^{2\\pi i jk/N}|k\\rangle,\\qquad N=2^n"}</Formula>
          <TwoCol
            left={
              <Lead className="text-base">
                It is the DFT formula with <Tex>{"\\omega_N"}</Tex> written out, so it is linear and unitary, and a unitary is
                a circuit. For <Tex>{"n=1"}</Tex>, <Tex>{"\\omega_2=-1"}</Tex>:{" "}
                <Tex>{"\\mathrm{QFT}|j\\rangle=\\tfrac{1}{\\sqrt2}(|0\\rangle+(-1)^j|1\\rangle)"}</Tex>, which is{" "}
                <Tex>{"H"}</Tex>, because <Tex>{"\\mathbb Z_2"}</Tex> is <Tex>{"\\mathbb Z_2"}</Tex>.
              </Lead>
            }
            right={
              <Callout variant="note" label="Borrowed">
                Nothing so far is quantum. Quantum computing reuses a great deal that other disciplines built first; the
                new part is the circuit.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "qft-conventions",
      block: B3,
      title: "Conventions",
      subtitle: "Bit order and binary fractions",
      content: (
        <TwoCol
          left={
            <>
              <Card title="Bit order" tone="violet">
                <TexBlock>{"j=j_1j_2\\cdots j_n,\\qquad |j\\rangle=|j_1j_2\\cdots j_n\\rangle"}</TexBlock>
                <p className="mt-2 text-sm leading-relaxed">
                  <Tex>{"j_1"}</Tex> is the most significant bit and sits on qubit 1, the top wire. Most significant first is{" "}
                  <Term>big-endian</Term>.
                </p>
              </Card>
              <div className="h-3" />
              <Callout variant="warn" label="Qiskit">
                Qiskit uses the opposite order (little-endian: qubit 0 is the least significant bit). PennyLane uses the
                order here. Even knowing this, you will hit the mismatch: when results look reversed, look here first.
              </Callout>
            </>
          }
          right={
            <Card title="Binary fractions" tone="cyan">
              <TexBlock>{"0.j_lj_{l+1}\\cdots j_n=\\frac{j_l}{2}+\\frac{j_{l+1}}{4}+\\cdots+\\frac{j_n}{2^{n-l+1}}=\\sum_{m=0}^{n-l}\\frac{j_{l+m}}{2^{m+1}}"}</TexBlock>
              <ul className="mt-3 flex flex-col gap-1.5 text-sm leading-relaxed">
                <li><Tex>{"0.1=\\tfrac12=0.5"}</Tex></li>
                <li><Tex>{"0.101=\\tfrac12+\\tfrac04+\\tfrac18=\\tfrac58=0.625"}</Tex></li>
              </ul>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                The decimal point, in base two. Starting the label at <Tex>{"j_l"}</Tex> rather than <Tex>{"j_1"}</Tex> is
                what the product form needs.
              </p>
            </Card>
          }
        />
      ),
    },
    {
      id: "product-form",
      block: B3,
      title: "The product form",
      subtitle: "Spread over all 2ⁿ basis states, yet not entangled at all",
      content: (
        <>
          <Formula>{"\\mathrm{QFT}|j_1\\cdots j_n\\rangle=\\bigotimes_{l=1}^{n}\\frac{|0\\rangle+e^{2\\pi i\\,0.j_{n-l+1}\\cdots j_n}|1\\rangle}{\\sqrt2}"}</Formula>
          <TwoCol
            left={
              <ul className="flex flex-col gap-2 text-sm leading-relaxed">
                <li>
                  <Tex>{"l=1"}</Tex>: phase <Tex>{"e^{2\\pi i\\,0.j_n}"}</Tex>
                </li>
                <li>
                  <Tex>{"l=2"}</Tex>: phase <Tex>{"e^{2\\pi i\\,0.j_{n-1}j_n}"}</Tex>
                </li>
                <li>…</li>
                <li>
                  <Tex>{"l=n"}</Tex>: phase <Tex>{"e^{2\\pi i\\,0.j_1j_2\\cdots j_n}"}</Tex>
                </li>
              </ul>
            }
            right={
              <Bullets
                items={[
                  <><Term>No entanglement</Term> on basis states: superposition, qubit by qubit.</>,
                  <><Term>Nested phases</Term>: output qubit <Tex>{"l"}</Tex> depends only on the last <Tex>{"l"}</Tex>, least significant, input bits.</>,
                  <>A product state is exactly what a short circuit can build.</>,
                ]}
              />
            }
          />
        </>
      ),
    },
    {
      id: "product-proof",
      block: B3,
      title: "Proving the product form",
      subtitle: "Four lines, and the circuit can be read off from them",
      content: (
        <div className="grid gap-4 md:grid-cols-2">
          <Card title="1 · Write k in binary" tone="violet">
            <TexBlock>{"\\sum_{k=0}^{N-1}=\\sum_{k_1=0}^{1}\\cdots\\sum_{k_n=0}^{1},\\qquad \\frac kN=\\sum_{l=1}^{n}k_l2^{-l}=0.k_1\\cdots k_n"}</TexBlock>
          </Card>
          <Card title="2 · Exponential of a sum" tone="violet">
            <TexBlock>{"\\mathrm{QFT}|j\\rangle=\\frac{1}{2^{n/2}}\\sum_{k_1,\\dots,k_n}\\ \\bigotimes_{l=1}^{n}e^{2\\pi i\\,jk_l2^{-l}}|k_l\\rangle"}</TexBlock>
          </Card>
          <Card title="3 · One sum per factor" tone="cyan">
            <TexBlock>{"=\\bigotimes_{l=1}^{n}\\frac{1}{\\sqrt2}\\sum_{k_l=0}^{1}e^{2\\pi i\\,jk_l2^{-l}}|k_l\\rangle=\\bigotimes_{l=1}^{n}\\frac{|0\\rangle+e^{2\\pi i\\,j/2^l}|1\\rangle}{\\sqrt2}"}</TexBlock>
          </Card>
          <Card title="4 · Drop the integer part" tone="emerald">
            <TexBlock>{"\\frac{j}{2^l}=\\underbrace{j_1\\cdots j_{n-l}}_{M\\in\\mathbb Z}.\\,j_{n-l+1}\\cdots j_n,\\qquad e^{2\\pi iM}=1"}</TexBlock>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Like <Tex>{"1.5=1+0.5"}</Tex>: only the fractional part <Tex>{"0.j_{n-l+1}\\cdots j_n"}</Tex> survives.
            </p>
          </Card>
        </div>
      ),
    },
    {
      id: "qft-n3",
      block: B3,
      title: "Building it for n = 3",
      subtitle: "One qubit at a time, adding one bit to the fraction per gate",
      content: (
        <TwoCol
          ratio="1.2fr 1fr"
          left={
            <>
              <Formula>{"R_k=\\begin{pmatrix}1&0\\\\0&e^{2\\pi i/2^k}\\end{pmatrix},\\qquad R_1=Z,\\ R_2=S,\\ R_3=T"}</Formula>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-2 pr-4 font-medium" scope="col">Gate</th>
                      <th className="py-2 font-medium" scope="col">Phase on that wire&apos;s <Tex>{"|1\\rangle"}</Tex></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border">
                      <td className="py-1.5 pr-4"><Tex>{"H"}</Tex> on wire 1</td>
                      <td className="py-1.5"><Tex>{"0.j_1"}</Tex>, i.e. <Tex>{"(-1)^{j_1}"}</Tex></td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-1.5 pr-4"><Tex>{"CR_2"}</Tex>, control <Tex>{"j_2"}</Tex></td>
                      <td className="py-1.5"><Tex>{"0.j_1j_2"}</Tex></td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-1.5 pr-4"><Tex>{"CR_3"}</Tex>, control <Tex>{"j_3"}</Tex></td>
                      <td className="py-1.5"><Tex>{"0.j_1j_2j_3"}</Tex></td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="py-1.5 pr-4"><Tex>{"H"}</Tex>, then <Tex>{"CR_2"}</Tex> on wire 2</td>
                      <td className="py-1.5"><Tex>{"0.j_2j_3"}</Tex></td>
                    </tr>
                    <tr>
                      <td className="py-1.5 pr-4"><Tex>{"H"}</Tex> on wire 3</td>
                      <td className="py-1.5"><Tex>{"0.j_3"}</Tex></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          }
          right={
            <>
              <Bullets
                items={[
                  <>
                    <Tex>{"R_k"}</Tex> and <Tex>{"CR_k"}</Tex> are rarely native, but each compiles to a constant number of
                    basis gates (construction in the notes).
                  </>,
                  <>
                    The wires end in the right factors, in reverse order: wire 1 holds the <Tex>{"l=n"}</Tex> factor. A SWAP of
                    wires 1 and 3, or simply relabelling the wires, fixes it.
                  </>,
                  <>
                    General <Tex>{"n"}</Tex>: wire <Tex>{"i"}</Tex> gets <Tex>{"H"}</Tex>, then <Tex>{"CR_2,\\dots,CR_{n-i+1}"}</Tex>{" "}
                    controlled by the wires below it; then <Tex>{"\\lfloor n/2\\rfloor"}</Tex> swaps.
                  </>,
                ]}
              />
              <Callout variant="note" label="Inverse">
                Run the circuit backwards with <Tex>{"R_k\\to R_k^\\dagger"}</Tex>. Lectures 8 and 9 use{" "}
                <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex> far more than the QFT itself.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "qft-circuit",
      block: B3,
      title: "Cost, and the approximate QFT",
      subtitle: "Polynomial gate count, but rotations the hardware cannot resolve",
      content: (
        <TwoCol
          left={
            <Card title="Gate count" tone="violet">
              <Formula className="border-0 bg-transparent px-0 py-1">{"n+\\frac{n(n-1)}{2}=\\frac{n(n+1)}{2}=O(n^2)"}</Formula>
              <p className="text-sm leading-relaxed text-muted-foreground">
                plus <Tex>{"\\lfloor n/2\\rfloor=O(n)"}</Tex> swaps if you do not relabel. Depth is lower than the gate count:
                gates on different wires can be interleaved, and the QFT can be laid out in <Tex>{"O(n)"}</Tex> depth.
              </p>
            </Card>
          }
          right={
            <>
              <Lead className="text-base">
                As <Tex>{"n"}</Tex> grows, <Tex>{"R_k"}</Tex> rotates by <Tex>{"2\\pi/2^k"}</Tex>: soon far below any
                hardware&apos;s resolution, even without noise.
              </Lead>
              <Callout variant="idea" label="Truncate">
                Drop every <Tex>{"CR_k"}</Tex> with <Tex>{"k>k_{\\max}"}</Tex>. The QFT becomes approximate, with error{" "}
                <Tex>{"<2\\pi n/2^{k_{\\max}}"}</Tex>, but physically meaningful. With <Tex>{"k_{\\max}=O(\\log n)"}</Tex> it
                costs <Tex>{"O(n\\log n)"}</Tex>.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "qft-rule",
      block: B3,
      title: "Efficient QFT ≠ efficient DFT",
      subtitle: "The rule to remember",
      content: (
        <>
          <TwoCol
            left={
              <Card title="No" tone="rose">
                <Tex>{"O(n^2)"}</Tex> gates against the FFT&apos;s <Tex>{"O(n\\,2^n)"}</Tex> compares a state with a list of
                numbers. To read the spectrum out of the state you need tomography, exponentially many repetitions (already{" "}
                <Tex>{"3^n"}</Tex> Pauli measurement settings), and to transform <Tex>{"2^n"}</Tex> data values you must
                first load them. As an FFT replacement the QFT is useless.
              </Card>
            }
            right={
              <Card title="Yes" tone="emerald">
                As a <Term>subroutine</Term> of a bigger quantum algorithm, whose input is prepared by a short circuit and
                whose answer is a single index or a global property, it is far cheaper than any classical transform, and it
                hands you a quantum state to use as you intend.
              </Card>
            }
          />
          <Callout variant="idea">
            The QFT is useful only with <Term>cheap read-in</Term> and <Term>cheap read-out</Term>. Interrogate every
            speed-up claim on exactly these two points.
          </Callout>
          <Callout variant="note" label="Not yet practical">
            Rotations like <Tex>{"2\\pi/2^{20}"}</Tex> are far below hardware resolution, and the circuit assumes all-to-all
            connectivity; on a 2D grid routing costs roughly another <Tex>{"\\sqrt n"}</Tex>.
          </Callout>
        </>
      ),
    },
  ],
}
