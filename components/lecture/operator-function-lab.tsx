"use client"

import { useState } from "react"
import { c, cmul, cexp, cpow, csqrt, texC, type Complex } from "@/lib/complex"
import { type CMat, GATES, eigen2, matFuncNormal } from "@/lib/quantum"
import { ChipToggle, Slider } from "@/components/lecture/kit"
import { Tex, TexBlock } from "@/components/math"

function mtex(m: CMat): string {
  return `\\begin{pmatrix} ${texC(m[0][0])} & ${texC(m[0][1])} \\\\ ${texC(m[1][0])} & ${texC(m[1][1])} \\end{pmatrix}`
}

const OPS = ["X", "Y", "Z", "S"] as const

export function OperatorFunctionLab() {
  const [opKey, setOpKey] = useState<string>("Z")
  const [func, setFunc] = useState("exp")
  const [theta, setTheta] = useState(Math.PI / 2)
  const [power, setPower] = useState(0.5)

  const A = GATES[opKey].matrix
  const pairs = eigen2(A)

  const fMap: Record<string, { tex: string; f: (z: Complex) => Complex; ftex: (z: Complex) => string }> = {
    square: { tex: "f(A)=A^2", f: (z) => cmul(z, z), ftex: (z) => texC(cmul(z, z)) },
    sqrt: { tex: "f(A)=\\sqrt{A}", f: (z) => csqrt(z), ftex: (z) => texC(csqrt(z)) },
    exp: {
      tex: `f(A)=e^{-i\\theta A}`,
      f: (z) => cexp(cmul(c(0, -theta), z)),
      ftex: (z) => texC(cexp(cmul(c(0, -theta), z))),
    },
    power: { tex: `f(A)=A^{t}`, f: (z) => cpow(z, power), ftex: (z) => texC(cpow(z, power)) },
  }

  const active = fMap[func]
  const result = matFuncNormal(A, active.f)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">operator</div>
          <ChipToggle value={opKey} onChange={setOpKey} options={OPS.map((k) => ({ value: k, label: k }))} />
        </div>
        <div>
          <div className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">function</div>
          <ChipToggle
            value={func}
            onChange={setFunc}
            options={[
              { value: "square", label: "A²" },
              { value: "sqrt", label: "√A" },
              { value: "exp", label: "e^{-iθA}" },
              { value: "power", label: "Aᵗ" },
            ]}
          />
        </div>
        {func === "exp" && (
          <div className="min-w-[180px] flex-1">
            <Slider label={<Tex>{"\\theta"}</Tex>} value={theta} min={0} max={2 * Math.PI} step={0.01} onChange={setTheta} format={(v) => v.toFixed(2)} />
          </div>
        )}
        {func === "power" && (
          <div className="min-w-[180px] flex-1">
            <Slider label={<Tex>{"t"}</Tex>} value={power} min={-2} max={2} step={0.05} onChange={setPower} />
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
        <div className="rounded-xl border border-border bg-card/60 p-4">
          <div className="mb-2 text-sm font-semibold text-violet">Spectral recipe</div>
          <TexBlock>{"f(A)=\\sum_k f(\\lambda_k)\\,|v_k\\rangle\\langle v_k|"}</TexBlock>
          <p className="mb-2 mt-2 text-sm text-muted-foreground">
            Diagonalise once, then apply <Tex>{"f"}</Tex> to each eigenvalue — the eigenvectors never move:
          </p>
          <div className="space-y-1.5">
            {pairs.map((p, i) => (
              <div key={i} className="flex items-center justify-between rounded-md border border-border bg-secondary/30 px-3 py-1.5 text-sm">
                <span className="font-mono">
                  <Tex>{`\\lambda_${i + 1}=${texC(p.value)}`}</Tex>
                </span>
                <span className="text-muted-foreground">
                  <Tex>{`\\;\\longrightarrow\\; f(\\lambda_${i + 1})=${active.ftex(p.value)}`}</Tex>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card/60 p-4">
          <div className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">
            <Tex>{active.tex}</Tex>
          </div>
          <TexBlock>{mtex(result)}</TexBlock>
          {opKey === "X" && func === "exp" && (
            <p className="mt-2 text-center text-sm text-muted-foreground">
              For a Pauli, <Tex>{"e^{-i\\theta X}=\\cos\\theta\\,I - i\\sin\\theta\\,X"}</Tex> — a rotation by{" "}
              <Tex>{"2\\theta"}</Tex> on the Bloch sphere.
            </p>
          )}
          {func === "exp" && opKey === "Z" && (
            <p className="mt-2 text-center text-sm text-muted-foreground">
              <Tex>{"e^{-i\\theta Z}"}</Tex> just phases the eigenstates — the diagonal entries pick up{" "}
              <Tex>{"e^{\\mp i\\theta}"}</Tex>.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card/50 px-4 py-3 text-sm text-muted-foreground">
        Time evolution is exactly this idea: a Hamiltonian <Tex>{"H"}</Tex> generates{" "}
        <Tex>{"U(t)=e^{-iHt}"}</Tex>, and repeated application of a gate <Tex>{"U"}</Tex> is{" "}
        <Tex>{"U^{t}=\\sum_k \\lambda_k^{\\,t}\\,|v_k\\rangle\\langle v_k|"}</Tex>.
      </div>
    </div>
  )
}
