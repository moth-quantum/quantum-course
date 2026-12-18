"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex } from "../primitives"

const B1 = "Block 1 · Noise"
const B2 = "Block 2 · Error mitigation"

export const noiseLecture: Lecture = {
  id: "noise",
  tag: "NM",
  group: "qec",
  title: "Noise and Error Mitigation",
  subtitle: "Density matrices, quantum channels, the noise zoo, readout mitigation and zero noise extrapolation.",
  accent: "var(--amber)",
  wip: true,
  blocks: [
    "Mixed states, channels, Kraus operators and the environment picture",
    "The noise zoo, Pauli channels, discretization and twirling",
    "Suppression vs mitigation vs correction, readout mitigation, ZNE and the exponential wall",
  ],
  slides: [
    {
      id: "noise-intro",
      block: B1,
      title: "A lie of omission",
      subtitle: "Everything so far was exact for a closed system. No real quantum computer is one.",
      content: (
        <>
          <Lead>
            A real qubit sits in a cryostat, a trap or on a chip, coupled to wiring, stray photons, its neighbours and
            the control electronics. Call the qubit <Tex>{"S"}</Tex> and everything else the environment{" "}
            <Tex>{"E"}</Tex>. The pair <Tex>{"SE"}</Tex> still evolves unitarily, but we only have access to{" "}
            <Tex>{"S"}</Tex>.
          </Lead>
          <TwoCol
            left={
              <Card title="Block 1 · Noise" tone="amber">
                States become <Term>density matrices</Term>, operations become <Term>quantum channels</Term>. We derive
                the channels that describe real hardware, and show every channel is a unitary on a larger system.
              </Card>
            }
            right={
              <Card title="Block 2 · Mitigation" tone="cyan">
                What can be done about noise today: readout error mitigation, zero noise extrapolation, a survey of the
                rest, and the exponential wall they all hit.
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "two-ignorances",
      block: B1,
      title: "Two kinds of ignorance",
      subtitle: "Superposition is not the same as not knowing",
      content: (
        <>
          <Lead>
            A machine prepares <Tex>{"|0\\rangle"}</Tex> on heads and <Tex>{"|1\\rangle"}</Tex> on tails, and does not
            tell you the result. The state is <em>not</em> <Tex>{"\\tfrac{1}{\\sqrt2}(|0\\rangle+|1\\rangle)"}</Tex>: that
            vector gives <Tex>{"+1"}</Tex> in the <Tex>{"X"}</Tex> basis every time, while the coin gives{" "}
            <Tex>{"\\pm1"}</Tex> at random in every basis.
          </Lead>
          <Formula>{"\\rho=\\sum_i p_i\\,|\\psi_i\\rangle\\langle\\psi_i|,\\qquad p_i\\ge0,\\ \\ \\sum_i p_i=1"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <>The weights are ordinary classical probabilities; the projectors are the quantum part.</>,
                  <>
                    <Term>Pure</Term>: <Tex>{"\\rho=|\\psi\\rangle\\langle\\psi|"}</Tex>. Otherwise <Term>mixed</Term>.
                  </>,
                ]}
              />
            }
            right={
              <Card title="Density matrix iff" tone="amber">
                <Tex>{"\\rho=\\rho^\\dagger"}</Tex>, <Tex>{"\\rho\\ge0"}</Tex>, <Tex>{"\\operatorname{tr}\\rho=1"}</Tex>.
                The spectral theorem from LA2 then says every <Tex>{"\\rho"}</Tex> <em>is</em> an ensemble of orthogonal
                pure states, with its eigenvalues as probabilities.
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "expectation-trace",
      block: B1,
      title: "Everything is a trace",
      subtitle: "Measurement and expectation values for density matrices",
      content: (
        <TwoCol
          left={
            <>
              <Formula>{"\\langle O\\rangle_\\rho=\\operatorname{tr}(O\\rho)=\\sum_i p_i\\langle\\psi_i|O|\\psi_i\\rangle"}</Formula>
              <Formula>{"p(k)=\\operatorname{tr}(P_k\\rho),\\qquad \\rho\\mapsto P_k\\rho P_k/p(k)"}</Formula>
              <Lead>
                Two preparations with the same <Tex>{"\\rho"}</Tex> are the same preparation: no experiment can tell
                them apart.
              </Lead>
            </>
          }
          right={
            <>
              <Formula>{"\\tfrac12|0\\rangle\\langle0|+\\tfrac12|1\\rangle\\langle1|=\\tfrac I2=\\tfrac12|+\\rangle\\langle+|+\\tfrac12|-\\rangle\\langle-|"}</Formula>
              <Callout variant="warn" label="A mixture is not a superposition">
                <Tex>{"I/2"}</Tex> is random in every basis. <Tex>{"|+\\rangle\\langle+|"}</Tex> is pure and gives{" "}
                <Tex>{"+1"}</Tex> with certainty in <Tex>{"X"}</Tex>. &ldquo;Which ensemble did the machine really
                use?&rdquo; has no experimental answer.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "bloch-ball",
      block: B1,
      title: "The Bloch ball",
      subtitle: "Pure states on the surface, mixed states fill the inside",
      content: (
        <TwoCol
          left={
            <>
              <Formula>{"\\rho=\\frac{I+r_xX+r_yY+r_zZ}{2},\\qquad r_j=\\operatorname{tr}(\\sigma_j\\rho),\\ \\ \\|\\vec r\\|\\le1"}</Formula>
              <Formula>{"\\operatorname{tr}(\\rho^2)=\\frac{1+\\|\\vec r\\|^2}{2}"}</Formula>
              <Bullets
                items={[
                  <>Eigenvalues are <Tex>{"(1\\pm\\|\\vec r\\|)/2"}</Tex>, so positivity is exactly <Tex>{"\\|\\vec r\\|\\le1"}</Tex>.</>,
                  <>
                    <Term>Purity</Term> runs from <Tex>{"1"}</Tex> (surface) down to <Tex>{"1/2"}</Tex> at the centre; in{" "}
                    <Tex>{"d"}</Tex> dimensions the floor is <Tex>{"1/d"}</Tex>.
                  </>,
                ]}
              />
            </>
          }
          right={
            <Callout variant="idea" label="The picture to keep">
              The centre is the maximally mixed state <Tex>{"I/2"}</Tex>, complete ignorance about one qubit.{" "}
              <strong>Noise is any process that moves a point toward the inside.</strong>
            </Callout>
          }
        />
      ),
    },
    {
      id: "half-bell",
      block: B1,
      title: "Where mixed states come from",
      subtitle: "Half a Bell pair is maximally mixed",
      content: (
        <>
          <Formula>{"\\rho_A=\\operatorname{tr}_B\\rho_{AB}=\\sum_k(I_A\\otimes\\langle k|_B)\\,\\rho_{AB}\\,(I_A\\otimes|k\\rangle_B)"}</Formula>
          <Formula>{"\\operatorname{tr}_B|\\Phi^+\\rangle\\langle\\Phi^+|=\\tfrac12\\textstyle\\sum_{j,k}\\operatorname{tr}_B|jj\\rangle\\langle kk|=\\tfrac12\\big(|0\\rangle\\langle0|+|1\\rangle\\langle1|\\big)=\\tfrac I2"}</Formula>
          <TwoCol
            left={
              <Lead>
                The partial trace is the unique state reproducing every measurement on <Tex>{"A"}</Tex> alone:{" "}
                <Tex>{"\\operatorname{tr}(O_A\\rho_A)=\\operatorname{tr}((O_A\\otimes I_B)\\rho_{AB})"}</Tex>.
              </Lead>
            }
            right={
              <Callout variant="physics" label="Decoherence in one line">
                A qubit that entangles with its environment drifts to the centre of the ball. Nothing was destroyed: the
                information went into correlations we cannot reach.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "channels",
      block: B1,
      title: "Quantum channels",
      subtitle: "The analogue of a gate for density matrices",
      content: (
        <TwoCol
          left={
            <>
              <Lead>A quantum channel <Tex>{"\\mathcal E"}</Tex> is</Lead>
              <Bullets
                items={[
                  <><Term>linear</Term>: mixing preparations mixes the outputs,</>,
                  <><Term>trace preserving</Term>: probabilities still sum to one,</>,
                  <>
                    <Term>completely positive</Term>: <Tex>{"\\mathcal E\\otimes I_k"}</Tex> stays positive on any larger
                    system.
                  </>,
                ]}
              />
              <p className="text-muted-foreground">Together: a CPTP map.</p>
            </>
          }
          right={
            <Callout variant="warn" label="Why “completely”">
              The transpose <Tex>{"T(\\rho)=\\rho^T"}</Tex> maps states to states. Apply it to half a Bell pair and{" "}
              <Tex>{"(T\\otimes I)|\\Phi^+\\rangle\\langle\\Phi^+|"}</Tex> has eigenvalues{" "}
              <Tex>{"\\{-\\tfrac12,\\tfrac12,\\tfrac12,\\tfrac12\\}"}</Tex>. A negative probability: the rest of the world
              does not stop existing, so the transpose is not physical.
            </Callout>
          }
        />
      ),
    },
    {
      id: "kraus",
      block: B1,
      title: "The Kraus representation",
      subtitle: "Turning the abstract definition into something you can compute with",
      content: (
        <>
          <Formula>{"\\mathcal E(\\rho)=\\sum_i K_i\\rho K_i^\\dagger,\\qquad \\sum_i K_i^\\dagger K_i=I"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <>
                    Completeness is trace preservation:{" "}
                    <Tex>{"\\operatorname{tr}\\mathcal E(\\rho)=\\operatorname{tr}\\big((\\textstyle\\sum_iK_i^\\dagger K_i)\\rho\\big)"}</Tex>.
                  </>,
                  <>At most <Tex>{"d^2"}</Tex> Kraus operators in <Tex>{"d"}</Tex> dimensions.</>,
                  <>One Kraus operator is a unitary gate: the noiseless case of everything before.</>,
                ]}
              />
            }
            right={
              <Callout variant="warn" label="“Which error happened?” is not a question">
                For any unitary <Tex>{"u"}</Tex>, <Tex>{"K'_i=\\sum_j u_{ij}K_j"}</Tex> gives the same channel. The list
                of &ldquo;things that went wrong&rdquo; is a choice. Only <Tex>{"\\mathcal E"}</Tex> itself is physical.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "stinespring",
      block: B1,
      title: "The environment picture",
      subtitle: "Every channel is a unitary on a larger system",
      content: (
        <TwoCol
          ratio="1.1fr 1fr"
          left={
            <>
              <Formula>{"\\mathcal E(\\rho)=\\operatorname{tr}_E\\!\\big[U(\\rho\\otimes|0\\rangle\\langle0|_E)U^\\dagger\\big]"}</Formula>
              <Formula>{"U\\big(|\\psi\\rangle\\otimes|0\\rangle\\big)=\\sum_i\\big(K_i|\\psi\\rangle\\big)\\otimes|i\\rangle"}</Formula>
              <Lead>
                Example, amplitude damping: <Tex>{"U|1\\rangle|0\\rangle=\\sqrt{1-\\gamma}\\,|1\\rangle|0\\rangle+\\sqrt\\gamma\\,|0\\rangle|1\\rangle"}</Tex>.
                An excited qubit emits a photon into the environment.
              </Lead>
            </>
          }
          right={
            <>
              <Callout variant="physics">
                The universe is still unitary. Noise is what unitary evolution looks like when you cannot see the whole
                system.
              </Callout>
              <Callout variant="idea" label="Why error correction is possible">
                The environment learns something about the system. Build a proxy for the environment, measure it, and you
                learn the same thing. That proxy is the <Term>syndrome</Term>.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "coherent",
      block: B1,
      title: "Coherent errors",
      subtitle: "A unitary you did not want",
      content: (
        <TwoCol
          left={
            <>
              <Lead>
                You asked for <Tex>{"R_x(\\theta)"}</Tex> and got <Tex>{"R_x(\\theta+\\epsilon)"}</Tex>. The state stays
                pure: the ball turns without deforming. Coherent errors add in <em>amplitude</em>.
              </Lead>
              <Formula>{"\\epsilon=0.02,\\ 100\\text{ gates}:\\quad\\sin^2(100\\epsilon/2)=\\sin^2(1)\\approx0.708"}</Formula>
              <Formula>{"\\text{bit flip with }p=(\\epsilon/2)^2=10^{-4}:\\quad\\approx0.0099"}</Formula>
            </>
          }
          right={
            <Card title="Same per-gate error, 100 gates" tone="rose">
              <ul className="flex flex-col gap-2 text-sm leading-relaxed">
                <li>Coherent: angles add, error grows as the <strong>square</strong> of gate count.</li>
                <li>Incoherent: probabilities add, error grows <strong>linearly</strong>.</li>
                <li>Result: about <strong>70&times; worse</strong>. Twirling (below) converts one into the other.</li>
              </ul>
            </Card>
          }
        />
      ),
    },
    {
      id: "flips-depol",
      block: B1,
      title: "Pauli flips and depolarizing",
      subtitle: "Unital channels: the centre stays the centre",
      content: (
        <TwoCol
          left={
            <>
              <Formula>{"\\mathcal E_X(\\rho)=(1-p)\\rho+pX\\rho X,\\quad K=\\{\\sqrt{1-p}\\,I,\\ \\sqrt p\\,X\\}"}</Formula>
              <Formula>{"(r_x,r_y,r_z)\\mapsto\\big(r_x,(1-2p)r_y,(1-2p)r_z\\big)"}</Formula>
              <Lead>
                Each flip keeps its own axis and squeezes the other two. The <Term>phase flip</Term> is the one hardware
                produces most: it kills the off-diagonals of <Tex>{"\\rho"}</Tex>.
              </Lead>
            </>
          }
          right={
            <>
              <Formula>{"\\mathcal D_p(\\rho)=(1-p)\\rho+p\\,\\frac I2,\\qquad \\vec r\\mapsto(1-p)\\vec r"}</Formula>
              <Formula>{"K_0=\\sqrt{1-\\tfrac{3p}{4}}\\,I,\\quad K_{1,2,3}=\\tfrac{\\sqrt p}{2}\\{X,Y,Z\\}"}</Formula>
              <Callout variant="note" label="Depolarizing">
                The only channel that shrinks the ball and keeps its shape. That is why it is the standard toy model, and
                why many mitigation methods have clean formulas under it.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "t1-t2",
      block: B1,
      title: "Amplitude and phase damping: T₁ and T₂",
      subtitle: "Energy loss, and phase loss without energy loss",
      content: (
        <TwoCol
          left={
            <>
              <Formula>{"\\text{AD: }K_0=\\begin{pmatrix}1&0\\\\0&\\sqrt{1-\\gamma}\\end{pmatrix},\\ K_1=\\begin{pmatrix}0&\\sqrt\\gamma\\\\0&0\\end{pmatrix}"}</Formula>
              <Formula>{"\\vec r\\mapsto\\big(\\sqrt{1-\\gamma}\\,r_x,\\ \\sqrt{1-\\gamma}\\,r_y,\\ (1-\\gamma)r_z+\\gamma\\big)"}</Formula>
              <p className="text-muted-foreground">
                The <Tex>{"+\\gamma"}</Tex> moves the centre north: amplitude damping is <Term>not unital</Term>,{" "}
                <Tex>{"\\mathcal E(I)\\ne I"}</Tex>. Hardware quotes <Tex>{"\\gamma(t)=1-e^{-t/T_1}"}</Tex>.
              </p>
              <Formula>{"\\text{PD: }K_0=\\begin{pmatrix}1&0\\\\0&\\sqrt{1-\\lambda}\\end{pmatrix},\\ K_1=\\begin{pmatrix}0&0\\\\0&\\sqrt\\lambda\\end{pmatrix}=\\text{phase flip with }p=\\tfrac{1-\\sqrt{1-\\lambda}}{2}"}</Formula>
            </>
          }
          right={
            <Card title="Why T₂ ≤ 2T₁" tone="amber">
              <Formula>{"\\frac1{T_2}=\\frac1{2T_1}+\\frac1{T_\\phi}"}</Formula>
              <p className="text-sm leading-relaxed">
                Energy loss destroys phase as a side effect. A current superconducting chip: <Tex>{"T_1\\approx200\\,\\mu s"}</Tex>,{" "}
                <Tex>{"T_2\\approx100\\,\\mu s"}</Tex>, two-qubit gates of a few hundred ns. Divide them and you have the
                depth budget.
              </p>
            </Card>
          }
        />
      ),
    },
    {
      id: "erasure-pauli",
      block: B1,
      title: "Erasure, Pauli channels, weight",
      subtitle: "The vocabulary the next lectures use",
      content: (
        <TwoCol
          left={
            <>
              <Card title="Erasure" tone="emerald">
                <Formula>{"\\mathcal E(\\rho)=(1-p)\\rho+p\\,|e\\rangle\\langle e|"}</Formula>
                <p className="text-sm leading-relaxed">
                  The friendliest error: the machine tells you where it happened (an atom leaving a trap stops
                  fluorescing). Codes that know error locations tolerate about twice as many.
                </p>
              </Card>
            </>
          }
          right={
            <>
              <Formula>{"\\mathcal E(\\rho)=\\sum_a q_aP_a\\rho P_a^\\dagger,\\qquad P_a\\in\\{I,X,Y,Z\\}^{\\otimes n}"}</Formula>
              <Bullets
                items={[
                  <>The <Term>Pauli channel</Term> is the workhorse of error correction: discrete errors a code can fix exactly.</>,
                  <>
                    <Term>Weight</Term>: number of non-identity factors, <Tex>{"\\mathrm{wt}(IXIZ)=2"}</Tex>.
                  </>,
                  <>
                    <Term>Independent</Term> noise <Tex>{"\\mathcal E=\\mathcal E_1\\otimes\\cdots\\otimes\\mathcal E_n"}</Tex>: a
                    clean run has probability <Tex>{"(1-p)^n"}</Tex>. Crosstalk breaks this.
                  </>,
                ]}
              />
            </>
          }
        />
      ),
    },
    {
      id: "discretization",
      block: B1,
      title: "Error discretization",
      subtitle: "Why a finite list of corrections handles continuous errors",
      content: (
        <>
          <Formula>{"E=c_II+c_XX+c_YY+c_ZZ,\\qquad c_\\sigma=\\tfrac12\\operatorname{tr}(\\sigma E)"}</Formula>
          <TwoCol
            left={
              <Lead>
                Any Kraus operator is a superposition of Pauli errors. Measuring a syndrome <em>collapses</em> it onto one
                Pauli, and the code corrects that one. Handle <Tex>{"X"}</Tex> and <Tex>{"Z"}</Tex> on a qubit (and so{" "}
                <Tex>{"Y"}</Tex>) and you handle every error on it.
              </Lead>
            }
            right={
              <Callout variant="note" label="Example">
                <Tex>{"R_x(2\\theta)"}</Tex> with <Tex>{"\\theta=0.11"}</Tex> is <Tex>{"0.9940\\,I-0.1098\\,iX"}</Tex>: a
                small amount of <Tex>{"X"}</Tex> on top of the identity, and nothing else.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "twirling",
      block: B1,
      title: "Twirling",
      subtitle: "Making the Pauli model honest rather than hopeful",
      content: (
        <TwoCol
          left={
            <>
              <Formula>{"\\mathcal E_{\\rm tw}(\\rho)=\\frac14\\sum_{\\sigma\\in\\{I,X,Y,Z\\}}\\sigma^\\dagger\\,\\mathcal E\\big(\\sigma\\rho\\sigma^\\dagger\\big)\\,\\sigma"}</Formula>
              <Bullets
                items={[
                  <>Pick <Tex>{"\\sigma"}</Tex> at random each shot and undo it; the average over shots does the work.</>,
                  <>The Pauli twirl of any channel is a Pauli channel. The Clifford twirl gives depolarizing.</>,
                  <>Vendors call the randomized version <Term>randomized compiling</Term>.</>,
                ]}
              />
            </>
          }
          right={
            <Card title="Amplitude damping, γ = 0.3" tone="violet">
              <Formula>{"q_I=0.8433,\\ q_X=q_Y=0.075,\\ q_Z=0.0067"}</Formula>
              <p className="text-sm leading-relaxed">
                The channel does not get weaker; its preferred direction is thrown away. What you gain is a few-number
                model whose errors add in probability, not amplitude.
              </p>
            </Card>
          }
        />
      ),
    },
    {
      id: "sim-cost",
      block: B1,
      title: "Why simulating noise is expensive",
      subtitle: "2ⁿ amplitudes versus 4ⁿ entries",
      content: (
        <>
          <Lead>
            At <Tex>{"n=30"}</Tex> a state vector holds <Tex>{"10^9"}</Tex> numbers; a density matrix holds{" "}
            <Tex>{"10^{18}"}</Tex>. A quantum computer simulates a noisy quantum computer efficiently, simply by being
            one.
          </Lead>
          <TwoCol
            left={
              <Card title="Quantum trajectories">
                Keep a state vector and sample Kraus operators, Monte Carlo style.
              </Card>
            }
            right={
              <Card title="Stabilizer simulation">
                Pauli noise on Clifford circuits in polynomial time (Gottesman–Knill). Block 2 relies on this.
              </Card>
            }
          />
          <Callout variant="idea" label="Block 1 summary">
            A state is <Tex>{"\\rho"}</Tex>; an operation is <Tex>{"\\sum_iK_i\\rho K_i^\\dagger"}</Tex>; every channel is a
            unitary on system plus environment; any error expands in Paulis, so a code that corrects Paulis corrects
            everything.
          </Callout>
        </>
      ),
    },
    {
      id: "three-layers",
      block: B2,
      title: "Three layers of defense",
      subtitle: "People confuse these constantly",
      content: (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Suppression" tone="emerald">
              Change pulses, schedule or compilation so fewer errors happen: calibration, dynamical decoupling,
              twirling, shorter circuits. <strong>Cost: almost nothing.</strong>
            </Card>
            <Card title="Mitigation" tone="amber">
              Leave errors in place; run extra circuits and combine results so the <em>expectation value</em> is closer to
              the truth. <strong>Cost: shots, exponential in circuit size.</strong>
            </Card>
            <Card title="Correction" tone="rose">
              Encode, measure a syndrome, repair the state itself. <strong>Cost: many physical qubits per logical one,
              and error rates below threshold.</strong>
            </Card>
          </div>
          <Callout variant="warn">
            Mitigation never gives a better <em>state</em>, only a better <em>number</em>, and it fixes noise on average,
            never on a given run. It is a statistics technique applied to a physics problem.
          </Callout>
        </>
      ),
    },
    {
      id: "bias-variance",
      block: B2,
      title: "Bias and variance",
      subtitle: "Mitigation lowers the bias and raises the variance",
      content: (
        <TwoCol
          left={
            <>
              <Formula>{"\\mathrm{MSE}[\\hat O]=\\underbrace{\\big(\\mathbb E[\\hat O]-\\operatorname{tr}(O\\rho_0)\\big)^2}_{\\text{Bias}^2}+\\mathrm{Var}[\\hat O]"}</Formula>
              <Formula>{"C_{\\rm em}=\\frac{\\mathrm{Var}[\\hat O_{\\rm em}]}{\\mathrm{Var}[\\hat O_\\rho]}"}</Formula>
              <Lead>
                The unmitigated estimator converges quickly, to the wrong answer. Noise is systematic, so more shots do
                not help.
              </Lead>
            </>
          }
          right={
            <Card title="Shot noise" tone="cyan">
              <Formula>{"\\text{s.e.}=\\sqrt{(1-\\langle Z\\rangle^2)/N}"}</Formula>
              <p className="text-sm leading-relaxed">
                At <Tex>{"\\langle Z\\rangle=0.6"}</Tex>, <Tex>{"N=10^4"}</Tex>: <Tex>{"0.008"}</Tex>. Halving it takes four
                times the shots. That square-root law is the backdrop for every overhead that follows.
              </p>
            </Card>
          }
        />
      ),
    },
    {
      id: "wall",
      block: B2,
      title: "The fault model and the wall",
      subtitle: "What every mitigation method is up against",
      content: (
        <TwoCol
          left={
            <>
              <Formula>{"P_0=(1-p)^M\\approx e^{-\\lambda},\\qquad \\lambda=Mp"}</Formula>
              <p className="text-muted-foreground">
                Naively keeping only clean runs costs <Tex>{"e^{\\lambda}"}</Tex>. At <Tex>{"M=500"}</Tex>,{" "}
                <Tex>{"p=0.004"}</Tex>: <Tex>{"\\lambda=2"}</Tex>, <Tex>{"P_0\\approx0.135"}</Tex>.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-1 pr-4 font-medium">λ</th>
                      <th className="py-1 pr-4 font-mono">1</th>
                      <th className="py-1 pr-4 font-mono">2</th>
                      <th className="py-1 pr-4 font-mono">5</th>
                      <th className="py-1 font-mono">9</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-1 pr-4 text-muted-foreground">overhead</td>
                      <td className="py-1 pr-4 font-mono">2.7</td>
                      <td className="py-1 pr-4 font-mono">7.4</td>
                      <td className="py-1 pr-4 font-mono">148</td>
                      <td className="py-1 font-mono">8×10³</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          }
          right={
            <>
              <Formula>{"N\\gtrsim(1-\\epsilon)^{-2L}"}</Formula>
              <Callout variant="warn" label="The wall">
                Any mitigation protocol needs samples exponential in depth <Tex>{"L"}</Tex>. Noise pushes distinct states
                toward the same mixed state; once answers differ by less than shot noise, no post-processing separates
                them. Mitigation is for circuits that are <em>nearly</em> good enough.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "readout",
      block: B2,
      title: "Readout error mitigation",
      subtitle: "The cheapest method, and the one to use every time",
      content: (
        <TwoCol
          left={
            <>
              <Lead>
                Readout error is not a channel on the state, it is a classical mislabeling of outcomes. Prepare each{" "}
                <Tex>{"|y\\rangle"}</Tex>, measure, and record
              </Lead>
              <Formula>{"A_{xy}=\\Pr[\\text{read }x\\mid\\text{prepared }y],\\qquad p_{\\rm true}=A^{-1}p_{\\rm noisy}"}</Formula>
              <Formula>{"A=\\begin{pmatrix}1-e_0&e_1\\\\e_0&1-e_1\\end{pmatrix},\\quad A^{-1}=\\frac1{1-e_0-e_1}\\begin{pmatrix}1-e_1&-e_1\\\\-e_0&1-e_0\\end{pmatrix}"}</Formula>
            </>
          }
          right={
            <Bullets
              items={[
                <>
                  <Term>Negative probabilities</Term>: <Tex>{"e_0=0.03,\\,e_1=0.08"}</Tex> and observed{" "}
                  <Tex>{"(0.98,0.02)"}</Tex> give <Tex>{"(1.0112,-0.0112)"}</Tex>. Fix: constrained least squares.
                </>,
                <>
                  <Term>Size</Term>: <Tex>{"A"}</Tex> is <Tex>{"2^n\\times2^n"}</Tex>. Assume independence,{" "}
                  <Tex>{"A=A_1\\otimes\\cdots\\otimes A_n"}</Tex>, and two calibration circuits suffice.
                </>,
                <>
                  <Term>Amplification</Term>: <Tex>{"1/(1-e_0-e_1)"}</Tex> multiplies the shot noise too. Small when
                  readout is good.
                </>,
                <>The only method here whose cost does not grow with depth: readout happens once.</>,
              ]}
            />
          }
        />
      ),
    },
    {
      id: "zne-idea",
      block: B2,
      title: "Zero noise extrapolation",
      subtitle: "You cannot turn the noise down. You can turn it up.",
      content: (
        <TwoCol
          left={
            <>
              <Lead>
                Measure <Tex>{"\\langle O\\rangle"}</Tex> at several noise scales <Tex>{"c\\ge1"}</Tex>, fit a curve, and
                read off the value at <Tex>{"c=0"}</Tex>.
              </Lead>
              <Bullets
                items={[
                  <>
                    <Term>Pulse stretching</Term>: slow the pulses by <Tex>{"c"}</Tex>. Genuine scaling, needs
                    low-level access.
                  </>,
                  <>
                    <Term>Unitary folding</Term>: <Tex>{"U\\mapsto UU^\\dagger U"}</Tex>, same unitary, three times the
                    gates. Gives <Tex>{"c=1,3,5,\\dots"}</Tex>; partial folding fills in between.
                  </>,
                ]}
              />
            </>
          }
          right={
            <Callout variant="warn" label="Folding is not the same as more noise">
              Tripling gates triples the error only for incoherent, local noise. For coherent errors{" "}
              <Tex>{"UU^\\dagger U"}</Tex> can partly cancel its own error. Twirl first.
            </Callout>
          }
        />
      ),
    },
    {
      id: "richardson",
      block: B2,
      title: "Richardson extrapolation",
      subtitle: "Kill the first n orders of the noise",
      content: (
        <TwoCol
          left={
            <>
              <Formula>{"\\langle O\\rangle(\\lambda)=\\langle O\\rangle^*+\\sum_{k\\ge1}a_k\\lambda^k"}</Formula>
              <Formula>{"\\gamma_j=\\prod_{k\\ne j}\\frac{c_k}{c_k-c_j},\\quad\\sum_j\\gamma_j=1,\\quad\\sum_j\\gamma_jc_j^m=0\\ (m=1..n)"}</Formula>
              <Formula>{"c=(1,2):\\ 2\\langle O\\rangle_1-\\langle O\\rangle_2\\qquad c=(1,2,3):\\ 3\\langle O\\rangle_1-3\\langle O\\rangle_2+\\langle O\\rangle_3"}</Formula>
            </>
          }
          right={
            <Card title="The price" tone="rose">
              <Formula>{"\\mathrm{Var}[\\hat O_{\\rm ZNE}]=v\\sum_j\\gamma_j^2"}</Formula>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-1 pr-3 font-medium">points</th>
                      <th className="py-1 pr-3 font-mono">2</th>
                      <th className="py-1 pr-3 font-mono">3</th>
                      <th className="py-1 pr-3 font-mono">4</th>
                      <th className="py-1 font-mono">5</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-1 pr-3 text-muted-foreground">Σγ²</td>
                      <td className="py-1 pr-3 font-mono">5</td>
                      <td className="py-1 pr-3 font-mono">19</td>
                      <td className="py-1 pr-3 font-mono">69</td>
                      <td className="py-1 font-mono">251</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-sm leading-relaxed">That is the whole reason people use two or three points.</p>
            </Card>
          }
        />
      ),
    },
    {
      id: "zne-fits",
      block: B2,
      title: "The fit is a modeling assumption",
      subtitle: "A wrong one shows up as residual bias",
      content: (
        <TwoCol
          left={
            <>
              <Lead>
                Model <Tex>{"\\langle O\\rangle(\\lambda)=0.8-0.11\\lambda+0.04\\lambda^2-0.007\\lambda^3"}</Tex>:
              </Lead>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-1 pr-4 font-medium">scale factors</th>
                      <th className="py-1 pr-4 font-medium">estimate</th>
                      <th className="py-1 font-medium">error</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    <tr><td className="py-1 pr-4">(1,2)</td><td className="py-1 pr-4">0.7620</td><td className="py-1">3.8×10⁻²</td></tr>
                    <tr><td className="py-1 pr-4">(1,2,3)</td><td className="py-1 pr-4">0.7580</td><td className="py-1">4.2×10⁻²</td></tr>
                    <tr><td className="py-1 pr-4">(1,2,3,4)</td><td className="py-1 pr-4">0.8000</td><td className="py-1">0</td></tr>
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground">More points help only when the extra orders are the ones that matter.</p>
            </>
          }
          right={
            <>
              <Callout variant="note" label="Exponential fits">
                Under global depolarizing noise <Tex>{"\\langle O\\rangle(c)=e^{-\\kappa c}\\langle O\\rangle^*"}</Tex>, and
                a two-point exponential fit is exact. With <Tex>{"\\kappa=0.15"}</Tex>, linear Richardson gives{" "}
                <Tex>{"0.7845"}</Tex> instead of <Tex>{"0.8"}</Tex>.
              </Callout>
              <Callout variant="idea" label="ZNE in four steps">
                Pick scale factors, scale the noise, measure at each, fit and extrapolate. Report the fit, the scale factors
                and the shot budget.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "pec-cdr",
      block: B2,
      title: "PEC and Clifford data regression",
      subtitle: "Invert the noise, or learn the correction",
      content: (
        <TwoCol
          left={
            <Card title="Probabilistic error cancellation" tone="amber">
              <Formula>{"G_{\\rm ideal}=\\sum_\\alpha\\eta_\\alpha\\mathcal O_\\alpha,\\quad\\gamma=\\sum_\\alpha|\\eta_\\alpha|"}</Formula>
              <p className="text-sm leading-relaxed">
                A quasiprobability: sample <Tex>{"\\alpha"}</Tex> with weight <Tex>{"|\\eta_\\alpha|/\\gamma"}</Tex>, multiply by{" "}
                <Tex>{"\\gamma\\,\\mathrm{sgn}(\\eta_\\alpha)"}</Tex>. Unbiased, but variance grows as{" "}
                <Tex>{"\\gamma_{\\rm tot}^2"}</Tex>: <Tex>{"\\gamma=1.448"}</Tex> per gate over 100 gates is about{" "}
                <Tex>{"10^{32}"}</Tex>. Needs a full noise model (in practice a sparse Pauli–Lindblad model per layer).
              </p>
            </Card>
          }
          right={
            <Card title="Clifford data regression" tone="cyan">
              <Formula>{"\\langle O\\rangle_{\\rm exact}\\approx a\\langle O\\rangle_{\\rm noisy}+b"}</Formula>
              <p className="text-sm leading-relaxed">
                Train on near-Clifford versions of your circuit, whose exact values a stabilizer simulator computes. No
                noise model needed, but it assumes the training circuits see the same noise as the target.
              </p>
            </Card>
          }
        />
      ),
    },
    {
      id: "survey",
      block: B2,
      title: "The rest of the toolbox",
      subtitle: "One paragraph each",
      content: (
        <div className="grid gap-4 md:grid-cols-2">
          <Card title="Dynamical decoupling">
            Suppression, almost free. Pulses that multiply to the identity on idle qubits:{" "}
            <Tex>{"XR_z(\\phi)XR_z(\\phi)=I"}</Tex> (Hahn echo; XY4, CPMG for more).
          </Card>
          <Card title="Post-selection, symmetry verification">
            Use a conserved quantity (e.g. particle number) to discard detected errors. Overhead{" "}
            <Tex>{"1/\\Pr[\\text{accept}]"}</Tex>, the <Tex>{"e^\\lambda"}</Tex> again.
          </Card>
          <Card title="Virtual distillation">
            <Tex>{"\\operatorname{tr}(O\\rho^M)/\\operatorname{tr}(\\rho^M)"}</Tex> concentrates on the dominant eigenvector. For{" "}
            <Tex>{"\\rho=0.85|+\\rangle\\langle+|+0.15I/2"}</Tex>: <Tex>{"0.850\\to0.987\\to0.999"}</Tex>. Costs{" "}
            <Tex>{"M"}</Tex> copies.
          </Card>
          <Card title="Subspace expansion">
            Measure in a small subspace spanned by the state and cheap operators on it, then solve a small generalized
            eigenvalue problem classically.
          </Card>
        </div>
      ),
    },
    {
      id: "choosing",
      block: B2,
      title: "Choosing, combining, reporting",
      subtitle: "A serious experiment uses four or five of these at once",
      content: (
        <TwoCol
          ratio="1.2fr 1fr"
          left={
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-1.5 pr-4 font-medium">Situation</th>
                    <th className="py-1.5 pr-4 font-medium">First choice</th>
                    <th className="py-1.5 font-medium">Why</th>
                  </tr>
                </thead>
                <tbody className="[&_td]:py-1.5 [&_td]:pr-4 [&_tr]:border-b [&_tr]:border-border/50">
                  <tr><td>Any experiment</td><td>readout mitigation</td><td>cheap, depth-independent</td></tr>
                  <tr><td>Idle qubits</td><td>dynamical decoupling</td><td>free suppression</td></tr>
                  <tr><td>Coherent errors</td><td>twirling</td><td>converts to Pauli noise</td></tr>
                  <tr><td>No noise model</td><td>ZNE</td><td>no characterization</td></tr>
                  <tr><td>Good noise model</td><td>PEC</td><td>unbiased</td></tr>
                  <tr><td>Near-Clifford</td><td>CDR</td><td>exact training data</td></tr>
                  <tr><td>Known symmetry</td><td>post-selection</td><td>detects real errors</td></tr>
                </tbody>
              </table>
            </div>
          }
          right={
            <Callout variant="warn" label="Reporting">
              Report the shot count, the method, its parameters and the unmitigated value. A mitigated result without its
              overhead is not a result. It is a claim.
            </Callout>
          }
        />
      ),
    },
    {
      id: "next",
      block: B2,
      title: "Where this goes next",
      subtitle: "Mitigation is a bridge, and the wall says how long it is",
      content: (
        <>
          <Lead>
            The overhead grows exponentially with depth, so mitigation extends a noisy machine by a constant factor and no
            more. The destination is error correction. The two are not rivals: early logical qubits will have residual
            errors, and mitigation applies again one level up.
          </Lead>
          <TwoCol
            left={
              <Card title="Carried into the repetition code" tone="rose">
                <ul className="flex flex-col gap-1.5 text-sm leading-relaxed">
                  <li>The Pauli channel and weight</li>
                  <li>Error discretization: correct Paulis, correct everything</li>
                  <li>The environment picture: the syndrome is the proxy we promised</li>
                </ul>
              </Card>
            }
            right={
              <Callout variant="idea" label="Block 2 summary">
                Mitigation removes bias and pays in variance. Readout mitigation is always worth it. ZNE extrapolates
                with <Tex>{"\\gamma_j=\\prod_{k\\ne j}c_k/(c_k-c_j)"}</Tex> at a cost <Tex>{"\\sum_j\\gamma_j^2"}</Tex>. PEC is
                unbiased and expensive. All of it costs exponentially in depth.
              </Callout>
            }
          />
        </>
      ),
    },
  ],
}
