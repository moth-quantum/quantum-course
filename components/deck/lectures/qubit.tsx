"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex, TexBlock } from "../primitives"
import { MubTable } from "@/components/lecture/mub-table"
import { RabiLab } from "@/components/lecture/rabi-lab"
import { DecoherenceLab } from "@/components/lecture/decoherence-lab"
import { PlatformCompare } from "@/components/lecture/platform-compare"
import { NoCloning } from "@/components/lecture/no-cloning"
import { AmplitudeLab } from "@/components/lecture/amplitude-lab"
import { BlochPlayground } from "@/components/lecture/bloch-playground"

const B1 = "Block 1 · What experiments force"
const B2 = "Block 2 · What a qubit is made of"
const B3 = "Block 3 · How qubits are built"

export const qubitLecture: Lecture = {
  id: "q",
  tag: "Q",
  title: "The Qubit",
  subtitle: "Where the mathematics comes from — the physics of a single two-level system.",
  accent: "var(--cyan)",
  blocks: [
    "What experiments force us to write down",
    "What a qubit is physically made of",
    "How real devices are built and compared",
  ],
  slides: [
    {
      id: "why",
      block: B1,
      title: "A bit that refuses to be a bit",
      subtitle: "Why we need new mathematics at all",
      content: (
        <>
          <Lead>
            A classical bit is either <Tex>{"0"}</Tex> or <Tex>{"1"}</Tex>. A qubit is a physical two-level system —
            an electron spin, an atom, a superconducting circuit — and experiments show it does three things a bit
            cannot.
          </Lead>
          <Bullets
            marker="var(--cyan)"
            items={[
              <><Term>Superposition.</Term> Between preparation and measurement it behaves as if it were in both states at once.</>,
              <><Term>Interference.</Term> Those possibilities can add and cancel, like waves — outcomes depend on relative phase.</>,
              <><Term>Measurement disturbance.</Term> Reading it out forces a definite answer and destroys the rest of the information.</>,
            ]}
          />
          <Callout variant="idea">
            The whole point of the next two lectures is that all three phenomena are captured <em>exactly</em> by
            linear algebra over the complex numbers. Today we motivate the objects; then we build them properly.
          </Callout>
        </>
      ),
    },
    {
      id: "cardinal",
      block: B1,
      title: "Six states, three questions",
      subtitle: "The cardinal states and the measurements that reveal them",
      content: (
        <>
          <Lead>
            Experimentally we can prepare six special &ldquo;cardinal&rdquo; states and ask three yes/no questions
            (measure along <Tex>{"Z"}</Tex>, <Tex>{"X"}</Tex>, or <Tex>{"Y"}</Tex>). Each state answers exactly one
            question with certainty and the other two at random.
          </Lead>
          <MubTable />
          <Callout variant="note" label="Mutually unbiased">
            Knowing the answer to one question tells you <em>nothing</em> about the others. This is the physical seed
            of the uncertainty principle — and later, of orthonormal bases related by the Hadamard and phase gates.
          </Callout>
        </>
      ),
    },
    {
      id: "born",
      block: B1,
      title: "The Born rule",
      subtitle: "Amplitudes are complex; probabilities are their squared magnitudes",
      content: (
        <>
          <Lead>
            We summarise a qubit by two complex <Term>amplitudes</Term>. The probability of an outcome is the squared
            magnitude of its amplitude — never the amplitude itself.
          </Lead>
          <Formula>{"|\\psi\\rangle=\\alpha|0\\rangle+\\beta|1\\rangle,\\qquad p(0)=|\\alpha|^2,\\quad p(1)=|\\beta|^2,\\quad |\\alpha|^2+|\\beta|^2=1"}</Formula>
          <AmplitudeLab />
          <Callout variant="physics">
            Complex numbers are not decoration: the <em>phase</em> of an amplitude is invisible to a single
            measurement but controls interference between paths. Two states differing only by an overall phase are
            physically identical.
          </Callout>
        </>
      ),
    },
    {
      id: "interference",
      block: B1,
      title: "Phase and interference",
      subtitle: "The Mach–Zehnder lesson",
      content: (
        <>
          <TwoCol
            ratio="1.1fr 1fr"
            left={
              <>
                <Lead>
                  Send a qubit through &ldquo;beam-splitter, phase, beam-splitter&rdquo; (an{" "}
                  <Tex>{"H"}</Tex>, a phase <Tex>{"\\varphi"}</Tex>, another <Tex>{"H"}</Tex>). The output probability
                  depends on <Tex>{"\\varphi"}</Tex>:
                </Lead>
                <Formula>{"p(0)=\\cos^2\\tfrac{\\varphi}{2}"}</Formula>
                <Bullets
                  marker="var(--cyan)"
                  items={[
                    <>A single &ldquo;splitter&rdquo; makes a definite state random.</>,
                    <>A second one can make it definite <em>again</em> — the paths interfere.</>,
                    <>Change the phase and the certainty slides between the two outcomes.</>,
                  ]}
                />
              </>
            }
            right={
              <Card title="Why this matters" tone="cyan">
                <p className="text-sm leading-relaxed text-foreground/85">
                  Interference is the resource every quantum algorithm exploits: arrange amplitudes so that wrong
                  answers cancel and right answers reinforce. Classical probability has no negative or complex
                  &ldquo;weights,&rdquo; so it cannot do this.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "bloch",
      block: B1,
      title: "The Bloch sphere",
      subtitle: "Every pure qubit state is a point on a sphere",
      content: (
        <>
          <Lead>
            Discard the invisible global phase and normalise: two real angles remain. They place the state on the unit
            sphere, with the six cardinal states sitting on the axes.
          </Lead>
          <Formula>{"|\\psi\\rangle=\\cos\\tfrac{\\theta}{2}\\,|0\\rangle+e^{i\\varphi}\\sin\\tfrac{\\theta}{2}\\,|1\\rangle"}</Formula>
          <BlochPlayground />
          <Callout variant="idea">
            Gates are <Term>rotations</Term> of this sphere. That is the whole geometric content of single-qubit
            quantum computing — and the reason unitary matrices show up in the next lecture.
          </Callout>
        </>
      ),
    },
    {
      id: "twolevel",
      block: B2,
      title: "What is physically two-level?",
      subtitle: "Isolating two states out of many",
      content: (
        <>
          <Lead>
            Nothing in nature has exactly two levels. A qubit is two <em>chosen</em> levels of a richer system,
            isolated well enough that the rest can be ignored.
          </Lead>
          <TwoCol
            left={
              <Card title="Examples" tone="violet">
                <Bullets
                  marker="var(--violet)"
                  items={[
                    <>Spin-½: up / down in a magnetic field (Stern–Gerlach separates them).</>,
                    <>Atom: ground / excited electronic state.</>,
                    <>Transmon: the two lowest levels of an anharmonic circuit.</>,
                    <>Photon: horizontal / vertical polarisation.</>,
                  ]}
                />
              </Card>
            }
            right={
              <Card title="The catch" tone="rose">
                <p className="text-sm leading-relaxed text-foreground/85">
                  Leakage out of the chosen subspace, always-on couplings to the environment, and imperfect control
                  are the enemies. Good qubits are a compromise: isolated enough to stay coherent, connected enough to
                  be driven and measured.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "driving",
      block: B2,
      title: "Driving a qubit: Rabi oscillations",
      subtitle: "How a rotation is actually performed",
      content: (
        <>
          <Lead>
            Apply a resonant drive (a microwave or laser pulse). The qubit oscillates between{" "}
            <Tex>{"|0\\rangle"}</Tex> and <Tex>{"|1\\rangle"}</Tex>. The drive amplitude sets the speed, its phase the
            axis, and its duration the angle.
          </Lead>
          <RabiLab />
          <Callout variant="cs">
            This is where a &ldquo;gate&rdquo; comes from in hardware: a calibrated pulse. A <Tex>{"\\pi"}</Tex>-pulse
            is an <Tex>{"X"}</Tex> (a bit flip); a <Tex>{"\\pi/2"}</Tex>-pulse builds superpositions like{" "}
            <Tex>{"H"}</Tex>. Detuning tilts the rotation axis and is a leading error source.
          </Callout>
        </>
      ),
    },
    {
      id: "readout",
      block: B2,
      title: "Measurement in practice",
      subtitle: "Projective readout and its cost",
      content: (
        <>
          <Lead>
            Readout couples the qubit to a meter (a resonator, a fluorescence channel) and amplifies the result to a
            classical signal. Mathematically it is a projection onto <Tex>{"|0\\rangle"}</Tex> or{" "}
            <Tex>{"|1\\rangle"}</Tex>; physically it is destructive and never perfect.
          </Lead>
          <Bullets
            marker="var(--cyan)"
            items={[
              <><Term>Basis choice.</Term> Real hardware measures in one basis (usually <Tex>{"Z"}</Tex>); to measure <Tex>{"X"}</Tex> you rotate first, then measure <Tex>{"Z"}</Tex>.</>,
              <><Term>Assignment error.</Term> Overlapping meter signals sometimes report the wrong bit.</>,
              <><Term>Back-action.</Term> The measured qubit is left in the reported eigenstate — the pre-measurement superposition is gone.</>,
            ]}
          />
          <Callout variant="note">
            &ldquo;Prepare, evolve, measure, repeat&rdquo; — because one shot yields one bit, probabilities are
            reconstructed from many repetitions.
          </Callout>
        </>
      ),
    },
    {
      id: "decoherence",
      block: B2,
      title: "Decoherence: T₁ and T₂",
      subtitle: "How quantumness leaks away",
      content: (
        <>
          <Lead>
            Left alone, a real qubit decays. <Term>T₁</Term> is energy relaxation toward{" "}
            <Tex>{"|0\\rangle"}</Tex>; <Term>T₂</Term> is the loss of phase coherence. The Bloch vector shrinks
            <em> inside</em> the sphere — the state becomes mixed.
          </Lead>
          <DecoherenceLab />
          <Callout variant="idea">
            What matters for computing is not <Tex>{"T_2"}</Tex> in seconds but the ratio{" "}
            <Tex>{"T_2/t_{\\text{gate}}"}</Tex>: how many operations you can do before coherence is gone. This single
            number drives the whole platform race.
          </Callout>
        </>
      ),
    },
    {
      id: "nocloning",
      block: B2,
      title: "No-cloning",
      subtitle: "A one-line theorem with huge consequences",
      content: (
        <>
          <Lead>
            Because gates are linear, no machine can copy an arbitrary unknown qubit. Step through the argument:
          </Lead>
          <NoCloning />
          <Callout variant="warn">
            Consequences: you cannot back up a qubit, cannot amplify a quantum signal, and cannot learn both{" "}
            <Tex>{"\\alpha"}</Tex> and <Tex>{"\\beta"}</Tex> from one copy. Error correction must therefore work
            <em> without</em> copying — the subject of the later lectures.
          </Callout>
        </>
      ),
    },
    {
      id: "divincenzo",
      block: B3,
      title: "What makes a usable qubit",
      subtitle: "The DiVincenzo criteria",
      content: (
        <>
          <Lead>A technology is a serious candidate only if it can do all of the following at once:</Lead>
          <div className="grid gap-3 sm:grid-cols-2">
            <Card title="1 · Scalable qubits" tone="cyan">
              <p className="text-sm text-foreground/85">A well-defined two-level system you can make many of.</p>
            </Card>
            <Card title="2 · Initialisation" tone="cyan">
              <p className="text-sm text-foreground/85">Reliably prepare a known state such as <Tex>{"|0\\cdots0\\rangle"}</Tex>.</p>
            </Card>
            <Card title="3 · Long coherence" tone="cyan">
              <p className="text-sm text-foreground/85">Coherence times far longer than gate times.</p>
            </Card>
            <Card title="4 · Universal gates" tone="cyan">
              <p className="text-sm text-foreground/85">A set of one- and two-qubit gates that composes to anything.</p>
            </Card>
            <Card title="5 · Readout" tone="cyan">
              <p className="text-sm text-foreground/85">Measure each qubit reliably.</p>
            </Card>
            <Card title="(+ networking)" tone="violet">
              <p className="text-sm text-foreground/85">For communication: interconvert stationary and flying qubits and transmit them faithfully.</p>
            </Card>
          </div>
        </>
      ),
    },
    {
      id: "platforms",
      block: B3,
      title: "The platform zoo",
      subtitle: "Different physics, same qubit abstraction",
      content: (
        <>
          <Lead>
            Every leading technology satisfies the same abstraction but trades off differently. The comparison is
            never one number — it is coherence-to-gate ratio, connectivity, and scalability together.
          </Lead>
          <PlatformCompare />
        </>
      ),
    },
    {
      id: "outlook",
      block: B3,
      title: "From one qubit to a computer",
      subtitle: "Where this series is going",
      content: (
        <>
          <Lead>
            One clean qubit is not enough. Real machines are noisy, so we spread one logical qubit across many
            physical ones and correct errors as we go — <em>without</em> cloning.
          </Lead>
          <Bullets
            marker="var(--cyan)"
            items={[
              <><Term>Next (Linear Algebra I).</Term> Make &ldquo;state = vector, measurement = inner product, gate = matrix&rdquo; precise.</>,
              <><Term>Then (Linear Algebra II).</Term> Observables as Hermitian operators, evolution as unitaries, and many qubits as tensor products.</>,
              <><Term>Later.</Term> Universality and circuits, Shor&apos;s algorithm, noise, and quantum error correction.</>,
            ]}
          />
          <Callout variant="idea">
            Keep one picture in mind through all the algebra to come: a vector on the Bloch sphere, rotated by gates,
            projected by measurement, and slowly shrinking under noise.
          </Callout>
        </>
      ),
    },
  ],
}
