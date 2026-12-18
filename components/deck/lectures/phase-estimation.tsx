"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex } from "../primitives"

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
    "Hadamard test, controlled powers, the exact case",
    "The 4/π² bound, register size, superposed eigenstates",
    "Energies, Grover, amplitude estimation, and the cost",
  ],
  slides: [
    {
      id: "qpe-problem",
      block: B4,
      title: "The problem",
      subtitle: "Cheap read-in, cheap read-out",
      content: (
        <>
          <Formula>{"U|u\\rangle=e^{2\\pi i\\varphi}|u\\rangle,\\qquad \\varphi\\in[0,1)\\quad\\text{— find }\\varphi"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <><Term>Assumption 1</Term>: we can prepare <Tex>{"|u\\rangle"}</Tex>. Strong — but Section 5.4 of the course notes shows failure is benign.</>,
                  <><Term>Assumption 2</Term>: we can apply <Tex>{"C\\text{-}U^{2^j}"}</Tex> for <Tex>{"j<t"}</Tex> without <Tex>{"2^j"}</Tex> brute-force repetitions.</>,
                ]}
              />
            }
            right={
              <Callout variant="note" label="Why phases">
                Unitaries are normal, so diagonalisable with <Tex>{"|\\lambda|=1"}</Tex>. Writing{" "}
                <Tex>{"\\lambda=e^{2\\pi i\\varphi}"}</Tex> puts the <Tex>{"2\\pi"}</Tex> where binary fractions want it.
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
      id: "hadamard-test",
      block: B4,
      title: "The obvious method: the Hadamard test",
      subtitle: "One ancilla, phase kickback, then count",
      content: (
        <TwoCol
          left={
            <>
              <Formula>{"\\tfrac{1}{\\sqrt2}(|0\\rangle+|1\\rangle)|u\\rangle\\xrightarrow{C\\text{-}U}\\tfrac{1}{\\sqrt2}(|0\\rangle+e^{2\\pi i\\varphi}|1\\rangle)|u\\rangle"}</Formula>
              <Formula>{"p(0)=\\cos^2(\\pi\\varphi)"}</Formula>
            </>
          }
          right={
            <>
              <Lead>
                <Term>Phase kickback</Term>: the gate acted on the second register, which did not change; the eigenvalue
                moved to a place we can look at.
              </Lead>
              <Callout variant="warn" label="Statistical cost">
                Estimating a probability to precision <Tex>{"\\epsilon"}</Tex> needs <Tex>{"O(1/\\epsilon^2)"}</Tex> runs. One
                more bit means four times as many runs.
              </Callout>
            </>
          }
        />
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
            </>
          }
        />
      ),
    },
    {
      id: "qpe-cost",
      block: B4,
      title: "The circuit and its cost",
      subtitle: "The last line is the one that matters",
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
                  <><Tex>{"t"}</Tex> counting qubits, one per bit</>,
                  <><Tex>{"t"}</Tex> Hadamards</>,
                  <><Tex>{"O(t^2)"}</Tex> gates for <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex>, or <Tex>{"O(t\\log t)"}</Tex></>,
                ]}
              />
            </Card>
            <Card title="Expensive" tone="rose">
              <Formula className="border-0 bg-transparent px-0 py-1">{"\\sum_{j=0}^{t-1}2^j=2^t-1\\ \\text{uses of }U"}</Formula>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Efficient only if <Tex>{"U^{2^j}"}</Tex> costs polynomial in <Tex>{"j"}</Tex>. Order finding satisfies this.
              </p>
            </Card>
          </div>
        </>
      ),
    },
    {
      id: "qpe-distribution",
      block: B5,
      title: "When the phase is not exact",
      subtitle: "A diffraction pattern peaked on the nearest t-bit value",
      content: (
        <>
          <Formula>{"p(\\ell)=\\frac{1}{2^{2t}}\\frac{\\sin^2(\\pi 2^t\\delta_\\ell)}{\\sin^2(\\pi\\delta_\\ell)},\\qquad \\delta_\\ell=\\varphi-\\frac{\\ell}{2^t}"}</Formula>
          <Lead>
            The same leakage as a period that does not divide the register. For <Tex>{"\\varphi=1/6"}</Tex> the peak carries
            about 0.68 at both <Tex>{"t=4"}</Tex> and <Tex>{"t=6"}</Tex>: more qubits buy a finer grid, not a taller peak.
          </Lead>
          <Callout variant="idea" label="Theorem 5.1 (course notes)">
            The best <Tex>{"t"}</Tex>-bit estimate <Tex>{"b"}</Tex> is returned with <Tex>{"p(b)\\ge 4/\\pi^2\\approx0.405"}</Tex>,
            independent of <Tex>{"\\varphi"}</Tex> and <Tex>{"t"}</Tex>. Proof: <Tex>{"|\\sin\\pi x|\\ge2|x|"}</Tex> on top,{" "}
            <Tex>{"|\\sin\\theta|\\le|\\theta|"}</Tex> below; everything cancels.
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
          <Formula>{"t=n+\\Big\\lceil\\log_2\\!\\Big(2+\\frac{1}{2\\epsilon}\\Big)\\Big\\rceil\\quad\\Rightarrow\\quad n\\text{ correct bits w.p. }\\ge1-\\epsilon"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <>Doubling the precision costs one more qubit.</>,
                  <>99% → 99.9% confidence costs about three more.</>,
                  <>Tails fall like <Tex>{"1/(4(|j|-\\tfrac12)^2)"}</Tex>; sum them and choose the slack.</>,
                ]}
              />
            }
            right={
              <Callout variant="warn" label="Honest accounting">
                Hadamard test: <Tex>{"O(4^n)"}</Tex> uses of <Tex>{"U"}</Tex>. Phase estimation: <Tex>{"O(2^n)"}</Tex> in one
                coherent run. A <Term>quadratic</Term> gain in uses of <Tex>{"U"}</Tex> — often misdescribed as exponential.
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
            Measuring returns <Tex>{"\\tilde\\varphi_u"}</Tex> with probability <Tex>{"|c_u|^2"}</Tex> and leaves the work register in{" "}
            <Tex>{"|u\\rangle"}</Tex>. We do not learn which one.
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
            Trotterised simulation gives <Tex>{"U"}</Tex>; phase estimation then measures energies to <Tex>{"n"}</Tex> bits with{" "}
            <Tex>{"n+O(1)"}</Tex> ancillas.
          </Lead>
          <Callout variant="warn" label="The catch">
            We cannot prepare the ground state. A trial state <Tex>{"|\\psi\\rangle"}</Tex> succeeds with probability{" "}
            <Tex>{"|\\langle u_0|\\psi\\rangle|^2"}</Tex>, believed to shrink exponentially for generic trial states in large
            molecules. The speed-up is contingent on a classical-sounding question about initial guesses.
          </Callout>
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
