"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex } from "../primitives"
import {
  BellMeasureLab,
  CodeFamilyLab,
  StabilizerCircuit,
  SurfaceLab,
  SurfaceThresholdLab,
} from "@/components/qec/surface-labs"
import { CodeStateSuperposition, EquivalentCorrectionFigure, LogicalStringsFigure } from "@/components/qec/surface-figures"

const B1 = "Block I · Parity measurements revisited"
const B2 = "Block II · A classical code on a lattice"
const B3 = "Block III · The quantum surface code"
const B4 = "Block IV · Decoding & the threshold"
const B5 = "Block V · The stabilizer formalism"

export const surfaceLecture: Lecture = {
  id: "qec2",
  tag: "SC",
  title: "The surface code",
  subtitle: "A genuinely quantum code: commuting parity checks on a 2D lattice catch bit flips and phase flips at once.",
  accent: "var(--violet)",
  group: "qec",
  blocks: [
    "ZZ and XX measurements",
    "Plaquettes, vertices & classical encodings",
    "Commuting stabilizers & logical gates",
    "Matching decoders & the threshold",
    "Stabilizer codes in general",
  ],
  slides: [
    {
      id: "intro",
      block: B1,
      title: "From the Shor code to the surface code",
      subtitle: "Can we do better?",
      content: (
        <div className="space-y-5">
          <Lead>
            The repetition code protects against bit flips <em>or</em> phase flips. Shor&apos;s code concatenates the two
            and protects against both. It works, but can we do better?
          </Lead>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Last time" tone="cyan">
              <p className="text-sm text-muted-foreground">
                The logical operators of the repetition code: <Tex>{"\\bar X = X^{\\otimes d}"}</Tex> needs every qubit,
                while <Tex>{"\\bar Z = Z_j"}</Tex> needs only one.
              </p>
            </Card>
            <Card title="The question" tone="violet">
              <p className="text-sm text-muted-foreground">
                Can we have complete symmetry between the <Tex>{"Z"}</Tex> and <Tex>{"X"}</Tex> bases?
              </p>
            </Card>
            <Card title="Today" tone="rose">
              <p className="text-sm text-muted-foreground">
                A 2D lattice of qubits with four-qubit <Tex>{"ZZZZ"}</Tex> and <Tex>{"XXXX"}</Tex> checks.
              </p>
            </Card>
          </div>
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
              <Formula>{"H = \\sum_j E_j\\,|E_j\\rangle\\langle E_j|"}</Formula>
              <p className="text-base leading-relaxed text-foreground/90">
                The classic <Term>observable</Term>: eigenstates are the states of definite energy, eigenvalues the energies.
                &quot;Measuring <Tex>{"H"}</Tex>&quot; means finding a physical interaction that tells those states apart.
                Outcomes are real numbers, so observables are <Term>Hermitian</Term>.
              </p>
              <Card title="Gate and observable at once" tone="violet">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Paulis are <Term>Hermitian</Term> (<Tex>{"P^\\dagger = P"}</Tex>), so they are observables, and{" "}
                  <Term>unitary</Term> (<Tex>{"P^\\dagger P = I"}</Tex>), so they are gates. Read <Tex>{"Z"}</Tex> as a gate
                  and it flips the phase of <Tex>{"|1\\rangle"}</Tex>; read it as a measurement and its eigenstates are the
                  outcomes, its eigenvalues <Tex>{"\\pm1"}</Tex> the labels.
                </p>
              </Card>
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
              <Card title="Order matters" tone="cyan">
                <Formula>{"a|0\\rangle + b|1\\rangle = \\tfrac{a+b}{\\sqrt2}|{+}\\rangle + \\tfrac{a-b}{\\sqrt2}|{-}\\rangle"}</Formula>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <Tex>{"Z"}</Tex> first: <Tex>{"P(0)=|a|^2"}</Tex>, then <Tex>{"P(+)=\\tfrac12"}</Tex>. <Tex>{"X"}</Tex> first:{" "}
                  <Tex>{"P(+)=\\tfrac{|a+b|^2}{2}"}</Tex>, then <Tex>{"P(0)=\\tfrac12"}</Tex>. The statistics depend on the order.
                  Measuring a piece of chalk&apos;s length doesn&apos;t change its colour; here it does.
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
          <div className="grid gap-3 md:grid-cols-2">
            <Formula>{"|\\Phi^\\pm\\rangle = \\tfrac{1}{\\sqrt2}\\big(|00\\rangle \\pm |11\\rangle\\big)\\quad ZZ{=}{+}1,\\; XX{=}{\\pm}1"}</Formula>
            <Formula>{"|\\Psi^\\pm\\rangle = \\tfrac{1}{\\sqrt2}\\big(|01\\rangle \\pm |10\\rangle\\big)\\quad ZZ{=}{-}1,\\; XX{=}{\\pm}1"}</Formula>
          </div>
          <p className="text-base leading-relaxed text-foreground/90">
            A <Tex>{"ZZ"}</Tex> measurement is not two individual <Tex>{"Z"}</Tex> measurements: it distinguishes two{" "}
            <em>subspaces</em>, not four states, so it measures the parity and preserves entanglement. Within each subspace we
            are free to pick the basis, and the Bell states are a choice that also diagonalises <Tex>{"XX"}</Tex>. So a state can
            have definite values for both, and the order of measurement doesn&apos;t matter. Try it:
          </p>
          <BellMeasureLab />
          <Callout variant="note">
            The general lesson: operators that anticommute qubit by qubit can still commute overall. Then they have
            simultaneous eigenstates, and those are entangled. Here they are the Bell states; in the surface code they are
            something bigger.
          </Callout>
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
              <Card title="Valid code states" tone="emerald">
                <Formula>{"B_p|\\psi\\rangle = |\\psi\\rangle,\\qquad A_v|\\psi\\rangle = |\\psi\\rangle\\quad \\forall\\, p, v"}</Formula>
                <p className="text-sm text-muted-foreground">
                  The <Term>stabilizer condition</Term>: code states are +1 eigenstates of every check. The checks are the{" "}
                  <Term>stabilizers</Term>, and applying one does nothing to a code state. Last week&apos;s repetition code
                  in this language: stabilizers <Tex>{"ZZI"}</Tex> and <Tex>{"IZZ"}</Tex>, whose joint +1 eigenstates are
                  exactly <Tex>{"|000\\rangle"}</Tex> and <Tex>{"|111\\rangle"}</Tex>.
                </p>
              </Card>
              <Callout variant="note">
                Any plaquette and any vertex overlap on either zero or two qubits, truncated ones at the edges included. An
                even overlap means two factors of <Tex>{"-1"}</Tex>, so all the checks commute.
              </Callout>
              <Card title="Counting logical qubits" tone="amber">
                <Formula>{"k = n - (\\text{number of independent checks})"}</Formula>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Each independent check halves the space. An <Tex>{"L\\times L"}</Tex> patch has{" "}
                  <Tex>{"n = L^2 + (L-1)^2"}</Tex> qubits, <Tex>{"L(L-1)"}</Tex> plaquettes and <Tex>{"L(L-1)"}</Tex>{" "}
                  vertices, so <Tex>{"k = 1"}</Tex>. For <Tex>{"L = 3"}</Tex>: <Tex>{"13 - 6 - 6 = 1"}</Tex>.
                </p>
              </Card>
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
                  of them as big <em>unenforced plaquettes</em>. Any two top-to-bottom lines differ by the plaquettes
                  between them, <Tex>{"\\bar Z' = \\bar Z\\prod_{p} B_p"}</Tex>, so they act identically on code states.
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
              <CodeFamilyLab basis="z" stacked />
              <Callout>
                <Tex>{"\\bar Z"}</Tex> and <Tex>{"\\bar X"}</Tex> overlap on exactly one qubit, so{" "}
                <Tex>{"\\bar X\\bar Z = -\\bar Z\\bar X"}</Tex>: they behave like the <Tex>{"X"}</Tex> and <Tex>{"Z"}</Tex> of a
                qubit. Press <em>Logical X̄</em> to jump between the two families.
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
              <Card title="Code distance d = L" tone="violet">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  The shortest logical operator crosses the patch on <Tex>{"L"}</Tex> qubits, so the distance is{" "}
                  <Tex>{"d = L"}</Tex> and we correct <Tex>{"\\lfloor (d-1)/2 \\rfloor"}</Tex> errors. At{" "}
                  <Tex>{"d = 3"}</Tex>, a two-qubit error can share its syndrome with a single flip on the edge: the two
                  together make <Tex>{"\\bar X"}</Tex>, so no decoder can correct both.
                </p>
              </Card>
            </div>
          }
          right={<SurfaceLab tools={["X"]} initialL={5} />}
        />
      ),
    },
    {
      id: "classes",
      block: B2,
      title: "Sometimes we get it wrong",
      subtitle: "Being wrong by a stabilizer is the same as being right",
      content: (
        <TwoCol
          ratio="1fr 1.2fr"
          left={
            <div className="space-y-4">
              <Lead>
                Two defects diagonally apart could come from two flips one way round the plaquette, or two the other way. Guess
                the wrong one and error times correction is <Tex>{"XXXX"}</Tex> around a vertex: a stabilizer.
              </Lead>
              <p className="text-base leading-relaxed text-foreground/90">
                By the stabilizer condition, stabilizers act as nothing on code states. So we only need the right{" "}
                <Term>equivalence class</Term> of errors, not the exact one.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Card title="Right class" tone="emerald">
                  <Formula>{"E\\cdot C = \\prod A_v"}</Formula>
                </Card>
                <Card title="Wrong class" tone="rose">
                  <Formula>{"E\\cdot C = \\Big(\\prod A_v\\Big)\\,\\bar X"}</Formula>
                </Card>
              </div>
              <Callout variant="warn">
                With many errors stretching almost halfway across, our best guess can differ from reality by a line from left to
                right. Then we have silently applied a logical operation.
              </Callout>
            </div>
          }
          right={<EquivalentCorrectionFigure />}
        />
      ),
    },
    {
      id: "vertexmeasure",
      block: B2,
      title: "Measuring a vertex",
      subtitle: "Two circuits for XXXX",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <Card title="Hadamards on the code qubits" tone="cyan">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <Tex>{"H"}</Tex> turns <Tex>{"|{\\pm}\\rangle"}</Tex> into <Tex>{"|0\\rangle,|1\\rangle"}</Tex>. Hadamard each
                  code qubit, run the plaquette circuit, Hadamard back.
                </p>
              </Card>
              <Card title="Phase kickback" tone="rose">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Hadamards on the auxiliary qubit instead, which now <em>controls</em> the CXs. Its{" "}
                  <Tex>{"|0\\rangle"}</Tex> branch does nothing; its <Tex>{"|1\\rangle"}</Tex> branch applies{" "}
                  <Tex>{"A_v"}</Tex> to the code qubits.
                </p>
              </Card>
              <Formula>{"|{+}\\rangle|\\psi\\rangle \\to \\tfrac{1}{\\sqrt2}\\big(|0\\rangle + |1\\rangle A_v\\big)|\\psi\\rangle = \\tfrac{1}{\\sqrt2}\\big(|0\\rangle \\pm |1\\rangle\\big)|\\psi\\rangle"}</Formula>
              <p className="text-base leading-relaxed text-foreground/90">
                For an eigenstate, <Tex>{"A_v|\\psi\\rangle = \\pm|\\psi\\rangle"}</Tex>. The code qubits come out unchanged;
                the sign is <em>kicked back</em> onto the auxiliary qubit, and the final <Tex>{"H"}</Tex> turns{" "}
                <Tex>{"|{\\pm}\\rangle"}</Tex> into outcome <Tex>{"0"}</Tex> or <Tex>{"1"}</Tex>.
              </p>
            </div>
          }
          right={
            <div className="space-y-4">
              <StabilizerCircuit type="x" />
              <Callout>
                Either way, we learn the eigenvalue of <Tex>{"A_v"}</Tex> without collapsing any superposition within its
                eigenspace.
              </Callout>
            </div>
          }
        />
      ),
    },
    {
      id: "vertex",
      block: B2,
      title: "A classical code from vertices",
      subtitle: "Everything again, rotated by 90°",
      content: (
        <div className="space-y-4">
          <TwoCol
            ratio="1.2fr 1fr"
            left={
              <Lead>
                Now forget the plaquettes and label bits <Tex>{"+,-"}</Tex>. Valid states need an even number of{" "}
                <Tex>{"|-\\rangle"}</Tex>s around every vertex. Logical <Tex>{"+"}</Tex> is <Tex>{"|+\\rangle"}</Tex>{" "}
                everywhere; applying <Tex>{"ZZZZ"}</Tex> around plaquettes generates its family, all with even parity along
                left-to-right lines. A top-to-bottom line of <Tex>{"|-\\rangle"}</Tex>s gives logical <Tex>{"-"}</Tex>.
              </Lead>
            }
            right={
              <Callout variant="note" label="Why top to bottom this time?">
                Vertices are complete at the top and bottom edges but truncated at the left and right, the opposite of
                plaquettes. A vertex defect can be thrown off the top or bottom, but gets stuck at the sides: there is no
                qubit beyond to move it with.
              </Callout>
            }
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
          <LogicalStringsFigure />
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
                  "Logical operators are the strings that trigger no check at all.",
                ]}
              />
            </div>
          }
          right={<SurfaceLab tools={["inspect", "X", "Z", "Y"]} decodable={false} initialL={5} operators />}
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
          <CodeStateSuperposition />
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
          <TwoCol
            left={
              <Card title="Normalisation" tone="amber">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  The vertex checks are independent, so expanding <Tex>{"\\prod_v(I + A_v)"}</Tex> gives{" "}
                  <Tex>{"2^{V}"}</Tex> distinct basis states, each once. For <Tex>{"L = 3"}</Tex>, <Tex>{"V = 6"}</Tex>:{" "}
                  <Tex>{"64"}</Tex> states and <Tex>{"N = 1/\\sqrt{64} = 1/8"}</Tex>.
                </p>
              </Card>
            }
            right={
              <Card title="Logical Z̄: +1" tone="violet">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <Tex>{"\\bar Z"}</Tex> commutes with every <Tex>{"A_v"}</Tex> and leaves <Tex>{"|00\\cdots0\\rangle"}</Tex>{" "}
                  unchanged, so <Tex>{"\\bar Z|\\bar 0\\rangle = |\\bar 0\\rangle"}</Tex>. Then{" "}
                  <Tex>{"|\\bar 1\\rangle = \\bar X|\\bar 0\\rangle"}</Tex>.
                </p>
              </Card>
            }
          />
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
      id: "exchange",
      block: B3,
      title: "Aside: bosons, fermions and anyons",
      subtitle: "What happens when you swap two identical particles",
      content: (
        <>
          <Lead>
            Two mugs that look identical are not: under a microscope you can tell them apart. Two electrons truly are
            identical, so exchanging them with an operation <Tex>{"R"}</Tex> gives back the same physical state.
          </Lead>
          <TwoCol
            left={
              <div className="flex flex-col gap-3">
                <p className="text-base leading-relaxed text-foreground/90">
                  Exchanging twice is topologically the same as one particle going in a loop around the other. In three
                  dimensions you can lift that loop over the particle and shrink it to nothing, like reshaping a clay mug
                  into a doughnut without cutting or gluing.
                </p>
                <Formula>{"R^2 = 1 \\;\\Rightarrow\\; R = \\pm 1"}</Formula>
              </div>
            }
            right={
              <div className="grid gap-3 sm:grid-cols-2">
                <Card title="Bosons: +1" tone="emerald">
                  <p className="text-base leading-relaxed text-foreground/90">Exchange does nothing. Photons.</p>
                </Card>
                <Card title="Fermions: −1" tone="cyan">
                  <p className="text-base leading-relaxed text-foreground/90">
                    Exchange gives a minus sign. Electrons, and protons as a bound state of three quarks.
                  </p>
                </Card>
              </div>
            }
          />
          <Callout variant="physics" label="In two dimensions">
            There is no third dimension to lift the loop through, so it gets stuck. An exchange can give any phase{" "}
            <Tex>{"e^{i\\theta}"}</Tex>, so we call these particles <Term>anyons</Term>.
          </Callout>
        </>
      ),
    },
    {
      id: "anyons",
      block: B3,
      title: "Syndromes are anyons",
      subtitle: "A 2D universe full of particles that cannot exist in ours",
      content: (
        <TwoCol
          ratio="1fr 1.35fr"
          left={
            <div className="space-y-4">
              <Lead>
                Free your imagination: an <Tex>{"X"}</Tex> creates a pair of particles, more flips move one around, and
                closing the string annihilates them.
              </Lead>
              <div className="grid gap-3 sm:grid-cols-2">
                <Card title="m anyons" tone="cyan">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    On plaquettes, made by <Tex>{"X"}</Tex>. Bosons among themselves.
                  </p>
                </Card>
                <Card title="e anyons" tone="violet">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    On vertices, made by <Tex>{"Z"}</Tex>. Also bosons among themselves.
                  </p>
                </Card>
              </div>
              <p className="text-base leading-relaxed text-foreground/90">
                Take an <Tex>{"e"}</Tex> all the way around an <Tex>{"m"}</Tex>. Each step is a <Tex>{"Z"}</Tex>, and the
                full loop is <Tex>{"ZZZZ"}</Tex> around the plaquette: the plaquette operator itself.
              </p>
              <Formula>{"B_p\\,|\\psi_m\\rangle = -|\\psi_m\\rangle"}</Formula>
              <Callout variant="idea">
                The plaquette holds an <Tex>{"m"}</Tex>, so the state is in its <Tex>{"-1"}</Tex> eigenspace: the braid
                gives a phase of <Tex>{"-1"}</Tex>. Neither boson nor fermion. Thinking in anyons is often the best way
                to design logical operations.
              </Callout>
            </div>
          }
          right={<SurfaceLab tools={["X", "Z"]} decodable={false} initialL={5} />}
        />
      ),
    },
    {
      id: "gates",
      block: B3,
      title: "Fault-tolerant logical operations",
      subtitle: "The Paulis, the Hadamard and the CX fit the encoding",
      content: (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="X̄, Z̄, Ȳ" tone="cyan">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Between two syndrome rounds, run a line of <Tex>{"X"}</Tex>s left to right or <Tex>{"Z"}</Tex>s top to
                bottom. Both for <Tex>{"\\bar Y"}</Tex>.
              </p>
            </Card>
            <Card title="Hadamard" tone="violet">
              <p className="text-sm leading-relaxed text-muted-foreground">
                <Tex>{"H"}</Tex> swaps the roles of <Tex>{"X"}</Tex> and <Tex>{"Z"}</Tex>. Rotate the patch by 90° so{" "}
                <Tex>{"\\bar Z"}</Tex> runs left to right; it is now made of the wrong Pauli, so Hadamard every qubit too.
                That is the least weird way; others involve pulling in corners.
              </p>
            </Card>
            <Card title="CX" tone="emerald">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Stack two patches and apply a CX from each qubit of the control to the same qubit of the target. Imperfections
                stay single-qubit errors.
              </p>
            </Card>
          </div>
          <TwoCol
            left={
              <Lead>
                Why does the pairwise CX work? The control&apos;s <Tex>{"1"}</Tex>s get copied as <Tex>{"X"}</Tex>s onto the
                target. A logical <Tex>{"0"}</Tex> is a pattern of vertex flips, so it draws only vertex operators:
                stabilizers, nothing happens. A logical <Tex>{"1"}</Tex> also has a left-to-right line, so it draws a{" "}
                <Tex>{"\\bar X"}</Tex> on the target.
              </Lead>
            }
            right={<Formula>{"|\\bar 0\\rangle|\\bar\\psi\\rangle \\to |\\bar 0\\rangle\\Big(\\prod A_v\\Big)|\\bar\\psi\\rangle,\\qquad |\\bar 1\\rangle|\\bar\\psi\\rangle \\to |\\bar 1\\rangle\\,\\bar X\\Big(\\prod A_v\\Big)|\\bar\\psi\\rangle"}</Formula>}
          />
        </div>
      ),
    },
    {
      id: "magic",
      block: B3,
      title: "Everything else: magic states",
      subtitle: "Nasty, but you can do it",
      content: (
        <div className="space-y-5">
          <Lead>
            A small-angle rotation like <Tex>{"R_x(\\theta)"}</Tex> doesn&apos;t fit within the encoding at all. Instead we
            prepare a special state noisily, clean it up, and teleport its angle into the logical qubit.
          </Lead>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="1 · Inject" tone="cyan">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Prepare the state in a small code and grow it into a surface code. It is encoded, but noisy.
              </p>
            </Card>
            <Card title="2 · Distil" tone="violet">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Take many noisy copies and use logical Clifford gates and measurements to make one clean copy.
              </p>
            </Card>
            <Card title="3 · Teleport" tone="emerald">
              <p className="text-sm leading-relaxed text-muted-foreground">
                A short circuit consumes the clean copy and applies its gate to the logical qubit.
              </p>
            </Card>
          </div>
          <Callout variant="note" label="What makes a state magic">
            Two properties together: you can <Term>teleport</Term> a gate with it, and you can <Term>distil</Term> many noisy
            copies into one clean one. Messy, with overheads, but it gives universal fault-tolerant quantum computing.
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
              <p className="text-base leading-relaxed text-foreground/90">
                No complicated parity circuit that might go wrong: the parity of <Tex>{"\\bar Z"}</Tex> is computed classically
                from the readout. Deciding to measure <Tex>{"\\bar Z"}</Tex> means deciding you no longer care about{" "}
                <Tex>{"\\bar X"}</Tex>, so a whole type of error stops mattering.
              </p>
            </div>
          }
          right={
            <div className="space-y-4">
              <Callout variant="note" label="What about the vertices?">
                Single-qubit <Tex>{"Z"}</Tex> measurements give no information about vertex stabilizers. But any error they
                would catch is made of <Tex>{"Z"}</Tex>s, which commute with <Tex>{"\\bar Z"}</Tex> and cannot change the
                result. They don&apos;t need correcting at this point.
              </Callout>
              <Card title="Worked example, L = 3" tone="emerald">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Parities down the three columns come out <Tex>{"0, 1, 0"}</Tex>: the raw answers disagree. The final
                  plaquette syndromes show two defects either side of one qubit in the middle column. Flip it back and all
                  three columns read <Tex>{"0"}</Tex>: logical <Tex>{"0"}</Tex>. The raw column can depend on where errors
                  hit; the decoded answer cannot.
                </p>
              </Card>
            </div>
          }
        />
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
                    <Tex>{"X"}</Tex> and <Tex>{"Z"}</Tex> errors can be decoded by two independent matchings: plaquettes
                    for one, vertices for the other. That is an approximation: a <Tex>{"Y"}</Tex> is an <Tex>{"X"}</Tex>{" "}
                    and a <Tex>{"Z"}</Tex> on the same qubit, and using that correlation decodes better.
                  </>,
                  "The matching only has to land in the right equivalence class, not reproduce the exact error.",
                ]}
              />
              <Callout variant="note">
                Two defects near opposite edges: each to its edge costs 1+1, to each other 6. Two defects near the middle: 2
                to each other, 3+3 to the edges. Decode to see the solid edges chosen, and the dashed squares left unused.
              </Callout>
            </div>
          }
          right={<SurfaceLab tools={["X", "Z", "Y"]} initialL={7} showMatching />}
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
              <div className="space-y-3">
                <Formula>{"P_{\\text{logical}} \\sim \\sum_{\\ell \\ge d} N(\\ell)\\; p^{\\ell/2}"}</Formula>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  A logical error needs some left-to-right path of length <Tex>{"\\ell"}</Tex> with errors on more than
                  half its qubits. The chance of that shrinks exponentially in <Tex>{"\\ell"}</Tex>, but the number of
                  paths <Tex>{"N(\\ell)"}</Tex> grows exponentially too. Two exponentials compete.
                </p>
                <Formula>{"P(L') < P(L)\\;\\text{for}\\;p < p_c,\\qquad P(L') > P(L)\\;\\text{for}\\;p > p_c"}</Formula>
              </div>
            }
            right={
              <div className="space-y-3">
                <p className="text-base leading-relaxed text-foreground/90">
                  Small <Tex>{"p"}</Tex>: defects are sparse, suppression wins, and bigger is better. Large <Tex>{"p"}</Tex>:
                  the path count wins, and bigger is <em>worse</em>. As <Tex>{"L\\to\\infty"}</Tex> the crossover becomes a
                  phase transition: the <Term>threshold</Term>. It depends on the code, the decoder and the noise.
                </p>
                <Callout variant="note">
                  With perfect syndrome measurements and independent bit flips, <Tex>{"p_c \\approx 10\\text{–}11\\%"}</Tex>,
                  set by a phase transition of the random-bond Ising model. Only in the last few years have devices been big
                  enough, and below threshold, to show the logical error rate falling with distance.
                  <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                    <a
                      href="https://doi.org/10.1063/1.1499754"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-primary underline underline-offset-2"
                    >
                      Dennis et al., J. Math. Phys. (2002)
                    </a>
                    <a
                      href="https://doi.org/10.1038/s41586-024-08449-y"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-primary underline underline-offset-2"
                    >
                      Google Quantum AI, Nature (2025)
                    </a>
                  </span>
                </Callout>
              </div>
            }
          />
          <SurfaceThresholdLab />
        </div>
      ),
    },
    {
      id: "stabformalism",
      block: B5,
      title: "The stabilizer formalism",
      subtitle: "The rules almost every quantum code follows",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <Lead>
                Repetition, Shor, surface, colour and high-rate LDPC codes are all built the same way. With <Tex>{"n"}</Tex>{" "}
                physical qubits, to store <Tex>{"k"}</Tex> logical qubits:
              </Lead>
              <Bullets
                items={[
                  <>
                    Choose <Tex>{"n-k"}</Tex> stabilizers <Tex>{"S_1,\\dots,S_{n-k}"}</Tex>: tensor products of Paulis.
                  </>,
                  <>
                    <Term>Mutually commuting</Term>, so they can all be measured without messing each other up.
                  </>,
                  <>
                    <Term>Independent</Term>: none is a product of others. A big loop of <Tex>{"X"}</Tex>s is a product of
                    vertices, so it adds nothing.
                  </>,
                ]}
              />
              <Formula>{"\\dim = 2^n \\cdot \\big(\\tfrac12\\big)^{n-k} = 2^k"}</Formula>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Each Pauli product has two equal-sized eigenspaces, so each condition halves the space. All <Tex>{"+1"}</Tex>:
                a valid code state. Any <Tex>{"-1"}</Tex>: an error, to be decoded. The outcomes reveal the errors, never the
                logical state.
              </p>
            </div>
          }
          right={
            <div className="space-y-4">
              <Card title="Logical Paulis" tone="violet">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Any basis of the <Tex>{"2^k"}</Tex>-dimensional space would do, but we pick one where the logicals are also
                  Pauli products. Really we choose <Tex>{"n"}</Tex> commuting products: <Tex>{"n-k"}</Tex> are measured as
                  stabilizers, <Tex>{"k"}</Tex> define the logical <Tex>{"\\bar Z"}</Tex>s, and the <Tex>{"\\bar X"}</Tex>s
                  flip between them.
                </p>
              </Card>
              <Card title="Code distance" tone="rose">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  The fewest qubits a logical operator acts on. Repetition code: <Tex>{"\\bar X"}</Tex> needs all{" "}
                  <Tex>{"d"}</Tex>, but <Tex>{"\\bar Z"}</Tex> needs one, so overall <Tex>{"d = 1"}</Tex>. Surface code:{" "}
                  <Tex>{"d"}</Tex> across either way, so <Tex>{"d = L"}</Tex>.
                </p>
              </Card>
              <Callout variant="warn">
                For modern high-rate LDPC codes, just reading a list of stabilizers rarely tells you the distance. It takes
                simulations hunting for the smallest logical operator, and often only bounds.
              </Callout>
            </div>
          }
        />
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
