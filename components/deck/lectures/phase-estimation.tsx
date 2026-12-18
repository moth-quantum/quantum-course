"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex, TexBlock } from "../primitives"

const B4 = "Block 4 · Reading a phase"
const B5 = "Block 5 · Inexact phases"
const B6 = "Block 6 · What it is for"

export const phaseEstimationLecture: Lecture = {
  id: "qpe",
  tag: "PE",
  group: "algs",
  title: "Phase Estimation",
  subtitle: "Phase kickback plus an inverse QFT: reading eigenvalues to n bits, and what that buys.",
  accent: "var(--emerald)",
  wip: true,
  blocks: [
    "Cost models, the Hadamard test, controlled powers, the exact case",
    "The 4/π² bound and register size, with proofs; superposed eigenstates",
    "Energies, Grover, amplitude estimation, and the cost",
  ],
  slides: [
    {
      id: "qft-subroutine",
      block: B4,
      title: "Where the QFT can pay off",
      subtitle: "Recap of Lecture 7: on its own it rarely wins; as a subroutine it can",
      content: (
        <>
          <Lead>
            The QFT is only useful inside a pipeline whose every stage is cheap. If any stage is expensive, the gain from
            the Fourier transform is lost there.
          </Lead>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="1 · Encode" tone="cyan">
              <p className="text-sm leading-relaxed text-foreground/85">
                A classical input loaded by a shallow circuit. A bit string costs depth one: a layer of <Tex>{"X"}</Tex>{" "}
                gates in parallel.
              </p>
            </Card>
            <Card title="2 · Transform" tone="emerald">
              <p className="text-sm leading-relaxed text-foreground/85">
                <Tex>{"\\mathrm{QFT}"}</Tex> or <Tex>{"\\mathrm{QFT}^{-1}"}</Tex>, exact or approximate. Both are unitary,
                so both can be inverted.
              </p>
            </Card>
            <Card title="3 · Decode" tone="amber">
              <p className="text-sm leading-relaxed text-foreground/85">
                Ideally one bit string, or a few, that you read off directly. Full tomography would cost exponentially
                many runs.
              </p>
            </Card>
          </div>
          <TwoCol
            left={
              <Callout variant="note" label="Approximate QFT">
                Drop every <Tex>{"R_k"}</Tex> with <Tex>{"k>k_{\\max}"}</Tex>. Such tiny rotations are hard to apply
                accurately and add more noise than precision. The gate count drops from <Tex>{"O(n^2)"}</Tex> to{" "}
                <Tex>{"O(n\\log n)"}</Tex>. That is a cheaper circuit, not a different complexity class.
              </Callout>
            }
            right={
              <Callout variant="warn" label="Hardware">
                The circuit is sparse: most qubits wait idle while one is being worked on, and idle qubits still pick up
                noise. It also needs all-to-all connectivity (or reach <Tex>{"k_{\\max}"}</Tex> when approximated). Ion and
                neutral-atom platforms have this; superconducting chips do not.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "qpe-problem",
      block: B4,
      title: "The problem",
      subtitle: "Given U and one of its eigenvectors, find the eigenvalue",
      content: (
        <>
          <Formula>{"U|u\\rangle=e^{2\\pi i\\varphi}|u\\rangle,\\qquad \\varphi\\in[0,1)\\quad\\text{— find }\\varphi"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <><Term>Assumption 1</Term>: preparing <Tex>{"|u\\rangle"}</Tex> on its <Tex>{"m"}</Tex>-qubit register is free. In general it is not a bit string, just something we can make. A strong assumption, but Section 5.4 of the course notes shows failure is benign.</>,
                  <><Term>Assumption 2</Term>: we can apply controlled powers <Tex>{"C\\text{-}U^{2^j}"}</Tex>: apply <Tex>{"U^{2^j}"}</Tex> to the register if the control is <Tex>{"|1\\rangle"}</Tex>.</>,
                  <>We take <Tex>{"\\varphi"}</Tex> to have <Tex>{"t"}</Tex> binary digits, some possibly zero. Section 5 drops this.</>,
                ]}
              />
            }
            right={
              <Callout variant="note" label="Why a phase">
                <Tex>{"U^\\dagger U=I"}</Tex>, so for <Tex>{"U|u\\rangle=\\lambda|u\\rangle"}</Tex>,{" "}
                <Tex>{"\\langle u|u\\rangle=\\langle u|U^\\dagger U|u\\rangle=|\\lambda|^2\\langle u|u\\rangle"}</Tex>, which gives{" "}
                <Tex>{"|\\lambda|=1"}</Tex>. Writing <Tex>{"\\lambda=e^{2\\pi i\\varphi}"}</Tex> puts the <Tex>{"2\\pi"}</Tex>{" "}
                where binary fractions want it.
              </Callout>
            }
          />
          <p className="max-w-3xl text-muted-foreground">
            Shor, molecular energies, quantum counting, amplitude estimation and HHL all contain this subroutine.
          </p>
        </>
      ),
    },
    {
      id: "cost-models",
      block: B4,
      title: "What a controlled power costs",
      subtitle: "Two hypotheses, and every cost in this lecture depends on which one holds",
      content: (
        <>
          <TwoCol
            left={
              <Card title="Hypothesis A · powers are repetitions" tone="rose">
                <TexBlock>{"C\\text{-}U^{2^j}=\\big(C\\text{-}U\\big)^{2^j}\\ \\Rightarrow\\ \\text{cost }2^j"}</TexBlock>
                <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                  If <Tex>{"C\\text{-}U"}</Tex> costs 1 and nothing better is known, apply the controlled gate{" "}
                  <Tex>{"2^j"}</Tex> times. The control must sit on every copy: an uncontrolled <Tex>{"U"}</Tex> would act on
                  both branches.
                </p>
              </Card>
            }
            right={
              <Card title="Hypothesis B · every power costs 1" tone="emerald">
                <TexBlock>{"\\text{cost}\\big(C\\text{-}U^{2^j}\\big)=O(1)\\ \\text{for all }j"}</TexBlock>
                <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                  Some structure makes high powers cheap. Toy case: <Tex>{"U=X"}</Tex>, where <Tex>{"X^2=I"}</Tex>. Real
                  case: modular multiplication in Shor, where <Tex>{"a^{2^j}\\bmod N"}</Tex> is computed classically first.
                </p>
              </Card>
            }
          />
          <Callout variant="idea">
            Both are about the order of the cost, not exact gate counts. Hypothesis A is the conservative one. Phase
            estimation is efficient exactly when something close to hypothesis B holds.
          </Callout>
        </>
      ),
    },
    {
      id: "hadamard-test",
      block: B4,
      title: "The obvious method: the Hadamard test",
      subtitle: "Quantum brute force: one ancilla, one controlled-U, many shots",
      content: (
        <>
          <TwoCol
            left={
              <>
                <Formula>{"\\tfrac{1}{\\sqrt2}(|0\\rangle+|1\\rangle)|u\\rangle\\xrightarrow{C\\text{-}U}\\tfrac{1}{\\sqrt2}(|0\\rangle+e^{2\\pi i\\varphi}|1\\rangle)|u\\rangle"}</Formula>
                <Formula>{"\\xrightarrow{H}\\;e^{i\\pi\\varphi}\\big(\\cos(\\pi\\varphi)|0\\rangle-i\\sin(\\pi\\varphi)|1\\rangle\\big)|u\\rangle"}</Formula>
              </>
            }
            right={
              <>
                <Lead>
                  <Term>Phase kickback</Term>: <Tex>{"U"}</Tex> acts on the bottom register, which is an eigenstate and so
                  does not change. The eigenvalue ends up on the <Tex>{"|1\\rangle"}</Tex> branch of the ancilla.
                </Lead>
                <p className="mt-3 text-muted-foreground">
                  A phase cannot be measured directly. The second <Tex>{"H"}</Tex>, a <Tex>{"\\mathbb{Z}_2"}</Tex> Fourier
                  transform, converts it into amplitudes: <Tex>{"p(0)=\\cos^2(\\pi\\varphi)"}</Tex>.
                </p>
              </>
            }
          />
          <TwoCol
            left={
              <Card title="Estimating φ" tone="cyan">
                <p className="text-sm leading-relaxed text-foreground/85">
                  Repeat, count zeros, invert: <Tex>{"\\varphi\\approx\\arccos(\\sqrt{p_0})/\\pi"}</Tex>, up to{" "}
                  <Tex>{"\\varphi\\leftrightarrow1-\\varphi"}</Tex>. With <Tex>{"M"}</Tex> shots the error is{" "}
                  <Tex>{"\\epsilon\\sim1/\\sqrt M"}</Tex>, so <Tex>{"M=O(1/\\epsilon^2)"}</Tex>.
                </p>
              </Card>
            }
            right={
              <Callout variant="warn" label="n bits is exponential">
                Getting <Tex>{"\\varphi_1\\cdots\\varphi_n"}</Tex> right means <Tex>{"\\epsilon\\sim2^{-n}"}</Tex>, so{" "}
                <Tex>{"M=O(4^n)"}</Tex> shots, and as many calls to <Tex>{"U"}</Tex>. Each extra bit costs four times as many
                runs. That is before noise, which washes out such fine statistics long before.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "controlled-powers",
      block: B4,
      title: "Controlled powers are binary digits",
      subtitle: "The higher the power, the faster the phase winds",
      content: (
        <>
          <Formula>{"C\\text{-}U^{2^k}:\\;\\tfrac{1}{\\sqrt2}\\big(|0\\rangle+e^{2\\pi i\\,2^k\\varphi}|1\\rangle\\big),\\qquad e^{2\\pi i 2^k\\varphi}=e^{2\\pi i\\,0.\\varphi_{k+1}\\cdots\\varphi_t}"}</Formula>
          <Lead>
            If <Tex>{"\\varphi=0.\\varphi_1\\cdots\\varphi_t"}</Tex>, multiplying by <Tex>{"2^k"}</Tex> shifts the binary point and the
            integer part vanishes. With <Tex>{"t"}</Tex> ancillas controlling <Tex>{"U^{2^{t-1}},\\dots,U^{1}"}</Tex>:
          </Lead>
          <Formula>{"\\bigotimes_{l=1}^{t}\\frac{|0\\rangle+e^{2\\pi i\\,0.\\varphi_{t-l+1}\\cdots\\varphi_t}|1\\rangle}{\\sqrt2}=\\mathrm{QFT}\\,|2^t\\varphi\\rangle"}</Formula>
          <Callout variant="idea">
            Character for character, this is the product form of Lecture 7. Apply <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex> and
            measure: the bits of <Tex>{"\\varphi"}</Tex>, with certainty, in one run.
          </Callout>
        </>
      ),
    },
    {
      id: "hadamard-only",
      block: B4,
      title: "First try: finish with Hadamards only",
      subtitle: "Read each ancilla like a Hadamard test, from the least significant bit up",
      content: (
        <>
          <Lead>
            Put <Tex>{"H"}</Tex> on every ancilla, apply the controlled powers, then end each ancilla with another{" "}
            <Tex>{"H"}</Tex>, just as in the Hadamard test. The ancilla controlling <Tex>{"U^{2^k}"}</Tex> gives
          </Lead>
          <Formula>{"p_k(0)=\\cos^2\\!\\big(\\pi\\,0.\\varphi_{k+1}\\cdots\\varphi_t\\big)"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <>The ancilla on <Tex>{"U^{2^{t-1}}"}</Tex> sees <Tex>{"0.\\varphi_t\\in\\{0,\\tfrac12\\}"}</Tex>: <Tex>{"p=1"}</Tex> or <Tex>{"0"}</Tex>, so <Tex>{"\\varphi_t"}</Tex> is certain.</>,
                  <>Knowing <Tex>{"\\varphi_t"}</Tex>, the next ancilla gives <Tex>{"\\varphi_{t-1}"}</Tex>, and so on up to <Tex>{"\\varphi_1"}</Tex>. All ancillas are measured in the same shots.</>,
                ]}
              />
            }
            right={
              <Callout variant="warn" label="Why this is not enough">
                Every bit after the first comes from statistics, and one wrong bit corrupts all the later ones. Worse,{" "}
                <Tex>{"\\cos^2"}</Tex> cannot tell <Tex>{"x"}</Tex> from <Tex>{"1-x"}</Tex>: <Tex>{"0.01"}</Tex> and{" "}
                <Tex>{"0.11"}</Tex> both give <Tex>{"\\tfrac12"}</Tex>. Removing the known lower bits with a phase rotation
                before the last <Tex>{"H"}</Tex> fixes both problems. Doing that coherently on every ancilla is exactly{" "}
                <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex>.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "qpe-example",
      block: B4,
      title: "Example: t = 3, φ = 5/8",
      subtitle: "φ = 0.101 in binary",
      content: (
        <TwoCol
          left={
            <Bullets
              items={[
                <>Ancilla on <Tex>{"U^4"}</Tex>: <Tex>{"e^{2\\pi i\\,0.1}=-1"}</Tex></>,
                <>Ancilla on <Tex>{"U^2"}</Tex>: <Tex>{"e^{2\\pi i\\,0.01}=i"}</Tex></>,
                <>Ancilla on <Tex>{"U^1"}</Tex>: <Tex>{"e^{2\\pi i\\,0.101}=e^{5i\\pi/4}"}</Tex></>,
              ]}
            />
          }
          right={
            <>
              <Formula>{"\\frac{1}{2\\sqrt2}\\sum_{k=0}^{7}e^{2\\pi i\\cdot5k/8}|k\\rangle=\\mathrm{QFT}|5\\rangle"}</Formula>
              <Lead>
                <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex> returns <Tex>{"|101\\rangle"}</Tex>, i.e. <Tex>{"\\varphi=0.101"}</Tex>.
              </Lead>
              <Callout variant="note" label="Which wire holds which bit">
                The top wire carried <Tex>{"0.\\varphi_t"}</Tex>, but after <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex> (with its
                final SWAPs, or a relabelling) it holds <Tex>{"\\varphi_1"}</Tex>, as in Figure 4 of the course notes. The
                order of the controlled powers is a convention. Check it before reading off bits.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "qpe-cost",
      block: B4,
      title: "The circuit and its cost",
      subtitle: "Exact case: one shot instead of 4ⁿ",
      content: (
        <>
          <Lead>
            <Tex>{"H^{\\otimes t}"}</Tex>, then <Tex>{"C\\text{-}U^{2^j}"}</Tex> for <Tex>{"j=0,\\dots,t-1"}</Tex>, then{" "}
            <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex>, then measure. The eigenstate register is returned unchanged.
          </Lead>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Cheap" tone="emerald">
              <Bullets
                items={[
                  <><Tex>{"t"}</Tex> counting qubits, one per bit, plus the <Tex>{"m"}</Tex> of the eigenstate register</>,
                  <>Hadamards: each layer runs in parallel, so depth <Tex>{"O(1)"}</Tex></>,
                  <><Tex>{"O(t^2)"}</Tex> gates for <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex>, or <Tex>{"O(t\\log t)"}</Tex> approximated, at some cost in accuracy</>,
                  <>One shot</>,
                ]}
              />
            </Card>
            <Card title="Uses of U" tone="rose">
              <TexBlock>{"\\text{A: }\\sum_{j=0}^{t-1}2^j=2^t-1\\qquad\\text{B: }\\sum_{j=0}^{t-1}1=t"}</TexBlock>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Under A this is the dominant cost. Under B it is polynomial, and the algorithm is efficient. Order finding
                is a case of B.
              </p>
            </Card>
          </div>
          <Callout variant="idea">
            Against the Hadamard test you pay <Tex>{"t-1"}</Tex> extra qubits and a polynomial QFT. In return you need one
            shot instead of <Tex>{"O(4^n)"}</Tex>, and <Tex>{"O(2^n)"}</Tex> uses of <Tex>{"U"}</Tex> (or{" "}
            <Tex>{"O(n)"}</Tex>) instead of <Tex>{"O(4^n)"}</Tex>.
          </Callout>
        </>
      ),
    },
    {
      id: "qpe-amplitudes",
      block: B5,
      title: "When the phase is not exact",
      subtitle: "A generic real φ needs infinitely many binary digits",
      content: (
        <>
          <Lead>
            The rationals are dense in the reals but have measure zero, so a generic <Tex>{"\\varphi"}</Tex> is not a
            finite binary fraction. Keep the state before the simplification. Writing{" "}
            <Tex>{"z=\\sum_j z_j2^j"}</Tex> turns the product into a sum:
          </Lead>
          <Formula>{"\\bigotimes_{l=1}^{t}\\frac{|0\\rangle+e^{2\\pi i\\,2^{t-l}\\varphi}|1\\rangle}{\\sqrt2}=\\frac{1}{2^{t/2}}\\sum_{z=0}^{2^t-1}e^{2\\pi i\\varphi z}|z\\rangle"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            Apply <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex>. This is the same computation as in Lecture 7 with the sign flipped,
            and the sum over <Tex>{"z"}</Tex> is geometric:
          </p>
          <Formula>{"\\alpha_\\ell=\\frac{1}{2^t}\\sum_{z=0}^{2^t-1}e^{2\\pi iz(\\varphi-\\ell/2^t)}=\\frac{1}{2^t}\\,\\frac{1-e^{2\\pi i\\,2^t\\delta_\\ell}}{1-e^{2\\pi i\\delta_\\ell}},\\qquad\\delta_\\ell=\\varphi-\\frac{\\ell}{2^t}"}</Formula>
          <Callout variant="note" label="To sines">
            Factor <Tex>{"e^{i\\theta/2}"}</Tex> out of each <Tex>{"1-e^{i\\theta}"}</Tex> to get{" "}
            <Tex>{"|1-e^{i\\theta}|=2|\\sin(\\theta/2)|"}</Tex>. This is high-school trigonometry, the identities that follow
            from de Moivre&apos;s formula. It gives the distribution on the next slide.
          </Callout>
        </>
      ),
    },
    {
      id: "qpe-distribution",
      block: B5,
      title: "The output distribution",
      subtitle: "A diffraction pattern peaked on the nearest t-bit value",
      content: (
        <>
          <Formula>{"p(\\ell)=|\\alpha_\\ell|^2=\\frac{1}{2^{2t}}\\frac{\\sin^2(\\pi 2^t\\delta_\\ell)}{\\sin^2(\\pi\\delta_\\ell)}"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <><Term>Exact</Term>: if <Tex>{"\\varphi=\\ell_0/2^t"}</Tex>, then <Tex>{"\\delta_{\\ell_0}=0"}</Tex>, <Tex>{"p(\\ell_0)=1"}</Tex> and every other <Tex>{"p(\\ell)=0"}</Tex>. This is Block 4 again.</>,
                  <><Term>Inexact</Term>: a peak at the best <Tex>{"t"}</Tex>-bit approximation, with leakage onto its neighbours. This is the same leakage as a period that does not divide the register.</>,
                  <>For <Tex>{"\\varphi=1/6"}</Tex> the peak carries about 0.68 at both <Tex>{"t=4"}</Tex> and <Tex>{"t=6"}</Tex>. More qubits give a finer grid, not a taller peak.</>,
                ]}
              />
            }
            right={
              <Callout variant="idea" label="Theorem 5.1 (course notes)">
                The best <Tex>{"t"}</Tex>-bit estimate <Tex>{"b"}</Tex> is returned with{" "}
                <Tex>{"p(b)\\ge 4/\\pi^2\\approx0.405"}</Tex>, independent of <Tex>{"\\varphi"}</Tex> and <Tex>{"t"}</Tex>. A
                probability that high shows up within a handful of shots, and a few dozen make it clearly the most frequent
                outcome.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "bound-proof",
      block: B5,
      title: "Proving the 4/π² bound",
      subtitle: "Bound the numerator from below and the denominator from above",
      content: (
        <>
          <Lead>
            Let <Tex>{"b"}</Tex> be the closest <Tex>{"t"}</Tex>-bit value, so <Tex>{"|\\delta_b|\\le2^{-(t+1)}"}</Tex>. If{" "}
            <Tex>{"\\delta_b=0"}</Tex>, <Tex>{"p(b)=1"}</Tex>. Otherwise, four steps:
          </Lead>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="1 · Numerator" tone="cyan">
              <p className="mb-2 text-sm text-foreground/85">
                <Tex>{"|\\sin\\pi x|\\ge2|x|"}</Tex> for <Tex>{"|x|\\le\\tfrac12"}</Tex> (sine is concave; draw it). Take{" "}
                <Tex>{"x=2^t\\delta_b"}</Tex>:
              </p>
              <TexBlock>{"\\sin^2(\\pi2^t\\delta_b)\\ge4\\cdot2^{2t}\\delta_b^2"}</TexBlock>
            </Card>
            <Card title="2 · Denominator" tone="violet">
              <p className="mb-2 text-sm text-foreground/85">
                <Tex>{"|\\sin\\theta|\\le|\\theta|"}</Tex> with <Tex>{"\\theta=\\pi\\delta_b"}</Tex>, then invert:
              </p>
              <TexBlock>{"\\frac{1}{\\sin^2(\\pi\\delta_b)}\\ge\\frac{1}{\\pi^2\\delta_b^2}"}</TexBlock>
            </Card>
          </div>
          <Formula>{"\\text{3, 4: }\\;p(b)\\ge\\frac{1}{2^{2t}}\\cdot\\frac{4\\cdot2^{2t}\\delta_b^2}{\\pi^2\\delta_b^2}=\\frac{4}{\\pi^2}"}</Formula>
          <Callout variant="note" label="The bound is sharp">
            Take <Tex>{"\\varphi"}</Tex> exactly halfway between two grid points. Both are then closest, and each gets{" "}
            <Tex>{"1/(2^{2t}\\sin^2(\\pi/2^{t+1}))"}</Tex>. That is slightly above <Tex>{"4/\\pi^2"}</Tex> and tends to it
            as <Tex>{"t"}</Tex> grows. No bound independent of <Tex>{"\\varphi"}</Tex> can do better.
          </Callout>
        </>
      ),
    },
    {
      id: "register-size",
      block: B5,
      title: "How many counting qubits",
      subtitle: "Desired bits, plus a constant",
      content: (
        <>
          <Lead>
            Change the question: we only need the first <Tex>{"n"}</Tex> bits, but we want them with confidence{" "}
            <Tex>{"1-\\epsilon"}</Tex>. Digits far below that rarely matter. Extra counting qubits buy that confidence.
          </Lead>
          <Formula>{"t=n+\\Big\\lceil\\log_2\\!\\Big(2+\\frac{1}{2\\epsilon}\\Big)\\Big\\rceil\\quad\\Rightarrow\\quad n\\text{ correct bits w.p. }\\ge1-\\epsilon"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <>Doubling the precision costs one more qubit.</>,
                  <>99% → 99.9% confidence costs about three more.</>,
                  <>The extra qubits grow only logarithmically in <Tex>{"1/\\epsilon"}</Tex>, so you can be strict about errors.</>,
                ]}
              />
            }
            right={
              <Callout variant="note" label="A generous bound">
                The proof (next slide) gives away a lot, so in practice fewer extra qubits usually suffice. The bound
                guarantees the <Tex>{"1-\\epsilon"}</Tex> requirement, not the minimum number of qubits.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "register-proof",
      block: B5,
      title: "Proof: sum the tails",
      subtitle: "What resource estimation looks like: bound everything, then pick the slack",
      content: (
        <>
          <Lead>
            Write <Tex>{"t=n+p"}</Tex>, <Tex>{"\\ell=b+j"}</Tex> with <Tex>{"j"}</Tex> taken mod <Tex>{"2^t"}</Tex> in{" "}
            <Tex>{"(-2^{t-1},2^{t-1}]"}</Tex>, and <Tex>{"e=2^p-1"}</Tex>. If <Tex>{"|j|\\le e"}</Tex>, the estimate is within{" "}
            <Tex>{"2^{-n}"}</Tex> of <Tex>{"\\varphi"}</Tex>, i.e. accurate to <Tex>{"n"}</Tex> bits. So it is enough to show{" "}
            <Tex>{"\\Pr(|j|>e)\\le\\epsilon"}</Tex>.
          </Lead>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="1 · One amplitude" tone="cyan">
              <TexBlock>{"\\alpha_{b+j}=\\frac{1}{2^t}\\frac{1-e^{2\\pi i(2^t\\delta_b-j)}}{1-e^{2\\pi i(\\delta_b-j/2^t)}}"}</TexBlock>
              <p className="mt-2 text-sm text-foreground/85">
                Numerator <Tex>{"\\le2"}</Tex>. Denominator <Tex>{"\\ge4|\\delta_b-j/2^t|"}</Tex>, from{" "}
                <Tex>{"|\\sin\\pi x|\\ge2|x|"}</Tex> again. So <Tex>{"|\\alpha_{b+j}|\\le\\frac{1}{2|2^t\\delta_b-j|}"}</Tex>.
              </p>
            </Card>
            <Card title="2 · Use the closest-value property" tone="violet">
              <p className="text-sm text-foreground/85">
                <Tex>{"|2^t\\delta_b|\\le\\tfrac12"}</Tex> and the reverse triangle inequality give{" "}
                <Tex>{"|2^t\\delta_b-j|\\ge|j|-\\tfrac12"}</Tex>, so
              </p>
              <TexBlock>{"p(b+j)\\le\\frac{1}{4(|j|-\\frac12)^2}"}</TexBlock>
            </Card>
            <Card title="3 · Both tails, extended to ∞" tone="amber">
              <TexBlock>{"\\Pr(|j|>e)\\le2\\sum_{j=e+1}^{\\infty}\\frac{1}{4(j-\\frac12)^2}\\le\\frac12\\int_{e-1}^{\\infty}\\frac{du}{u^2}=\\frac{1}{2(e-1)}"}</TexBlock>
              <p className="mt-2 text-sm text-foreground/85">
                Adding terms only loosens an upper bound. Drawing it shows the integral sits above the sum.
              </p>
            </Card>
            <Card title="4 · Meet the contract" tone="emerald">
              <TexBlock>{"\\frac{1}{2(e-1)}\\le\\epsilon\\iff e\\ge1+\\frac{1}{2\\epsilon}\\iff2^p\\ge2+\\frac{1}{2\\epsilon}"}</TexBlock>
              <p className="mt-2 text-sm text-foreground/85">
                Take <Tex>{"\\log_2"}</Tex> and round up to get <Tex>{"p"}</Tex>.
              </p>
            </Card>
          </div>
        </>
      ),
    },
    {
      id: "qpe-vs-hadamard",
      block: B5,
      title: "Phase estimation vs the Hadamard test",
      subtitle: "The full resource count, n bits of precision",
      content: (
        <>
          <div className="overflow-x-auto">
            <table className="w-full max-w-3xl border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Resource</th>
                  <th className="py-2 pr-4 font-medium">Hadamard test</th>
                  <th className="py-2 font-medium">Phase estimation</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className="py-2 pr-4">Precision</td>
                  <td className="py-2 pr-4"><Tex>{"\\pm2^{-n}"}</Tex></td>
                  <td className="py-2">within <Tex>{"2^{-n}"}</Tex>, w.p. <Tex>{"\\ge1-\\epsilon"}</Tex></td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2 pr-4">Qubits</td>
                  <td className="py-2 pr-4"><Tex>{"m+1"}</Tex></td>
                  <td className="py-2"><Tex>{"m+n+\\lceil\\log_2(2+\\frac{1}{2\\epsilon})\\rceil"}</Tex></td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2 pr-4">Shots</td>
                  <td className="py-2 pr-4"><Tex>{"O(4^n)"}</Tex></td>
                  <td className="py-2"><Tex>{"1"}</Tex></td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2 pr-4">Uses of U per circuit</td>
                  <td className="py-2 pr-4"><Tex>{"1"}</Tex></td>
                  <td className="py-2"><Tex>{"2^t-1"}</Tex> (A) or <Tex>{"t"}</Tex> (B)</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2 pr-4">Other gates</td>
                  <td className="py-2 pr-4">two <Tex>{"H"}</Tex></td>
                  <td className="py-2"><Tex>{"O(t^2)"}</Tex> or <Tex>{"O(t\\log t)"}</Tex> for <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex></td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-semibold text-foreground">Total uses of U</td>
                  <td className="py-2 pr-4 font-semibold text-foreground"><Tex>{"O(4^n)"}</Tex></td>
                  <td className="py-2 font-semibold text-foreground"><Tex>{"O(2^n)"}</Tex> (A) or <Tex>{"O(n)"}</Tex> (B)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <TwoCol
            left={
              <Callout variant="warn" label="Honest accounting">
                Under hypothesis A the gain is <Term>quadratic</Term>, not exponential. It is often described as
                exponential. Only when powers are cheap (B) does exponential become polynomial.
              </Callout>
            }
            right={
              <Callout variant="note" label="Apples and bananas">
                The two precision rows are not quite the same promise: a fixed error bar versus a success probability.
                They are close enough to compare. The Hadamard test&apos;s <Tex>{"4^n"}</Tex>-shot statistics would also be
                swamped by noise long before.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "superposed",
      block: B5,
      title: "Superposed eigenstates",
      subtitle: "Phase estimation samples the spectrum",
      content: (
        <>
          <Formula>{"\\sum_u c_u|u\\rangle\\;\\longmapsto\\;\\sum_u c_u|\\tilde\\varphi_u\\rangle_c\\otimes|u\\rangle_w"}</Formula>
          <Lead>
            A single shot returns one estimate <Tex>{"\\tilde\\varphi_u"}</Tex> with probability <Tex>{"|c_u|^2"}</Tex> and
            leaves the work register in the matching <Tex>{"|u\\rangle"}</Tex>. We do not learn which eigenstate that is:
            measuring the work register in the computational basis does not, in general, identify it.
          </Lead>
          <Callout variant="idea" label="The optimistic reading">
            The eigenstate need not be prepared at all, provided a random eigenvalue is as good as a chosen one. In order
            finding, every eigenvalue contains the answer.
          </Callout>
        </>
      ),
    },
    {
      id: "iterative",
      block: B5,
      title: "Iterative phase estimation",
      subtitle: "One ancilla, reused t times, with classical feedback",
      content: (
        <TwoCol
          left={
            <Lead>
              In <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex> every control sits on a qubit about to be measured, so measure first and
              apply the rotation classically: the <Term>semiclassical</Term> Fourier transform. Run{" "}
              <Tex>{"k=t-1,\\dots,0"}</Tex>, extracting one bit per round with a correction angle <Tex>{"\\theta_k"}</Tex>{" "}
              computed from earlier bits.
            </Lead>
          }
          right={
            <>
              <Bullets
                items={[
                  <>Same number of uses of <Tex>{"U"}</Tex>.</>,
                  <>Only <Tex>{"m+1"}</Tex> qubits; coherence for one round at a time.</>,
                  <>This (Kitaev&apos;s) version is what near-term experiments run.</>,
                ]}
              />
              <Callout variant="note" label="Ask">
                “Phase estimation was demonstrated” should prompt: which version?
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "energies",
      block: B6,
      title: "Energies",
      subtitle: "The energy of a molecule is an eigenvalue",
      content: (
        <>
          <Formula>{"U=e^{-iH\\tau/\\hbar},\\quad H|u\\rangle=E|u\\rangle\\;\\Rightarrow\\;U|u\\rangle=e^{-iE\\tau/\\hbar}|u\\rangle,\\quad \\varphi=-\\frac{E\\tau}{2\\pi\\hbar}"}</Formula>
          <Lead>
            A standard problem in physics is to find the spectrum and eigenbasis of a Hamiltonian <Tex>{"H"}</Tex>. An
            eigenvector of <Tex>{"H"}</Tex> is also an eigenvector of its evolution operator. Choose <Tex>{"\\tau"}</Tex>{" "}
            so that <Tex>{"E\\tau/\\hbar"}</Tex> stays inside one <Tex>{"2\\pi"}</Tex> window. Trotter–Suzuki gives a
            circuit for <Tex>{"U"}</Tex>, and phase estimation then reads <Tex>{"E"}</Tex> to <Tex>{"n"}</Tex> bits with{" "}
            <Tex>{"n+O(1)"}</Tex> ancillas.
          </Lead>
          <TwoCol
            left={
              <Card title="Ground states" tone="cyan">
                <p className="text-sm leading-relaxed text-foreground/85">
                  The smallest eigenvalue of <Tex>{"H"}</Tex> is the <Term>ground-state energy</Term> <Tex>{"E_0"}</Tex>. Its
                  eigenvectors are the <Term>ground states</Term>. If there are several, the ground state is{" "}
                  <Term>degenerate</Term>. Usually <Tex>{"E_0"}</Tex> is the number we want.
                </p>
              </Card>
            }
            right={
              <Callout variant="warn" label="The catch">
                We cannot prepare the ground state exactly. Start from a trial state <Tex>{"|\\psi\\rangle"}</Tex>, prepared
                by another algorithm (imaginary-time evolution, amplitude amplification, ...). Each run returns{" "}
                <Tex>{"E_0"}</Tex> with probability <Tex>{"|\\langle u_0|\\psi\\rangle|^2"}</Tex>, so it takes about{" "}
                <Tex>{"1/|\\langle u_0|\\psi\\rangle|^2"}</Tex> repetitions. For generic trial states in large molecules this
                overlap is believed to shrink exponentially. The speed-up depends on how good the initial guess is.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "grover",
      block: B6,
      title: "Where Grover fits",
      subtitle: "Two reflections make a rotation",
      content: (
        <TwoCol
          left={
            <>
              <Formula>{"|s\\rangle=\\sin\\theta\\,|w\\rangle+\\cos\\theta\\,|w^\\perp\\rangle,\\quad \\sin\\theta=\\sqrt{M/N}"}</Formula>
              <Formula>{"G=U_sU_f^{\\pm},\\qquad U_s=2|s\\rangle\\langle s|-I"}</Formula>
            </>
          }
          right={
            <Bullets
              items={[
                <><Term>Search</Term>: <Tex>{"G"}</Tex> rotates by <Tex>{"2\\theta"}</Tex>; after <Tex>{"k\\approx\\frac\\pi4\\sqrt{N/M}"}</Tex> steps the state is near <Tex>{"|w\\rangle"}</Tex>. Quadratic, and overshooting is possible.</>,
                <><Term>Counting</Term>: <Tex>{"G"}</Tex> has eigenvalues <Tex>{"e^{\\pm2i\\theta}"}</Tex> and <Tex>{"|s\\rangle"}</Tex> is a superposition of their eigenvectors. Phase estimation gives <Tex>{"\\theta"}</Tex>, so <Tex>{"M=N\\sin^2\\theta"}</Tex>.</>,
                <><Term>Amplitude estimation</Term>: replace <Tex>{"H^{\\otimes n}"}</Tex> by any <Tex>{"A"}</Tex>: precision <Tex>{"\\epsilon"}</Tex> with <Tex>{"O(1/\\epsilon)"}</Tex> uses, not <Tex>{"O(1/\\epsilon^2)"}</Tex>.</>,
                <span key="gr" className="text-muted-foreground">Section 6.2 of the course notes has the details. Search itself is covered in the Grover deck (GR).</span>,
              ]}
            />
          }
        />
      ),
    },
    {
      id: "qpe-cost-reality",
      block: B6,
      title: "What it costs",
      subtitle: "A fault-tolerant-era algorithm",
      content: (
        <>
          <Lead>
            The <Tex>{"2^t-1"}</Tex> applications of <Tex>{"U"}</Tex> form a single coherent sequence that must finish within
            the coherence time. Today <Tex>{"T_2/t_{\\text{gate}}\\sim10^3\\text{–}10^5"}</Tex>; phase estimation to{" "}
            <Tex>{"n"}</Tex> bits needs order <Tex>{"2^n"}</Tex> applications, each many gates.
          </Lead>
          <Callout variant="warn" label="Quadratic speed-ups are fragile">
            The overhead of mitigation or error correction can exceed the square root gained. Algorithms likely to matter
            first turn an exponential classical cost into a low-degree polynomial: simulation, and factoring.
          </Callout>
          <Callout variant="physics" label="Looking ahead">
            Lecture 9 exhibits a unitary — multiplication mod <Tex>{"N"}</Tex> — whose eigenvalues are{" "}
            <Tex>{"e^{2\\pi is/r}"}</Tex>, where <Tex>{"r"}</Tex> is the quantity whose hardness secures the internet.
          </Callout>
        </>
      ),
    },
  ],
}
