"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex, TexBlock } from "../primitives"
import { OperatorClassifier } from "@/components/lecture/operator-classifier"
import { BlochPlayground } from "@/components/lecture/bloch-playground"

const B1 = "Block I · Conjugates & Paulis"
const B2 = "Block II · Two languages for any matrix"
const B3 = "Block III · Unitary & Hermitian"
const B4 = "Block IV · Gate families"

export const matricesLecture: Lecture = {
  id: "mg",
  tag: "MG",
  title: "Matrices → Gates",
  subtitle: "A disjoint-seeming set of facts about the matrices that matter in quantum computing — and how they build every gate.",
  accent: "var(--amber)",
  wip: true,
  blocks: [
    "The Hermitian conjugate & the Paulis",
    "Any matrix as outer products or sums of Paulis",
    "Unitary & Hermitian operators, spectral form, U = e^{iH}",
    "Cliffords, rotations, and building any gate",
  ],
  slides: [
    {
      id: "cover",
      block: B1,
      title: "Fun with Matrices",
      subtitle: "The matrices behind quantum gates — and how they combine into algorithms",
      content: (
        <>
          <Lead>
            Welcome to the lecture I like to call <Term>&ldquo;Fun with Matrices.&rdquo;</Term> It is basically a
            disjoint-seeming set of facts about the kind of matrices that are important to us in quantum computing —
            facts we are going to use to analyse quantum gates and how they can be combined into quantum algorithms.
          </Lead>
          <TwoCol
            left={
              <Card title="Where this sits" tone="amber">
                <p className="text-sm text-foreground/85">
                  You already have the linear algebra: vectors, inner products, outer products, bases, and operators.
                  Here we put it to work on the matrices that <em>are</em> the gates.
                </p>
              </Card>
            }
            right={
              <Card title="Where it goes" tone="cyan">
                <p className="text-sm text-foreground/85">
                  By the end we can build any gate of the form{" "}
                  <Tex>{"e^{i\\theta/2\\,P_{n-1}\\otimes\\cdots\\otimes P_0}"}</Tex> — the seed of{" "}
                  <Term>universality</Term>, which comes next.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "dagger",
      block: B1,
      title: "The Hermitian conjugate",
      subtitle: "Transpose, then conjugate — in either order",
      content: (
        <>
          <Lead>
            Take an arbitrary two-by-two matrix. The <Term>Hermitian conjugate</Term> is defined in terms of two other
            operations.
          </Lead>
          <Formula>{"M=\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}"}</Formula>
          <TwoCol
            left={
              <Card title="Transpose" tone="violet">
                <p className="mb-2 text-sm text-foreground/85">
                  Flip along the diagonal: everything below goes above, everything above goes below, the diagonal stays.
                </p>
                <TexBlock>{"M^{T}=\\begin{pmatrix} a & c \\\\ b & d \\end{pmatrix}"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Complex conjugate" tone="rose">
                <p className="mb-2 text-sm text-foreground/85">Conjugate every element.</p>
                <TexBlock>{"M^{*}=\\begin{pmatrix} a^{*} & b^{*} \\\\ c^{*} & d^{*} \\end{pmatrix}"}</TexBlock>
              </Card>
            }
          />
          <p className="max-w-3xl text-muted-foreground">
            Do both — conjugate then transpose, or transpose then conjugate; you get the same thing — and you have the
            Hermitian conjugate, written with a dagger. You&apos;ll be hearing a lot more about it.
          </p>
          <Formula>{"M^{\\dagger}=(M^{*})^{T}=(M^{T})^{*}=\\begin{pmatrix} a^{*} & c^{*} \\\\ b^{*} & d^{*} \\end{pmatrix}"}</Formula>
        </>
      ),
    },
    {
      id: "paulis",
      block: B1,
      title: "The Paulis",
      subtitle: "The simplest — and arguably most important — gates",
      content: (
        <>
          <Lead>
            The Paulis are <Tex>{"X"}</Tex>, <Tex>{"Y"}</Tex>, and <Tex>{"Z"}</Tex>, with the identity{" "}
            <Tex>{"I"}</Tex> as an <Term>honorary Pauli</Term>. They come up all of the time.
          </Lead>
          <TwoCol
            ratio="1.1fr 1fr"
            left={
              <Card title="Square to the identity" tone="amber">
                <TexBlock>{"X^{2}=Y^{2}=Z^{2}=I^{2}=I"}</TexBlock>
                <p className="mt-3 mb-1 text-sm text-foreground/85">And any pair anticommutes:</p>
                <TexBlock>{"XY=-YX,\\quad XZ=-ZX,\\quad ZY=-YZ"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Multiply two, get the third" tone="cyan">
                <p className="mb-2 text-sm text-foreground/85">Up to a global phase, the product of two Paulis is the third:</p>
                <TexBlock>{"ZX=iY,\\qquad XZ=-iY"}</TexBlock>
                <p className="mt-3 text-sm text-muted-foreground">The rest are left as an exercise for the viewer.</p>
              </Card>
            }
          />
          <Callout variant="warn">
            The order matters. Because the Paulis anticommute, <Tex>{"ZX=iY"}</Tex> but <Tex>{"XZ=-iY"}</Tex> — the two
            differ by a sign, i.e. a global phase of <Tex>{"-1"}</Tex>.
          </Callout>
        </>
      ),
    },
    {
      id: "outer",
      block: B2,
      title: "Any matrix as outer products",
      subtitle: "Single out each element with a projector",
      content: (
        <>
          <Lead>
            Take our general single-qubit matrix (though this holds for <em>any</em> matrix). Each element can be pulled
            out as an outer product of computational basis states:
          </Lead>
          <Formula>{"M=a\\,|0\\rangle\\langle0|+b\\,|0\\rangle\\langle1|+c\\,|1\\rangle\\langle0|+d\\,|1\\rangle\\langle1|"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            This proves something we have really been using all along: you can <em>always</em> write a matrix in terms
            of outer products. Before, we used the properties of a particular matrix to guess its outer products; this
            works in all times and all places, for any matrix, because we are just singling out each element.
          </p>
          <Callout variant="note">
            It holds for multi-qubit matrices too: <Tex>{"|00\\rangle\\langle00|"}</Tex> is a four-by-four matrix with a
            single one in the top corner and zeros everywhere else.
          </Callout>
        </>
      ),
    },
    {
      id: "pauli-basis",
      block: B2,
      title: "…and in terms of Paulis",
      subtitle: "Rewrite the projectors, and every matrix becomes a sum of Paulis",
      content: (
        <>
          <Lead>
            We can write those same outer products in terms of Paulis — which shows everything can be written in terms
            of Paulis as well. Along the diagonal, add and subtract so the unwanted element cancels:
          </Lead>
          <TwoCol
            left={
              <Card title="Diagonal projectors" tone="emerald">
                <TexBlock>{"|0\\rangle\\langle0|=\\tfrac12\\,(I+Z)"}</TexBlock>
                <div className="mt-2" />
                <TexBlock>{"|1\\rangle\\langle1|=\\tfrac12\\,(I-Z)"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Off-diagonal (a special guest, Y)" tone="violet">
                <p className="mb-2 text-sm text-foreground/85">
                  Since <Tex>{"X|0\\rangle=|1\\rangle"}</Tex>, we get <Tex>{"|1\\rangle\\langle0|=X\\,|0\\rangle\\langle0|"}</Tex>,
                  and <Tex>{"XZ=-iY"}</Tex>:
                </p>
                <TexBlock>{"|1\\rangle\\langle0|=\\tfrac12(X-iY)"}</TexBlock>
                <div className="mt-2" />
                <TexBlock>{"|0\\rangle\\langle1|=\\tfrac12(X+iY)"}</TexBlock>
              </Card>
            }
          />
          <p className="max-w-3xl text-muted-foreground">
            Put them together and any general matrix becomes a sum of Paulis (with new coefficients — not the same{" "}
            <Tex>{"a,b,c,d"}</Tex>, though there is a relationship, left for you to investigate):
          </p>
          <Formula>{"M=\\alpha I+\\beta X+\\gamma Y+\\delta Z"}</Formula>
          <Callout variant="warn">
            On the board these projectors were written without the <Tex>{"\\tfrac12"}</Tex>; the standard, dimensionally
            correct identity is <Tex>{"|0\\rangle\\langle0|=\\tfrac12(I+Z)"}</Tex>. We keep the factor here.
          </Callout>
        </>
      ),
    },
    {
      id: "tensor",
      block: B2,
      title: "The same trick, tensored up",
      subtitle: "Multi-qubit matrices are sums of tensor products of Paulis",
      content: (
        <>
          <Lead>
            A term like <Tex>{"|00\\rangle\\langle00|"}</Tex> is the tensor product of <Tex>{"|0\\rangle\\langle0|"}</Tex>{" "}
            with itself — and each factor is <Tex>{"\\tfrac12(I+Z)"}</Tex>. Expand it out:
          </Lead>
          <Formula>{"|00\\rangle\\langle00|=\\tfrac14\\,(I+Z)\\otimes(I+Z)=\\tfrac14\\big(I\\otimes I+I\\otimes Z+Z\\otimes I+Z\\otimes Z\\big)"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            Do this for every two-qubit (and multi-qubit) outer product, and multi-qubit matrices are also sums of
            Paulis — where the notion of a <Term>Pauli</Term> now extends to tensor products of Paulis, plus the
            identity as the honorary Pauli.
          </p>
          <Callout variant="cs" label="Summary">
            Every matrix has two universal descriptions: a sum of outer products, and a sum of (tensor products of)
            Paulis. Both hold for any matrix, regardless of its properties.
          </Callout>
        </>
      ),
    },
    {
      id: "unitary",
      block: B3,
      title: "Unitary matrices",
      subtitle: "U†U = UU† = 1 — the gates",
      content: (
        <>
          <Lead>
            Now two classes of matrix defined through the Hermitian conjugate. First: matrices whose product with their
            own Hermitian conjugate is the identity, either way around. These are <Term>unitary</Term>.
          </Lead>
          <Formula>{"UU^{\\dagger}=\\mathbb{1}=U^{\\dagger}U"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            Take a normalised state <Tex>{"|\\psi\\rangle"}</Tex> and apply <Tex>{"U"}</Tex> to get{" "}
            <Tex>{"|\\varphi\\rangle"}</Tex>. Is it still normalised? Since <Tex>{"U"}</Tex> on a ket becomes{" "}
            <Tex>{"U^{\\dagger}"}</Tex> on the bra, and <Tex>{"U^{\\dagger}U=\\mathbb{1}"}</Tex>:
          </p>
          <Formula>{"\\langle\\varphi|\\varphi\\rangle=\\langle\\psi|U^{\\dagger}U|\\psi\\rangle=\\langle\\psi|\\psi\\rangle=1"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            The property is more general: for any two states, the overlap is preserved,{" "}
            <Tex>{"\\langle\\varphi_0|\\varphi_1\\rangle=\\langle\\psi_0|\\psi_1\\rangle"}</Tex>. So an orthogonal basis
            maps to an orthogonal basis — <Term>unitaries are transformations between orthonormal bases.</Term>
          </p>
        </>
      ),
    },
    {
      id: "xbasis",
      block: B3,
      title: "Worked example: X as a basis transformation",
      subtitle: "Feed a gate a basis, read off a basis",
      content: (
        <>
          <Lead>
            Apply <Tex>{"X"}</Tex> to our favourite basis and to the <Tex>{"X"}</Tex>-basis, and watch a basis come out
            each time.
          </Lead>
          <TwoCol
            left={
              <Card title="On the Z-basis" tone="cyan">
                <TexBlock>{"X:\\ |0\\rangle\\to|1\\rangle,\\quad |1\\rangle\\to|0\\rangle"}</TexBlock>
                <p className="mt-2 text-sm text-muted-foreground">Just a reordering — still a valid basis.</p>
              </Card>
            }
            right={
              <Card title="On the X-basis" tone="violet">
                <TexBlock>{"X:\\ |+\\rangle\\to|+\\rangle,\\quad |-\\rangle\\to-|-\\rangle"}</TexBlock>
                <p className="mt-2 text-sm text-muted-foreground">Differ only by global phases — still valid.</p>
              </Card>
            }
          />
          <p className="max-w-3xl text-muted-foreground">
            This is exactly how we have been writing the effect of <Tex>{"X"}</Tex> as outer products — and we can write
            it in its own eigenbasis too:
          </p>
          <Formula>{"X=|0\\rangle\\langle1|+|1\\rangle\\langle0|=|+\\rangle\\langle+|-|-\\rangle\\langle-|"}</Formula>
        </>
      ),
    },
    {
      id: "spectral-u",
      block: B3,
      title: "The general recipe & spectral form",
      subtitle: "Every unitary has an eigenbasis of global phases",
      content: (
        <>
          <Lead>
            If a unitary sends an orthogonal pair <Tex>{"|\\psi_0\\rangle,|\\psi_1\\rangle"}</Tex> to{" "}
            <Tex>{"|\\varphi_0\\rangle,|\\varphi_1\\rangle"}</Tex>, this writes it down (with more terms for more qubits):
          </Lead>
          <Formula>{"U=|\\varphi_0\\rangle\\langle\\psi_0|+|\\varphi_1\\rangle\\langle\\psi_1|"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            The special basis is the <Term>eigenbasis</Term>, where <Tex>{"U"}</Tex> does nothing but attach a global
            phase. Unitaries always have one. Writing eigenstates <Tex>{"|h_j\\rangle"}</Tex> (the <Tex>{"h"}</Tex> will
            make sense shortly):
          </p>
          <TwoCol
            left={
              <Card title="Eigenvalues are phases" tone="cyan">
                <TexBlock>{"U|h_j\\rangle=e^{ih_j}|h_j\\rangle"}</TexBlock>
                <div className="mt-2" />
                <TexBlock>{"U^{\\dagger}|h_j\\rangle=e^{-ih_j}|h_j\\rangle"}</TexBlock>
                <p className="mt-2 text-sm text-muted-foreground">
                  Which is exactly why <Tex>{"U^{\\dagger}U=\\mathbb{1}"}</Tex>.
                </p>
              </Card>
            }
            right={
              <Card title="Spectral form" tone="amber">
                <p className="mb-2 text-sm text-foreground/85">Diagonal in the eigenbasis — same state each side:</p>
                <TexBlock>{"U=\\sum_j e^{ih_j}\\,|h_j\\rangle\\langle h_j|"}</TexBlock>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "hermitian",
      block: B3,
      title: "Hermitian matrices",
      subtitle: "H = H† — real eigenvalues",
      content: (
        <>
          <Lead>
            The other special class: matrices equal to their own Hermitian conjugate, <Tex>{"H=H^{\\dagger}"}</Tex>.
            They also have a spectral form — but applying one does not necessarily return a valid state.
          </Lead>
          <Formula>{"H|h_j\\rangle=h_j|h_j\\rangle,\\qquad h_j=h_j^{*}"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            Why must the eigenvalues be <Term>real</Term>? The Hermitian conjugate is basis-independent. In the
            eigenbasis the transpose swaps the two (identical) states and does nothing, so all that is left is
            conjugating the eigenvalues. For <Tex>{"H=H^{\\dagger}"}</Tex> we need{" "}
            <Tex>{"h_j^{*}=h_j"}</Tex> — the eigenvalues are real.
          </p>
          <Formula>{"H=\\sum_j h_j\\,|h_j\\rangle\\langle h_j|"}</Formula>
          <Callout variant="note">
            Example: <Tex>{"\\begin{pmatrix}1&0\\\\0&0\\end{pmatrix}"}</Tex> is Hermitian, but applied to{" "}
            <Tex>{"|1\\rangle"}</Tex> it gives the zero vector — not a normalised state.
          </Callout>
        </>
      ),
    },
    {
      id: "expih",
      block: B3,
      title: "U = e^{iH}",
      subtitle: "Every unitary is the exponential of a Hermitian",
      content: (
        <>
          <Lead>
            Both classes are parametrised by a set of real numbers <Tex>{"h_j"}</Tex> — used directly as eigenvalues for
            Hermitians, and as phases <Tex>{"e^{ih_j}"}</Tex> for unitaries. That correspondence is why we used{" "}
            <Tex>{"|h_j\\rangle"}</Tex> for both.
          </Lead>
          <Formula>{"U=e^{iH}"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            The exponential is defined by its Taylor series. Applied to spectral form, squaring an outer product returns
            it and cross terms vanish by orthogonality — so you just exponentiate the eigenvalues: same eigenstates,
            eigenvalues <Tex>{"h_j\\mapsto e^{ih_j}"}</Tex>. For any unitary there is a corresponding Hermitian, and vice
            versa.
          </p>
          <OperatorClassifier />
        </>
      ),
    },
    {
      id: "clifford",
      block: B4,
      title: "Cliffords",
      subtitle: "Gates that map Paulis to Paulis by conjugation",
      content: (
        <>
          <Lead>
            Different families of gates are useful for different things. The <Term>Cliffords</Term> map Paulis to Paulis
            by conjugation: apply the gate on one side and its Hermitian conjugate on the other, and out comes a Pauli,
            up to a phase.
          </Lead>
          <TwoCol
            left={
              <Card title="Hadamard" tone="cyan">
                <TexBlock>{"HXH=Z,\\ \\ HZH=X,\\ \\ HYH=-Y"}</TexBlock>
              </Card>
            }
            right={
              <Card title="Phase gate S" tone="violet">
                <TexBlock>{"SXS^{\\dagger}=Y,\\ \\ SYS^{\\dagger}=-X,\\ \\ SZS^{\\dagger}=Z"}</TexBlock>
              </Card>
            }
          />
          <p className="max-w-3xl text-muted-foreground">
            The Paulis are Cliffords too, in a boring way: <Tex>{"XZX^{\\dagger}=XZX=-ZX^{2}=-Z"}</Tex>. And on
            multi-qubit Paulis, the <Term>controlled-NOT</Term> does something more interesting — it entangles two
            slots:
          </p>
          <Formula>{"U\\,(X\\otimes I)\\,U^{\\dagger}=X\\otimes X"}</Formula>
          <Callout variant="idea">
            Cliffords transform Paulis into each other. A lone Pauli is cheap and boring — but as we&apos;re about to
            see, moving them around is exactly what lets us build big gates.
          </Callout>
        </>
      ),
    },
    {
      id: "rotations",
      block: B4,
      title: "Non-Cliffords: rotation gates",
      subtitle: "Everything else — starting with rotations about an axis",
      content: (
        <>
          <Lead>
            A rotation about the <Tex>{"x"}</Tex>-axis by <Tex>{"\\pi"}</Tex> gives <Tex>{"X"}</Tex> (a Clifford); by{" "}
            <Tex>{"\\pi/2"}</Tex> also a Clifford; <em>everything else is non-Clifford.</em> Each is{" "}
            <Tex>{"e^{iH}"}</Tex> with the generator a Pauli times <Tex>{"\\theta/2"}</Tex>:
          </Lead>
          <Formula>{"R_x(\\theta)=e^{iX\\theta/2},\\quad R_y(\\theta)=e^{iY\\theta/2},\\quad R_z(\\theta)=e^{iZ\\theta/2}"}</Formula>
          <BlochPlayground />
        </>
      ),
    },
    {
      id: "trade",
      block: B4,
      title: "Trading one rotation for another",
      subtitle: "Conjugate the generator, not just the gate",
      content: (
        <>
          <Lead>
            Suppose we can do <Tex>{"R_x"}</Tex> but want <Tex>{"R_z"}</Tex>, and we also have a Hadamard. The only
            difference between <Tex>{"e^{iZ\\theta/2}"}</Tex> and <Tex>{"e^{iX\\theta/2}"}</Tex> is their eigenbasis — and
            a Hadamard is exactly the basis change between them.
          </Lead>
          <Formula>{"R_z(\\theta)=e^{iZ\\theta/2}=H\\,e^{iX\\theta/2}\\,H^{\\dagger}=e^{i(HXH^{\\dagger})\\theta/2}"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            The key move: because a unitary shares its eigenbasis with the Hermitian generator, we can pull the Clifford
            conjugation <em>up into the exponent</em> and apply it to the generator directly. That trick returns
            shortly.
          </p>
          <Callout variant="cs" label="Summary">
            Rotation about <Tex>{"x"}</Tex> + Hadamard <Tex>{"\\Rightarrow"}</Tex> rotation about <Tex>{"z"}</Tex>. A
            Clifford lets us relabel which axis a rotation turns about.
          </Callout>
        </>
      ),
    },
    {
      id: "punchline",
      block: B4,
      title: "Spreading a rotation across a register",
      subtitle: "…and the punchline",
      content: (
        <>
          <Lead>
            Tensor a single-qubit <Tex>{"e^{i\\theta/2\\,X}"}</Tex> up with identities, then conjugate by controlled-NOTs.
            Pulling the CNOTs into the exponent and using <Tex>{"C_x(X\\otimes I)C_x=X\\otimes X"}</Tex>:
          </Lead>
          <Formula>{"C_x^{3,2}\\,e^{i\\theta/2\\,X\\otimes\\mathbb{1}\\otimes\\mathbb{1}\\otimes\\mathbb{1}}\\,C_x^{3,2}=e^{i\\theta/2\\,X\\otimes\\mathbb{1}\\otimes X\\otimes\\mathbb{1}}"}</Formula>
          <p className="max-w-3xl text-muted-foreground">
            More CNOTs spread it further to <Tex>{"e^{i\\theta/2\\,X\\otimes X\\otimes X\\otimes X}"}</Tex> — an{" "}
            <Term>entangling</Term> operation, not independent single-qubit rotations. A Hadamard on one qubit then
            trades that <Tex>{"X"}</Tex> for a <Tex>{"Z"}</Tex>:
          </p>
          <Formula>{"H_2\\,e^{i\\theta/2\\,X\\otimes X\\otimes X\\otimes X}\\,H_2^{\\dagger}=e^{i\\theta/2\\,X\\otimes Z\\otimes X\\otimes X}"}</Formula>
          <Callout variant="idea" label="The punchline">
            With just the <Tex>{"x"}</Tex>-rotation, the Hadamard, <Tex>{"S"}</Tex>, and the controlled-NOT, we can build
            any gate of the form <Tex>{"e^{i\\theta/2\\,P_{n-1}\\otimes\\cdots\\otimes P_0}"}</Tex>. Next time we&apos;ll
            define <Term>universality</Term> and prove this gate set can do anything a quantum computer can.
          </Callout>
        </>
      ),
    },
  ],
}
