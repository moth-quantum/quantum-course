"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex } from "../primitives"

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
            the single string you may read is one you actually wanted. These three lectures follow one object, the
            Fourier transform, from definition to Shor&apos;s algorithm.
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
              <Formula>{"f(n)=O(g(n))\\iff \\exists\\,C,n_0:\\ |f(n)|\\le C|g(n)|\\ \\forall n>n_0"}</Formula>
              <Bullets
                items={[
                  <>
                    <Term>Efficient</Term> means <Tex>{"O(n^p)"}</Tex> for some finite <Tex>{"p"}</Tex>; exponential is
                    inefficient.
                  </>,
                  <>
                    <Term>Gate</Term>, <Term>space</Term> and <Term>query</Term> complexity are different costs. This
                    block counts queries.
                  </>,
                  <>Factoring is not believed NP-complete; no known quantum algorithm solves NP-complete problems efficiently.</>,
                ]}
              />
            </>
          }
          right={
            <Card title="The ladder" tone="violet">
              <ul className="flex flex-col gap-2 text-sm leading-relaxed">
                <li><Tex>{"O(1)"}</Tex> — one Deutsch–Jozsa query</li>
                <li><Tex>{"O(\\log n)"}</Tex> — binary search</li>
                <li><Tex>{"O(n)"}</Tex> — addition; Simon&apos;s queries</li>
                <li><Tex>{"O(n^2)"}</Tex> — schoolbook multiplication; the QFT</li>
                <li><Tex>{"O(n^3)"}</Tex> — Gaussian elimination; modular exponentiation</li>
                <li><Tex>{"O(2^n)"}</Tex> — a general lookup table</li>
              </ul>
            </Card>
          }
        />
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
          <Lead>
            The signs turn the natural operation on bit strings, <Tex>{"\\oplus"}</Tex>, into ordinary multiplication:
            <Tex>{"\\;(-1)^{s\\cdot(x\\oplus y)}=(-1)^{s\\cdot x}(-1)^{s\\cdot y}"}</Tex>.
          </Lead>
          <Callout variant="idea">
            <Tex>{"H^{\\otimes n}"}</Tex> is a Fourier transform: the one over the group <Tex>{"(\\mathbb Z_2)^n"}</Tex>.
            Blocks 2 and 3 build the transform over <Tex>{"\\mathbb Z_N"}</Tex>, the one that knows about periods.
          </Callout>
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
                Prepare <Tex>{"|0\\rangle^{\\otimes n}"}</Tex>, apply <Tex>{"H^{\\otimes n}"}</Tex>, the phase oracle{" "}
                <Tex>{"U_f^{\\pm}"}</Tex>, then <Tex>{"H^{\\otimes n}"}</Tex> again. The amplitude of all-zeros is
              </Lead>
              <Formula>{"\\langle 0\\cdots0|H^{\\otimes n}\\psi\\rangle=\\frac{1}{2^n}\\sum_x(-1)^{f(x)}"}</Formula>
            </>
          }
          right={
            <>
              <Bullets
                items={[
                  <>Constant: every sign agrees, <Tex>{"p(0\\cdots0)=1"}</Tex>.</>,
                  <>Balanced: signs cancel exactly, <Tex>{"p(0\\cdots0)=0"}</Tex>.</>,
                  <>Classically, with certainty, you need <Tex>{"2^{n-1}+1"}</Tex> queries.</>,
                ]}
              />
              <Callout variant="note" label="Mechanism">
                The oracle wrote <Tex>{"2^n"}</Tex> signs into one state; the final Hadamards added them up. A global
                property, computed by destructive interference.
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
            Given <Tex>{"f(x)=s\\cdot x"}</Tex>, find <Tex>{"s"}</Tex>. Classically each query returns one bit of{" "}
            <Tex>{"s"}</Tex>, so <Tex>{"n"}</Tex> queries are needed. The same circuit as Deutsch–Jozsa gives
          </Lead>
          <Formula>{"\\frac{1}{2^{n/2}}\\sum_x(-1)^{s\\cdot x}|x\\rangle=H^{\\otimes n}|s\\rangle\\;\\xrightarrow{\\;H^{\\otimes n}\\;}\\;|s\\rangle"}</Formula>
          <Callout variant="idea">
            The separation is only <Tex>{"n\\to1"}</Tex>, but that misses the point: the string was hidden in the Fourier
            domain, and the final Hadamard layer is exactly the transform that brings it back. That is a template.
          </Callout>
        </>
      ),
    },
    {
      id: "simon",
      block: B1,
      title: "Simon’s problem",
      subtitle: "The first exponential separation",
      content: (
        <TwoCol
          ratio="1.1fr 1fr"
          left={
            <>
              <Lead>
                Promise: <Tex>{"f(x)=f(y)\\iff y\\in\\{x,\\,x\\oplus c\\}"}</Tex>. Find the period <Tex>{"c"}</Tex>.
                Classically this is collision hunting: <Tex>{"\\Omega(2^{n/2})"}</Tex> queries.
              </Lead>
              <Formula>{"\\tfrac{1}{\\sqrt2}\\big(|x_0\\rangle+|x_0\\oplus c\\rangle\\big)\\xrightarrow{H^{\\otimes n}}\\tfrac{1}{\\sqrt{2^{n+1}}}\\sum_y(-1)^{x_0\\cdot y}\\big[1+(-1)^{c\\cdot y}\\big]|y\\rangle"}</Formula>
            </>
          }
          right={
            <Bullets
              items={[
                <>The unknown offset <Tex>{"x_0"}</Tex> is demoted to an invisible sign.</>,
                <>Each run returns a random <Tex>{"y"}</Tex> with <Tex>{"c\\cdot y=0\\bmod 2"}</Tex>: one linear equation.</>,
                <>About <Tex>{"n"}</Tex> runs, then Gaussian elimination mod 2 in <Tex>{"O(n^3)"}</Tex>.</>,
                <>Total <Tex>{"O(n)"}</Tex> queries vs <Tex>{"\\Omega(2^{n/2})"}</Tex>.</>,
              ]}
            />
          }
        />
      ),
    },
    {
      id: "simon-template",
      block: B1,
      title: "The shape of Lecture 9",
      subtitle: "Speed-ups come from hidden global structure, not doing many things at once",
      content: (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Prepare & query" tone="violet">
              Uniform superposition, one query: the state sits on a coset — the period is present, displaced by an
              unknown offset.
            </Card>
            <Card title="The obstruction" tone="rose">
              That unknown offset makes a direct measurement useless.
            </Card>
            <Card title="Fourier transform" tone="cyan">
              Turns the offset into a phase no measurement can see; the period becomes visible in the support.
            </Card>
            <Card title="Measure & post-process" tone="emerald">
              One random constraint per run; finish with classical algebra.
            </Card>
          </div>
          <Callout variant="note" label="Looking ahead">
            Shor = these four steps with <Tex>{"(\\mathbb Z_2)^n\\to\\mathbb Z_N"}</Tex>, <Tex>{"\\oplus c\\to+r"}</Tex>, and
            Gaussian elimination <Tex>{"\\to"}</Tex> continued fractions.
          </Callout>
        </>
      ),
    },
    {
      id: "dft",
      block: B2,
      title: "The discrete Fourier transform",
      subtitle: "Periodicity in time is a spike in frequency",
      content: (
        <>
          <Formula>{"\\mathrm{DFT}\\,|j\\rangle=\\frac{1}{\\sqrt N}\\sum_{k=0}^{N-1}\\omega_N^{jk}|k\\rangle,\\qquad \\omega_N=e^{2\\pi i/N}"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <>The <Tex>{"1/\\sqrt N"}</Tex> normalisation makes it <Term>unitary</Term> — the only reason a quantum computer can hope to implement it.</>,
                  <>The inverse replaces <Tex>{"\\omega_N"}</Tex> by <Tex>{"\\bar\\omega_N=\\omega_N^{-1}"}</Tex>.</>,
                ]}
              />
            }
            right={
              <Card title="The one lemma" tone="violet">
                <Formula className="border-0 bg-transparent px-0 py-1">{"\\sum_{k=0}^{N-1}\\omega_N^{ak}=\\begin{cases}N & a\\equiv0\\pmod N\\\\0 & \\text{otherwise}\\end{cases}"}</Formula>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  A geometric sum. It proves unitarity, and it is the engine of every algorithm in these three lectures.
                </p>
              </Card>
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
          <Formula>{"\\sqrt{\\tfrac rN}\\sum_{m}|x_0+mr\\rangle\\;\\xrightarrow{\\;\\mathrm{DFT}\\;}\\;\\frac{1}{\\sqrt r}\\sum_{s=0}^{r-1}\\omega_N^{x_0sN/r}\\Big|\\tfrac{sN}{r}\\Big\\rangle\\qquad(r\\mid N)"}</Formula>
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
          <Callout variant="warn" label="Leakage">
            If <Tex>{"r\\nmid N"}</Tex> (say <Tex>{"N=8,\\ r=3"}</Tex>) the peaks sit near, not on, multiples of <Tex>{"N/r"}</Tex> and
            weight smears onto neighbours. In Lecture 9 this is the generic case.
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
          <Formula>{"T(N)=2T(N/2)+O(N)\\;\\Rightarrow\\;T(N)=O(N\\log N)=O(n\\,2^n),\\quad N=2^n"}</Formula>
          <Lead>
            Against the length <Tex>{"N"}</Tex> of the data the FFT is essentially optimal. Against the number of bits{" "}
            <Tex>{"n"}</Tex> needed to index it, it is exponential. The QFT will cost <Tex>{"O(n^2)"}</Tex>: exponentially
            better in the second measure, not directly comparable in the first.
          </Lead>
          <Callout variant="idea">
            <Tex>{"H^{\\otimes n}"}</Tex> is the Fourier transform of <Tex>{"(\\mathbb Z_2)^n"}</Tex> and costs nothing. The
            period inside factoring lives in <Tex>{"\\mathbb Z_N"}</Tex>, where we must build the transform ourselves.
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
          <Formula>{"\\mathrm{QFT}\\,|j\\rangle=\\frac{1}{\\sqrt{2^n}}\\sum_{k=0}^{2^n-1}e^{2\\pi i jk/2^n}|k\\rangle"}</Formula>
          <TwoCol
            left={
              <Card title="Conventions" tone="violet">
                <Bullets
                  items={[
                    <><Tex>{"j=j_1j_2\\cdots j_n"}</Tex>, <Tex>{"j_1"}</Tex> most significant, qubit 1 on top.</>,
                    <>Binary fraction <Tex>{"0.j_lj_{l+1}\\cdots j_n=\\sum_m j_{l+m}2^{-(m+1)}"}</Tex>; e.g. <Tex>{"0.101=5/8"}</Tex>.</>,
                  ]}
                />
              </Card>
            }
            right={
              <>
                <Lead>
                  For <Tex>{"n=1"}</Tex>: <Tex>{"\\mathrm{QFT}|j\\rangle=\\tfrac{1}{\\sqrt2}(|0\\rangle+(-1)^j|1\\rangle)"}</Tex>, which is{" "}
                  <Tex>{"H"}</Tex>.
                </Lead>
                <Callout variant="warn" label="Qiskit">
                  Qiskit uses the opposite bit order. Pick one and check on <Tex>{"n=2"}</Tex>.
                </Callout>
              </>
            }
          />
        </>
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
              <Lead>
                Expand <Tex>{"k"}</Tex> in binary: <Tex>{"k/2^n=0.k_1\\cdots k_n"}</Tex>, so the exponential splits across
                tensor factors. In <Tex>{"j/2^l"}</Tex> only the fractional part survives, since{" "}
                <Tex>{"e^{2\\pi iM}=1"}</Tex>.
              </Lead>
            }
            right={
              <Bullets
                items={[
                  <><Term>No entanglement</Term> on basis states — the transform redistributes information.</>,
                  <><Term>Nested phases</Term>: output qubit <Tex>{"l"}</Tex> depends on the last <Tex>{"l"}</Tex> input bits.</>,
                  <>A product state is exactly what a short circuit can build.</>,
                ]}
              />
            }
          />
        </>
      ),
    },
    {
      id: "qft-circuit",
      block: B3,
      title: "The circuit, and its cost",
      subtitle: "Hadamards, controlled phase rotations, then swaps",
      content: (
        <>
          <Formula>{"R_k=\\begin{pmatrix}1&0\\\\0&e^{2\\pi i/2^k}\\end{pmatrix},\\qquad R_1=Z,\\ R_2=S,\\ R_3=T"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <>Qubit 1: <Tex>{"H"}</Tex>, then <Tex>{"CR_2,\\dots,CR_n"}</Tex>; qubit 2: <Tex>{"H"}</Tex>, <Tex>{"CR_2,\\dots,CR_{n-1}"}</Tex>; …</>,
                  <>The network produces the right factors in reverse order; <Tex>{"\\lfloor n/2\\rfloor"}</Tex> swaps (or a relabel) fix it.</>,
                  <>The inverse: run it backwards with <Tex>{"R_k\\to R_k^\\dagger"}</Tex>. We use <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex> far more.</>,
                ]}
              />
            }
            right={
              <Card title="Gate count" tone="violet">
                <Formula className="border-0 bg-transparent px-0 py-1">{"n+\\frac{n(n-1)}{2}=\\frac{n(n+1)}{2}=O(n^2)"}</Formula>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Approximate QFT: drop <Tex>{"k>k_{\\max}"}</Tex>, error <Tex>{"<2\\pi n/2^{k_{\\max}}"}</Tex>. With{" "}
                  <Tex>{"k_{\\max}=O(\\log n)"}</Tex> it costs <Tex>{"O(n\\log n)"}</Tex>.
                </p>
              </Card>
            }
          />
        </>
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
                To transform <Tex>{"2^n"}</Tex> data values you must first load <Tex>{"2^n"}</Tex> amplitudes, and measuring
                returns one index <Tex>{"k"}</Tex>, not the spectrum. The advantage is consumed at input and output.
              </Card>
            }
            right={
              <Card title="Yes" tone="emerald">
                When the input is preparable by a short circuit and the answer is a single index — the location of a
                spike — the <Tex>{"O(n^2)"}</Tex> circuit is pure profit.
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
