"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex } from "../primitives"
import { AmplitudeLab } from "@/components/lecture/amplitude-lab"
import { InnerProductLab } from "@/components/lecture/inner-product-lab"
import { LinearMapLab } from "@/components/lecture/linear-map-lab"
import { MatrixRepLab } from "@/components/lecture/matrix-rep-lab"
import { BlochPlayground } from "@/components/lecture/bloch-playground"
import { BlochCoordsLab } from "@/components/lecture/bloch-coords-lab"
import { BraKetLab } from "@/components/lecture/bra-ket-lab"
import { AxiomExplorer } from "@/components/lecture/axiom-explorer"

const B1 = "Block I · Vector spaces"
const B2 = "Block II · Inner products & Dirac"
const B3 = "Block III · Qubits & operators"

export const linalg1Lecture: Lecture = {
  id: "la1",
  tag: "LA1",
  title: "Linear Algebra I",
  subtitle: "States as vectors, geometry from the inner product, and operators as matrices.",
  accent: "var(--violet)",
  blocks: [
    "Complex vector spaces, bases & amplitudes",
    "Inner products, Hilbert space & Dirac notation",
    "The qubit, Bloch sphere & operators",
  ],
  slides: [
    {
      id: "complex",
      block: B1,
      title: "A quick word on complex numbers",
      subtitle: "The one number system everything below is built from",
      content: (
        <>
          <Lead>
            Before any of the linear algebra, we need the scalars themselves. A <Term>complex number</Term> is{" "}
            <Tex>{"z = a + b\\,i"}</Tex>, where <Tex>{"a"}</Tex> and <Tex>{"b"}</Tex> are real and the{" "}
            <Term>imaginary unit</Term> satisfies <Tex>{"i^2 = -1"}</Tex>. We call <Tex>{"a=\\operatorname{Re}(z)"}</Tex>{" "}
            the real part and <Tex>{"b=\\operatorname{Im}(z)"}</Tex> the imaginary part. Adding and multiplying works
            exactly as in ordinary algebra &mdash; you just replace <Tex>{"i^2"}</Tex> by <Tex>{"-1"}</Tex> whenever it
            appears. Every amplitude, every inner product, every matrix entry from here on is one of these.
          </Lead>
          <TwoCol
            left={
              <Card title="Conjugate & modulus" tone="violet">
                <Formula>{"\\bar z = a - b\\,i, \\qquad |z|^2 = z\\,\\bar z = a^2 + b^2"}</Formula>
                <p className="text-sm text-foreground/85">
                  Conjugation flips the sign of the imaginary part. Multiplying a number by its own conjugate always
                  gives a non-negative real number &mdash; this is exactly how a complex amplitude will turn into a real
                  probability.
                </p>
              </Card>
            }
            right={
              <Card title="Polar form & Euler" tone="cyan">
                <Formula>{"z = r\\,e^{i\\varphi} = r(\\cos\\varphi + i\\sin\\varphi)"}</Formula>
                <p className="text-sm text-foreground/85">
                  Any number is a length <Tex>{"r=|z|"}</Tex> and an angle <Tex>{"\\varphi"}</Tex>, its{" "}
                  <Term>phase</Term>. Multiplying multiplies the lengths and <em>adds</em> the angles:
                </p>
                <Formula>{"z_1 z_2 = r_1 r_2\\,e^{i(\\varphi_1 + \\varphi_2)}"}</Formula>
                <p className="text-sm text-foreground/85">
                  so <Tex>{"e^{i\\varphi}"}</Tex> is a pure rotation &mdash; the seed of every phase and interference
                  effect to come.
                </p>
              </Card>
            }
          />
          <Callout variant="physics" label="Why we need them">
            Real numbers are not enough for quantum mechanics: relative <em>phases</em> between amplitudes are physically
            observable through interference, and only complex numbers carry a phase. A global phase{" "}
            <Tex>{"e^{i\\varphi}"}</Tex> multiplying an entire state is <em>not</em> observable &mdash; keep that
            distinction in mind, it returns again and again.
          </Callout>
        </>
      ),
    },
    {
      id: "goal",
      block: B1,
      title: "Qubits and their mathematical description",
      subtitle: "Every word in the quantum recipe is a piece of linear algebra",
      content: (
        <>
          <Lead>
            So far we have been like experimentalists &mdash; getting our hands on qubits, poking them in various ways
            to see what states they have and how gates move them around. Now it is time to start being a theorist and
            write down a mathematical representation of all that, so we can actually understand it and build toward
            algorithms. Here is where we are heading. &ldquo;The state of an isolated quantum system is a unit vector in
            a complex Hilbert space; the operations a quantum computer performs are unitary operators on that space; a
            measurement is described by projectors; and putting two systems side by side corresponds to a tensor
            product.&rdquo; Every object in that sentence is a piece of linear algebra &mdash; nothing more. So that is
            exactly what we build. Today is the first three rows; Linear Algebra II is the rest.
          </Lead>
          <div className="overflow-hidden rounded-xl border border-border">
            {[
              ["quantum state", "\\text{unit vector in } \\mathbb{C}^n", "today"],
              ["measurement overlap", "\\text{inner product } \\langle a|b\\rangle", "today"],
              ["operator / gate", "\\text{matrix acting on the vector}", "today"],
              ["observable", "\\text{Hermitian operator}", "LA II"],
              ["evolution / gate", "\\text{unitary operator}", "LA II"],
              ["composite system", "\\text{tensor product}", "LA II"],
            ].map(([a, b, when], i) => (
              <div
                key={i}
                className="grid grid-cols-[1fr_1fr_auto] items-center gap-3 border-b border-border/50 px-4 py-2 text-sm last:border-b-0"
              >
                <span className="text-foreground/85">{a}</span>
                <span className="font-mono text-muted-foreground">
                  <Tex>{b as string}</Tex>
                </span>
                <span className={when === "today" ? "text-cyan" : "text-muted-foreground/60"}>{when}</span>
              </div>
            ))}
          </div>
        </>
      ),
    },
    {
      id: "space",
      block: B1,
      title: "Complex vector spaces",
      subtitle: "The stage on which everything happens",
      content: (
        <>
          <Lead>
            Everything we do happens on a stage, so let us build it first. A <Term>vector space</Term>{" "}
            <Tex>{"V"}</Tex> over the complex numbers <Tex>{"\\mathbb{C}"}</Tex> is just a non-empty set of things we
            call vectors, with two operations: we can add two vectors, and we can multiply a vector by a scalar in{" "}
            <Tex>{"\\mathbb{C}"}</Tex>. Addition is associative and commutative, and the qubit lives in the simplest
            nontrivial example there is, <Tex>{"\\mathbb{C}^2"}</Tex>. Why that one? A qubit has only two possible
            outcomes for our favourite measurement, so it needs a two-dimensional space; and the two definite outcomes
            are completely disjoint possibilities, which is exactly what we capture by making their vectors orthogonal.
            These are not directions in physical space &mdash; that picture comes later, with the Bloch sphere &mdash;
            they are just abstract vectors.
          </Lead>
          <Card title="The eight axioms — click any one to see why it matters" tone="violet">
            <AxiomExplorer />
          </Card>
          <Callout variant="physics" label="Summary">
            These are the axioms one finds in a first linear algebra course; the only difference from the real case is
            that the scalars are drawn from <Tex>{"\\mathbb{C}"}</Tex>. Two features of the complex field matter: it is
            algebraically closed, so every operator has eigenvalues (the spectral theorem of LA II would fail over{" "}
            <Tex>{"\\mathbb{R}"}</Tex>); and relative complex phases are physically observable through interference,
            the mechanism every quantum algorithm exploits, while global phases are not.
          </Callout>
        </>
      ),
    },
    {
      id: "basis",
      block: B1,
      title: "Bases, dimension & linear independence",
      subtitle: "The same space can be described by many bases",
      content: (
        <>
          <Lead>
            A <Term>basis</Term> for <Tex>{"\\mathbb{C}^n"}</Tex> is a set of <Tex>{"n"}</Tex> linearly independent
            vectors. Once we have one, every vector gets written the same way,{" "}
            <Tex>{"v=\\sum_{i} a_i v_i"}</Tex>, with complex coefficients <Tex>{"a_i"}</Tex> &mdash; and the number of
            basis vectors we need is what we call the <Term>dimension</Term>. For a single qubit there is more than one
            natural choice, and no choice is more correct than another.
          </Lead>
          <TwoCol
            left={
              <Card title="Computational (Z) basis" tone="violet">
                <Formula>{"\\Big\\{\\,|0\\rangle,\\;|1\\rangle\\,\\Big\\}"}</Formula>
                <p className="text-sm text-foreground/85">
                  Our default. Coordinates of <Tex>{"\\alpha|0\\rangle+\\beta|1\\rangle"}</Tex> are just{" "}
                  <Tex>{"(\\alpha,\\beta)"}</Tex>.
                </p>
              </Card>
            }
            right={
              <Card title="Hadamard (X) basis" tone="cyan">
                <Formula>{"\\Big\\{\\,|+\\rangle,\\;|-\\rangle\\,\\Big\\},\\quad |\\pm\\rangle=\\tfrac{1}{\\sqrt2}(|0\\rangle\\pm|1\\rangle)"}</Formula>
                <p className="text-sm text-foreground/85">
                  Same space <Tex>{"\\mathbb{C}^2"}</Tex>, different coordinates. Choosing the basis adapted to the
                  operator at hand (its eigenbasis) simplifies calculations.
                </p>
              </Card>
            }
          />
          <Callout variant="idea" label="A deliberate mistake — remember it">
            The unimaginative first guess for a second state is simply <Tex>{"|0\\rangle+|1\\rangle"}</Tex>. This is the
            first and only time you will see it written like that, because something is wrong with it: it is not a unit
            vector. Hold that thought &mdash; the very next slide fixes it, and the <Tex>{"1/\\sqrt2"}</Tex> that appears
            is exactly what turns this into the true <Tex>{"|+\\rangle"}</Tex>.
          </Callout>
          <Callout variant="note" label="…and the one nobody reaches for">
            There is a third natural basis, the <Term>Y basis</Term>{" "}
            <Tex>{"\\{|{+}i\\rangle,|{-}i\\rangle\\},\\ |{\\pm}i\\rangle=\\tfrac{1}{\\sqrt2}(|0\\rangle\\pm i|1\\rangle)"}</Tex>.
            It is on exactly the same footing as the other two &mdash; it is just the one nobody likes to write down. We
            will see all three appear as the three axes of the Bloch sphere.
          </Callout>
          <Callout variant="note" label="Real vs complex dimension">
            A vector space over <Tex>{"\\mathbb{C}"}</Tex> of dimension <Tex>{"n"}</Tex> is a vector space over{" "}
            <Tex>{"\\mathbb{R}"}</Tex> of dimension <Tex>{"2n"}</Tex>: the space <Tex>{"\\mathbb{C}^2"}</Tex> of a
            single qubit is a four-real-dimensional object, a property we use when counting the parameters of a qubit.
          </Callout>
        </>
      ),
    },
    {
      id: "amplitudes",
      block: B1,
      title: "Amplitudes and normalisation",
      subtitle: "The constraint that makes probabilities work",
      content: (
        <>
          <Lead>
            So the qubit is a unit vector in <Tex>{"\\mathbb{C}^2"}</Tex>. We call{" "}
            <Tex>{"\\{|0\\rangle,|1\\rangle\\}"}</Tex> the computational basis, and the two numbers{" "}
            <Tex>{"\\alpha,\\beta"}</Tex> sitting in front of them are the <Term>amplitudes</Term>. Why a{" "}
            <em>unit</em> vector? Because the probability of an outcome is the square of its amplitude &mdash; the Born
            rule &mdash; and those squares have to add to one for the same reason two probabilities do: they cover all
            the possibilities. That is exactly the constraint <Tex>{"|\\alpha|^2+|\\beta|^2=1"}</Tex>. This is also what
            was missing from the naive <Tex>{"|0\\rangle+|1\\rangle"}</Tex> a moment ago: dividing by{" "}
            <Tex>{"\\sqrt2"}</Tex> is what enforces it, and only then is that vector the true <Tex>{"|+\\rangle"}</Tex>.
            Drag the amplitudes below and watch the state renormalise.
          </Lead>
          <Formula>{"|\\psi\\rangle=\\alpha|0\\rangle+\\beta|1\\rangle,\\qquad \\||\\psi\\rangle\\|^2=|\\alpha|^2+|\\beta|^2=1"}</Formula>
          <AmplitudeLab />
          <Callout variant="note">
            In quantum mechanics, two vectors that differ by a <Term>global phase factor</Term> — a complex number of
            unit modulus multiplying the state — are considered equivalent. Relative phase between{" "}
            <Tex>{"\\alpha"}</Tex> and <Tex>{"\\beta"}</Tex>, however, is very physical.
          </Callout>
        </>
      ),
    },
    {
      id: "diagonal",
      block: B1,
      title: "The diagonal state |D⟩",
      subtitle: "The equal superposition every algorithm starts from",
      content: (
        <>
          <Lead>
            One state is so important that we can give it its own symbol,{" "}
            <Tex>{"|D\\rangle"}</Tex>: the equal superposition of every computational-basis state. In{" "}
            <Tex>{"n"}</Tex> dimensions,
          </Lead>
          <Formula>{"|D\\rangle=\\frac{1}{\\sqrt{n}}\\sum_{i} |i\\rangle,\\qquad n=2:\\ |D\\rangle=\\tfrac{1}{\\sqrt2}(|0\\rangle+|1\\rangle)=|+\\rangle"}</Formula>
          <TwoCol
            left={
              <Card title="Why it matters" tone="violet">
                <p className="text-sm leading-relaxed text-foreground/85">
                  The diagonal state is where many famous quantum algorithms begin: a uniform superposition over all{" "}
                  <Tex>{"n"}</Tex> inputs. It has <Tex>{"n"}</Tex> nonzero amplitudes but is described by one line of
                  notation — this economy of description is where the potential advantage begins.
                </p>
              </Card>
            }
            right={
              <Card title="…and where the difficulty begins" tone="cyan">
                <p className="text-sm leading-relaxed text-foreground/85">
                  But a measurement of <Tex>{"|D\\rangle"}</Tex> returns a uniformly random <Tex>{"i"}</Tex> and nothing
                  more — every outcome is equally likely. So the whole challenge of an algorithm is arranging
                  interference to single out the answer we actually want.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "braket",
      block: B2,
      title: "Kets and bras",
      subtitle: "Columns, and the conjugate rows that pair with them",
      content: (
        <>
          <Lead>
            Before we can measure overlaps we need a second way of writing a vector. A <Term>ket</Term>{" "}
            <Tex>{"|\\psi\\rangle"}</Tex> we can always write as a <em>column</em> of its coordinates in the{" "}
            <Tex>{"\\{|0\\rangle,|1\\rangle\\}"}</Tex> basis. Its partner, the <Term>bra</Term>{" "}
            <Tex>{"\\langle\\psi|"}</Tex>, is the same information written as a <em>row</em> &mdash; and every entry is
            conjugated. That is the whole definition: a bra is the conjugate transpose of a ket. Drag the amplitudes and
            watch the row stay conjugate to the column.
          </Lead>
          <BraKetLab />
          <Callout variant="note">
            Writing a state in the <Tex>{"\\{|0\\rangle,|1\\rangle\\}"}</Tex> basis and writing it as a column vector are
            two names for the same thing: the basis labels the rows. A bra written as a row of basis-bras{" "}
            <Tex>{"\\langle 0|,\\langle 1|"}</Tex> is likewise the same as a row vector.
          </Callout>
        </>
      ),
    },
    {
      id: "inner",
      block: B2,
      title: "The inner product",
      subtitle: "Length and angle for complex vectors",
      content: (
        <>
          <Lead>
            Put a bra next to a ket and the notation almost reads itself: the whole thing started life as the word{" "}
            <em>bracket</em>, <Tex>{"\\langle a|b\\rangle"}</Tex>, split down the middle into a <em>bra</em>{" "}
            <Tex>{"\\langle a|"}</Tex> and a <em>ket</em> <Tex>{"|b\\rangle"}</Tex>. Sitting them together is a row
            times a column &mdash; ordinary matrix multiplication &mdash; and out comes a single number, the{" "}
            <Term>inner product</Term>. It is how we get length and angle back. It is linear in the second argument and
            satisfies <Tex>{"\\langle a|b\\rangle=\\overline{\\langle b|a\\rangle}"}</Tex>, with{" "}
            <Tex>{"\\langle a|a\\rangle\\ge0"}</Tex>. Taken against a basis vector it just reads off a coordinate &mdash;{" "}
            <Tex>{"\\langle 0|\\psi\\rangle=\\alpha"}</Tex> tells you how much zero-ness there is in the superposition.
          </Lead>
          <Formula>{"\\langle a|b\\rangle=\\begin{pmatrix}\\bar a_0 & \\bar a_1\\end{pmatrix}\\begin{pmatrix}b_0\\\\ b_1\\end{pmatrix}=\\sum_i \\bar a_i\\, b_i,\\qquad \\|a\\|=\\sqrt{\\langle a|a\\rangle}"}</Formula>
          <InnerProductLab />
          <Callout variant="idea" label="One thing to watch · conjugate-linearity">
            The inner product is <Term>not</Term> linear in the first argument. Pull a scalar out of the front and it
            comes back out conjugated:{" "}
            <Tex>{"\\langle \\lambda a|b\\rangle=\\overline{\\langle b|\\lambda a\\rangle}=\\bar\\lambda\\,\\langle a|b\\rangle."}</Tex>{" "}
            That is the price of the conjugation in the bra.
          </Callout>
        </>
      ),
    },
    {
      id: "ortho",
      block: B2,
      title: "Orthonormal bases & distinguishability",
      subtitle: "Overlaps are measurement probabilities",
      content: (
        <>
          <TwoCol
            left={
              <>
                <Lead>
                  A <Term>unit vector</Term> has norm 1. A basis is <Term>orthonormal</Term> when every vector is
                  normalized and any two different ones are orthogonal,{" "}
                  <Tex>{"\\langle i|j\\rangle=\\delta_{ij}"}</Tex>. The payoff is that coordinates become trivial
                  &mdash; each one is just an overlap: <Tex>{"\\alpha=\\langle 0|\\psi\\rangle"}</Tex>,{" "}
                  <Tex>{"\\beta=\\langle 1|\\psi\\rangle"}</Tex>.
                </Lead>
                <Formula>{"|\\psi\\rangle=\\sum_i \\langle i|\\psi\\rangle\\,|i\\rangle"}</Formula>
              </>
            }
            right={
              <Card title="The overlap is a probability" tone="cyan">
                <p className="text-sm leading-relaxed text-foreground/85">
                  These overlaps are not just bookkeeping &mdash; they are what a measurement returns. Measuring{" "}
                  <Tex>{"|\\psi\\rangle"}</Tex> in an orthonormal basis <Tex>{"\\{|i\\rangle\\}"}</Tex> gives outcome{" "}
                  <Tex>{"i"}</Tex> with probability <Tex>{"|\\langle i|\\psi\\rangle|^2"}</Tex>. The amplitude{" "}
                  <Tex>{"\\alpha=\\langle 0|\\psi\\rangle"}</Tex> squared is exactly <Tex>{"P(0)"}</Tex> &mdash; the Born
                  rule is a statement about overlaps.
                </p>
              </Card>
            }
          />
          <Callout variant="physics" label="Distinguishability">
            Two states are <Term>perfectly distinguishable</Term> by some measurement exactly when they are orthogonal
            (<Tex>{"\\langle a|b\\rangle=0"}</Tex>): one has zero probability of being mistaken for the other.
            Non-orthogonal states overlap and can never be told apart with certainty — a fact behind quantum
            cryptography. And no orthonormal basis is more fundamental than another: the computational basis is just our
            habit — everything is a superposition of everything else.
          </Callout>
          <Callout variant="idea" label="Cauchy–Schwarz">
            The overlap is bounded by the lengths, <Tex>{"|\\langle a|b\\rangle|\\le \\|a\\|\\,\\|b\\|"}</Tex> — we
            make this precise with an interactive slide in LA II.
          </Callout>
        </>
      ),
    },
    {
      id: "hilbert",
      block: B2,
      title: "Hilbert space, complements & direct sums",
      subtitle: "The skeleton of a two-outcome measurement",
      content: (
        <>
          <Lead>
            A finite vector space with an inner product is called a <Term>Hilbert space</Term>; since we deal primarily
            with finite spaces, we use the term as a synonym for &ldquo;vector space with an inner product.&rdquo; Now
            that we have orthogonality we can split a space cleanly. Given a subspace <Tex>{"W"}</Tex> — say the span of
            one measurement outcome — every state either lies in it or has a piece that does not. The part that does not
            is the <Term>orthogonal complement</Term>.
          </Lead>
          <TwoCol
            left={
              <Card title="Orthogonal complement" tone="violet">
                <Formula>{"W^\\perp=\\{\\,|v\\rangle : \\langle w|v\\rangle=0\\ \\ \\forall\\,|w\\rangle\\in W\\,\\}"}</Formula>
                <p className="text-sm text-foreground/85">
                  Every ket orthogonal to all of <Tex>{"W"}</Tex>.
                </p>
              </Card>
            }
            right={
              <Card title="Direct sum" tone="cyan">
                <Formula>{"V=W\\oplus W^\\perp"}</Formula>
                <p className="text-sm text-foreground/85">
                  Every ket splits uniquely into a part in <Tex>{"W"}</Tex> and a part in <Tex>{"W^\\perp"}</Tex>.
                </p>
              </Card>
            }
          />
          <Callout variant="physics" label="Why we care">
            The decomposition <Tex>{"V=W\\oplus W^\\perp"}</Tex> is the linear-algebra skeleton of a quantum measurement
            with two outcomes: the question &ldquo;is the state in <Tex>{"W"}</Tex>?&rdquo; always has a yes-part and a
            no-part, and the two are orthogonal, so the measurement can tell them apart. In LA II the same split
            reappears as a pair of complementary projectors <Tex>{"P"}</Tex> and <Tex>{"I-P"}</Tex>.
          </Callout>
          <Callout variant="idea" label="Concrete · a qutrit, and why parity matters">
            Take a three-level system <Tex>{"\\{|0\\rangle,|1\\rangle,|2\\rangle\\}"}</Tex> with{" "}
            <Tex>{"W=\\operatorname{span}\\{|0\\rangle,|1\\rangle\\}"}</Tex> the &ldquo;qubit subspace&rdquo; and{" "}
            <Tex>{"W^\\perp=\\operatorname{span}\\{|2\\rangle\\}"}</Tex>. Asking &ldquo;are you <Tex>{"|2\\rangle"}</Tex>,
            or not?&rdquo; and getting &ldquo;not&rdquo; collapses the state to the renormalised{" "}
            <Tex>{"(\\alpha|0\\rangle+\\beta|1\\rangle)/\\sqrt{|\\alpha|^2+|\\beta|^2}"}</Tex> &mdash; not to a single
            basis vector. On two qubits the even-parity subspace{" "}
            <Tex>{"\\operatorname{span}\\{|00\\rangle,|11\\rangle\\}"}</Tex> and odd-parity{" "}
            <Tex>{"\\operatorname{span}\\{|01\\rangle,|10\\rangle\\}"}</Tex> split the space the same way, and measuring
            which one you are in &mdash; a <Term>parity measurement</Term> &mdash; is the key primitive of quantum error
            correction.
          </Callout>
        </>
      ),
    },
    {
      id: "dirac",
      block: B2,
      title: "Outer products & projectors",
      subtitle: "A ket times a bra is an operator",
      content: (
        <>
          <Lead>
            We have seen bra-times-ket give a number. Turn the product around &mdash; a ket times a bra,{" "}
            <Tex>{"|a\\rangle\\langle b|"}</Tex> &mdash; and matrix multiplication now hands back a column times a row,
            which is a whole matrix. This <Term>outer product</Term> is an operator. Nothing new is going on: it is the
            same row-and-column multiplication, read the other way round.
          </Lead>
          <TwoCol
            left={
              <Card title="bra · ket → number" tone="cyan">
                <Formula>{"\\langle a|b\\rangle\\in\\mathbb{C}"}</Formula>
                <p className="text-sm text-foreground/85">
                  A <Tex>{"1\\times1"}</Tex> overlap — a number you can slide anywhere in a product.
                </p>
              </Card>
            }
            right={
              <Card title="ket · bra → matrix" tone="violet">
                <Formula>{"|a\\rangle\\langle b|\\in\\mathbb{C}^{2\\times2}"}</Formula>
                <p className="text-sm text-foreground/85">
                  An <Tex>{"n\\times n"}</Tex> operator that cannot be moved past other factors.
                </p>
              </Card>
            }
          />
          <Callout variant="idea" label="The projector">
            The most important outer product is <Tex>{"|0\\rangle\\langle0|"}</Tex>: multiply it out and you get{" "}
            <Tex>{"\\begin{pmatrix}1&0\\\\0&0\\end{pmatrix}"}</Tex>, the operator that keeps the <Tex>{"|0\\rangle"}</Tex>{" "}
            part of a state and throws the rest away. Acting on <Tex>{"|\\psi\\rangle=\\alpha|0\\rangle+\\beta|1\\rangle"}</Tex>{" "}
            it returns <Tex>{"\\alpha|0\\rangle"}</Tex> — exactly the &ldquo;yes&rdquo;-part of the previous slide.
          </Callout>
          <Callout variant="cs" label="Summary">
            The key to the Dirac notation is to always view kets as column matrices, bras as row matrices, and
            recognize that a sequence of bras and kets is a matrix product — hence associative, but non-commutative.
            Sizes are the quickest sanity check: <Tex>{"\\langle\\cdot|\\cdot\\rangle"}</Tex> is a number,{" "}
            <Tex>{"|\\cdot\\rangle\\langle\\cdot|"}</Tex> is an operator.
          </Callout>
        </>
      ),
    },
    {
      id: "measurement",
      block: B2,
      title: "Measuring states vs. subspaces",
      subtitle: "A projector asks a yes/no question",
      content: (
        <>
          <Lead>
            A projective measurement is built from an outer product. Asking &ldquo;is the state{" "}
            <Tex>{"|x\\rangle"}</Tex>?&rdquo; uses the rank-one projector <Tex>{"|x\\rangle\\langle x|"}</Tex>; asking
            &ldquo;is the state <em>somewhere</em> in a subspace <Tex>{"W"}</Tex>?&rdquo; uses the subspace projector{" "}
            <Tex>{"P_W=\\sum_i |w_i\\rangle\\langle w_i|"}</Tex> built from any orthonormal basis of <Tex>{"W"}</Tex>. In
            both cases the outcome probability is <Tex>{"\\langle\\psi|P|\\psi\\rangle"}</Tex> and the state collapses to{" "}
            <Tex>{"P|\\psi\\rangle"}</Tex>, renormalised.
          </Lead>
          <TwoCol
            left={
              <Card title="Onto a state — you learn everything" tone="violet">
                <Formula>{"P=|x\\rangle\\langle x|,\\quad p=|\\langle x|\\psi\\rangle|^2"}</Formula>
                <p className="text-sm text-foreground/85">
                  A &ldquo;yes&rdquo; collapses <Tex>{"|\\psi\\rangle"}</Tex> all the way to the single state{" "}
                  <Tex>{"|x\\rangle"}</Tex>. Nothing about the old amplitudes survives.
                </p>
              </Card>
            }
            right={
              <Card title="Onto a subspace — you learn only which one" tone="cyan">
                <Formula>{"P_W=\\sum_i|w_i\\rangle\\langle w_i|,\\quad p=\\langle\\psi|P_W|\\psi\\rangle"}</Formula>
                <p className="text-sm text-foreground/85">
                  A &ldquo;yes&rdquo; collapses to the renormalised projection <Tex>{"P_W|\\psi\\rangle"}</Tex> — you learn
                  the state lies in <Tex>{"W"}</Tex> but keep its internal superposition intact.
                </p>
              </Card>
            }
          />
          <Callout variant="idea" label="Parity — the useful subspace measurement">
            On two qubits, split the space into even parity{" "}
            <Tex>{"W_{\\text{even}}=\\operatorname{span}\\{|00\\rangle,|11\\rangle\\}"}</Tex> and odd parity{" "}
            <Tex>{"W_{\\text{odd}}=\\operatorname{span}\\{|01\\rangle,|10\\rangle\\}"}</Tex>, with projectors{" "}
            <Tex>{"P_{\\text{even}}=|00\\rangle\\langle00|+|11\\rangle\\langle11|"}</Tex> and{" "}
            <Tex>{"P_{\\text{odd}}=I-P_{\\text{even}}"}</Tex>. Measuring parity on{" "}
            <Tex>{"\\alpha|00\\rangle+\\beta|11\\rangle"}</Tex> returns &ldquo;even&rdquo; with certainty and leaves the
            superposition <em>untouched</em> — you learn the two qubits agree without learning whether they are{" "}
            <Tex>{"|00\\rangle"}</Tex> or <Tex>{"|11\\rangle"}</Tex>.
          </Callout>
          <Callout variant="cs" label="Why this is the QEC primitive">
            That is exactly what error correction needs: a parity check detects that a bit flipped (the state jumped from
            the even to the odd subspace) <em>without</em> collapsing the encoded logical information living inside each
            subspace. Measuring the subspace, not the state, is what makes the error visible while the qubit stays alive.
          </Callout>
        </>
      ),
    },
    {
      id: "globalphase",
      block: B3,
      title: "Global phase is invisible",
      subtitle: "Why a qubit is a ray, not just a vector",
      content: (
        <>
          <Lead>
            Before we count parameters, one fact does the heavy lifting: multiplying an <em>entire</em> state by a phase{" "}
            <Tex>{"e^{i\\gamma}"}</Tex> changes <strong>nothing</strong> you can ever measure. Every probability is a
            squared modulus, and that phase sits outside the modulus, where it cancels against its own conjugate. So{" "}
            <Tex>{"|\\psi\\rangle"}</Tex> and <Tex>{"e^{i\\gamma}|\\psi\\rangle"}</Tex> are the <Term>same physical state</Term>.
          </Lead>
          <Formula>{"\\big|\\,e^{i\\gamma}\\langle x|\\psi\\rangle\\,\\big|^2 = e^{i\\gamma}e^{-i\\gamma}\\,|\\langle x|\\psi\\rangle|^2 = |\\langle x|\\psi\\rangle|^2"}</Formula>
          <TwoCol
            left={
              <Card title="Global phase — unphysical" tone="violet">
                <Formula>{"e^{i\\gamma}\\big(\\alpha|0\\rangle+\\beta|1\\rangle\\big)"}</Formula>
                <p className="text-sm text-foreground/85">
                  One phase multiplying <em>both</em> amplitudes. It factors out of every probability and every inner
                  product magnitude — undetectable. We are free to divide it away.
                </p>
              </Card>
            }
            right={
              <Card title="Relative phase — physical" tone="cyan">
                <Formula>{"\\alpha|0\\rangle+e^{i\\varphi}\\beta|1\\rangle"}</Formula>
                <p className="text-sm text-foreground/85">
                  A phase on <em>one</em> amplitude relative to the other. This <strong>does</strong> show up — it is
                  exactly what separates <Tex>{"|+\\rangle"}</Tex> from <Tex>{"|-\\rangle"}</Tex>, and drives all
                  interference.
                </p>
              </Card>
            }
          />
          <Callout variant="idea" label="What survives">
            Fix the global phase by making the <Tex>{"|0\\rangle"}</Tex> amplitude real and non-negative. Then a general
            qubit needs only a real <Tex>{"|0\\rangle"}</Tex> weight, a real <Tex>{"|1\\rangle"}</Tex> weight, and{" "}
            <em>one</em> relative phase between them. That is the redundancy we are about to remove when we count our way
            down to the sphere.
          </Callout>
        </>
      ),
    },
    {
      id: "bloch",
      block: B3,
      title: "The qubit & the Bloch sphere",
      subtitle: "Counting parameters until only a sphere is left",
      content: (
        <>
          <Lead>
            A qubit is a unit vector in <Tex>{"\\mathbb{C}^2"}</Tex>. Let us just count the real parameters. Two
            complex numbers <Tex>{"\\alpha,\\beta"}</Tex> are <Term>4</Term> of them. It is normalised, so one is gone
            &mdash; <Term>3</Term> left. And it is really a <em>ray</em>, since global phase is unphysical, so one more
            is gone. We are left with <Term>2</Term>: the surface of a sphere. The half-angle <Tex>{"\\theta/2"}</Tex>{" "}
            below is deliberate &mdash; it is what makes states and points on the sphere line up exactly one-to-one.
          </Lead>
          <Formula>{"|\\psi\\rangle=\\cos\\tfrac{\\theta}{2}\\,|0\\rangle+e^{i\\varphi}\\sin\\tfrac{\\theta}{2}\\,|1\\rangle,\\quad \\theta\\in[0,\\pi],\\ \\varphi\\in[0,2\\pi)"}</Formula>
          <BlochPlayground />
          <Callout variant="physics">
            Poles are <Tex>{"|0\\rangle"}</Tex> (north, with the polar bears) and <Tex>{"|1\\rangle"}</Tex> (south, with
            the penguins); the equator carries <Tex>{"|\\pm\\rangle"}</Tex> and <Tex>{"|{\\pm}i\\rangle"}</Tex>.
            Orthogonal states sit at antipodes &mdash; a two-dimensional <em>complex</em> space drawn as a nice
            three-dimensional <em>real</em> ball we can actually picture. A pure state sits on the surface; noise
            (decoherence) shrinks the vector inward — explored with the driving and decoherence labs in Module Q.
            A <em>probabilistic classical bit</em> — <Tex>{"0"}</Tex> with probability <Tex>{"p"}</Tex> — is the
            special case that lives on the <Tex>{"z"}</Tex>-axis at <Tex>{"z=2p-1"}</Tex>, interpolating between the two
            poles; the rest of the ball is genuinely quantum.
          </Callout>
          <Callout variant="idea" label="Every gate is a rotation of this ball">
            That the qubit&rsquo;s state space <em>is</em> a sphere &mdash; a 2-D complex space with normalisation and
            global phase removed &mdash; is the whole reason single-qubit gates are just rotations, and why orthogonal
            states sit at antipodes. The catalog: <Tex>{"X,Y,Z"}</Tex> are <Tex>{"\\pi"}</Tex>-rotations about the{" "}
            <Tex>{"x,y,z"}</Tex> axes; <Tex>{"S"}</Tex> is <Tex>{"\\pi/2"}</Tex> about <Tex>{"z"}</Tex> and{" "}
            <Tex>{"T"}</Tex> is <Tex>{"\\pi/4"}</Tex> about <Tex>{"z"}</Tex>; and <Tex>{"H"}</Tex> is a{" "}
            <Tex>{"\\pi"}</Tex>-rotation about the diagonal <Tex>{"x+z"}</Tex> axis. We work out the matrices for{" "}
            <Tex>{"X, H, S"}</Tex> at the end of the block.
          </Callout>
        </>
      ),
    },
    {
      id: "blochcoords",
      block: B3,
      title: "The Bloch sphere in Cartesian coordinates",
      subtitle: "Each axis is the bias of one measurement",
      content: (
        <>
          <Lead>
            The angles <Tex>{"(\\theta,\\varphi)"}</Tex> are the <em>polar</em> coordinates of the point. There is a
            second, equally useful reading: the <em>Cartesian</em> coordinates <Tex>{"(x,y,z)"}</Tex>. And each one has
            a direct physical meaning &mdash; it is a measurement bias. Look at the overlaps. The <Tex>{"z"}</Tex>{" "}
            coordinate is fixed by the probability of getting <Tex>{"0"}</Tex> versus <Tex>{"1"}</Tex>; the{" "}
            <Tex>{"x"}</Tex> coordinate by the probability of <Tex>{"|+\\rangle"}</Tex> versus{" "}
            <Tex>{"|-\\rangle"}</Tex> — the basis we reach by applying a Hadamard; and the <Tex>{"y"}</Tex> coordinate
            by the probability of the two Y-basis states. Three bases, three axes.
          </Lead>
          <Formula>{"z=P(0)-P(1),\\qquad x=P(+)-P(-),\\qquad y=P({+}i)-P({-}i)"}</Formula>
          <BlochPlayground />
          <BlochCoordsLab />
          <Callout variant="idea" label="A first taste of gates">
            Notice we sneaked in a gate: applying a Hadamard turns the <Tex>{"z"}</Tex>-axis question (&ldquo;0 or
            1?&rdquo;) into the <Tex>{"x"}</Tex>-axis question (&ldquo;<Tex>{"+"}</Tex> or <Tex>{"-"}</Tex>?&rdquo;). We
            have not defined gates properly yet — that is next — but the Bloch picture already makes it clear they are
            just rotations of this ball.
          </Callout>
          <Callout variant="note" label="Looking ahead · these are expectation values">
            Read another way, <Tex>{"x,y,z"}</Tex> are the <Term>expectation values</Term>{" "}
            <Tex>{"\\langle X\\rangle,\\langle Y\\rangle,\\langle Z\\rangle"}</Tex> of the three Pauli observables &mdash;
            the expectation-value description of a quantum state we develop in LA II. For a <Tex>{"z"}</Tex>-measurement,{" "}
            <Tex>{"\\langle Z\\rangle=P(0)-P(1)=2p-1"}</Tex>, matching the axis above.
          </Callout>
        </>
      ),
    },
    {
      id: "operators",
      block: B3,
      title: "Linear operators",
      subtitle: "The maps that respect the vector-space structure",
      content: (
        <>
          <Lead>
            A <Term>linear operator</Term> <Tex>{"A:V\\to W"}</Tex> respects addition and scaling:{" "}
            <Tex>{"A(\\lambda u+\\mu v)=\\lambda Au+\\mu Av"}</Tex>. They compose and add like the matrices they will
            become.
          </Lead>
          <TwoCol
            left={
              <Card title="Algebra of operators" tone="violet">
                <Bullets
                  marker="var(--violet)"
                  items={[
                    <>
                      Composition <Tex>{"(AB)v=A(Bv)"}</Tex> — apply <Tex>{"B"}</Tex> first.
                    </>,
                    <>
                      Sum <Tex>{"(A+B)v=Av+Bv"}</Tex>.
                    </>,
                    <>
                      Identity <Tex>{"I v=v"}</Tex> and null <Tex>{"0\\,v=\\mathbf 0"}</Tex>.
                    </>,
                  ]}
                />
              </Card>
            }
            right={
              <Card title="An operator is determined by a basis" tone="cyan">
                <p className="text-sm leading-relaxed text-foreground/85">
                  A linear operator is fixed completely by what it does to a basis. Know{" "}
                  <Tex>{"A|v_1\\rangle,\\dots,A|v_n\\rangle"}</Tex> and you know <Tex>{"A"}</Tex> on every vector by
                  linearity. This is why one small table of numbers captures the whole map.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "maps",
      block: B3,
      title: "Image, kernel & rank–nullity",
      subtitle: "What an operator can produce, and what it destroys",
      content: (
        <>
          <Lead>
            The <Term>image</Term> of <Tex>{"A"}</Tex> is what it can produce; its <Term>kernel</Term> is what it sends
            to zero. Their dimensions always add to the input dimension.
          </Lead>
          <Formula>{"\\operatorname{rank}(A)+\\operatorname{nullity}(A)=\\dim(\\text{domain})"}</Formula>
          <LinearMapLab />
          <Callout variant="cs">
            A map is invertible iff its kernel is trivial. Because quantum gates are unitary they always have{" "}
            <Tex>{"\\operatorname{nullity}=0"}</Tex> — every gate is reversible, unlike a classical{" "}
            <Tex>{"\\text{AND}"}</Tex>.
          </Callout>
          <Callout variant="idea" label="Example · the projector onto |1⟩">
            The projector <Tex>{"|1\\rangle\\langle1|"}</Tex> has <Tex>{"\\operatorname{rank}=1"}</Tex> (its image is the{" "}
            <Tex>{"|1\\rangle"}</Tex> line) and <Tex>{"\\operatorname{nullity}=1"}</Tex> (it kills{" "}
            <Tex>{"|0\\rangle"}</Tex>), summing to the input dimension <Tex>{"2"}</Tex>; the identity is full rank{" "}
            <Tex>{"2"}</Tex>, nullity <Tex>{"0"}</Tex>.
          </Callout>
        </>
      ),
    },
    {
      id: "matrixrep",
      block: B3,
      title: "The matrix of an operator",
      subtitle: "Coordinates depend on the basis; the operator does not",
      content: (
        <>
          <Lead>
            Pick an orthonormal basis and the operator becomes a grid of numbers. Each entry is one inner product, and
            the whole operator is a sum of outer products:
          </Lead>
          <Formula>{"a_{ij}=\\langle w_i|\\,A\\,|v_j\\rangle,\\qquad A=\\sum_{ij} a_{ij}\\,|w_i\\rangle\\langle v_j|"}</Formula>
          <MatrixRepLab />
          <Callout variant="idea" label="Why the expansion holds · a sandwich">
            Slot a resolution of the identity <Tex>{"\\sum_i|w_i\\rangle\\langle w_i|=I"}</Tex> on each side of{" "}
            <Tex>{"A"}</Tex>:{" "}
            <Tex>{"A=IAI=\\Big(\\sum_i|w_i\\rangle\\langle w_i|\\Big)A\\Big(\\sum_j|v_j\\rangle\\langle v_j|\\Big)=\\sum_{ij}\\langle w_i|A|v_j\\rangle\\,|w_i\\rangle\\langle v_j|."}</Tex>{" "}
            Each coefficient <Tex>{"a_{ij}=\\langle w_i|A|v_j\\rangle"}</Tex> is a bra-operator-ket &ldquo;sandwich.&rdquo;
          </Callout>
          <Callout variant="idea" label="Proof · composition is matrix multiplication">
            Insert completeness <Tex>{"\\sum_j|j\\rangle\\langle j|=I"}</Tex> between the factors of{" "}
            <Tex>{"C=AB"}</Tex>:{" "}
            <Tex>{"C_{ik}=\\langle i|AB|k\\rangle=\\sum_j\\langle i|A|j\\rangle\\langle j|B|k\\rangle=\\sum_j A_{ij}B_{jk}."}</Tex>{" "}
            The familiar row-times-column rule is just a resolution of the identity. <Tex>{"\\blacksquare"}</Tex>
          </Callout>
          <Callout variant="warn" label="Pro memoria · circuit order reverses">
            A circuit drawn left to right as <Tex>{"G_1"}</Tex> then <Tex>{"G_2"}</Tex> then <Tex>{"G_3"}</Tex> is the
            product <Tex>{"G_3 G_2 G_1"}</Tex> — the gate applied first sits <em>rightmost</em>, next to the state.
          </Callout>
        </>
      ),
    },
    {
      id: "gates",
      block: B3,
      title: "Worked gates: X, H and S",
      subtitle: "Reaching each basis with a matrix",
      content: (
        <>
          <Lead>
            On the Bloch sphere every single-qubit gate is just a <Term>rotation</Term>. The <Tex>{"X"}</Tex> gate is a
            half-turn (<Tex>{"\\pi"}</Tex>) about the <Tex>{"x"}</Tex>-axis &mdash; it swaps the poles{" "}
            <Tex>{"|0\\rangle"}</Tex> and <Tex>{"|1\\rangle"}</Tex>, and that is exactly why it is called the{" "}
            <Tex>{"X"}</Tex> gate. Every gate can be given three ways: as an <Term>action</Term> on basis states, as an{" "}
            <Term>outer-product</Term> sum, or as a <Term>matrix</Term>. Here are the three we use to reach our three
            bases.
          </Lead>
          <TwoCol
            left={
              <Card title="Pauli-X (NOT)" tone="violet">
                <Formula>{"X|0\\rangle=|1\\rangle,\\ X|1\\rangle=|0\\rangle"}</Formula>
                <Formula>{"X=|0\\rangle\\langle1|+|1\\rangle\\langle0|=\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}"}</Formula>
                <p className="text-sm text-foreground/85">
                  Eigenvectors <Tex>{"|+\\rangle"}</Tex> (<Tex>{"+1"}</Tex>) and <Tex>{"|-\\rangle"}</Tex> (
                  <Tex>{"-1"}</Tex>).
                </p>
              </Card>
            }
            right={
              <Card title="Hadamard H → the X basis" tone="cyan">
                <Formula>{"H=\\tfrac{1}{\\sqrt2}\\begin{pmatrix}1&1\\\\1&-1\\end{pmatrix}"}</Formula>
                <Formula>{"H|0\\rangle=|+\\rangle=|D\\rangle,\\quad H^2=I"}</Formula>
                <p className="text-sm text-foreground/85">
                  <Tex>{"H"}</Tex> is its own inverse &mdash; two <Tex>{"\\pi"}</Tex>-rotations make a full{" "}
                  <Tex>{"2\\pi"}</Tex> turn, back to the start &mdash; and it takes the computational basis to the
                  Hadamard basis.
                </p>
              </Card>
            }
          />
          <Callout variant="idea" label="Reaching the Y basis with the phase gate S">
            The phase gate <Tex>{"S=\\begin{pmatrix}1&0\\\\0&i\\end{pmatrix}"}</Tex> is a quarter-turn (
            <Tex>{"\\pi/2"}</Tex>) about the <Tex>{"z"}</Tex>-axis &mdash; and its square root{" "}
            <Tex>{"T=\\begin{pmatrix}1&0\\\\0&e^{i\\pi/4}\\end{pmatrix}"}</Tex> is the eighth-turn,{" "}
            <Tex>{"\\pi/4"}</Tex> about <Tex>{"z"}</Tex>, i.e. half of <Tex>{"S"}</Tex>. It sends <Tex>{"|+\\rangle\\mapsto|{+}i\\rangle=\\tfrac{1}{\\sqrt2}(|0\\rangle+i|1\\rangle)"}</Tex>,
            so <Tex>{"S"}</Tex> applied after <Tex>{"H"}</Tex> prepares the Y-basis states — the third pair of poles from
            the Cartesian slide. So <Tex>{"H"}</Tex> reaches the <Tex>{"x"}</Tex>-axis and <Tex>{"SH"}</Tex> reaches the{" "}
            <Tex>{"y"}</Tex>-axis; between them they visit all three bases.
          </Callout>
        </>
      ),
    },
    {
      id: "recap1",
      block: B3,
      title: "Recap & the bridge to LA II",
      content: (
        <>
          <Bullets
            marker="var(--violet)"
            items={[
              <>
                A state is a <Term>unit vector</Term> in a <Term>Hilbert space</Term> <Tex>{"\\mathbb{C}^n"}</Tex>;
                global phase is irrelevant, leaving the Bloch sphere for one qubit.
              </>,
              <>
                The <Term>inner product</Term> gives length, angle, coordinates, distinguishability, and — as squared
                overlaps — the measurement probabilities themselves.
              </>,
              <>Bras, kets and outer products make overlaps and projectors mechanical.</>,
              <>
                Operators are linear maps; in a basis they are matrices with{" "}
                <Tex>{"a_{ij}=\\langle w_i|A|v_j\\rangle"}</Tex> and compose by matrix multiplication.
              </>,
            ]}
          />
          <Callout variant="idea">
            Next: which operators are physically meaningful? <Term>Hermitian</Term> ones are observables,{" "}
            <Term>unitary</Term> ones are gates, and the <Term>spectral theorem</Term> ties them to measurement. Then
            we combine systems with the <Term>tensor product</Term>.
          </Callout>
        </>
      ),
    },
  ],
}
