"use client"

import { useState } from "react"
import { Tex, TexBlock } from "@/components/math"
import { cn } from "@/lib/utils"

type Axiom = {
  short: React.ReactNode
  law: string
  title: string
  why: React.ReactNode
}

const AXIOMS: Axiom[] = [
  {
    short: <span>1. Addition is associative</span>,
    law: "(u+v)+w = u+(v+w)",
    title: "Associativity of addition",
    why: (
      <>
        Grouping does not matter when you add three states, so a chain of additions is unambiguous — you can write{" "}
        <Tex>{"u+v+w"}</Tex> with no brackets. This is what lets us build a superposition term by term.
      </>
    ),
  },
  {
    short: <span>2. Addition is commutative</span>,
    law: "u+v = v+u",
    title: "Commutativity of addition",
    why: (
      <>
        Order does not matter: <Tex>{"\\alpha|0\\rangle+\\beta|1\\rangle"}</Tex> is the same state as{" "}
        <Tex>{"\\beta|1\\rangle+\\alpha|0\\rangle"}</Tex>. Writing basis terms in a fixed order is a convention, not a
        constraint.
      </>
    ),
  },
  {
    short: (
      <span>
        3. A zero vector <Tex>{"\\mathbf{0}"}</Tex>
      </span>
    ),
    law: "v + \\mathbf{0} = v",
    title: "Existence of a zero vector",
    why: (
      <>
        There is a unique vector that changes nothing when added. Note this is <em>not</em> a valid quantum state (it
        has norm zero) — it is the origin of the space, the thing every genuine state is measured against.
      </>
    ),
  },
  {
    short: (
      <span>
        4. Additive inverses <Tex>{"-v"}</Tex>
      </span>
    ),
    law: "v + (-v) = \\mathbf{0}",
    title: "Existence of additive inverses",
    why: (
      <>
        Every vector can be undone by its negative. Combined with scalars this gives destructive interference:{" "}
        <Tex>{"|0\\rangle+|1\\rangle"}</Tex> and <Tex>{"|0\\rangle-|1\\rangle"}</Tex> differ only by a sign, yet they are
        orthogonal states.
      </>
    ),
  },
  {
    short: <span>5. Scalar mult. is associative</span>,
    law: "\\lambda(\\mu v) = (\\lambda\\mu)v",
    title: "Associativity of scalar multiplication",
    why: (
      <>
        Scaling by <Tex>{"\\mu"}</Tex> and then by <Tex>{"\\lambda"}</Tex> equals scaling once by the product{" "}
        <Tex>{"\\lambda\\mu"}</Tex>. Applying two phases <Tex>{"e^{i\\phi}"}</Tex>, <Tex>{"e^{i\\theta}"}</Tex> in
        sequence is one phase <Tex>{"e^{i(\\phi+\\theta)}"}</Tex>.
      </>
    ),
  },
  {
    short: (
      <span>
        6. Scalar identity <Tex>{"1\\cdot v=v"}</Tex>
      </span>
    ),
    law: "1\\cdot v = v",
    title: "Scalar identity",
    why: (
      <>
        Multiplying by the number <Tex>{"1"}</Tex> leaves a state untouched. This pins down the scale of the scalars so
        that “doing nothing” is genuinely available — the identity gate.
      </>
    ),
  },
  {
    short: (
      <span>
        7. <Tex>{"\\lambda(u+v)=\\lambda u+\\lambda v"}</Tex>
      </span>
    ),
    law: "\\lambda(u+v) = \\lambda u + \\lambda v",
    title: "Distributivity over vector addition",
    why: (
      <>
        A scalar spreads across a sum of vectors. This is exactly why a gate acting on a superposition acts on each term
        independently — the root of quantum parallelism.
      </>
    ),
  },
  {
    short: (
      <span>
        8. <Tex>{"(\\lambda+\\mu)v=\\lambda v+\\mu v"}</Tex>
      </span>
    ),
    law: "(\\lambda+\\mu)v = \\lambda v + \\mu v",
    title: "Distributivity over scalar addition",
    why: (
      <>
        A sum of scalars spreads across a vector. Together with axiom 7 this makes scalar multiplication fully linear —
        the property every quantum gate must respect.
      </>
    ),
  },
]

export function AxiomExplorer() {
  const [active, setActive] = useState(0)
  const a = AXIOMS[active]

  return (
    <div className="grid gap-4 sm:grid-cols-[1.1fr_1fr]">
      <div
        role="tablist"
        aria-label="The eight vector-space axioms"
        className="grid grid-cols-1 gap-1.5 sm:grid-cols-2"
      >
        {AXIOMS.map((ax, i) => {
          const selected = i === active
          return (
            <button
              key={i}
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(i)}
              className={cn(
                "rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                selected
                  ? "border-violet-400/60 bg-violet-500/15 text-foreground"
                  : "border-border/60 bg-card/40 text-foreground/80 hover:border-violet-400/40 hover:bg-violet-500/5",
              )}
            >
              {ax.short}
            </button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        className="flex flex-col justify-center rounded-lg border border-violet-400/40 bg-violet-500/10 p-4"
      >
        <div className="text-xs font-medium uppercase tracking-wide text-violet-300/90">
          Axiom {active + 1}
        </div>
        <div className="mt-1 text-base font-semibold text-foreground">{a.title}</div>
        <div className="my-3 overflow-x-auto">
          <TexBlock>{a.law}</TexBlock>
        </div>
        <p className="text-sm leading-relaxed text-foreground/85">{a.why}</p>
      </div>
    </div>
  )
}
