"use client"

import { useState } from "react"
import { c, cexpi, texC, type Complex } from "@/lib/complex"
import { type CVec, GATES, inner, matVec, matMul, outer, trace } from "@/lib/quantum"
import { ChipToggle, Slider, Stat } from "@/components/lecture/kit"
import { Tex, TexBlock } from "@/components/math"

export function TraceLab() {
  const [obs, setObs] = useState("Z")
  const [theta, setTheta] = useState(Math.PI / 3)
  const [phi, setPhi] = useState(0)

  const A = GATES[obs].matrix
  const psi: CVec = [c(Math.cos(theta / 2)), mul(cexpi(phi), Math.sin(theta / 2))]

  // expectation two ways
  const expct = (inner(psi, matVec(A, psi)) as Complex).re
  const rho = outer(psi, psi) // |psi><psi|
  const trArho = (trace(matMul(A, rho)) as Complex).re
  const trA = (trace(A) as Complex).re

  // cyclicity demo with B = H
  const B = GATES.H.matrix
  const trAB = trace(matMul(A, B)) as Complex
  const trBA = trace(matMul(B, A)) as Complex

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_260px]">
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-border bg-card/60 p-4">
          <div className="mb-2 text-sm font-semibold text-cyan">Expectation value, two ways</div>
          <p className="mb-2 text-sm text-muted-foreground">
            The average measured value of observable <Tex>{"A"}</Tex> in state <Tex>{"|\\psi\\rangle"}</Tex> can be
            written with a bra-ket or with a trace against the density matrix <Tex>{"\\rho=|\\psi\\rangle\\langle\\psi|"}</Tex>:
          </p>
          <TexBlock>{"\\langle A\\rangle = \\langle\\psi|A|\\psi\\rangle = \\operatorname{tr}\\!\\big(A\\,|\\psi\\rangle\\langle\\psi|\\big)"}</TexBlock>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Stat label={<Tex>{"\\langle\\psi|A|\\psi\\rangle"}</Tex>} value={expct.toFixed(3)} tone="accent" />
            <Stat label={<Tex>{"\\operatorname{tr}(A\\rho)"}</Tex>} value={trArho.toFixed(3)} tone="good" />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card/60 p-4">
          <div className="mb-2 text-sm font-semibold text-violet">Cyclic + basis-independent</div>
          <p className="mb-2 text-sm text-muted-foreground">
            The trace is the sum of the diagonal, equals the sum of eigenvalues, is invariant under a change of basis,
            and is cyclic: <Tex>{"\\operatorname{tr}(AB)=\\operatorname{tr}(BA)"}</Tex>.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Stat label={<Tex>{"\\operatorname{tr}(A\\,H)"}</Tex>} value={<Tex>{texC(trAB)}</Tex>} />
            <Stat label={<Tex>{"\\operatorname{tr}(H\\,A)"}</Tex>} value={<Tex>{texC(trBA)}</Tex>} />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">observable</div>
          <ChipToggle value={obs} onChange={setObs} options={["X", "Y", "Z"].map((k) => ({ value: k, label: k }))} />
        </div>
        <Slider label={<Tex>{"\\theta"}</Tex>} value={theta} min={0} max={Math.PI} step={0.01} onChange={setTheta} format={(v) => v.toFixed(2)} />
        <Slider label={<Tex>{"\\varphi"}</Tex>} value={phi} min={0} max={2 * Math.PI} step={0.01} onChange={setPhi} format={(v) => v.toFixed(2)} />
        <Stat label={<Tex>{"\\operatorname{tr}(A)"}</Tex>} value={trA.toFixed(2)} />
        <p className="text-xs text-muted-foreground">
          <Tex>{"|\\psi\\rangle=\\cos\\tfrac\\theta2|0\\rangle+e^{i\\varphi}\\sin\\tfrac\\theta2|1\\rangle"}</Tex>. Both readouts of{" "}
          <Tex>{"\\langle A\\rangle"}</Tex> always agree — that is why the density-matrix / trace formulation is the
          workhorse for noisy and mixed states.
        </p>
      </div>
    </div>
  )
}

// local helper: scale a complex by a real
function mul(z: Complex, s: number): Complex {
  return { re: z.re * s, im: z.im * s }
}
