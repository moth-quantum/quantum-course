"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex, TexBlock } from "../primitives"
import { OperatorClassifier } from "@/components/lecture/operator-classifier"
import { CompletenessLab } from "@/components/lecture/completeness-lab"
import { CauchySchwarzLab } from "@/components/lecture/cauchy-schwarz-lab"
import { OperatorFunctionLab } from "@/components/lecture/operator-function-lab"
import { TraceLab } from "@/components/lecture/trace-lab"
import { TensorLab } from "@/components/lecture/tensor-lab"
import { RegisterLab } from "@/components/lecture/register-lab"

const B0 = "Block I · Diagonal form & completeness"
const B1 = "Block II · Special operators"
const B2 = "Block III · Functions & trace"
const B3 = "Block IV · Many qubits"

export const linalg2Lecture: Lecture = {
  id: "la2",
  tag: "LA2",
  title: "Linear Algebra II",
  subtitle: "Hermitian & unitary operators, the spectral theorem, functions, trace, and tensor products.",
  accent: "var(--emerald)",
  wip: true,
  blocks: [
    "Diagonal representation, completeness & Cauchy–Schwarz",
    "Hermitian, unitary & the spectral theorem",
    "Functions of operators, evolution & the trace",
    "Tensor products, entanglement & registers",
  ],
  slides: [
    {
      id: "diagonal",
      block: B0,
      title: "The diagonal representation",
      subtitle: "A list of eigenvalues on an orthonormal basis",
      content: (
        <>
          <Lead>
            Diagonalising is arguably the most important move in linear algebra. The values that end up on the
            diagonal, the <Term>eigenvalues</Term>, are usually the physically meaningful ones: energies and other
            properties of a system. For an orthonormal eigenbasis <Tex>{"\\{|v_i\\rangle\\}"}</Tex>,
          </Lead>
          <Formula>{"O=\\sum_i \\lambda_i\\,|v_i\\rangle\\langle v_i|"}</Formula>
          <TwoCol
            left={
              <Card title="Applying O is cheap" tone="emerald">
                <p className="text-sm leading-relaxed text-foreground/85">
                  Instead of a full matrix–vector product,{" "}
                  <Tex>{"O|\\psi\\rangle=\\sum_i \\lambda_i\\,\\langle v_i|\\psi\\rangle\\,|v_i\\rangle"}</Tex>. Each
                  overlap <Tex>{"\\langle v_i|\\psi\\rangle"}</Tex> is just a scalar, and if structure tells you some
                  terms vanish, you never compute them.
                </p>
              </Card>
            }
            right={
              <Card title="Functions act on the λ" tone="cyan">
                <p className="text-sm leading-relaxed text-foreground/85">
                  Logs, exponentials and powers of a matrix become functions of the coefficients in the same basis:{" "}
                  <Tex>{"\\log O=\\sum_i \\log\\lambda_i\\,|v_i\\rangle\\langle v_i|"}</Tex>. We return to this in
                  Block III.
                </p>
              </Card>
            }
          />
          <Callout variant="note" label="Notation">
            <Tex>{"O^2"}</Tex> can mean <Tex>{"O"}</Tex> applied twice or, in some texts, the eigenvalues squared
            element-wise. For a diagonal representation the two agree, but authors usually say which they mean.
          </Callout>
        </>
      ),
    },
    {
      id: "x-eigenbasis",
      block: B0,
      title: "Example: diagonalising X",
      subtitle: "The plus and minus states are its eigenvectors",
      content: (
        <>
          <Lead>
            The four <Term>Pauli matrices</Term> are the basic single-qubit operations. <Tex>{"X"}</Tex> is the
            quantum NOT gate; written in the qubit basis:
          </Lead>
          <Formula>{"I=\\begin{pmatrix}1&0\\\\0&1\\end{pmatrix},\\; X=\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix},\\; Y=\\begin{pmatrix}0&-i\\\\ i&0\\end{pmatrix},\\; Z=\\begin{pmatrix}1&0\\\\0&-1\\end{pmatrix}"}</Formula>
          <TwoCol
            left={
              <Card title="X on |+⟩" tone="emerald">
                <p className="text-sm leading-relaxed text-foreground/85">
                  <Tex>{"X\\tfrac1{\\sqrt2}(|0\\rangle+|1\\rangle)=\\tfrac1{\\sqrt2}(|1\\rangle+|0\\rangle)"}</Tex>. The
                  terms swap places, but a sum doesn&apos;t care, so <Tex>{"X|+\\rangle=+|+\\rangle"}</Tex>.
                </p>
              </Card>
            }
            right={
              <Card title="X on |−⟩" tone="cyan">
                <p className="text-sm leading-relaxed text-foreground/85">
                  The same swap, but the minus sign between the terms now flips the overall sign:{" "}
                  <Tex>{"X|-\\rangle=-|-\\rangle"}</Tex>. That is where the eigenvalue <Tex>{"-1"}</Tex> comes from.
                </p>
              </Card>
            }
          />
          <Formula>{"X=(+1)\\,|+\\rangle\\langle+|+(-1)\\,|-\\rangle\\langle-|"}</Formula>
          <Callout variant="idea">
            That is the whole recipe: find the eigenvectors, read off the eigenvalues (not always <Tex>{"\\pm1"}</Tex>),
            and write out the sum. Try checking <Tex>{"X|-\\rangle=-|-\\rangle"}</Tex> by hand.
          </Callout>
        </>
      ),
    },
    {
      id: "completeness",
      block: B0,
      title: "The completeness relation",
      subtitle: "Every orthonormal basis resolves the identity",
      content: (
        <>
          <Lead>
            Drop the coefficients from a diagonal representation. Each <Tex>{"|v_i\\rangle\\langle v_i|"}</Tex> is a
            matrix with a single 1 on the diagonal, so summing over the whole basis gives the{" "}
            <Term>identity</Term>:
          </Lead>
          <Formula>{"\\sum_i |v_i\\rangle\\langle v_i|=I"}</Formula>
          <TwoCol
            left={
              <Card title="Proof on a basis vector" tone="emerald">
                <p className="text-sm leading-relaxed text-foreground/85">
                  <Tex>{"\\sum_i |v_i\\rangle\\langle v_i|v_j\\rangle=\\sum_i \\delta_{ij}|v_i\\rangle=|v_j\\rangle"}</Tex>.
                  Any other vector is a linear combination of basis vectors, so by linearity it holds for every
                  vector.
                </p>
              </Card>
            }
            right={
              <Card title="Put the λ back" tone="cyan">
                <p className="text-sm leading-relaxed text-foreground/85">
                  <Tex>{"(\\lambda_0|0\\rangle\\langle0|+\\lambda_1|1\\rangle\\langle1|)(a|0\\rangle+b|1\\rangle)=\\lambda_0 a|0\\rangle+\\lambda_1 b|1\\rangle"}</Tex>.
                  A general operator keeps, rescales or kills each component: it stretches and rotates.
                </p>
              </Card>
            }
          />
          <CompletenessLab />
        </>
      ),
    },
    {
      id: "change-of-basis",
      block: B0,
      title: "Inserting the identity",
      subtitle: "Change of basis for states and operators",
      content: (
        <>
          <Lead>
            Any state is secretly multiplied by as many identities as you like, and each can be written in{" "}
            <em>any</em> orthonormal basis of the right dimension. Inserting one re-expresses <Tex>{"|\\psi\\rangle"}</Tex>{" "}
            in that basis:
          </Lead>
          <Formula>{"|\\psi\\rangle=\\sum_i |v_i\\rangle\\langle v_i|\\psi\\rangle=\\sum_i \\psi_i\\,|v_i\\rangle"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            Sandwich an operator between two identities and it changes basis too. Each{" "}
            <Tex>{"\\langle v_i|A|w_j\\rangle"}</Tex> is just a number:
          </p>
          <Formula>{"A=\\sum_{i,j}|v_i\\rangle\\langle v_i|A|w_j\\rangle\\langle w_j|=\\sum_{i,j}\\hat a_{ij}\\,|v_i\\rangle\\langle w_j|"}</Formula>
          <Bullets
            marker="var(--emerald)"
            items={[
              <>On hardware we usually rewrite every operator in the <Term>qubit basis</Term>, the one the machine natively speaks.</>,
              <>You may not know a prepared state classically (it is generally not efficiently computable), but you know the operator, so you rewrite the state in that operator&apos;s basis.</>,
              <>Think of matrices as Lego pieces: inserting identities is what lets the edges join, as in tensor networks. Mapping fermionic operators onto qubits (e.g. Jordan–Wigner) is the same move.</>,
            ]}
          />
          <Callout variant="idea">
            A lot of quantum-algorithm design comes down to writing the identity in a clever way.
          </Callout>
        </>
      ),
    },
    {
      id: "cauchyschwarz",
      block: B0,
      title: "The Cauchy–Schwarz inequality",
      subtitle: "The overlap is bounded by the lengths",
      content: (
        <>
          <Lead>
            The rules of the inner product alone bound how large an overlap can be:
          </Lead>
          <Formula>{"|\\langle v|w\\rangle|\\le\\sqrt{\\langle v|v\\rangle\\,\\langle w|w\\rangle}"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            For normalised vectors the right-hand side is 1, reached exactly when <Tex>{"v"}</Tex> and{" "}
            <Tex>{"w"}</Tex> are the same state (up to a phase). Written out in components it constrains products of
            coefficients, which is what makes it useful in proofs.
          </p>
          <CauchySchwarzLab />
          <Callout variant="cs" label="Summary">
            In quantum computation this is why <Tex>{"|\\langle v|\\psi\\rangle|^2\\le1"}</Tex> for unit vectors, and
            why the Born rule returns probabilities. The quantity <Tex>{"|\\langle v|\\psi\\rangle|"}</Tex> is the{" "}
            <Term>overlap</Term> or <Term>fidelity</Term> of the two states.
          </Callout>
        </>
      ),
    },
    {
      id: "adjoint",
      block: B1,
      title: "The adjoint",
      subtitle: "Conjugate-transpose, and the operators that respect it",
      content: (
        <>
          <Lead>
            For any linear operator <Tex>{"A"}</Tex> there exists a unique <Term>adjoint</Term> <Tex>{"A^\\dagger"}</Tex>,
            whose matrix representation is the transpose-conjugate, defined by how it moves across an inner product:
          </Lead>
          <Formula>{"\\langle v\\,|\\,A\\,w\\rangle=\\langle A^\\dagger v\\,|\\,w\\rangle"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            Two families of operators are defined by their relationship to the adjoint, and between them they describe
            essentially all of quantum mechanics.
          </p>
          <TwoCol
            left={
              <Card title="Hermitian · A = A†" tone="emerald">
                <p className="text-sm text-foreground/85">Real eigenvalues. These are <Term>observables</Term> — the eigenvalues are the possible measurement results.</p>
              </Card>
            }
            right={
              <Card title="Unitary · U†U = UU† = I" tone="cyan">
                <p className="text-sm text-foreground/85">Eigenvalues of unit modulus. These are <Term>gates</Term> — they preserve the inner product and norm, and every one has an inverse <Tex>{"U^\\dagger"}</Tex>, so quantum computation is reversible.</p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "spectral",
      block: B1,
      title: "The spectral theorem",
      subtitle: "Normal operators are diagonal in some orthonormal basis",
      content: (
        <>
          <Lead>
            Which operators have the diagonal representation of Block I? Exactly the normal ones: an operator is{" "}
            <Term>diagonalizable in an orthonormal basis if and only if it is normal</Term>{" "}
            (<Tex>{"A^\\dagger A=AA^\\dagger"}</Tex>), and both Hermitian and unitary operators are normal:
          </Lead>
          <Formula>{"A=\\sum_k \\lambda_k\\,|v_k\\rangle\\langle v_k|,\\qquad \\langle v_j|v_k\\rangle=\\delta_{jk}"}</Formula>
          <OperatorClassifier />
          <Callout variant="idea">
            Read it as a recipe: to apply <Tex>{"A"}</Tex> to a state, decompose the state into eigenvectors, multiply
            each piece by its eigenvalue, and add up. This one decomposition powers measurement (the{" "}
            <Tex>{"|v_k\\rangle\\langle v_k|"}</Tex> are the outcome projectors) and — next — functions of operators.
          </Callout>
        </>
      ),
    },
    {
      id: "projectors",
      block: B1,
      title: "Projectors and positive operators",
      subtitle: "The operators behind measurement",
      content: (
        <>
          <Lead>
            A <Term>projector</Term> is a Hermitian operator with <Tex>{"P^2=P"}</Tex>. Its eigenvalues are only{" "}
            <Tex>{"0"}</Tex> and <Tex>{"1"}</Tex>, and it keeps the part of a state lying in a subspace:
          </Lead>
          <Formula>{"P=\\sum_{k\\in S}|v_k\\rangle\\langle v_k|,\\qquad P^\\dagger=P,\\qquad P^2=P"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            Example: <Tex>{"|0\\rangle\\langle0|=\\tfrac12(I+Z)"}</Tex> projects onto <Tex>{"|0\\rangle"}</Tex>, and the
            projectors for a full orthonormal basis sum to the identity. An operator is{" "}
            <Term>positive</Term> (<Tex>{"A\\ge0"}</Tex>) if <Tex>{"\\langle\\psi|A|\\psi\\rangle\\ge0"}</Tex> for
            every <Tex>{"|\\psi\\rangle"}</Tex>, which for a Hermitian operator means all eigenvalues are non-negative.
          </p>
          <Callout variant="idea">
            Projectors are positive, and <Tex>{"p=\\langle\\psi|P|\\psi\\rangle"}</Tex> is the probability of landing in
            their subspace. Density matrices are also positive operators, ones with trace 1.
          </Callout>
        </>
      ),
    },
    {
      id: "pauli",
      block: B1,
      title: "The Pauli operators",
      subtitle: "A basis for every 2×2 matrix",
      content: (
        <>
          <Lead>
            The Pauli matrices are unitary and Hermitian, so their eigenvalues are <Tex>{"\\pm1"}</Tex> — observable
            and gate at once. Together with the identity they form a basis for the space of all{" "}
            <Tex>{"2\\times2"}</Tex> matrices, so any qubit operator is a linear combination of them.
          </Lead>
          <Formula>{"X=\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix},\\;\\; Y=\\begin{pmatrix}0&-i\\\\ i&0\\end{pmatrix},\\;\\; Z=\\begin{pmatrix}1&0\\\\0&-1\\end{pmatrix}"}</Formula>
          <Bullets
            marker="var(--emerald)"
            items={[
              <>Each squares to the identity: <Tex>{"X^2=Y^2=Z^2=I"}</Tex>, so eigenvalues are <Tex>{"\\pm1"}</Tex>.</>,
              <>They anticommute and satisfy <Tex>{"XY=iZ"}</Tex> and cyclic permutations.</>,
              <>Any qubit operator is <Tex>{"A=c_0 I+c_1 X+c_2 Y+c_3 Z"}</Tex> with <Tex>{"c_j=\\tfrac12\\operatorname{tr}(\\sigma_j A)"}</Tex>; it is Hermitian exactly when all four <Tex>{"c_j"}</Tex> are real.</>,
            ]}
          />
        </>
      ),
    },
    {
      id: "functions",
      block: B2,
      title: "Functions of operators",
      subtitle: "Apply the function to the eigenvalues",
      content: (
        <>
          <Lead>
            As promised in Block I: once diagonalised, any function of an operator is defined by applying it to each
            eigenvalue while keeping the eigenvectors fixed:
          </Lead>
          <Formula>{"f(A)=\\sum_k f(\\lambda_k)\\,|v_k\\rangle\\langle v_k|"}</Formula>
          <OperatorFunctionLab />
        </>
      ),
    },
    {
      id: "evolution",
      block: B2,
      title: "Evolution is an exponential",
      subtitle: "From Hamiltonian to gate",
      content: (
        <>
          <TwoCol
            ratio="1.1fr 1fr"
            left={
              <>
                <Lead>
                  The Schrödinger equation makes time evolution the exponential of a Hermitian Hamiltonian — a
                  unitary:
                </Lead>
                <Formula>{"U(t)=e^{-iHt}=\\sum_k e^{-i\\lambda_k t}\\,|v_k\\rangle\\langle v_k|"}</Formula>
                <p className="text-sm text-muted-foreground">
                  Because <Tex>{"H"}</Tex> is Hermitian, the <Tex>{"\\lambda_k"}</Tex> are real, so each phase{" "}
                  <Tex>{"e^{-i\\lambda_k t}"}</Tex> has modulus one and <Tex>{"U"}</Tex> is unitary — automatically a
                  valid gate.
                </p>
              </>
            }
            right={
              <Card title="Single qubit" tone="cyan">
                <p className="text-sm leading-relaxed text-foreground/85">
                  For a Pauli, <Tex>{"e^{-i\\theta \\hat n\\cdot\\vec\\sigma}=\\cos\\theta\\,I-i\\sin\\theta\\,(\\hat n\\cdot\\vec\\sigma)"}</Tex>
                  — precisely a rotation of the Bloch sphere by <Tex>{"2\\theta"}</Tex> about the axis{" "}
                  <Tex>{"\\hat n"}</Tex>. The Rabi pulses of Lecture 1 are exactly these exponentials.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "trace",
      block: B2,
      title: "The trace & expectation values",
      subtitle: "The workhorse for averages and mixed states",
      content: (
        <>
          <Lead>
            The <Term>trace</Term> sums the diagonal, equals the sum of eigenvalues, is cyclic, and is
            basis-independent. It packages expectation values compactly:
          </Lead>
          <Formula>{"\\langle A\\rangle=\\langle\\psi|A|\\psi\\rangle=\\operatorname{tr}\\!\\big(A\\,|\\psi\\rangle\\langle\\psi|\\big)=\\operatorname{tr}(A\\rho)"}</Formula>
          <TraceLab />
          <Callout variant="idea">
            Writing the state as a density matrix <Tex>{"\\rho"}</Tex> and averages as <Tex>{"\\operatorname{tr}(A\\rho)"}</Tex>{" "}
            extends seamlessly to the <em>mixed</em> states produced by the decoherence of Lecture 1.
          </Callout>
        </>
      ),
    },
    {
      id: "tensor",
      block: B3,
      title: "Composite systems: the tensor product",
      subtitle: "How dimensions multiply",
      content: (
        <>
          <Lead>
            To combine systems you take the <Term>tensor (Kronecker) product</Term>. Two qubits live in{" "}
            <Tex>{"\\mathbb{C}^2\\otimes\\mathbb{C}^2\\cong\\mathbb{C}^4"}</Tex> with basis{" "}
            <Tex>{"\\{|00\\rangle,|01\\rangle,|10\\rangle,|11\\rangle\\}"}</Tex>.
          </Lead>
          <Formula>{"|a\\rangle\\otimes|b\\rangle=\\begin{pmatrix}a_0 b_0\\\\ a_0 b_1\\\\ a_1 b_0\\\\ a_1 b_1\\end{pmatrix}"}</Formula>
          <TensorLab />
          <Callout variant="note" label="Mixed-product property">
            Operators tensor too, and products interleave:{" "}
            <Tex>{"(A_1\\otimes B_1)(A_2\\otimes B_2)=(A_1A_2)\\otimes(B_1B_2)"}</Tex>. This is why a gate on qubit 1
            and a gate on qubit 2 act independently.
          </Callout>
        </>
      ),
    },
    {
      id: "entanglement",
      block: B3,
      title: "Entanglement",
      subtitle: "States that do not factor",
      content: (
        <>
          <Lead>
            Most two-qubit states <em>cannot</em> be written as <Tex>{"|a\\rangle\\otimes|b\\rangle"}</Tex>. Those that
            cannot are <Term>entangled</Term> — the whole is defined even when neither part is.
          </Lead>
          <Formula>{"|\\Phi^+\\rangle=\\tfrac1{\\sqrt2}\\big(|00\\rangle+|11\\rangle\\big)"}</Formula>
          <Bullets
            marker="var(--emerald)"
            items={[
              <>Measuring one qubit of a Bell pair instantly fixes the other&apos;s outcome — perfectly correlated.</>,
              <>Neither qubit has a state of its own; each is <em>maximally mixed</em> on its own.</>,
              <>
                Entanglement is the resource behind teleportation and dense coding, and it appears in the algorithms to
                come, but on its own it does not explain their speedups.
              </>,
            ]}
          />
          <Callout variant="cs">
            Try to factor the Bell state in the widget above — the solver reports it is impossible, which is precisely
            what &ldquo;entangled&rdquo; means operationally.
          </Callout>
        </>
      ),
    },
    {
      id: "registers",
      block: B3,
      title: "Registers & exponential dimension",
      subtitle: "The promise and the problem",
      content: (
        <>
          <Lead>
            An <Tex>{"n"}</Tex>-qubit register is <Tex>{"(\\mathbb{C}^2)^{\\otimes n}=\\mathbb{C}^{2^n}"}</Tex>. Each
            added qubit <em>doubles</em> the dimension of the state space.
          </Lead>
          <Formula>{"\\dim=2^n"}</Formula>
          <RegisterLab />
          <Callout variant="idea">
            50 qubits already exceed <Tex>{"10^{15}"}</Tex> amplitudes — impossible to store classically. That
            exponential space is the promise of quantum computing; the difficulty of controlling it without
            decoherence is the problem the rest of the course tackles.
          </Callout>
        </>
      ),
    },
    {
      id: "recap2",
      block: B3,
      title: "The complete dictionary",
      content: (
        <>
          <Lead>Everything a quantum computer does, in one table:</Lead>
          <div className="overflow-hidden rounded-xl border border-border">
            {[
              ["state", "\\text{unit vector }|\\psi\\rangle\\in\\mathbb{C}^{2^n}"],
              ["measurement", "\\text{projectors }|v_k\\rangle\\langle v_k|, \\; p_k=|\\langle v_k|\\psi\\rangle|^2"],
              ["observable", "\\text{Hermitian }A=\\sum_k \\lambda_k |v_k\\rangle\\langle v_k|"],
              ["gate / evolution", "\\text{unitary }U=e^{-iHt}"],
              ["expectation", "\\langle A\\rangle=\\operatorname{tr}(A\\rho)"],
              ["composite system", "\\text{tensor product }\\otimes, \\; \\dim=2^n"],
            ].map(([a, b], i) => (
              <div key={i} className="grid grid-cols-[160px_1fr] items-center gap-3 border-b border-border/50 px-4 py-2.5 text-sm last:border-b-0">
                <span className="text-foreground/85">{a}</span>
                <span className="font-mono text-muted-foreground"><Tex>{b as string}</Tex></span>
              </div>
            ))}
          </div>
          <Callout variant="idea">
            With this dictionary you can read any quantum circuit as linear algebra. Next, <Term>Matrices → Gates</Term>{" "}
            turns these operators into the concrete gates — Paulis, rotations, Cliffords, <Tex>{"U=e^{iH}"}</Tex> — and{" "}
            <Term>Gates → Circuits</Term> shows why a handful of them is <Term>universal</Term>. From there:
            Shor&apos;s algorithm and error correction.
          </Callout>
        </>
      ),
    },
  ],
}
