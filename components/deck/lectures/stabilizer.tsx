"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex } from "../primitives"
import { StabilizerCircuit } from "@/components/qec/surface-labs"
import { AncillaMeasureLab, PauliBasisLab, PauliCommuteLab, ProjectorLab } from "@/components/qec/stabilizer-labs"

const B1 = "Block I · Stabilizer codes"
const B2 = "Block II · The Pauli twirl"
const B3 = "Block III · Measuring stabilizers"
const B4 = "Block IV · Commutation & mutual eigenstates"

const PLUS_A = ["0000", "0011", "0101", "0110", "1001", "1010", "1100", "1111"]
const MINUS_A = ["0001", "0010", "0100", "0111", "1000", "1011", "1101", "1110"]
const toPM = (s: string) => [...s].map((c) => (c === "0" ? "{+}" : "{-}")).join("")

function EigenTable({ x }: { x?: boolean }) {
  const cell = (s: string) => (x ? `|${toPM(s)}\\rangle` : `|${s}\\rangle`)
  return (
    <div className="grid grid-cols-2 gap-3">
      {[
        { title: "+1 eigenspace", list: PLUS_A, tone: "text-cyan" },
        { title: "−1 eigenspace", list: MINUS_A, tone: "text-rose" },
      ].map((g) => (
        <div key={g.title} className="rounded-xl border border-border bg-card/60 p-3">
          <p className={`mb-2 text-xs font-semibold uppercase tracking-wider ${g.tone}`}>{g.title}</p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
            {g.list.map((s) => (
              <Tex key={s}>{cell(s)}</Tex>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export const stabilizerLecture: Lecture = {
  id: "qec3",
  tag: "SF",
  title: "The stabilizer formalism",
  subtitle: "One language for the repetition code, the surface code and beyond: commuting Pauli checks and how to measure them.",
  accent: "var(--amber)",
  group: "qec",
  wip: true,
  blocks: [
    "Stabilizers, stabilizer space & logical Paulis",
    "Pauli basis states & the Pauli twirl",
    "Measuring many-body observables with an ancilla",
    "Commuting Paulis & mutual eigenstates",
  ],
  slides: [
    {
      id: "intro",
      block: B1,
      title: "Stabilizer formalism",
      subtitle: "k logical qubits in n physical ones",
      content: (
        <div className="space-y-5">
          <Lead>
            The repetition code, surface code, Shor code, color code and many others all use the stabilizer formalism. We
            select <Tex>{"n-k"}</Tex> mutually commuting operators from the set of all <Tex>{"n"}</Tex>-qubit tensor
            products of Paulis.
          </Lead>
          <Formula>{"\\sigma_{a_1}^1\\,\\sigma_{a_2}^2\\,\\sigma_{a_3}^3 \\cdots \\sigma_{a_n}^n, \\qquad a_j \\in \\{0, x, y, z\\}, \\qquad \\sigma_0 = \\mathbb{1}"}</Formula>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Independent" tone="amber">
              <p className="text-sm text-muted-foreground">None can be expressed as a product of the others.</p>
            </Card>
            <Card title="Stabilizers" tone="violet">
              <p className="text-sm text-muted-foreground">
                These are our check operators <Tex>{"\\{S_j\\}"}</Tex>. As products of Paulis, they are observables with
                eigenvalues <Tex>{"\\pm1"}</Tex>.
              </p>
            </Card>
            <Card title="Syndrome" tone="cyan">
              <p className="text-sm text-muted-foreground">The results of measuring them are called the syndrome.</p>
            </Card>
          </div>
          <Formula>{"\\mathbb{P}_+^j = \\tfrac12\\big(\\mathbb{1} + S_j\\big), \\qquad \\mathbb{P}_-^j = \\tfrac12\\big(\\mathbb{1} - S_j\\big)"}</Formula>
        </div>
      ),
    },
    {
      id: "space",
      block: B1,
      title: "The stabilizer space",
      subtitle: "Where the logical qubits live",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <Formula>{"S_j|\\psi\\rangle = |\\psi\\rangle \\quad \\forall j"}</Formula>
              <Lead>
                The states in the <Tex>{"+1"}</Tex> eigenspace of every stabilizer span the <Term>stabilizer space</Term>.
                With <Tex>{"n-k"}</Tex> independent stabilizers on <Tex>{"n"}</Tex> qubits, each one halves the space:
              </Lead>
              <Formula>{"\\dim = \\frac{2^n}{2^{\\,n-k}} = 2^k"}</Formula>
            </div>
          }
          right={
            <div className="space-y-4">
              <Card title="Trivial syndrome" tone="cyan">
                <p className="text-sm text-muted-foreground">
                  Inside the stabilizer space, every stabilizer measurement gives <Tex>{"+1"}</Tex>.
                </p>
              </Card>
              <Card title="Non-trivial syndrome" tone="rose">
                <p className="text-sm text-muted-foreground">
                  If errors take the state out of the stabilizer space, some measurements give <Tex>{"-1"}</Tex>. This is
                  the trail the errors leave, from which we hope to work out how to correct them.
                </p>
              </Card>
              <Callout variant="note">
                The measurements extract no information about the logical state, only about the errors.
              </Callout>
            </div>
          }
        />
      ),
    },
    {
      id: "logical",
      block: B1,
      title: "Logical Pauli operators",
      subtitle: "Commute with the stabilizers, but aren't made of them",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <Lead>
                For <Tex>{"k=1"}</Tex> the stabilizer space is 2D. Choose any orthogonal pair of states in it as the logical{" "}
                <Tex>{"Z"}</Tex> basis <Tex>{"\\{|0\\rangle_L, |1\\rangle_L\\}"}</Tex>, and define everything else from them.
              </Lead>
              <Formula>{"|+\\rangle_L = \\tfrac{1}{\\sqrt2}\\big(|0\\rangle_L + |1\\rangle_L\\big),\\ \\ldots"}</Formula>
              <Formula>{"Z_L|0\\rangle_L = |0\\rangle_L,\\ \\ Z_L|1\\rangle_L = -|1\\rangle_L,\\ \\ X_L|0\\rangle_L = |1\\rangle_L,\\ \\ X_L|1\\rangle_L = |0\\rangle_L"}</Formula>
            </div>
          }
          right={
            <div className="space-y-4">
              <Bullets
                items={[
                  "The bases are usually chosen so that the logical Paulis are also products of Paulis.",
                  "They commute with the stabilizers, since they keep the state inside the stabilizer space.",
                  "But they are independent of the stabilizers.",
                ]}
              />
              <Callout variant="warn">
                If errors manage to implement a logical Pauli, no trace is left in the syndrome: a logical Pauli error.
              </Callout>
              <Card title="Code distance d" tone="amber">
                <p className="text-sm text-muted-foreground">
                  The minimum number of qubits the noise must act on to implement a logical Pauli.
                </p>
              </Card>
            </div>
          }
        />
      ),
    },
    {
      id: "basis",
      block: B1,
      title: "Basis states for stabilizer codes",
      subtitle: "Label states by stabilizer and logical eigenvalues",
      content: (
        <div className="space-y-5">
          <Lead>
            A complete basis for <Tex>{"n"}</Tex> qubits needs <Tex>{"2^n"}</Tex> states. The product <Tex>{"Z"}</Tex>{" "}
            basis <Tex>{"|000\\ldots\\rangle, |001\\ldots\\rangle, \\ldots"}</Tex> uses the eigenstates of <Tex>{"n"}</Tex>{" "}
            commuting binary observables, the <Tex>{"\\sigma_z"}</Tex>. A more natural choice for stabilizer codes: the{" "}
            <Tex>{"n-k"}</Tex> stabilizers plus the <Tex>{"k"}</Tex> logical <Tex>{"Z"}</Tex>s.
          </Lead>
          <Formula>{"|s_1, s_2, \\ldots, s_{n-k}, z_1, \\ldots, z_k\\rangle, \\qquad S_j\\,|s_1, \\ldots, z_k\\rangle = s_j\\,|s_1, \\ldots, z_k\\rangle"}</Formula>
          <TwoCol
            left={
              <Card title="Stabilizer space" tone="cyan">
                <div className="py-1 text-center">
                  <Tex>{"\\big\\{\\,|{+1}, {+1}, \\ldots, {+1}, z_1, \\ldots, z_k\\rangle\\,\\big\\}"}</Tex>
                </div>
              </Card>
            }
            right={
              <Card title="Here" tone="default">
                <p className="text-sm text-muted-foreground">
                  <Tex>{"s_j, z_j \\in \\{+1,-1\\}"}</Tex> are the eigenvalues of <Tex>{"S_j"}</Tex> and{" "}
                  <Tex>{"Z_j"}</Tex>.
                </p>
              </Card>
            }
          />
        </div>
      ),
    },
    {
      id: "pauli-moves",
      block: B2,
      title: "Paulis move between basis states",
      subtitle: "Each label flips if and only if the Pauli anticommutes",
      content: (
        <TwoCol
          ratio="1fr 1.1fr"
          left={
            <div className="space-y-4">
              <Formula>{"\\Pi_{i_1 \\ldots i_n} = \\sigma_{i_1} \\otimes \\cdots \\otimes \\sigma_{i_n}, \\qquad i_j \\in \\{0, x, y, z\\}"}</Formula>
              <Formula>{"\\Pi\\,|s_1, \\ldots, s_{n-k}, z_1, \\ldots, z_k\\rangle = |s_1', \\ldots, s_{n-k}', z_1', \\ldots, z_k'\\rangle"}</Formula>
              <Bullets
                items={[
                  <span key="a">
                    <Tex>{"s_j' = s_j"}</Tex> if <Tex>{"\\Pi"}</Tex> commutes with <Tex>{"S_j"}</Tex>, otherwise{" "}
                    <Tex>{"s_j' = -s_j"}</Tex>.
                  </span>,
                  <span key="b">
                    <Tex>{"z_j' = z_j"}</Tex> if <Tex>{"\\Pi"}</Tex> commutes with <Tex>{"Z_j"}</Tex>, otherwise{" "}
                    <Tex>{"z_j' = -z_j"}</Tex>.
                  </span>,
                ]}
              />
              <p className="text-sm text-muted-foreground">
                Try it on the 3-qubit bit-flip repetition code: <Tex>{"n=3"}</Tex>, <Tex>{"k=1"}</Tex>.
              </p>
            </div>
          }
          right={<PauliBasisLab />}
        />
      ),
    },
    {
      id: "twirl",
      block: B2,
      title: "The Pauli twirl approximation",
      subtitle: "Syndrome measurement turns general errors into Pauli errors",
      content: (
        <div className="space-y-4">
          <Lead>
            A general Kraus operator creates superpositions of Pauli basis states, which we can write as a superposition of
            Paulis acting on the original state:
          </Lead>
          <Formula>{"E_m|\\psi\\rangle = \\sum_{s_1, \\ldots, z_k'} c^m_{s_1,\\ldots,z_k'}\\,|s_1, \\ldots, s_{n-k}, z_1', \\ldots, z_k'\\rangle = \\sum_{i_1,\\ldots,i_n} d^m_{i_1\\ldots i_n}\\,\\Pi_{i_1\\ldots i_n}|\\psi\\rangle"}</Formula>
          <p className="text-base leading-relaxed text-foreground/90">
            The syndrome measurement measures the <Tex>{"\\{S_j\\}"}</Tex>, so it measures in this basis and (mostly)
            destroys that superposition. The effects of
          </p>
          <Formula>{"E_m|\\psi\\rangle\\langle\\psi|E_m^\\dagger = \\sum_{i}\\sum_{j} d^m_{i}\\,d^{m*}_{j}\\,\\Pi_{i}|\\psi\\rangle\\langle\\psi|\\Pi_{j} \\quad\\text{are much the same as}\\quad \\sum_{i} \\big|d^m_{i}\\big|^2\\,\\Pi_{i}|\\psi\\rangle\\langle\\psi|\\Pi_{i}"}</Formula>
          <p className="text-xs text-muted-foreground">
            Here <Tex>{"i"}</Tex> and <Tex>{"j"}</Tex> are shorthand for the multi-indices{" "}
            <Tex>{"i_1\\ldots i_n"}</Tex> and <Tex>{"j_1\\ldots j_n"}</Tex>.
          </p>
        </div>
      ),
    },
    {
      id: "twirl-result",
      block: B2,
      title: "Only Pauli errors to worry about",
      content: (
        <div className="space-y-5">
          <Lead>
            So any Kraus operator that is not a product of Paulis can be replaced, to good approximation, by a set that are:
          </Lead>
          <Formula>{"E_m \\;\\to\\; \\big\\{\\,d^m_{i_1\\ldots i_n}\\,\\Pi_{i_1\\ldots i_n}\\,\\big\\}"}</Formula>
          <Lead>
            Combined with our earlier assumption of independent environments, we only need single-qubit Kraus operators of the
            form
          </Lead>
          <Formula>{"E_0 = \\sqrt{p_0}\\,\\mathbb{1}, \\quad E_x = \\sqrt{p_x}\\,\\sigma_x, \\quad E_y = \\sqrt{p_y}\\,\\sigma_y, \\quad E_z = \\sqrt{p_z}\\,\\sigma_z"}</Formula>
          <Callout>
            This is why it&apos;s enough to design codes against bit flips, phase flips and their product.
          </Callout>
        </div>
      ),
    },
    {
      id: "many-body",
      block: B3,
      title: "Measuring a many-body observable",
      subtitle: "Four Zs around a point",
      content: (
        <TwoCol
          ratio="1fr 1.1fr"
          left={
            <div className="space-y-4">
              <Formula>{"A = \\sigma_z^1\\,\\sigma_z^2\\,\\sigma_z^3\\,\\sigma_z^4"}</Formula>
              <Lead>
                <Tex>{"A"}</Tex> has eigenvalue <Tex>{"+1"}</Tex> for an even number of <Tex>{"|1\\rangle"}</Tex>s and{" "}
                <Tex>{"-1"}</Tex> for an odd number.
              </Lead>
              <p className="text-base leading-relaxed text-foreground/90">
                If we only want <Tex>{"\\pm1"}</Tex> and don&apos;t care about the state afterwards, we can measure every
                qubit in the <Tex>{"Z"}</Tex> basis and see which group the result belongs to.
              </p>
            </div>
          }
          right={<EigenTable />}
        />
      ),
    },
    {
      id: "naive",
      block: B3,
      title: "Single-qubit measurements learn too much",
      subtitle: "Different projectors, different post-measurement states",
      content: (
        <div className="space-y-4">
          <Formula>{"\\Big\\{\\tfrac{\\mathbb{1}+j\\sigma_z^1}{2}\\,\\tfrac{\\mathbb{1}+k\\sigma_z^2}{2}\\,\\tfrac{\\mathbb{1}+l\\sigma_z^3}{2}\\,\\tfrac{\\mathbb{1}+m\\sigma_z^4}{2}\\Big\\}_{j,k,l,m=\\pm1} \\;\\neq\\; \\Big\\{\\tfrac{\\mathbb{1}\\pm A}{2}\\Big\\}"}</Formula>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Four single-qubit projectors" tone="rose">
              <div className="py-1 text-center text-sm">
                <Tex>{"\\mathbb{P}_{++++}\\big(\\alpha|0000\\rangle + \\beta|0101\\rangle + \\gamma|0011\\rangle\\big) = \\alpha|0000\\rangle"}</Tex>
              </div>
            </Card>
            <Card title="The projector for A = +1" tone="cyan">
              <div className="py-1 text-center text-sm">
                <Tex>{"\\tfrac{\\mathbb{1}+A}{2}\\big(\\alpha|0000\\rangle + \\beta|0101\\rangle + \\gamma|0011\\rangle\\big) = \\alpha|0000\\rangle + \\beta|0101\\rangle + \\gamma|0011\\rangle"}</Tex>
              </div>
            </Card>
          </div>
          <Callout variant="warn">
            Measuring every qubit destroys superpositions within an eigenspace, and with them the logical qubit. How do we
            measure in a way that leaves them intact?
          </Callout>
        </div>
      ),
    },
    {
      id: "ancilla",
      block: B3,
      title: "Measuring with an ancilla",
      subtitle: "Count the |1⟩s modulo 2, and nothing else",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <Bullets
                items={[
                  <span key="a">
                    The ancilla <Tex>{"a"}</Tex>, sitting in the middle of the four qubits, starts in <Tex>{"|0\\rangle"}</Tex>.
                  </span>,
                  <span key="b">
                    Apply <Tex>{"\\Lambda^x_{1,a}\\Lambda^x_{2,a}\\Lambda^x_{3,a}\\Lambda^x_{4,a}"}</Tex>, CNOTs with each
                    qubit as control and <Tex>{"a"}</Tex> as target.
                  </span>,
                  <span key="c">
                    Measure <Tex>{"a"}</Tex> in the <Tex>{"Z"}</Tex> basis: <Tex>{"|0\\rangle"}</Tex> means{" "}
                    <Tex>{"A=+1"}</Tex>, <Tex>{"|1\\rangle"}</Tex> means <Tex>{"A=-1"}</Tex>.
                  </span>,
                ]}
              />
              <Formula>{"\\Lambda^x_{c,t} = |0\\rangle\\langle0|\\otimes\\mathbb{1} + |1\\rangle\\langle1|\\otimes\\sigma_x"}</Formula>
              <Callout variant="note">
                Each <Tex>{"|1\\rangle"}</Tex> applies one <Tex>{"\\sigma_x"}</Tex> to the ancilla. Two applications give the
                identity, so only the parity survives.
              </Callout>
            </div>
          }
          right={<StabilizerCircuit type="z" />}
        />
      ),
    },
    {
      id: "examples",
      block: B3,
      title: "Does this preserve superpositions?",
      subtitle: "Examples 1–4 from the notes, or build your own",
      content: (
        <TwoCol
          ratio="1fr 1.35fr"
          left={
            <div className="space-y-4">
              <Formula>{"|\\psi\\rangle = \\underbrace{\\alpha|0000\\rangle + \\beta|1111\\rangle}_{+1} + \\underbrace{\\gamma|0001\\rangle + \\delta|1000\\rangle}_{-1}"}</Formula>
              <p className="text-base leading-relaxed text-foreground/90">
                Outcome <Tex>{"|0\\rangle"}</Tex> occurs with probability <Tex>{"|\\alpha|^2 + |\\beta|^2"}</Tex> and leaves
              </p>
              <Formula>{"\\frac{\\alpha|0000\\rangle + \\beta|1111\\rangle}{\\sqrt{|\\alpha|^2 + |\\beta|^2}}"}</Formula>
              <p className="text-base leading-relaxed text-foreground/90">
                Outcome <Tex>{"|1\\rangle"}</Tex> occurs with probability <Tex>{"|\\gamma|^2 + |\\delta|^2"}</Tex> and leaves
              </p>
              <Formula>{"\\frac{\\gamma|0001\\rangle + \\delta|1000\\rangle}{\\sqrt{|\\gamma|^2 + |\\delta|^2}}"}</Formula>
              <Callout>Superpositions are not disturbed: this is truly a measurement of A.</Callout>
            </div>
          }
          right={<AncillaMeasureLab />}
        />
      ),
    },
    {
      id: "btype",
      block: B3,
      title: "B-type stabilizers",
      subtitle: "Same trick in the X basis",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <Formula>{"B = \\sigma_x^1\\,\\sigma_x^2\\,\\sigma_x^3\\,\\sigma_x^4"}</Formula>
              <EigenTable x />
            </div>
          }
          right={
            <div className="space-y-4">
              <Lead>
                Now the ancilla starts in <Tex>{"|+\\rangle"}</Tex>, and the CNOTs have the ancilla as control and the others
                as targets.
              </Lead>
              <Formula>{"\\Lambda^x_{c,t} = \\tfrac12\\big(\\mathbb{1} + \\sigma_z^c + \\sigma_x^t - \\sigma_z^c\\sigma_x^t\\big) = \\mathbb{1}\\otimes|{+}\\rangle\\langle{+}| + \\sigma_z\\otimes|{-}\\rangle\\langle{-}|"}</Formula>
              <Callout variant="note">
                &ldquo;Control&rdquo; and &ldquo;target&rdquo; are arbitrary labels: read this way, the CNOT applies{" "}
                <Tex>{"\\sigma_z"}</Tex> to the &ldquo;control&rdquo; depending on the <Tex>{"X"}</Tex> basis state of the
                &ldquo;target&rdquo;.
              </Callout>
              <p className="text-sm leading-relaxed text-muted-foreground">
                An even or odd number of <Tex>{"\\sigma_z"}</Tex>s hits the ancilla, leaving it in <Tex>{"|+\\rangle"}</Tex>{" "}
                or <Tex>{"|-\\rangle"}</Tex>. Switch the lab on the previous slide to <span className="font-mono">B</span> to
                see it.
              </p>
              <StabilizerCircuit type="x" />
            </div>
          }
        />
      ),
    },
    {
      id: "commute",
      block: B4,
      title: "When do Paulis commute?",
      subtitle: "Anticommute on the same qubit, commute on different ones",
      content: (
        <div className="space-y-4">
          <TwoCol
            left={
              <Formula>{"\\sigma_x\\sigma_z = \\begin{pmatrix}0&-1\\\\1&0\\end{pmatrix} = -\\begin{pmatrix}0&1\\\\-1&0\\end{pmatrix} = -\\sigma_z\\sigma_x"}</Formula>
            }
            right={
              <Formula>{"\\sigma_x^1\\sigma_z^2 = \\begin{pmatrix}0&0&1&0\\\\0&0&0&-1\\\\1&0&0&0\\\\0&-1&0&0\\end{pmatrix} = \\sigma_z^2\\sigma_x^1"}</Formula>
            }
          />
          <p className="text-center text-sm text-muted-foreground">
            with <Tex>{"\\sigma_x^1 = \\sigma_x\\otimes\\mathbb{1}"}</Tex> and{" "}
            <Tex>{"\\sigma_z^2 = \\mathbb{1}\\otimes\\sigma_z"}</Tex>
          </p>
          <Formula>{"\\sigma_x^i\\sigma_x^j\\,\\sigma_z^i\\sigma_z^j = \\sigma_x^i\\sigma_z^i\\,\\sigma_x^j\\sigma_z^j = \\big(-\\sigma_z^i\\sigma_x^i\\big)\\big(-\\sigma_z^j\\sigma_x^j\\big) = \\sigma_z^i\\sigma_z^j\\,\\sigma_x^i\\sigma_x^j"}</Formula>
          <Callout>Two anticommutes make a commute!</Callout>
        </div>
      ),
    },
    {
      id: "commute-lab",
      block: B4,
      title: "Counting the minus signs",
      subtitle: "The rule behind every stabilizer code",
      content: (
        <TwoCol
          ratio="1fr 1.2fr"
          left={
            <div className="space-y-4">
              <Lead>
                Two Pauli products commute when they anticommute on an even number of qubits, and anticommute when it&apos;s
                odd.
              </Lead>
              <Bullets
                items={[
                  <span key="a">
                    <Tex>{"XXXX"}</Tex> and <Tex>{"ZZZZ"}</Tex> on the same four qubits: four clashes, so they commute.
                  </span>,
                  "Surface code vertices and plaquettes share two qubits, so they commute.",
                  "A single-qubit error that clashes with a stabilizer flips its syndrome bit.",
                ]}
              />
            </div>
          }
          right={<PauliCommuteLab />}
        />
      ),
    },
    {
      id: "mutual",
      block: B4,
      title: "Mutual eigenstates",
      subtitle: "Commuting operators share an eigenbasis",
      content: (
        <TwoCol
          left={
            <div className="space-y-4">
              <Formula>{"[M,N] = 0 \\;\\Rightarrow\\; M = \\sum_m m\\,|m\\rangle\\langle m|, \\quad N = \\sum_m n_m\\,|m\\rangle\\langle m|"}</Formula>
              <Lead>
                So <Tex>{"\\sigma_x^i\\sigma_x^j"}</Tex> and <Tex>{"\\sigma_z^i\\sigma_z^j"}</Tex> have a common eigenbasis.
                Since the single-qubit operators don&apos;t commute, these states can&apos;t be product states. They must
                be entangled.
              </Lead>
              <Formula>{"\\tfrac{1}{\\sqrt2}\\big(|00\\rangle + |11\\rangle\\big) = \\tfrac{1}{\\sqrt2}\\big(|{+}{+}\\rangle + |{-}{-}\\rangle\\big) = |\\Phi^+\\rangle"}</Formula>
            </div>
          }
          right={
            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-center">
                <thead className="bg-secondary/50 text-sm text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">State</th>
                    <th className="px-3 py-2 font-medium">
                      <Tex>{"\\sigma_z^i\\sigma_z^j"}</Tex>
                    </th>
                    <th className="px-3 py-2 font-medium">
                      <Tex>{"\\sigma_x^i\\sigma_x^j"}</Tex>
                    </th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {[
                    ["\\Phi^+", "+1", "+1"],
                    ["\\Phi^-", "+1", "-1"],
                    ["\\Psi^+", "-1", "+1"],
                    ["\\Psi^-", "-1", "-1"],
                  ].map(([s, z, x]) => (
                    <tr key={s} className="border-t border-border">
                      <td className="px-3 py-2.5">
                        <Tex>{`|${s}\\rangle`}</Tex>
                      </td>
                      <td className={z === "+1" ? "text-cyan" : "text-rose"}>{z}</td>
                      <td className={x === "+1" ? "text-cyan" : "text-rose"}>{x}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
                <Tex>{"+1"}</Tex> of <Tex>{"\\sigma_x\\sigma_x"}</Tex>: <Tex>{"|{+}{+}\\rangle, |{-}{-}\\rangle"}</Tex>.{" "}
                <Tex>{"+1"}</Tex> of <Tex>{"\\sigma_z\\sigma_z"}</Tex>: <Tex>{"|00\\rangle, |11\\rangle"}</Tex>.
              </p>
            </div>
          }
        />
      ),
    },
    {
      id: "projectors",
      block: B4,
      title: "Constructing mutual eigenstates with projectors",
      subtitle: "Start in an eigenstate of one, project onto an eigenspace of the other",
      content: (
        <TwoCol
          ratio="1fr 1.2fr"
          left={
            <div className="space-y-3">
              <Formula>{"\\mathbb{P}_x^+ = \\tfrac{\\mathbb{1} + \\sigma_x^i\\sigma_x^j}{2} = |{+}{+}\\rangle\\langle{+}{+}| + |{-}{-}\\rangle\\langle{-}{-}|"}</Formula>
              <Formula>{"|\\lambda^{++}\\rangle = \\mathbb{P}_x^+|00\\rangle"}</Formula>
              <p className="text-sm leading-relaxed text-foreground/90">
                <Tex>{"\\sigma_z^i\\sigma_z^j"}</Tex> commutes with <Tex>{"\\mathbb{P}_x^+"}</Tex>, so the{" "}
                <Tex>{"+1"}</Tex> from <Tex>{"|00\\rangle"}</Tex> carries through. And since{" "}
                <Tex>{"(\\sigma_x^i\\sigma_x^j)^2 = \\mathbb{1}"}</Tex>:
              </p>
              <Formula>{"\\sigma_x^i\\sigma_x^j\\,\\mathbb{P}_x^+ = \\tfrac12\\big(\\sigma_x^i\\sigma_x^j + \\mathbb{1}\\big) = \\mathbb{P}_x^+"}</Formula>
              <Callout variant="note">
                <Tex>{"\\mathbb{P}_x^+|00\\rangle"}</Tex>, <Tex>{"\\mathbb{P}_x^+|11\\rangle"}</Tex>,{" "}
                <Tex>{"\\mathbb{P}_z^+|{+}{+}\\rangle"}</Tex> and <Tex>{"\\mathbb{P}_z^+|{-}{-}\\rangle"}</Tex> all give{" "}
                <Tex>{"\\tfrac12(|00\\rangle + |11\\rangle)"}</Tex>. That&apos;s only guaranteed because the joint
                eigenspace is 1D.
              </Callout>
            </div>
          }
          right={<ProjectorLab />}
        />
      ),
    },
    {
      id: "summary",
      block: B4,
      title: "Summary",
      content: (
        <div className="grid gap-4 md:grid-cols-2">
          <Card title="Define" tone="amber">
            <p className="text-sm text-muted-foreground">
              <Tex>{"n-k"}</Tex> independent, commuting Pauli products. Their joint <Tex>{"+1"}</Tex> eigenspace is{" "}
              <Tex>{"2^k"}</Tex>-dimensional and holds the logical qubits.
            </p>
          </Card>
          <Card title="Detect" tone="rose">
            <p className="text-sm text-muted-foreground">
              Errors that anticommute with a stabilizer flip its outcome. Logical Paulis commute with all of them: the
              smallest one sets the distance <Tex>{"d"}</Tex>.
            </p>
          </Card>
          <Card title="Simplify" tone="violet">
            <p className="text-sm text-muted-foreground">
              Syndrome measurement twirls general noise into Pauli errors, so single-qubit <Tex>{"\\sigma_x"}</Tex>,{" "}
              <Tex>{"\\sigma_y"}</Tex>, <Tex>{"\\sigma_z"}</Tex> errors are all we need to handle.
            </p>
          </Card>
          <Card title="Measure" tone="cyan">
            <p className="text-sm text-muted-foreground">
              An ancilla and CNOTs extract one parity bit without disturbing superpositions within an eigenspace.
            </p>
          </Card>
        </div>
      ),
    },
  ],
}
