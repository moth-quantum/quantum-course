"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex, TexBlock } from "../primitives"
import { GroverIterationFigure, GroverPlaneFigure, GroverRotationLab } from "@/components/lecture/grover-geometry"

const B1 = "Block 1 · Unstructured search"
const B2 = "Block 2 · Two reflections make a rotation"
const B3 = "Block 3 · Running it, and its limits"

const RUNS = [
  { n: 2, N: "4", t: "1", p: "1", over: "0.25", classical: "2" },
  { n: 3, N: "8", t: "2", p: "0.945", over: "0.012", classical: "4" },
  { n: 4, N: "16", t: "3", p: "0.961", over: "0.020", classical: "8" },
  { n: 10, N: "1 024", t: "25", p: "0.9995", over: "0.0002", classical: "512" },
  { n: 20, N: "1 048 576", t: "804", p: "> 0.9999", over: "≈ 0", classical: "524 288" },
]

export const groverLecture: Lecture = {
  id: "grover",
  tag: "GR",
  group: "algs",
  title: "Grover’s Algorithm",
  subtitle: "Unstructured search in O(√N) queries, seen as a rotation in a two-dimensional plane.",
  accent: "var(--rose)",
  wip: true,
  blocks: [
    "Searching without structure, and the two reflections that do it",
    "The geometric picture: each query is a fixed rotation",
    "How many iterations, the circuit, many marked items, and optimality",
  ],
  slides: [
    {
      id: "gr-problem",
      block: B1,
      title: "Finding a needle",
      subtitle: "No promise, no structure, one marked item",
      content: (
        <TwoCol
          left={
            <>
              <Lead>
                There are <Tex>{"N=2^n"}</Tex> candidates and exactly one winner <Tex>{"w"}</Tex>. All we have is a checker:
              </Lead>
              <Formula>{"f(x)=\\begin{cases}1 & x=w\\\\ 0 & x\\neq w\\end{cases}"}</Formula>
              <Lead>
                Checking is easy; finding is hard. Think of a password, or a satisfying assignment of a formula.
              </Lead>
            </>
          }
          right={
            <>
              <Card title="Classically" tone="default">
                <p className="text-sm leading-relaxed">
                  No query tells you anything about the others. You need about <Tex>{"N/2"}</Tex> queries on average and{" "}
                  <Tex>{"N-1"}</Tex> in the worst case: <Tex>{"O(N)"}</Tex>.
                </p>
              </Card>
              <div className="h-3" />
              <Card title="Quantumly" tone="rose">
                <p className="text-sm leading-relaxed">
                  <Tex>{"O(\\sqrt N)"}</Tex> queries, and no quantum algorithm can do better. A quadratic speed-up, but for
                  almost any search problem.
                </p>
              </Card>
            </>
          }
        />
      ),
    },
    {
      id: "gr-oracle",
      block: B1,
      title: "The oracle is a reflection",
      subtitle: "Flip the sign of the winner, leave everything else alone",
      content: (
        <>
          <Formula>{"U_f=-|w\\rangle\\langle w|+\\sum_{b\\neq w}|b\\rangle\\langle b|=\\mathbb 1-2|w\\rangle\\langle w|"}</Formula>
          <Bullets
            items={[
              <>
                This is the phase oracle <Tex>{"U_f^p"}</Tex>, built from the Boolean one by kickback.
              </>,
              <>
                Geometrically it is a <Term>reflection</Term>: it negates the <Tex>{"|w\\rangle"}</Tex> direction and fixes
                everything orthogonal to it.
              </>,
              <>
                On its own it does nothing visible. Applied to the uniform superposition, it changes one sign out of{" "}
                <Tex>{"N"}</Tex>.
              </>,
            ]}
          />
        </>
      ),
    },
    {
      id: "gr-diffusion",
      block: B1,
      title: "A second reflection",
      subtitle: "The same idea, about the starting state",
      content: (
        <TwoCol
          left={
            <>
              <Lead>
                Let <Tex>{"|s\\rangle=H^{\\otimes n}|0\\rangle^{\\otimes n}"}</Tex> be the uniform superposition. Define
              </Lead>
              <Formula>{"U_s=-|s\\rangle\\langle s|+\\big(\\mathbb 1-|s\\rangle\\langle s|\\big)=\\mathbb 1-2|s\\rangle\\langle s|"}</Formula>
              <Lead>
                Unlike <Tex>{"U_f"}</Tex>, this needs no knowledge of <Tex>{"w"}</Tex>. It is called the{" "}
                <Term>diffusion</Term> operator.
              </Lead>
            </>
          }
          right={
            <Card title="Building it" tone="rose">
              <TexBlock>{"U_s=H^{\\otimes n}\\big(\\mathbb 1-2|0\\cdots0\\rangle\\langle0\\cdots0|\\big)H^{\\otimes n}"}</TexBlock>
              <p className="mt-3 text-sm leading-relaxed">
                The middle part flips the sign of <Tex>{"|0\\cdots0\\rangle"}</Tex>. Conjugate a multi-controlled{" "}
                <Tex>{"Z"}</Tex> by <Tex>{"X^{\\otimes n}"}</Tex> and you get it up to a global sign.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Many texts use <Tex>{"2|s\\rangle\\langle s|-\\mathbb 1"}</Tex> instead. It differs by a global sign and
                changes nothing measurable.
              </p>
            </Card>
          }
        />
      ),
    },
    {
      id: "gr-plane",
      block: B2,
      title: "Everything happens in a plane",
      subtitle: "Two vectors are enough to describe the whole algorithm",
      content: (
        <TwoCol
          left={
            <>
              <Lead>
                Split the uniform state into the winner and the normalised superposition of all losers,{" "}
                <Tex>{"|s'\\rangle"}</Tex>:
              </Lead>
              <Formula>{"|s\\rangle=\\cos\\theta_0\\,|s'\\rangle+\\sin\\theta_0\\,|w\\rangle"}</Formula>
              <Formula>{"=\\frac{\\sqrt{N-1}}{\\sqrt N}\\,|s'\\rangle+\\frac{1}{\\sqrt N}\\,|w\\rangle"}</Formula>
              <Callout variant="note" label="Closed">
                Both reflections map the span of <Tex>{"|s'\\rangle"}</Tex> and <Tex>{"|w\\rangle"}</Tex> to itself, so the
                state never leaves this plane.
              </Callout>
            </>
          }
          right={
            <>
              <GroverPlaneFigure />
              <Card title="The starting angle" tone="rose">
                <TexBlock>{"\\sin\\theta_0=\\frac{1}{\\sqrt N}\\quad\\Longrightarrow\\quad\\theta_0\\approx\\frac{1}{\\sqrt N}"}</TexBlock>
                <p className="mt-2 text-sm leading-relaxed">
                  We start almost exactly along <Tex>{"|s'\\rangle"}</Tex>, tilted by a tiny angle towards the answer. (The
                  picture exaggerates it.)
                </p>
              </Card>
            </>
          }
        />
      ),
    },
    {
      id: "gr-rotation",
      block: B2,
      title: "One Grover iteration",
      subtitle: "Reflect twice and you have rotated by twice the angle",
      content: (
        <TwoCol
          ratio="1fr 1fr"
          left={
            <>
              <Bullets
                items={[
                  <>
                    Step 1: <Tex>{"U_f"}</Tex> flips the <Tex>{"|w\\rangle"}</Tex> component, which reflects the state across{" "}
                    <Tex>{"|s'\\rangle"}</Tex>: from <Tex>{"+\\theta_0"}</Tex> to <Tex>{"-\\theta_0"}</Tex>.
                  </>,
                  <>
                    Step 2: <Tex>{"U_s"}</Tex> reflects across <Tex>{"|s\\rangle"}</Tex> (dashed), up to a global sign. The state
                    lands at <Tex>{"\\theta_0+2\\theta_0=3\\theta_0"}</Tex>.
                  </>,
                  <>
                    Two reflections compose to a <Term>rotation</Term> by twice the angle between their mirrors: here{" "}
                    <Tex>{"2\\theta_0"}</Tex>.
                  </>,
                ]}
              />
              <Formula>{"\\big(U_sU_f\\big)^t|s\\rangle:\\qquad\\theta_t=(2t+1)\\,\\theta_0"}</Formula>
            </>
          }
          right={
            <>
              <GroverIterationFigure />
              <Callout variant="idea" label="The point">
                Each query moves the amplitude of <Tex>{"|w\\rangle"}</Tex> from <Tex>{"\\sin\\theta"}</Tex> to{" "}
                <Tex>{"\\sin(\\theta+2\\theta_0)"}</Tex>. Amplitudes grow linearly in <Tex>{"t"}</Tex>; probabilities grow
                quadratically. That is where the square root comes from.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "gr-rotation-lab",
      block: B2,
      title: "Watch it rotate",
      subtitle: "Real angles, for real N",
      content: <GroverRotationLab />,
    },
    {
      id: "gr-iterations",
      block: B2,
      title: "When to stop",
      subtitle: "Aim for π/2, and do not overshoot",
      content: (
        <>
          <Formula>{"p_{\\text{success}}(t)=\\sin^2\\big((2t+1)\\theta_0\\big),\\qquad (2t+1)\\theta_0\\approx\\frac{\\pi}{2}\\;\\Longrightarrow\\;t\\approx\\frac{\\pi}{4}\\sqrt N"}</Formula>
          <div className="overflow-x-auto">
            <table className="w-full max-w-3xl border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">n</th>
                  <th className="py-2 pr-4 font-medium">N</th>
                  <th className="py-2 pr-4 font-medium">Iterations t</th>
                  <th className="py-2 pr-4 font-medium">p(success)</th>
                  <th className="py-2 pr-4 font-medium">p at 2t</th>
                  <th className="py-2 font-medium">Classical, average</th>
                </tr>
              </thead>
              <tbody>
                {RUNS.map((r) => (
                  <tr key={r.n} className="border-b border-border last:border-0">
                    <td className="py-2 pr-4 font-mono">{r.n}</td>
                    <td className="py-2 pr-4 font-mono">{r.N}</td>
                    <td className="py-2 pr-4 font-mono">{r.t}</td>
                    <td className="py-2 pr-4 font-mono">{r.p}</td>
                    <td className="py-2 pr-4 font-mono text-muted-foreground">{r.over}</td>
                    <td className="py-2 font-mono text-muted-foreground">{r.classical}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Callout variant="warn" label="It is a rotation, not a pump">
            Keep iterating past <Tex>{"\\pi/2"}</Tex> and the state rotates away from <Tex>{"|w\\rangle"}</Tex> again. Double
            the right number of steps and you are back near the start. For <Tex>{"N=4"}</Tex>,{" "}
            <Tex>{"\\theta_0=\\pi/6"}</Tex>, and a single iteration finds <Tex>{"w"}</Tex> with certainty.
          </Callout>
        </>
      ),
    },
    {
      id: "gr-circuit",
      block: B3,
      title: "The circuit",
      subtitle: "Prepare, then repeat oracle and diffusion about (π/4)√N times",
      content: (
        <>
          <ol className="flex max-w-3xl flex-col gap-3 text-base leading-relaxed">
            <li className="flex gap-3">
              <span className="font-mono text-muted-foreground">1.</span>
              <span>
                <Tex>{"H^{\\otimes n}"}</Tex> on <Tex>{"|0\\rangle^{\\otimes n}"}</Tex> gives <Tex>{"|s\\rangle"}</Tex>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-muted-foreground">2.</span>
              <span>
                Oracle <Tex>{"U_f"}</Tex>: the Boolean checker with its target in <Tex>{"|-\\rangle"}</Tex>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-muted-foreground">3.</span>
              <span>
                Diffusion <Tex>{"U_s"}</Tex>: <Tex>{"H^{\\otimes n}"}</Tex>, <Tex>{"X^{\\otimes n}"}</Tex>, multi-controlled{" "}
                <Tex>{"Z"}</Tex>, <Tex>{"X^{\\otimes n}"}</Tex>, <Tex>{"H^{\\otimes n}"}</Tex>.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono text-muted-foreground">4.</span>
              <span>
                Repeat steps 2–3 <Tex>{"t\\approx\\frac{\\pi}{4}\\sqrt N"}</Tex> times, then measure.
              </span>
            </li>
          </ol>
          <Callout variant="cs" label="Cost">
            The query count is <Tex>{"O(\\sqrt N)"}</Tex>. The diffusion step costs <Tex>{"O(n)"}</Tex> gates per round, and
            the oracle costs whatever the classical checker costs. In practice the checker usually dominates.
          </Callout>
        </>
      ),
    },
    {
      id: "gr-many",
      block: B3,
      title: "More than one winner",
      subtitle: "Amplitude amplification and counting",
      content: (
        <TwoCol
          left={
            <>
              <Lead>
                With <Tex>{"M"}</Tex> marked items, replace <Tex>{"|w\\rangle"}</Tex> by their uniform superposition. Nothing
                else changes:
              </Lead>
              <Formula>{"\\sin\\theta_0=\\sqrt{\\tfrac{M}{N}},\\qquad t\\approx\\frac{\\pi}{4}\\sqrt{\\tfrac{N}{M}}"}</Formula>
              <p className="text-sm leading-relaxed text-muted-foreground">
                The approximation uses <Tex>{"\\theta_0\\approx\\sqrt{M/N}"}</Tex>, fine for <Tex>{"M\\ll N"}</Tex>. Exactly, take{" "}
                <Tex>{"t"}</Tex> nearest to <Tex>{"\\pi/(4\\theta_0)-1/2"}</Tex> with <Tex>{"\\theta_0=\\arcsin\\sqrt{M/N}"}</Tex>.
              </p>
              <Callout variant="warn" label="Unknown M">
                The right <Tex>{"t"}</Tex> depends on <Tex>{"M"}</Tex>. Either guess with exponentially growing{" "}
                <Tex>{"t"}</Tex>, or measure <Tex>{"M"}</Tex> first.
              </Callout>
              <Card title="Amplitude amplification" tone="rose">
                <p className="text-sm leading-relaxed">
                  Swap <Tex>{"H^{\\otimes n}"}</Tex> for any preparation <Tex>{"A"}</Tex> that succeeds with probability{" "}
                  <Tex>{"p"}</Tex>. Reflecting about <Tex>{"A|0\\rangle"}</Tex> boosts it in <Tex>{"O(1/\\sqrt p)"}</Tex> rounds
                  instead of <Tex>{"O(1/p)"}</Tex> repeats.
                </p>
              </Card>
            </>
          }
          right={
            <>
              <Card title="Quantum counting is phase estimation" tone="violet">
                <p className="text-sm leading-relaxed">
                  <Tex>{"G=U_sU_f"}</Tex> is a rotation by <Tex>{"2\\theta_0"}</Tex> in the plane, so its eigenvalues are{" "}
                  <Tex>{"e^{\\pm 2i\\theta_0}"}</Tex> up to sign, with eigenvectors <Tex>{"(|w\\rangle\\pm i|s'\\rangle)/\\sqrt2"}</Tex>.
                  You never need to prepare either: <Tex>{"|s\\rangle"}</Tex>, made by <Tex>{"H^{\\otimes n}"}</Tex>, is a
                  superposition of the two. Run phase estimation on <Tex>{"G"}</Tex> with input <Tex>{"|s\\rangle"}</Tex>; it returns{" "}
                  <Tex>{"\\pm\\theta_0/\\pi"}</Tex>, and either sign gives the same count:
                </p>
                <TexBlock>{"M=N\\sin^2\\theta_0"}</TexBlock>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Nothing makes powers of <Tex>{"G"}</Tex> cheap, so <Tex>{"t"}</Tex> counting qubits cost{" "}
                  <Tex>{"O(2^t)"}</Tex> oracle calls. In particular it decides whether any solution exists, which classical
                  unstructured search cannot do without exhausting the space.
                </p>
              </Card>
              <div className="h-3" />
              <Card title="Amplitude estimation" tone="cyan">
                <p className="text-sm leading-relaxed">
                  Not the same as amplification. Build the Grover operator from <Tex>{"A"}</Tex> and the projector{" "}
                  <Tex>{"\\Pi"}</Tex> onto good outcomes, and run phase estimation on that operator, not on <Tex>{"A"}</Tex>. It
                  returns <Tex>{"a=\\|\\Pi A|0\\rangle\\|^2"}</Tex> to precision <Tex>{"\\epsilon"}</Tex> with{" "}
                  <Tex>{"O(1/\\epsilon)"}</Tex> uses of <Tex>{"A"}</Tex>, against <Tex>{"O(1/\\epsilon^2)"}</Tex> by repeated
                  sampling. Counting is the case <Tex>{"a=M/N"}</Tex>. This quadratic gain for Monte Carlo is why it is the most
                  studied quantum algorithm in finance.
                </p>
              </Card>
            </>
          }
        />
      ),
    },
    {
      id: "gr-limits",
      block: B3,
      title: "Is this the best we can do?",
      subtitle: "Yes, for unstructured search",
      content: (
        <>
          <Bullets
            items={[
              <>
                Any quantum algorithm needs <Tex>{"\\Omega(\\sqrt N)"}</Tex> queries to find <Tex>{"w"}</Tex> (Bennett,
                Bernstein, Brassard and Vazirani, 1997). Grover is optimal.
              </>,
              <>
                Applied to an NP-complete problem by brute force, it turns <Tex>{"2^n"}</Tex> into <Tex>{"2^{n/2}"}</Tex>:
                still exponential.
              </>,
              <>
                A quadratic gain must outrun the overheads of error correction and slower gates. For many problems it
                does not, at realistic sizes.
              </>,
            ]}
          />
          <Callout variant="idea" label="Two kinds of speed-up">
            Grover exploits no structure and gains a square root. Shor exploits a hidden period and gains an exponential.
            Most of what follows is about finding structure that the Fourier transform can see.
          </Callout>
        </>
      ),
    },
  ],
}
