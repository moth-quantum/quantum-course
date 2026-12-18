"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex, TexBlock } from "../primitives"

const B1 = "Block I · What computation is"
const B2 = "Block II · Building any unitary"
const B3 = "Block III · Controlled gates & circuit identities"
const B4 = "Block IV · Why bother"
const B5 = "Block V · Oracles & uncomputation"

export const circuitsLecture: Lecture = {
  id: "gc",
  tag: "GC",
  title: "Gates → Circuits",
  subtitle:
    "What it means for a gate set to be universal, why a handful of gates is enough to build any unitary, and how we turn classical programs into quantum oracles.",
  accent: "var(--cyan)",
  wip: true,
  blocks: [
    "Computation as a function, reversibility, and the quantum form",
    "Rx + Cliffords, Trotter–Suzuki, and reaching any unitary",
    "Controlled gates: their matrices, Dirac form, and turning one into another",
    "A motivating example: simulating spin-1/2 systems",
    "Oracles, phase kickback, and compute–copy–uncompute",
  ],
  slides: [
    {
      id: "cover",
      block: B1,
      title: "Circuits and Universality",
      subtitle: "When is a handful of gates enough to do everything?",
      content: (
        <>
          <Lead>
            We now have gates. This lecture asks the big question hanging over them: when is a set of gates{" "}
            <Term>universal</Term> — able to reproduce <em>any</em> computation? We&apos;ll prove that a gate set we
            already have is enough, then use the same machinery to build the <Term>oracles</Term> that later algorithms
            rely on.
          </Lead>
          <TwoCol
            left={
              <Card title="Where this sits" tone="cyan">
                <p className="text-sm text-foreground/85">
                  You already have the Paulis, <Tex>{"e^{-i\\theta/2\\,P}"}</Tex> gates, the Cliffords, and{" "}
                  <Tex>{"U=e^{iH}"}</Tex>. Here we ask what they can collectively achieve.
                </p>
              </Card>
            }
            right={
              <Card title="Where it goes" tone="violet">
                <p className="text-sm text-foreground/85">
                  Universality means every quantum algorithm — and every classical one — is on the table. Then we build
                  the oracles the next few sessions need.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "what-is-computing",
      block: B1,
      title: "What is computing?",
      subtitle: "A computer is a function from bit strings to bit strings",
      content: (
        <>
          <Lead>
            A very simple model for what a computer does: it takes an input, call it <Tex>{"x"}</Tex>, computes a
            function <Tex>{"f(x)"}</Tex>, and gives an output <Tex>{"y"}</Tex>. In a digital computer every input and
            output is a binary string, so this is a function taking binary strings to binary strings.
          </Lead>
          <Formula>{"x \\;\\longrightarrow\\; f(x) = y"}</Formula>
          <TwoCol
            left={
              <Card title="The black box" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">
                  In general the strings can be different lengths: <Tex>{"n_i"}</Tex> input bits in, <Tex>{"n_o"}</Tex>{" "}
                  output bits out. The middle is just a box that takes the input in and spits the output out.
                </p>
                <TexBlock>{"n_i\\text{ bit} \\longrightarrow \\boxed{\\phantom{xxxx}} \\longrightarrow n_o\\text{ bit}"}</TexBlock>
              </Card>
            }
            right={
              <Card title="What universal means" tone="violet">
                <p className="text-sm text-foreground/85">
                  If some building block can implement this general mapping for <em>any</em> function, we call it{" "}
                  <Term>universal</Term>. NAND gates, for example, are universal for computation: for any function, some
                  configuration of NANDs does it.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "lookup-table",
      block: B1,
      title: "Why a lookup table is a terrible program",
      subtitle: "It proves universality — and shows why you would never actually do it",
      content: (
        <>
          <Lead>
            It&apos;s easiest to prove universality if we imagine the crudest possible program: a{" "}
            <Term>lookup table</Term>. Write the program as &ldquo;if the input is this particular input, return the
            corresponding output.&rdquo;
          </Lead>
          <Formula>{"\\text{if } x == x' : \\ \\text{return } y"}</Formula>
          <TwoCol
            left={
              <Card title="Why it's terrible" tone="rose">
                <Bullets
                  items={[
                    <>
                      You need as many lines as there are inputs — all <Tex>{"2^{n_i}"}</Tex> of them, growing
                      exponentially with the number of input bits.
                    </>,
                    <>You need to know all the answers already.</>,
                  ]}
                />
              </Card>
            }
            right={
              <Card title="Why it's still useful" tone="cyan">
                <p className="text-sm text-foreground/85">
                  It&apos;s easy to show that with building-block logic gates you <em>can</em> check every value and
                  write down the correct output. So Boolean logic gates are universal — they can reproduce any function.
                </p>
              </Card>
            }
          />
          <Callout variant="cs">
            Concrete inputs make it vivid: <Tex>{"3\\times 5 \\to 15"}</Tex> for a multiplier, or a picture of a cat{" "}
            <Tex>{"\\to 1"}</Tex> for a &ldquo;is there a cat?&rdquo; classifier. Obviously you don&apos;t want to build
            the cat detector as a lookup table over every possible image — you want to <em>process</em> the information.
          </Callout>
        </>
      ),
    },
    {
      id: "reversible",
      block: B1,
      title: "Reversible computation",
      subtitle: "Quantum gates are unitary, so they are reversible — we adapt the definition",
      content: (
        <>
          <Lead>
            In quantum computing we compute with unitary gates, and unitary gates are <Term>reversible</Term>. So we
            need a definition of computation that respects reversibility: take an <Tex>{"n"}</Tex>-bit input to an{" "}
            <Tex>{"n"}</Tex>-bit output, same <Tex>{"n"}</Tex> both sides, with each unique input giving a unique output
            and vice versa.
          </Lead>
          <Formula>{"n\\text{ bit} \\longrightarrow \\boxed{\\phantom{xxxx}} \\longrightarrow n\\text{ bit}"}</Formula>
          <TwoCol
            left={
              <Card title="Not actually restrictive" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">
                  Choose <Tex>{"n"}</Tex> large enough to forgive all sins — take it to be the old{" "}
                  <Tex>{"n_i + n_o"}</Tex>. Feed in <Tex>{"x"}</Tex> alongside a block of zeros, and write the output on
                  the blanks:
                </p>
                <TexBlock>{"x, 00\\ldots \\longrightarrow x, f(x)"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Reversibility comes for free" tone="violet">
                <p className="text-sm text-foreground/85">
                  Keeping a copy of the input alongside the output makes every unique input have a unique output. Compile{" "}
                  <Tex>{"f"}</Tex> to NAND gates, implement those with <Term>Toffolis</Term> (the reversible NAND), and
                  the whole thing is reversible automatically.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "quantum-form",
      block: B1,
      title: "Universality, in quantum form",
      subtitle: "From reproducing any function to reproducing any unitary",
      content: (
        <>
          <Lead>
            Write it in qubits. An <Tex>{"n_i"}</Tex>-bit input hides inside <Tex>{"|x\\rangle"}</Tex>, tensored with{" "}
            <Tex>{"n_o"}</Tex> zeros. A reversible computation rotates this into a state that still carries the input,
            but now also the output — and being reversible, it is a unitary.
          </Lead>
          <Formula>{"U_f : |x\\rangle \\otimes |0\\rangle^{\\otimes n_o} \\longrightarrow |x\\rangle \\otimes |f(x)\\rangle"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            Insisting the unitary take exactly this binary-function form is an unnecessary complication. We can be
            simpler and more general.
          </p>
          <Callout variant="physics">
            <strong>Universality for a quantum computer means we can reproduce any arbitrary unitary acting on{" "}
            <Tex>{"n"}</Tex> qubits.</strong> As a consequence we can implement any classical computation too — in
            theory, everything from Excel to Mario Kart — but defining it through unitaries lets us do more general
            things as well. Our job this lecture: prove a gate set we already have is enough for this.
          </Callout>
        </>
      ),
    },
    {
      id: "gate-set",
      block: B2,
      title: "The gate set",
      subtitle: "Rx(θ) plus the Cliffords",
      content: (
        <>
          <Lead>
            A reminder of last week&apos;s gate set: rotations about the <Tex>{"x"}</Tex>-axis <Tex>{"R_x(\\theta)"}</Tex>{" "}
            for any angle, plus the Clifford gates — Hadamard, <Tex>{"S"}</Tex>, and{" "}
            <Tex>{"S^\\dagger = S^3"}</Tex> — and the controlled-NOT.
          </Lead>
          <Formula>{"R_x(\\theta),\\quad H,\\ S,\\ S^\\dagger = S^3,\\ CX"}</Formula>
          <TwoCol
            left={
              <Card title="Single qubit → all axes" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">
                  Start from <Tex>{"R_x = e^{-i\\frac{\\theta}{2}X}"}</Tex>. The single-qubit Cliffords conjugate it into{" "}
                  <Tex>{"e^{-i\\frac{\\theta}{2}Y}"}</Tex>, <Tex>{"e^{i\\frac{\\theta}{2}X}"}</Tex>, and so on.
                </p>
                <TexBlock>{"e^{-i\\frac{\\theta}{2}X}"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Two qubits → Pauli strings" tone="violet">
                <p className="mb-2 text-sm text-foreground/85">
                  The controlled-NOT lifts it to two qubits — <Tex>{"e^{-i\\frac{\\theta}{2}X\\otimes X}"}</Tex>, then{" "}
                  <Tex>{"X\\otimes Z"}</Tex>, <Tex>{"Y\\otimes X"}</Tex>, and onward.
                </p>
                <TexBlock>{"e^{-i\\frac{\\theta}{2}X\\otimes X}"}</TexBlock>
              </Card>
            }
          />
          <Formula>{"e^{-i\\frac{\\theta}{2}P}, \\qquad P = P_0\\otimes\\cdots\\otimes P_{n-1}, \\qquad P_j \\in \\{X,Y,Z,I\\}"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            So we can build any single multi-qubit Pauli-string rotation. But not every unitary has this form — we still
            need combinations of different Pauli strings. The simplest missing case:
          </p>
          <Formula>{"e^{-i\\left(\\frac{\\theta}{2}P + \\frac{\\theta'}{2}P'\\right)}"}</Formula>
        </>
      ),
    },
    {
      id: "naive-fails",
      block: B2,
      title: "Why the naive approach fails",
      subtitle: "eᴬeᴮ = eᴬ⁺ᴮ only when A and B commute",
      content: (
        <>
          <Lead>
            The naive idea: remember from school that <Tex>{"e^x e^y = e^{x+y}"}</Tex>, so just do the two gates in a
            row. Prove it with Taylor series and watch closely.
          </Lead>
          <Formula>{"e^{x}e^{y}=\\big(1+x+\\tfrac{x^2}{2}+\\cdots\\big)\\big(1+y+\\tfrac{y^2}{2}+\\cdots\\big) = 1 + x + y + \\tfrac{x^2}{2} + xy + \\tfrac{y^2}{2} + \\cdots"}</Formula>
          <Formula>{"e^{x+y}=1+(x+y)+\\tfrac{(x+y)^2}{2}+\\cdots = 1 + x + y + \\tfrac{x^2}{2} + \\tfrac{xy+yx}{2} + \\tfrac{y^2}{2} + \\cdots"}</Formula>
          <TwoCol
            left={
              <Card title="The hidden assumption" tone="rose">
                <p className="mb-2 text-sm text-foreground/85">
                  The second-order terms agree only if <Tex>{"xy = \\tfrac12(xy+yx)"}</Tex>, i.e.{" "}
                  <Tex>{"xy = yx"}</Tex> — commuting. For ordinary numbers that&apos;s so ingrained we never notice.
                </p>
                <TexBlock>{"e^A e^B = e^{A+B} \\quad \\text{only if} \\quad AB = BA"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Paulis don't cooperate" tone="violet">
                <p className="text-sm text-foreground/85">
                  Matrices don&apos;t always commute. Paulis sometimes commute, sometimes anticommute —{" "}
                  <Tex>{"X"}</Tex> and <Tex>{"Y"}</Tex> anticommute — so <Tex>{"e^X e^Y \\neq e^{X+Y}"}</Tex>. The naive
                  approach is dead on arrival.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "trotter",
      block: B2,
      title: "Why Trotter–Suzuki does work",
      subtitle: "Tiny slices, stacked many times",
      content: (
        <>
          <Lead>
            We want <Tex>{"e^{-i(\\frac{\\theta}{2}P + \\frac{\\theta'}{2}P')}"}</Tex> to equal{" "}
            <Tex>{"e^{-i\\frac{\\theta}{2}P}\\,e^{-i\\frac{\\theta'}{2}P'}"}</Tex>, since we can do each factor. Exactly,
            it fails — they don&apos;t commute. But take the <Tex>{"N"}</Tex>th root of both sides: a much smaller angle{" "}
            <Tex>{"\\theta/2N"}</Tex>.
          </Lead>
          <Formula>{"U^{1/N} \\approx e^{-i\\frac{\\theta}{2N}P}\\,e^{-i\\frac{\\theta'}{2N}P'}"}</Formula>
          <TwoCol
            left={
              <Card title="Small angles nearly commute" tone="cyan">
                <p className="text-sm text-foreground/85">
                  At tiny angles the two factors become approximately equal. On its own that&apos;s weak: as{" "}
                  <Tex>{"N\\to\\infty"}</Tex>, <Tex>{"U^{1/N}\\to U^0 = I"}</Tex> — everything is approximately the
                  identity. Not impressive.
                </p>
              </Card>
            }
            right={
              <Card title="The strong statement" tone="violet">
                <p className="mb-2 text-sm text-foreground/85">
                  Take the <Tex>{"N"}</Tex>th <em>power</em> of both sides — the approximation survives, and{" "}
                  <Tex>{"(U^{1/N})^N = U"}</Tex>.
                </p>
                <TexBlock>{"U = \\left(e^{-i\\frac{\\theta}{2N}P}\\,e^{-i\\frac{\\theta'}{2N}P'}\\right)^{N} + \\delta"}</TexBlock>
              </Card>
            }
          />
          <Callout variant="physics">
            The error <Tex>{"\\delta"}</Tex> can be made as small as you like, and the required{" "}
            <Tex>{"N = \\mathrm{poly}(1/\\delta)"}</Tex> — it grows only polynomially, so the cost is not horrible. This
            is the <Term>Trotter–Suzuki method</Term>: tiny slices of each gate, interleaved and repeated many times.
            More repetitions, tinier slices, better approximation. It extends from two terms to any number.
          </Callout>
        </>
      ),
    },
    {
      id: "any-unitary",
      block: B2,
      title: "Any unitary is reachable",
      subtitle: "U = eⁱᴴ, and H is a real combination of Paulis",
      content: (
        <>
          <Lead>
            The final goal. Any unitary can be written <Tex>{"U = e^{iH}"}</Tex> for some Hermitian{" "}
            <Tex>{"H"}</Tex>, and any matrix — <Tex>{"H"}</Tex> included — decomposes into a linear combination of
            Paulis.
          </Lead>
          <Formula>{"U = e^{iH}, \\qquad H = \\sum_j J_j P_j"}</Formula>
          <TwoCol
            left={
              <Card title="The couplings are real" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">
                  Taking the Hermitian conjugate distributes over the sum, conjugating each Pauli and each coefficient.
                  Since <Tex>{"H = H^\\dagger"}</Tex> and the Paulis are Hermitian, the couplings must be real.
                </p>
                <TexBlock>{"J_j = J_j^*, \\quad H = H^\\dagger, \\quad P_j = P_j^\\dagger"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Each term is a gate we have" tone="violet">
                <p className="mb-2 text-sm text-foreground/85">
                  Each term is exactly an <Tex>{"e^{-i\\frac{\\theta}{2}P_j}"}</Tex> gate, with the angle set by the
                  coupling:
                </p>
                <TexBlock>{"e^{-i\\frac{\\theta}{2}P_j}, \\qquad \\frac{\\theta}{2} = -J_j"}</TexBlock>
              </Card>
            }
          />
          <Callout variant="physics">
            So: single-qubit rotations like <Tex>{"R_x(\\theta)"}</Tex> plus the Cliffords build any Pauli-string
            rotation; a unitary is <Tex>{"e^{i(\\text{Hermitian})}"}</Tex>; a Hermitian is a real Pauli sum; and
            Trotter–Suzuki stitches the terms together. <strong>The gate set is universal.</strong> It isn&apos;t the{" "}
            <em>best</em> way to build a given unitary — that&apos;s the lookup-table sin again — but it proves nothing
            is out of reach.
          </Callout>
        </>
      ),
    },
    {
      id: "other-gate-sets",
      block: B2,
      title: "Other universal gate sets",
      subtitle: "Clifford + anything non-Clifford, and Toffoli + H",
      content: (
        <>
          <Lead>
            Ours isn&apos;t the only universal set. A famous family: the Cliffords plus <em>anything</em> non-Clifford.{" "}
            <Tex>{"R_x(\\theta)"}</Tex> is one such thing — really an infinite family, since <Tex>{"\\theta"}</Tex> is
            continuous — but a single discrete gate works too.
          </Lead>
          <TwoCol
            left={
              <Card title="Clifford + T" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">
                  The <Tex>{"T"}</Tex> gate is a <Tex>{"z"}</Tex>-rotation by <Tex>{"\\pi/4"}</Tex>. Cliffords plus{" "}
                  <Tex>{"T"}</Tex> is provably universal — the proof is awkward, so we skip it, but it holds.
                </p>
                <TexBlock>{"\\text{Clifford} + T = R_z(\\pi/4)"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Toffoli + H" tone="violet">
                <p className="mb-2 text-sm text-foreground/85">
                  The Toffoli alone is universal for <em>classical</em> computation. Add just the Hadamard and you get{" "}
                  <em>computational</em> quantum universality: every matrix is real, so it can&apos;t produce arbitrary
                  single-qubit rotations directly, but with one extra qubit to encode complex amplitudes it can simulate
                  any quantum circuit. Mind-blowing, if impractical.
                </p>
                <TexBlock>{"\\text{Toffoli} + H"}</TexBlock>
              </Card>
            }
          />
          <Callout variant="physics">
            &ldquo;Clifford + one non-Clifford&rdquo; matters for fault tolerance. Clifford gates can be built to
            resist noise and have errors corrected; a continuous rotation <Tex>{"R_x(\\theta)"}</Tex> can&apos;t easily
            be told apart from a slight over-rotation. So we hone <em>one</em> non-Clifford gate to perfection and use
            it to inject all the non-Cliffordness a computation needs.
          </Callout>
        </>
      ),
    },
    {
      id: "solovay-kitaev",
      block: B2,
      title: "Solovay–Kitaev",
      subtitle: "A finite gate set approximates any gate cheaply",
      content: (
        <>
          <Lead>
            Clifford + <Tex>{"T"}</Tex> is a <em>finite</em> set, so it can only approximate a continuous rotation. The
            question is the price.
          </Lead>
          <Formula>{"\\|U-\\tilde U\\|\\le\\varepsilon\\quad\\text{with}\\quad O\\!\\left(\\log^{c}(1/\\varepsilon)\\right)\\ \\text{gates},\\quad c\\approx 2\\text{–}4"}</Formula>
          <Callout variant="physics">
            The <Term>Solovay–Kitaev theorem</Term>: any single-qubit gate can be approximated to accuracy{" "}
            <Tex>{"\\varepsilon"}</Tex> using a number of gates polylogarithmic in <Tex>{"1/\\varepsilon"}</Tex>, as long
            as the gate set generates a dense subgroup and is closed under inverses. Swapping one universal set for
            another therefore costs only a polylog overhead, so the choice of gate set doesn&apos;t change what is
            efficiently computable.
          </Callout>
        </>
      ),
    },
    {
      id: "gottesman-knill",
      block: B2,
      title: "Gottesman–Knill",
      subtitle: "Cliffords alone are easy to simulate classically",
      content: (
        <>
          <Lead>
            Why insist on a non-Clifford gate at all? Because without one there is no quantum advantage.
          </Lead>
          <TwoCol
            left={
              <Card title="The theorem" tone="cyan">
                <p className="text-sm text-foreground/85">
                  A circuit of Clifford gates acting on <Tex>{"|0\\cdots0\\rangle"}</Tex>, followed by Pauli measurements,
                  can be simulated efficiently on a classical computer.
                </p>
              </Card>
            }
            right={
              <Card title="Why" tone="violet">
                <p className="text-sm text-foreground/85">
                  Track the state by the <Tex>{"n"}</Tex> Pauli operators that stabilise it. Each Clifford maps Paulis to
                  Paulis, so an update costs <Tex>{"\\mathrm{poly}(n)"}</Tex> instead of <Tex>{"2^n"}</Tex> amplitudes.
                </p>
              </Card>
            }
          />
          <Callout variant="idea">
            Entanglement alone isn&apos;t enough: Clifford circuits make GHZ states and are still classically easy. The
            non-Clifford gate is where the hardness comes in.
          </Callout>
        </>
      ),
    },
    {
      id: "cnot-matrix",
      block: B3,
      title: "The controlled-NOT, up close",
      subtitle: "A 4×4 matrix, and the Dirac form that actually explains it",
      content: (
        <>
          <Lead>
            We have leaned on the controlled-NOT since the gate set. Time to look at it properly. On two qubits it is a{" "}
            <Tex>{"4\\times 4"}</Tex> matrix, and written out it looks almost boring — the top-left <Tex>{"2\\times 2"}</Tex>{" "}
            block does nothing, the bottom-right block is an <Tex>{"X"}</Tex>.
          </Lead>
          <Formula>{"CX = \\begin{pmatrix} 1&0&0&0 \\\\ 0&1&0&0 \\\\ 0&0&0&1 \\\\ 0&0&1&0 \\end{pmatrix} = \\begin{pmatrix} I & 0 \\\\ 0 & X \\end{pmatrix}"}</Formula>
          <TwoCol
            left={
              <Card title="Read it as a question" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">
                  The block-diagonal form says it all: look at the control qubit; if it is <Tex>{"|0\\rangle"}</Tex> do
                  nothing to the target, if it is <Tex>{"|1\\rangle"}</Tex> apply an <Tex>{"X"}</Tex>. That is why it is a{" "}
                  <em>controlled</em>-<Tex>{"X"}</Tex>.
                </p>
                <TexBlock>{"CX = |0\\rangle\\langle0|\\otimes I + |1\\rangle\\langle1|\\otimes X"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Why the Dirac form is better" tone="violet">
                <p className="text-sm text-foreground/85">
                  The projectors <Tex>{"|0\\rangle\\langle0|"}</Tex> and <Tex>{"|1\\rangle\\langle1|"}</Tex> pick out the
                  two control branches, and each says what happens to the target. This generalises instantly: swap the{" "}
                  <Tex>{"X"}</Tex> for any gate and you have a controlled-<em>anything</em>.
                </p>
              </Card>
            }
          />
          <Callout variant="physics">
            The recipe for <em>any</em> controlled gate:{" "}
            <Tex>{"C\\text{-}U = |0\\rangle\\langle0|\\otimes I + |1\\rangle\\langle1|\\otimes U"}</Tex>. The control
            chooses; the target obeys. Everything else in this block is a consequence of that one line.
          </Callout>
        </>
      ),
    },
    {
      id: "controlled-z",
      block: B3,
      title: "Controlled-Z, and moving the target with a Hadamard",
      subtitle: "The same gate wears different clothes depending on the basis",
      content: (
        <>
          <Lead>
            Put <Tex>{"Z"}</Tex> in the controlled slot instead of <Tex>{"X"}</Tex> and you get the controlled-Z. It has
            the same shape, and one surprise: it is completely symmetric between control and target.
          </Lead>
          <Formula>{"CZ = |0\\rangle\\langle0|\\otimes I + |1\\rangle\\langle1|\\otimes Z = \\begin{pmatrix} 1&0&0&0 \\\\ 0&1&0&0 \\\\ 0&0&1&0 \\\\ 0&0&0&-1 \\end{pmatrix}"}</Formula>
          <TwoCol
            left={
              <Card title="Who is controlling whom?" tone="cyan">
                <p className="text-sm text-foreground/85">
                  The matrix is diagonal — it just flips the sign of <Tex>{"|11\\rangle"}</Tex>. Nothing distinguishes
                  the two qubits, so you may call either one the control. Controlled-Z does not care.
                </p>
              </Card>
            }
            right={
              <Card title="Turn a CX into a CZ" tone="violet">
                <p className="mb-2 text-sm text-foreground/85">
                  Recall from the last lecture that <Tex>{"HXH = Z"}</Tex>. So conjugate the target of a CNOT with
                  Hadamards and the controlled-<Tex>{"X"}</Tex> becomes a controlled-<Tex>{"Z"}</Tex>:
                </p>
                <TexBlock>{"(I\\otimes H)\\,CX\\,(I\\otimes H) = CZ"}</TexBlock>
              </Card>
            }
          />
          <Callout variant="physics">
            This is the whole trick to changing a controlled gate: leave the control alone, and conjugate the{" "}
            <em>target</em> by whatever rotates the target Pauli into the one you want. A Hadamard swaps{" "}
            <Tex>{"X\\leftrightarrow Z"}</Tex>, so it swaps CX with CZ.
          </Callout>
        </>
      ),
    },
    {
      id: "control-target-symmetry",
      block: B3,
      title: "In the ± basis, the control does the flipping",
      subtitle: "CNOT|+⟩|−⟩ changes the control, not the target",
      content: (
        <>
          <Lead>
            Here is the identity that first makes people uneasy. The controlled-NOT looks like it only ever touches the
            target. But feed it <Tex>{"|+\\rangle|-\\rangle"}</Tex> and watch the <em>control</em> change instead.
          </Lead>
          <Formula>{"CX\\,|+\\rangle|-\\rangle = |-\\rangle|-\\rangle"}</Formula>
          <TwoCol
            left={
              <Card title="Why the target sits still" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">
                  The target is <Tex>{"|-\\rangle"}</Tex>, an eigenstate of <Tex>{"X"}</Tex>:{" "}
                  <Tex>{"X|-\\rangle = -|-\\rangle"}</Tex>. So on the <Tex>{"|1\\rangle"}</Tex> branch it only picks up a
                  minus sign — the target itself never moves.
                </p>
                <TexBlock>{"X|-\\rangle = -|-\\rangle"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Where the sign lands" tone="violet">
                <p className="mb-2 text-sm text-foreground/85">
                  That minus sign attaches to the control&apos;s <Tex>{"|1\\rangle"}</Tex> branch, and{" "}
                  <Tex>{"|0\\rangle - |1\\rangle"}</Tex> is exactly <Tex>{"|-\\rangle"}</Tex>. The control flipped from{" "}
                  <Tex>{"|+\\rangle"}</Tex> to <Tex>{"|-\\rangle"}</Tex>.
                </p>
                <TexBlock>{"|+\\rangle \\xrightarrow{\\ \\text{kickback}\\ } |-\\rangle"}</TexBlock>
              </Card>
            }
          />
          <Callout variant="physics">
            In the <Tex>{"\\{|+\\rangle,|-\\rangle\\}"}</Tex> basis the CNOT is a controlled gate the <em>other</em> way
            round — the old target controls, the old control flips. &ldquo;Control&rdquo; and &ldquo;target&rdquo; are
            not built into the gate; they are a choice of basis. This is the same <Term>phase kickback</Term> we will
            lean on for oracles.
          </Callout>
        </>
      ),
    },
    {
      id: "controlled-rotations",
      block: B3,
      title: "Two-qubit rotations from one-qubit ones",
      subtitle: "Sandwich a Z-rotation between CNOTs and it becomes a ZZ-rotation",
      content: (
        <>
          <Lead>
            Back in Block II we needed multi-qubit Pauli-string rotations like <Tex>{"e^{-i\\frac{\\theta}{2}Z\\otimes Z}"}</Tex>{" "}
            but only knew how to rotate one qubit at a time. Controlled gates are how you actually build them. The move:
            conjugate a single-qubit rotation by a pair of CNOTs.
          </Lead>
          <Formula>{"CX\\,\\big(I\\otimes e^{-i\\frac{\\theta}{2}Z}\\big)\\,CX = e^{-i\\frac{\\theta}{2}\\,Z\\otimes Z}"}</Formula>
          <TwoCol
            left={
              <Card title="Why it works" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">
                  Conjugation moves through the exponential and acts on the generator. CNOT sends{" "}
                  <Tex>{"I\\otimes Z"}</Tex> to <Tex>{"Z\\otimes Z"}</Tex>, so a target <Tex>{"Z"}</Tex>-rotation is
                  promoted to a two-qubit <Tex>{"Z\\otimes Z"}</Tex>-rotation.
                </p>
                <TexBlock>{"CX\\,(I\\otimes Z)\\,CX = Z\\otimes Z"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Every Pauli string, this way" tone="violet">
                <p className="text-sm text-foreground/85">
                  Add Hadamards and <Tex>{"S"}</Tex> gates on the ends to turn those <Tex>{"Z"}</Tex>s into{" "}
                  <Tex>{"X"}</Tex>s or <Tex>{"Y"}</Tex>s, and CNOTs to spread across more qubits, and you can build{" "}
                  <Tex>{"e^{-i\\frac{\\theta}{2}P}"}</Tex> for any Pauli string <Tex>{"P"}</Tex> — exactly what the
                  universality argument assumed.
                </p>
              </Card>
            }
          />
          <Callout variant="physics">
            So controlled gates are not a side-topic — they are the bridge from &ldquo;I can rotate one qubit&rdquo; to
            &ldquo;I can apply any Pauli-string rotation,&rdquo; which is what made the gate set universal in the first
            place.
          </Callout>
        </>
      ),
    },
    {
      id: "deferred-measurement",
      block: B3,
      title: "Deferred measurement",
      subtitle: "Classical control can always be replaced by quantum control",
      content: (
        <>
          <Lead>
            A mid-circuit measurement whose result classically controls a later gate can be replaced by a quantum
            controlled gate, with the measurement moved to the end.
          </Lead>
          <Formula>{"\\text{measure } q,\\ \\text{then apply } U \\text{ if } 1\\quad\\equiv\\quad \\text{controlled-}U \\text{ from } q,\\ \\text{then measure } q"}</Formula>
          <Callout variant="physics">
            The <Term>principle of deferred measurement</Term> means we can analyse every circuit as one unitary followed
            by a final measurement. Measuring <Tex>{"q"}</Tex> early or late gives the same outcome statistics, as long
            as nothing else acts on <Tex>{"q"}</Tex> afterwards.
          </Callout>
        </>
      ),
    },
    {
      id: "spin-simulation",
      block: B4,
      title: "A motivating example: simulating spin-½",
      subtitle: "The same math, and an exponential advantage",
      content: (
        <>
          <Lead>
            The very example we used to prove universality is also where a quantum computer beats a classical one.
            Spin-½ particles (electrons), photon polarisation, and our abstract qubit are all the same two-dimensional
            quantum system — the theory is identical.
          </Lead>
          <Formula>{"\\text{Spin-}\\tfrac12 \\ \\cong\\ \\text{Photon polarisation} \\ \\cong\\ \\text{Qubit}\\ (|0\\rangle,|1\\rangle)"}</Formula>
          <TwoCol
            left={
              <Card title="The classical cost" tone="rose">
                <p className="mb-2 text-sm text-foreground/85">
                  The state vector for <Tex>{"n"}</Tex> spin-½ particles has <Tex>{"2^n"}</Tex> numbers — exponential
                  just to write down, let alone evolve.
                </p>
                <TexBlock>{"2^n"}</TexBlock>
              </Card>
            }
            right={
              <Card title="The quantum cost" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">
                  How many qubits to hold the state of <Tex>{"n"}</Tex> spin-½ particles? Just <Tex>{"n"}</Tex>. An
                  exponential advantage, because the encoding is natural.
                </p>
                <TexBlock>{"n"}</TexBlock>
              </Card>
            }
          />
          <Callout variant="physics">
            Time evolution is a unitary <Tex>{"U = e^{iH}"}</Tex>, where <Tex>{"H = \\sum_j J_j P_j"}</Tex> is now the{" "}
            <Term>Hamiltonian</Term> — the interactions, written as Paulis with couplings. Our universality proof gives
            a polynomial number of gates to simulate it to arbitrary accuracy. Classically it takes exponential
            resources; quantumly it&apos;s efficient, because the computer already speaks the language of spin-½.
          </Callout>
        </>
      ),
    },
    {
      id: "oracles",
      block: B5,
      title: "Oracles: Boolean and phase",
      subtitle: "Classical computation living inside a quantum computation",
      content: (
        <>
          <Lead>
            An <Term>oracle</Term> is a fancy name for a moment when a quantum computation needs to do some classical
            computation as part of itself. Two classic forms.
          </Lead>
          <TwoCol
            left={
              <Card title="Boolean oracle" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">
                  The output is XORed onto a target register. To be unitary it has to be defined on <em>every</em>{" "}
                  target value <Tex>{"y"}</Tex>, not just on blanks; with <Tex>{"y=0"}</Tex> it writes{" "}
                  <Tex>{"f(x)"}</Tex>. On a <em>superposition</em> of inputs we get a superposition of outputs.
                </p>
                <TexBlock>{"U_f^b\\,|x\\rangle\\otimes|y\\rangle = |x\\rangle\\otimes|y\\oplus f(x)\\rangle"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Phase oracle" tone="violet">
                <p className="mb-2 text-sm text-foreground/85">
                  Same register back, but with a phase <Tex>{"(-1)^{f(x)}"}</Tex> (assuming <Tex>{"f"}</Tex> is
                  binary-valued). On a single basis state it&apos;s a harmless global phase; on a superposition it
                  becomes a <em>relative</em> phase, and matters.
                </p>
                <TexBlock>{"U_f^p|x\\rangle = (-1)^{f(x)}|x\\rangle"}</TexBlock>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "phase-kickback",
      block: B5,
      title: "Phase kickback",
      subtitle: "A Boolean oracle becomes a phase oracle when the target is |−⟩",
      content: (
        <>
          <Lead>
            The two oracles look different but are closely related. Apply a Boolean oracle with the target qubit in{" "}
            <Tex>{"|-\\rangle"}</Tex> instead of <Tex>{"|0\\rangle"}</Tex>.
          </Lead>
          <Formula>{"U_f^b \\; |x\\rangle\\otimes|-\\rangle"}</Formula>
          <TwoCol
            left={
              <Card title="A generalised CNOT" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">
                  Because the oracle XORs, <Tex>{"y\\mapsto y\\oplus f(x)"}</Tex> is <Tex>{"X^{f(x)}"}</Tex> on the target:
                  do nothing if <Tex>{"f(x)=0"}</Tex>, apply <Tex>{"X"}</Tex> if <Tex>{"f(x)=1"}</Tex>. Expanding{" "}
                  <Tex>{"|-\\rangle"}</Tex>:
                </p>
                <TexBlock>{"|x\\rangle\\tfrac{|f(x)\\rangle-|1\\oplus f(x)\\rangle}{\\sqrt2}=(-1)^{f(x)}|x\\rangle|-\\rangle"}</TexBlock>
              </Card>
            }
            right={
              <Card title="The kickback" tone="violet">
                <p className="mb-2 text-sm text-foreground/85">
                  So the target picks up <Tex>{"(-1)^{f(x)}"}</Tex> and is otherwise untouched — staying unentangled, so
                  any superposition on <Tex>{"|x\\rangle"}</Tex> is preserved.
                </p>
                <TexBlock>{"U_f^b\\,|x\\rangle\\otimes|-\\rangle = (-1)^{f(x)}\\,|x\\rangle\\otimes|-\\rangle"}</TexBlock>
              </Card>
            }
          />
          <Callout variant="physics">
            The <Tex>{"|-\\rangle"}</Tex> register can be ignored entirely: a Boolean oracle has the effect of a phase
            oracle. Wherever we need a phase oracle, a Boolean oracle gives us one for free — this is{" "}
            <Term>phase kickback</Term>.
          </Callout>
        </>
      ),
    },
    {
      id: "garbage",
      block: B5,
      title: "The garbage problem",
      subtitle: "Real computations leave undeletable remnants",
      content: (
        <>
          <Lead>
            How do we build a Boolean oracle? Take a classical program, compile to NAND, swap in Toffolis. Almost — but
            real programs use intermediate variables that get thrown away, and quantumly those survive as{" "}
            <Term>garbage</Term>.
          </Lead>
          <Formula>{"|x\\rangle\\otimes|0\\ldots\\rangle\\otimes|0\\ldots\\rangle \\longrightarrow |x\\rangle\\otimes|f(x)\\rangle\\otimes|g(x)\\rangle"}</Formula>
          <TwoCol
            left={
              <Card title="Deleting isn't unitary" tone="rose">
                <p className="mb-2 text-sm text-foreground/85">
                  Classically you&apos;d just delete it — keep <Tex>{"0"}</Tex> as <Tex>{"0"}</Tex>, turn{" "}
                  <Tex>{"1"}</Tex> into <Tex>{"0"}</Tex>. That sends two orthogonal states to the same state, so it
                  doesn&apos;t preserve inner products — <Tex>{"E^{\\dagger}E\\neq\\mathbb{1}"}</Tex> — and no unitary does
                  it.
                </p>
                <TexBlock>{"|0\\rangle\\langle0| + |0\\rangle\\langle1|"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Measurement wrecks interference" tone="violet">
                <p className="text-sm text-foreground/85">
                  You could measure and reset, or let it cool into <Tex>{"|0\\rangle"}</Tex> against a thermal bath — but
                  both act like measurements, and quantum algorithms rely on delicate interference. Non-unitary deletion
                  ruins it.
                </p>
              </Card>
            }
          />
          <p className="max-w-3xl text-muted-foreground">
            We need to remove the garbage without wrecking interference.
          </p>
        </>
      ),
    },
    {
      id: "uncompute-nocloning",
      block: B5,
      title: "Uncomputation & no-cloning",
      subtitle: "Run the computation backwards — but copy the answer out first",
      content: (
        <>
          <Lead>
            If a unitary <Tex>{"U"}</Tex> produces the garbage, we can usually do <Tex>{"U^\\dagger"}</Tex> too — reverse
            the gate order and conjugate each gate. Applying <Tex>{"U^\\dagger"}</Tex> deletes the garbage{" "}
            <em>unitarily</em>.
          </Lead>
          <Formula>{"U^\\dagger\\;|x\\rangle\\otimes|f(x)\\rangle\\otimes|g(x)\\rangle = |x\\rangle\\otimes|0\\ldots\\rangle\\otimes|0\\ldots\\rangle"}</Formula>
          <TwoCol
            left={
              <Card title="But it eats the output too" tone="rose">
                <p className="text-sm text-foreground/85">
                  Uncomputing removes the garbage <em>and</em> the output. So we must copy the output out first — and
                  copying quantum states is exactly what the <Term>no-cloning theorem</Term> forbids in general.
                </p>
              </Card>
            }
            right={
              <Card title="Orthogonal states can be copied" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">
                  No unitary copies an <em>arbitrary unknown</em> state. But a state known to be from an{" "}
                  <em>orthogonal</em> set — like <Tex>{"|0\\rangle"}</Tex> or <Tex>{"|1\\rangle"}</Tex> — can be. The
                  tool is one we know: the controlled-NOT.
                </p>
                <TexBlock>{"C_x:\\ |00\\rangle\\to|00\\rangle,\\quad |10\\rangle\\to|11\\rangle"}</TexBlock>
              </Card>
            }
          />
          <p className="max-w-3xl text-muted-foreground">
            The control gets copied onto a <Tex>{"|0\\rangle"}</Tex> target. We can copy <em>bits</em> — which is all we
            need.
          </p>
        </>
      ),
    },
    {
      id: "compute-copy-uncompute",
      block: B5,
      title: "Putting it together: compute–copy–uncompute",
      subtitle: "The whole thing collapses to exactly the Boolean oracle",
      content: (
        <>
          <Lead>
            Four registers: input <Tex>{"x"}</Tex>, a blank for the output, a blank for garbage, and a blank for a clean
            copy. Then three moves.
          </Lead>
          <Bullets
            items={[
              <>
                <strong>Compute.</strong> Apply <Tex>{"U"}</Tex>:{" "}
                <Tex>{"|x\\rangle|0\\rangle|0\\rangle|0\\rangle \\to |x\\rangle|f(x)\\rangle|g(x)\\rangle|0\\rangle"}</Tex>.
              </>,
              <>
                <strong>Copy.</strong> CNOT each output qubit onto the final blank:{" "}
                <Tex>{"\\to |x\\rangle|f(x)\\rangle|g(x)\\rangle|f(x)\\rangle"}</Tex>.
              </>,
              <>
                <strong>Uncompute.</strong> Apply <Tex>{"U^\\dagger"}</Tex>:{" "}
                <Tex>{"\\to |x\\rangle|0\\rangle|0\\rangle|f(x)\\rangle"}</Tex> — garbage gone, copy safe.
              </>,
            ]}
          />
          <Callout variant="physics">
            Reading the input register and the final register, the net effect is exactly the Boolean oracle we wanted:
            <TexBlock>{"U_f^b : |x\\rangle\\otimes|0\\ldots\\rangle \\longrightarrow |x\\rangle\\otimes|f(x)\\rangle"}</TexBlock>
            So any classical computation, compiled to gates, becomes a Boolean oracle — and hence, via phase kickback, a
            phase oracle. When later algorithms call for oracles, this is how they&apos;re built.
          </Callout>
          <p className="max-w-3xl text-muted-foreground">
            We&apos;ve shown the gate set is universal, and how to turn programs into oracles. What remains is to look at
            specific computations — and where the quantum advantage really lives.
          </p>
        </>
      ),
    },
  ],
}
