"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex } from "../primitives"
import {
  AnyonBraidLab,
  BellMeasureLab,
  CodeFamilyLab,
  StabilizerCircuit,
  SurfaceLab,
  SurfaceThresholdLab,
} from "@/components/qec/surface-labs"

const B1 = "Block I · Parity measurements revisited"
const B2 = "Block II · A classical code on a lattice"
const B3 = "Block III · The quantum surface code"
const B4 = "Block IV · Decoding & the threshold"
const B5 = "Block V · Topology"

export const surfaceLecture: Lecture = {
  id: "qec2",
  tag: "SC",
  title: "The surface code",
  subtitle: "A genuinely quantum code: commuting parity checks on a 2D lattice catch bit flips and phase flips at once.",
  accent: "var(--violet)",
  group: "qec",
  wip: true,
  blocks: [
    "Bell states, ZZ and XX measurements",
    "Plaquettes, vertices & classical encodings",
    "Commuting stabilizers & logical gates",
    "Matching decoders, threshold & anyons",
  ],
  slides: [
    {
      id: "intro",
      block: B1,
      title: "From the repetition code to the surface code",
      subtitle: "One protection at a time is not enough",
      content: (
        <div className="space-y-5">
          <Lead>
            The repetition code, implemented with quantum gates, can detect and correct bit flips <em>or</em> phase flips.
            Quantum error correction needs both at the same time, so the repetition code is not a good quantum code. The
            surface code is.
          </Lead>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Last time" tone="cyan">
              <p className="text-sm text-muted-foreground">
                A line of qubits with two-qubit parity checks <Tex>{"Z_jZ_{j+1}"}</Tex> on neighbouring pairs.
              </p>
            </Card>
            <Card title="The question" tone="violet">
              <p className="text-sm text-muted-foreground">
                Can we make parity measurements in the <Tex>{"Z"}</Tex> and <Tex>{"X"}</Tex> bases that don&apos;t fight each
                other?
              </p>
            </Card>
            <Card title="Today" tone="rose">
              <p className="text-sm text-muted-foreground">
                A 2D lattice of qubits with four-qubit <Tex>{"ZZZZ"}</Tex> and <Tex>{"XXXX"}</Tex> checks.
              </p>
            </Card>
          </div>
          <Callout>Quantum error correcting codes are defined by the measurements we make.</Callout>
        </div>
      ),
    },
    {
      id: "bell",
      block: B1,
      title: "The Bell states and their parities",
      subtitle: "Every combination of even and odd, in both bases",
      content: (
        <TwoCol
          ratio="1.15fr 1fr"
          left={
            <div className="space-y-4">
              <Formula>{"|\\Phi^\\pm\\rangle = \\tfrac{1}{\\sqrt2}\\big(|00\\rangle \\pm |11\\rangle\\big),\\quad |\\Psi^\\pm\\rangle = \\tfrac{1}{\\sqrt2}\\big(|01\\rangle \\pm |10\\rangle\\big)"}</Formula>
              <Formula>{"|\\Phi^+\\rangle = \\tfrac{1}{\\sqrt2}\\big(|{+}{+}\\rangle + |{-}{-}\\rangle\\big),\\quad |\\Phi^-\\rangle = \\tfrac{1}{\\sqrt2}\\big(|{+}{-}\\rangle + |{-}{+}\\rangle\\big)"}</Formula>
              <Formula>{"|\\Psi^+\\rangle = \\tfrac{1}{\\sqrt2}\\big(|{+}{+}\\rangle - |{-}{-}\\rangle\\big),\\quad |\\Psi^-\\rangle = \\tfrac{1}{\\sqrt2}\\big(|{-}{+}\\rangle - |{+}{-}\\rangle\\big)"}</Formula>
            </div>
          }
          right={
            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-center">
                <thead className="bg-secondary/50 text-sm text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">State</th>
                    <th className="px-3 py-2 font-medium">
                      <Tex>{"Z"}</Tex> parity
                    </th>
                    <th className="px-3 py-2 font-medium">
                      <Tex>{"X"}</Tex> parity
                    </th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {[
                    ["\\Phi^+", "even", "even"],
                    ["\\Phi^-", "even", "odd"],
                    ["\\Psi^+", "odd", "even"],
                    ["\\Psi^-", "odd", "odd"],
                  ].map(([s, z, x]) => (
                    <tr key={s} className="border-t border-border">
                      <td className="px-3 py-2.5">
                        <Tex>{`|${s}\\rangle`}</Tex>
                      </td>
                      <td className={z === "even" ? "text-cyan" : "text-rose"}>{z}</td>
                      <td className={x === "even" ? "text-cyan" : "text-rose"}>{x}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          }
        />
      ),
    },
    {
      id: "nodisturb",
      block: B1,
      title: "Parity measurements don't disturb superpositions",
      content: (
        <div className="space-y-5">
          <Lead>
            A parity measurement distinguishes the subspace spanned by <Tex>{"|00\\rangle, |11\\rangle"}</Tex> from the one
            spanned by <Tex>{"|01\\rangle, |10\\rangle"}</Tex>. It extracts no information about which state within a
            subspace we have, only something true for both, so it has no reason to disturb a superposition inside it.
          </Lead>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Outcome 0 · even" tone="cyan">
              <p className="text-sm text-muted-foreground">
                <Tex>{"|00\\rangle"}</Tex>, <Tex>{"|11\\rangle"}</Tex>, or any superposition, including{" "}
                <Tex>{"|\\Phi^+\\rangle"}</Tex> and <Tex>{"|\\Phi^-\\rangle"}</Tex>. Afterwards we still have exactly the same
                state.
              </p>
            </Card>
            <Card title="Outcome 1 · odd" tone="rose">
              <p className="text-sm text-muted-foreground">
                <Tex>{"|01\\rangle"}</Tex>, <Tex>{"|10\\rangle"}</Tex>, or any superposition, including{" "}
                <Tex>{"|\\Psi^\\pm\\rangle"}</Tex>, which also survive untouched.
              </p>
            </Card>
          </div>
          <Callout variant="note">
            Only a superposition of even-parity states <em>with</em> odd-parity states forces the measurement to choose and
            disturb it. We can think of the measurement in the computational basis or in the Bell basis: both are equally
            valid.
          </Callout>
        </div>
      ),
    },
    {
      id: "operators",
      block: B1,
      title: "Measurements as operators",
      subtitle: "Eigenstates are the outcomes, eigenvalues label them",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <Formula>{"Z = |0\\rangle\\langle0| - |1\\rangle\\langle1|,\\qquad X = |{+}\\rangle\\langle{+}| - |{-}\\rangle\\langle{-}|"}</Formula>
              <p className="text-base leading-relaxed text-foreground/90">
                Eigenvalue <Tex>{"+1"}</Tex> corresponds to outcome bit <Tex>{"0"}</Tex>, eigenvalue <Tex>{"-1"}</Tex> to bit{" "}
                <Tex>{"1"}</Tex>. A bit weird and inconsistent, but oh well.
              </p>
              <Formula>{"XZ = -ZX"}</Formula>
            </div>
          }
          right={
            <div className="space-y-4">
              <Card title="Complementary measurements" tone="amber">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Measure <Tex>{"Z"}</Tex> and get <Tex>{"0"}</Tex>: you now have <Tex>{"|0\\rangle"}</Tex> and repeating
                  gives <Tex>{"0"}</Tex> every time. Now measure <Tex>{"X"}</Tex>: you get a random <Tex>{"\\pm"}</Tex>, say{" "}
                  <Tex>{"-"}</Tex>, and are stuck in <Tex>{"|-\\rangle"}</Tex> until the next <Tex>{"Z"}</Tex> measurement
                  randomises again.
                </p>
              </Card>
              <Callout variant="warn">
                <Tex>{"Z"}</Tex> and <Tex>{"X"}</Tex> measurements fight each other. They <Term>anticommute</Term>, so their
                eigenbases are as dissimilar as possible.
              </Callout>
            </div>
          }
        />
      ),
    },
    {
      id: "zzxx",
      block: B1,
      title: "ZZ and XX measurements commute",
      subtitle: "Two factors of −1 make a +1",
      content: (
        <div className="space-y-4">
          <TwoCol
            left={
              <Formula>{"Z\\otimes Z = \\big(|00\\rangle\\langle00| + |11\\rangle\\langle11|\\big) - \\big(|01\\rangle\\langle01| + |10\\rangle\\langle10|\\big)"}</Formula>
            }
            right={<Formula>{"(Z\\otimes Z)(X\\otimes X) = (ZX)\\otimes(ZX) = (X\\otimes X)(Z\\otimes Z)"}</Formula>}
          />
          <p className="text-base leading-relaxed text-foreground/90">
            A <Tex>{"ZZ"}</Tex> measurement is not two individual <Tex>{"Z"}</Tex> measurements: it measures the parity, and
            preserves entanglement. <Tex>{"ZZ"}</Tex> and <Tex>{"XX"}</Tex> share the Bell basis as eigenbasis, so a state can
            have definite values for both. Try it:
          </p>
          <BellMeasureLab />
        </div>
      ),
    },
    {
      id: "lattice",
      block: B2,
      title: "The surface code lattice",
      subtitle: "Qubits on edges, checks on plaquettes and vertices",
      content: (
        <TwoCol
          ratio="1fr 1.35fr"
          left={
            <div className="space-y-4">
              <Lead>
                Code qubits sit on the edges of a square lattice. Observables are defined by what neighbours what.
              </Lead>
              <Formula>{"B_p = \\sigma_z^i\\,\\sigma_z^j\\,\\sigma_z^k\\,\\sigma_z^l"}</Formula>
              <Formula>{"A_v = \\sigma_x^i\\,\\sigma_x^j\\,\\sigma_x^k\\,\\sigma_x^l"}</Formula>
              <Bullets
                items={[
                  <>
                    <span className="text-cyan">Plaquettes</span>: four-qubit <Tex>{"ZZZZ"}</Tex> parity. Truncated to three
                    qubits at the top and bottom.
                  </>,
                  <>
                    <span className="text-rose">Vertices</span>: four-qubit <Tex>{"XXXX"}</Tex> parity. Truncated to three at the
                    left and right sides.
                  </>,
                  <>
                    <Tex>{"\\sigma_z"}</Tex> and <Tex>{"Z"}</Tex> are the same Pauli: people switch conventions freely.
                  </>,
                ]}
              />
            </div>
          }
          right={<SurfaceLab tools={["inspect"]} decodable={false} initialL={5} />}
        />
      ),
    },
    {
      id: "plaqsyndrome",
      block: B2,
      title: "Measuring a plaquette",
      subtitle: "CX gates into an auxiliary qubit in the middle of the square",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <Lead>
                Exactly like the repetition code, just controlled on four qubits instead of two. Each CX flips the auxiliary
                qubit if its control is <Tex>{"1"}</Tex>.
              </Lead>
              <Formula>{"a = b_i\\oplus b_j\\oplus b_k\\oplus b_l"}</Formula>
              <div className="grid grid-cols-2 gap-3">
                <Card title="1 0 0 1" tone="cyan">
                  <p className="text-sm text-muted-foreground">Two flips of the auxiliary qubit, outcome 0.</p>
                </Card>
                <Card title="0 0 1 0" tone="rose">
                  <p className="text-sm text-muted-foreground">One flip, outcome 1.</p>
                </Card>
              </div>
            </div>
          }
          right={<StabilizerCircuit type="z" />}
        />
      ),
    },
    {
      id: "encode0",
      block: B2,
      title: "A classical code from plaquettes: encoding a 0",
      subtitle: "One logical value, an exponentially large family of states",
      content: (
        <div className="space-y-4">
          <Lead>
            Valid states give trivial outcome on every plaquette. All zeros is the obvious logical <Tex>{"0"}</Tex>. Flipping
            the four bits around any vertex keeps every plaquette even, and is only four flips away, so it must store the
            same value. Any line from top to bottom along the edges enters and leaves each vertex, so it always has even
            parity.
          </Lead>
          <CodeFamilyLab basis="z" />
        </div>
      ),
    },
    {
      id: "encode1",
      block: B2,
      title: "Encoding a 1, and the logical operators",
      subtitle: "Distinguishing 0 and 1 now takes some effort, which is good",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <Lead>
                For logical <Tex>{"1"}</Tex>, add a line of <Tex>{"1"}</Tex>s from left to right through the plaquettes. Each
                plaquette still sees an even number, but every top-to-bottom line crosses it exactly once: odd parity.
              </Lead>
              <Card title="Logical Z̄ · measure" tone="rose">
                <p className="text-sm text-muted-foreground">
                  <Tex>{"\\sigma_z"}</Tex> on every qubit of a top-to-bottom line. The left or right edge works nicely: think
                  of them as big <em>unenforced plaquettes</em>.
                </p>
              </Card>
              <Card title="Logical X̄ · flip" tone="cyan">
                <p className="text-sm text-muted-foreground">
                  <Tex>{"\\sigma_x"}</Tex> on every qubit of a left-to-right line, e.g. the top edge: a big unenforced
                  vertex.
                </p>
              </Card>
            </div>
          }
          right={
            <div className="space-y-4">
              <Formula>{"\\bar Z = \\prod_{q\\,\\in\\,\\text{left edge}} \\sigma_z^q"}</Formula>
              <Formula>{"\\bar X = \\prod_{q\\,\\in\\,\\text{top edge}} \\sigma_x^q"}</Formula>
              <Callout>
                They overlap on exactly one qubit, so <Tex>{"\\bar X\\bar Z = -\\bar Z\\bar X"}</Tex>: they behave like the{" "}
                <Tex>{"X"}</Tex> and <Tex>{"Z"}</Tex> of a qubit. Use the <em>Logical X̄</em> button in the previous lab to jump
                between the two families.
              </Callout>
            </div>
          }
        />
      ),
    },
    {
      id: "bitflips",
      block: B2,
      title: "The effect of bit flips",
      subtitle: "Errors create pairs of defects that move and annihilate",
      content: (
        <TwoCol
          ratio="1fr 1.35fr"
          left={
            <div className="space-y-4">
              <Bullets
                items={[
                  <>
                    An <Tex>{"X"}</Tex> on any qubit flips its two plaquettes: a pair of <span className="text-cyan">defects</span>.
                  </>,
                  "Further flips move a defect along, or annihilate pairs.",
                  <>
                    A flip on the left or right edge creates only one defect: the other half flips the big edge plaquette,
                    i.e. the value of <Tex>{"\\bar Z"}</Tex>.
                  </>,
                  <>
                    A string of flips throwing both defects off opposite edges is a <Term>logical X error</Term>.
                  </>,
                ]}
              />
              <Callout variant="warn">
                It only needs to stretch more than halfway: we would then &quot;correct&quot; the rest of the way. Like the
                repetition code, but half of a path across a 2D lattice.
              </Callout>
            </div>
          }
          right={<SurfaceLab tools={["X"]} initialL={5} />}
        />
      ),
    },
    {
      id: "vertex",
      block: B2,
      title: "The vertex syndrome and phase flips",
      subtitle: "Everything again, rotated by 90°",
      content: (
        <div className="space-y-4">
          <TwoCol
            ratio="1.2fr 1fr"
            left={
              <Lead>
                Vertices count the parity of <Tex>{"|-\\rangle"}</Tex>s. Logical <Tex>{"+"}</Tex> is <Tex>{"|+\\rangle"}</Tex>{" "}
                everywhere; flipping around plaquettes generates its family, all with even parity along left-to-right lines.
                A top-to-bottom line of <Tex>{"|-\\rangle"}</Tex>s gives logical <Tex>{"-"}</Tex>. Plaquettes and vertices
                swap roles, and <Tex>{"0,1"}</Tex> become <Tex>{"+,-"}</Tex>.
              </Lead>
            }
            right={<StabilizerCircuit type="x" />}
          />
          <CodeFamilyLab basis="x" />
        </div>
      ),
    },
    {
      id: "samelogicals",
      block: B2,
      title: "Same logical operators, both ways round",
      subtitle: "A hint that the two encodings can live together",
      content: (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Plaquette encoding (0 / 1)" tone="cyan">
              <p className="text-sm text-muted-foreground">
                Measure with <Tex>{"\\bar Z"}</Tex>: <Tex>{"Z"}</Tex>s top to bottom. Flip with <Tex>{"\\bar X"}</Tex>:{" "}
                <Tex>{"X"}</Tex>s left to right.
              </p>
            </Card>
            <Card title="Vertex encoding (+ / −)" tone="rose">
              <p className="text-sm text-muted-foreground">
                Measure with <Tex>{"\\bar X"}</Tex>: <Tex>{"X"}</Tex>s left to right. Flip with <Tex>{"\\bar Z"}</Tex>:{" "}
                <Tex>{"Z"}</Tex>s top to bottom.
              </p>
            </Card>
          </div>
          <Lead>
            In one encoding <Tex>{"Z"}</Tex> is the measurement and <Tex>{"X"}</Tex> the unitary, in the other it&apos;s the
            opposite way round. Yet the operators are exactly the same strings.
          </Lead>
          <Callout variant="note">
            A <Tex>{"Z"}</Tex> on one qubit creates a pair of <span className="text-rose">vertex defects</span>, and a{" "}
            <Tex>{"Y"}</Tex> creates those <em>and</em> a pair of plaquette defects.
          </Callout>
        </div>
      ),
    },
    {
      id: "together",
      block: B3,
      title: "Putting it all together",
      subtitle: "Plaquettes and vertices always overlap on an even number of qubits",
      content: (
        <TwoCol
          ratio="1fr 1.35fr"
          left={
            <div className="space-y-4">
              <Formula>{"[A_v, B_p] = 0 \\quad \\text{for all } v,p"}</Formula>
              <Lead>
                Just as <Tex>{"XX"}</Tex> and <Tex>{"ZZ"}</Tex> commute, every <Tex>{"XXXX"}</Tex> commutes with every{" "}
                <Tex>{"ZZZZ"}</Tex>. We can measure them all, simultaneously, without messing each other up.
              </Lead>
              <Bullets
                items={[
                  "Plaquettes detect bit flips.",
                  "Vertices detect phase flips.",
                  <>
                    <Tex>{"Y \\sim XZ"}</Tex>, so both together detect <Tex>{"Y"}</Tex> errors.
                  </>,
                ]}
              />
            </div>
          }
          right={<SurfaceLab tools={["inspect", "X", "Z", "Y"]} decodable={false} initialL={5} />}
        />
      ),
    },
    {
      id: "states",
      block: B3,
      title: "The encoded states",
      subtitle: "A superposition of the whole family",
      content: (
        <div className="space-y-5">
          <Formula>{"|\\bar 0\\rangle \\propto |\\text{all } 0\\rangle + |\\text{flips around one vertex}\\rangle + \\cdots \\;\\propto\\; \\prod_v \\big(I + A_v\\big)\\,|00\\cdots0\\rangle"}</Formula>
          <TwoCol
            left={
              <Card title="Plaquettes: +1" tone="cyan">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Every state in the superposition has even parity on every plaquette, so the superposition does too.
                </p>
              </Card>
            }
            right={
              <Card title="Vertices: +1" tone="rose">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Applying any <Tex>{"A_v"}</Tex> just permutes states already present in the superposition. It doesn&apos;t
                  change the state at all.
                </p>
              </Card>
            }
          />
          <Formula>{"A_v|\\psi\\rangle = |\\psi\\rangle, \\qquad B_p|\\psi\\rangle = |\\psi\\rangle"}</Formula>
          <Callout>
            The encoded states are now unique, and give the <Tex>{"0"}</Tex> outcome for all stabilizer measurements.
          </Callout>
        </div>
      ),
    },
    {
      id: "pauli",
      block: B3,
      title: "All local errors become Pauli errors",
      subtitle: "The syndrome measurement collapses the superposition",
      content: (
        <TwoCol
          ratio="1fr 1.35fr"
          left={
            <div className="space-y-4">
              <Formula>{"E = a\\,I + b\\,X + c\\,Y + d\\,Z"}</Formula>
              <Lead>
                A genuine error on one qubit creates a superposition of: nothing, a bit flip, a bit and phase flip, or a phase
                flip. Measuring the stabilizers collapses this to a simple <Tex>{"X"}</Tex>, <Tex>{"Y"}</Tex> or{" "}
                <Tex>{"Z"}</Tex>.
              </Lead>
              <Callout variant="note">
                With noise on many qubits there can be interference effects, but basically we collapse everything down to
                Pauli noise and correct it accordingly.
              </Callout>
            </div>
          }
          right={<SurfaceLab tools={["Y", "X", "Z"]} decodable={false} initialL={5} />}
        />
      ),
    },
    {
      id: "gates",
      block: B3,
      title: "Fault-tolerant logical operations",
      content: (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card title="X̄, Z̄, Ȳ" tone="cyan">
              <p className="text-sm text-muted-foreground">
                Between two syndrome rounds, run a line of <Tex>{"X"}</Tex>s or <Tex>{"Z"}</Tex>s across the code. Both for{" "}
                <Tex>{"\\bar Y"}</Tex>.
              </p>
            </Card>
            <Card title="Hadamard" tone="violet">
              <p className="text-sm text-muted-foreground">
                <Tex>{"H"}</Tex> swaps <Tex>{"X"}</Tex> and <Tex>{"Z"}</Tex>: Hadamard every qubit, relabel plaquettes as
                vertices and rotate the lattice by 90°.
              </p>
            </Card>
            <Card title="CX" tone="emerald">
              <p className="text-sm text-muted-foreground">
                CX between each qubit of one code and the corresponding qubit of another. Imperfections stay single-qubit
                errors.
              </p>
            </Card>
            <Card title="The rest" tone="amber">
              <p className="text-sm text-muted-foreground">
                Other Cliffords need crazy tricks. Everything else: <Term>magic state distillation</Term>.
              </p>
            </Card>
          </div>
          <Callout variant="warn">
            No other logical operations can be done fault-tolerantly. Magic state distillation uses the gates we have to clean
            up the one we don&apos;t. Messy, with overheads, but it gives universal fault-tolerant quantum computing.
          </Callout>
        </div>
      ),
    },
    {
      id: "readout",
      block: B3,
      title: "Final readout",
      subtitle: "Once you pick a basis, you stop caring about some errors",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <Lead>
                To read out <Tex>{"\\bar Z"}</Tex>, simply measure every code qubit in the <Tex>{"Z"}</Tex> basis. Collapsing the
                entanglement doesn&apos;t matter: this is the moment of readout.
              </Lead>
              <Bullets
                items={[
                  "Parities around plaquettes give one final round of plaquette syndromes.",
                  "Parity along a top-to-bottom line gives the logical value.",
                  "Measurement errors look like bit flips just before measuring, and get corrected the standard way.",
                ]}
              />
            </div>
          }
          right={
            <Callout variant="note" label="What about the vertices?">
              Single-qubit <Tex>{"Z"}</Tex> measurements give no information about vertex stabilizers. But any error they
              would catch is made of <Tex>{"Z"}</Tex>s, which commute with <Tex>{"\\bar Z"}</Tex> and cannot change the result.
              They don&apos;t need correcting at this point.
            </Callout>
          }
        />
      ),
    },
    {
      id: "classes",
      block: B4,
      title: "Decoding: equivalence classes of errors",
      subtitle: "We only need the right class, not the exact error",
      content: (
        <div className="space-y-5">
          <Lead>
            Two defects diagonally apart could come from two flips one way round the plaquette, or two the other way. If we
            guess wrong, error times correction is <Tex>{"ZZZZ"}</Tex> around a plaquette: a stabilizer, which acts as
            nothing on our states.
          </Lead>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Right class" tone="emerald">
              <Formula>{"E\\cdot C = \\prod B_p"}</Formula>
            </Card>
            <Card title="Wrong class" tone="rose">
              <Formula>{"E\\cdot C = \\Big(\\prod B_p\\Big)\\,\\bar Z"}</Formula>
            </Card>
          </div>
          <Callout variant="warn">
            With many errors stretching almost halfway across, our best guess can differ from reality by a line from top to
            bottom. Then we have silently applied a logical operation.
          </Callout>
        </div>
      ),
    },
    {
      id: "mwpm",
      block: B4,
      title: "Matching with virtual boundary nodes",
      subtitle: "Minimum weight perfect matching, accounting for the edges",
      content: (
        <TwoCol
          ratio="1fr 1.35fr"
          left={
            <div className="space-y-4">
              <Bullets
                items={[
                  "Edge weight between two defects = the fewest errors that could connect them.",
                  "Each defect also gets a virtual node: the other end of a string that ran off the nearest edge.",
                  "Virtual nodes connect to each other with weight 0, for when no string ran off.",
                  <>
                    <Tex>{"X"}</Tex> and <Tex>{"Z"}</Tex> errors can be decoded by two independent matchings.
                  </>,
                ]}
              />
              <Callout variant="note">
                Two defects near opposite edges: each to its edge costs 1+1, to each other 6. Two defects near the middle: 2
                to each other, 3+3 to the edges.
              </Callout>
            </div>
          }
          right={<SurfaceLab tools={["X", "Z", "Y"]} initialL={7} />}
        />
      ),
    },
    {
      id: "imperfect",
      block: B4,
      title: "Imperfect measurements",
      subtitle: "Same trick as the repetition code, one dimension up",
      content: (
        <div className="space-y-5">
          <Lead>
            Measurements might lie, the auxiliary qubit can suffer errors, and so can the CX gates. Thinking there&apos;s no
            defect when there is one could completely mess up the decoding.
          </Lead>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Use changes" tone="cyan">
              <p className="text-sm text-muted-foreground">Base decoding on syndrome changes from one round to the next.</p>
            </Card>
            <Card title="Two signatures" tone="violet">
              <p className="text-sm text-muted-foreground">
                Qubit errors pair up in space; measurement errors pair up in time.
              </p>
            </Card>
            <Card title="3D matching" tone="rose">
              <p className="text-sm text-muted-foreground">Two dimensions of space plus one of time. Job done.</p>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "threshold",
      block: B4,
      title: "The threshold",
      subtitle: "Bigger codes help only if the noise is weak enough",
      content: (
        <div className="space-y-4">
          <TwoCol
            ratio="1fr 1.1fr"
            left={
              <Formula>{"P(L') < P(L)\\;\\text{for}\\;p < p_c,\\qquad P(L') > P(L)\\;\\text{for}\\;p > p_c"}</Formula>
            }
            right={
              <p className="text-base leading-relaxed text-foreground/90">
                A bigger code also has more to go wrong, with an even bigger combinatorial factor in 2D. As{" "}
                <Tex>{"L\\to\\infty"}</Tex> the crossover becomes a phase transition: the <Term>threshold</Term>. It depends on
                the code, the decoder and the noise.
              </p>
            }
          />
          <SurfaceThresholdLab />
        </div>
      ),
    },
    {
      id: "topological",
      block: B5,
      title: "Topologically ordered states",
      subtitle: "Exotic many-body entanglement, sustained by measurement",
      content: (
        <div className="space-y-5">
          <Lead>
            The logical <Tex>{"0"}</Tex>, the logical <Tex>{"1"}</Tex> and every superposition of them are highly entangled
            states: examples of <Term>topologically ordered states</Term>.
          </Lead>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Aren't they hard to make?" tone="violet">
              <p className="text-sm text-muted-foreground">
                The syndrome measurements we make to detect errors naturally create and sustain them.
              </p>
            </Card>
            <Card title="The real challenge" tone="amber">
              <p className="text-sm text-muted-foreground">
                Building a big lattice and doing these measurements accurately enough. That&apos;s what we&apos;re working
                towards.
              </p>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "anyons",
      block: B5,
      title: "Anyons in the surface code",
      subtitle: "A 2D universe has no boson-or-fermion rule",
      content: (
        <div className="space-y-4">
          <TwoCol
            left={
              <Formula>{"\\text{3D:}\\;\\; |\\bullet\\,\\bullet\\rangle \\xrightarrow{\\text{full loop}} |\\bullet\\,\\bullet\\rangle \\qquad \\text{2D:}\\;\\; |\\bullet\\,\\bullet\\rangle \\xrightarrow{\\text{full loop}} e^{i\\theta}|\\bullet\\,\\bullet\\rangle"}</Formula>
            }
            right={
              <p className="text-base leading-relaxed text-foreground/90">
                Defects behave like particles. Braiding a vertex particle around a plaquette applies the stabilizer{" "}
                <Tex>{"B_p"}</Tex>, so the braiding phase is its eigenvalue: <Tex>{"-1"}</Tex> if a plaquette particle sits
                inside. Neither bosons nor fermions: <Term>anyons</Term>.
              </p>
            }
          />
          <AnyonBraidLab />
        </div>
      ),
    },
    {
      id: "summary",
      block: B5,
      title: "Summary",
      content: (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Measurements" tone="cyan">
              <p className="text-sm text-muted-foreground">
                Multi-qubit parity measurements in <Tex>{"Z"}</Tex> and <Tex>{"X"}</Tex> can commute even though single-qubit
                ones don&apos;t.
              </p>
            </Card>
            <Card title="The code" tone="violet">
              <p className="text-sm text-muted-foreground">
                Plaquettes catch bit flips, vertices catch phase flips. Logical operators are strings across the lattice.
              </p>
            </Card>
            <Card title="Decoding" tone="rose">
              <p className="text-sm text-muted-foreground">
                Find the right equivalence class with matching, including boundary nodes and the time dimension.
              </p>
            </Card>
            <Card title="Threshold" tone="emerald">
              <p className="text-sm text-muted-foreground">
                Below it, bigger lattices make logical errors as rare as we like: fault-tolerant quantum computing.
              </p>
            </Card>
          </div>
        </div>
      ),
    },
  ],
}
