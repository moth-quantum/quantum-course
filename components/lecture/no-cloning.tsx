"use client"

import { useState } from "react"
import { TexBlock } from "@/components/math"
import { cn } from "@/lib/utils"

export function NoCloning() {
  const [step, setStep] = useState(0)

  const steps = [
    {
      label: "Define the copier on the basis",
      tex: "C\\,|0\\rangle|0\\rangle = |0\\rangle|0\\rangle,\\qquad C\\,|1\\rangle|0\\rangle = |1\\rangle|1\\rangle",
      note: "A machine that copies must at least copy the two states we care about most.",
    },
    {
      label: "Feed it a superposition — use linearity",
      tex: "C\\,|{+}\\rangle|0\\rangle = \\tfrac1{\\sqrt2}\\big(C|0\\rangle|0\\rangle + C|1\\rangle|0\\rangle\\big) = \\tfrac1{\\sqrt2}\\big(|0\\rangle|0\\rangle + |1\\rangle|1\\rangle\\big)",
      note: "Gates are linear: their action on |+⟩ is fixed by their action on |0⟩ and |1⟩.",
    },
    {
      label: "But a real copy would be…",
      tex: "|{+}\\rangle|{+}\\rangle = \\tfrac12\\big(|0\\rangle|0\\rangle + |0\\rangle|1\\rangle + |1\\rangle|0\\rangle + |1\\rangle|1\\rangle\\big)",
      note: "Four terms, not two. The linear result is the Bell state — an entangled pair, not two copies.",
    },
    {
      label: "Contradiction ⇒ no-cloning",
      tex: "\\tfrac1{\\sqrt2}(|00\\rangle+|11\\rangle)\\;\\neq\\;|{+}\\rangle|{+}\\rangle",
      note: "No quantum gate can copy an arbitrary unknown state. Hence: no majority-vote error correction, no signal amplifier, no learning both α and β from one qubit.",
    },
  ]

  const cur = steps[step]

  return (
    <div className="rounded-xl border border-border bg-card/60 p-4">
      <div className="mb-3 flex flex-wrap gap-1.5">
        {steps.map((s, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs transition-colors",
              i === step ? "bg-primary text-primary-foreground" : "bg-secondary/50 text-muted-foreground hover:text-foreground",
              i < step && "opacity-70",
            )}
          >
            {i + 1}
          </button>
        ))}
        <span className="ml-1 self-center text-sm font-medium">{cur.label}</span>
      </div>

      <div className={cn("rounded-lg border px-3 py-2", step === 3 ? "border-rose" : "border-border")}>
        <TexBlock>{cur.tex}</TexBlock>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{cur.note}</p>

      <div className="mt-3 flex gap-2">
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="rounded-lg border border-border px-3 py-1.5 text-sm transition-colors hover:border-primary disabled:opacity-40"
        >
          Back
        </button>
        <button
          onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
          disabled={step === steps.length - 1}
          className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          Next step
        </button>
      </div>
    </div>
  )
}
