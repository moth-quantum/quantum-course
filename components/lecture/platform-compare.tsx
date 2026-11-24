"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"

type Platform = {
  name: string
  temp: string
  gate2q: string
  coherence: string
  ratio: string
  connectivity: string
  obstacle: string
  levels: string
  detail: string
}

const PLATFORMS: Platform[] = [
  {
    name: "Superconducting",
    temp: "10–20 mK",
    gate2q: "~10² ns",
    coherence: "~10² µs",
    ratio: "~10³",
    connectivity: "nearest-neighbour, fixed",
    obstacle: "cryogenic wiring, crosstalk, device spread",
    levels: "two lowest states of a transmon (Josephson-junction circuit)",
    detail:
      "Lithographically fabricated artificial atoms, ω₀₁ ≈ 4–6 GHz. Thermal initialisation in a dilution fridge; microwave-pulse gates (the fastest of any platform); electrical coupling between neighbours; dispersive readout. Engineered rather than given by nature, but confined to a 2D chip and among the shortest coherence times.",
  },
  {
    name: "Trapped ions",
    temp: "room temp.",
    gate2q: "10–10² µs",
    coherence: "1–10² s",
    ratio: "~10⁵",
    connectivity: "all-to-all in a chain",
    obstacle: "gate speed; scaling past one chain",
    levels: "two electronic states of an ion (hyperfine or optical)",
    detail:
      "Ions held in a Paul trap essentially forever, laser-cooled to rest. Extremely stable qubits with the best coherence-to-gate ratios, coupled through shared motion. The challenge is speed and scaling beyond a single trapped chain.",
  },
  {
    name: "Neutral atoms",
    temp: "room temp.",
    gate2q: "~1 µs",
    coherence: "1–10 s",
    ratio: "~10⁵",
    connectivity: "reconfigurable (atoms move)",
    obstacle: "atom loss; mid-circuit readout",
    levels: "atomic ground state + Rydberg state",
    detail:
      "Thousands of optical-tweezer trap sites; tweezers can be moved during a computation, so connectivity is reconfigurable. Two-qubit gates use the strong Rydberg interaction. Atoms are occasionally lost and must be reloaded.",
  },
  {
    name: "Photonics",
    temp: "optics warm",
    gate2q: "probabilistic",
    coherence: "loss-limited",
    ratio: "—",
    connectivity: "set by the optical network",
    obstacle: "no direct 2Q gate; photon loss",
    levels: "polarisation, path (dual-rail), or time-bin of a photon",
    detail:
      "Photons barely decohere and single-qubit gates (wave plates, beam splitters) are near-perfect. But photons don't interact, so two-qubit gates are probabilistic or measurement-based. Needs ultra-low loss and single-photon detectors (which do need cryogenics).",
  },
  {
    name: "Spin in silicon",
    temp: "0.1–1 K",
    gate2q: "10–10² ns",
    coherence: "10 µs–1 ms",
    ratio: "~10³",
    connectivity: "nearest-neighbour, fixed",
    obstacle: "uniformity, charge noise, wiring",
    levels: "spin of a single electron under a metal gate",
    detail:
      "Leverages the semiconductor manufacturing base and is very compact. Faces charge noise, device-to-device uniformity, and the same wiring bottleneck as superconducting chips.",
  },
  {
    name: "Topological",
    temp: "mK",
    gate2q: "—",
    coherence: "—",
    ratio: "—",
    connectivity: "—",
    obstacle: "demonstrating the physics at all",
    levels: "Majorana zero modes at the ends of a nanowire",
    detail:
      "Protection would be inherited from the material's physics rather than software — a decisive advantage if it worked at scale. The maths is sound but the required quasiparticles remain controversial and unproven; no topological processor runs circuits yet.",
  },
]

const COLS: { key: keyof Platform; label: string }[] = [
  { key: "temp", label: "Temp." },
  { key: "gate2q", label: "2Q gate" },
  { key: "coherence", label: "Coherence" },
  { key: "ratio", label: "T₂ / t₂Q" },
  { key: "connectivity", label: "Connectivity" },
]

export function PlatformCompare() {
  const [open, setOpen] = useState<string | null>("Superconducting")

  return (
    <div className="rounded-xl border border-border bg-card/60 p-2 md:p-4">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-muted-foreground">
              <th className="px-3 py-2 font-medium">Platform</th>
              {COLS.map((c) => (
                <th key={c.key} className="px-3 py-2 font-medium">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PLATFORMS.map((p) => {
              const on = open === p.name
              return (
                <>
                  <tr
                    key={p.name}
                    onClick={() => setOpen(on ? null : p.name)}
                    className={cn("cursor-pointer border-t border-border/60 transition-colors", on ? "bg-secondary/50" : "hover:bg-secondary/25")}
                  >
                    <td className="px-3 py-2.5 font-medium text-foreground">
                      <span className="inline-flex items-center gap-2">
                        <svg viewBox="0 0 24 24" className={cn("h-3.5 w-3.5 transition-transform", on && "rotate-90")} fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {p.name}
                      </span>
                    </td>
                    {COLS.map((c) => (
                      <td key={c.key} className="px-3 py-2.5 font-mono text-xs text-muted-foreground">
                        {p[c.key]}
                      </td>
                    ))}
                  </tr>
                  {on && (
                    <tr className="border-t border-border/40 bg-background/40">
                      <td colSpan={COLS.length + 1} className="px-4 py-3">
                        <div className="mb-1 text-xs uppercase tracking-wide text-cyan">
                          Qubit = {p.levels}
                        </div>
                        <p className="max-w-3xl text-sm leading-relaxed text-foreground/85">{p.detail}</p>
                        <div className="mt-2 text-xs text-rose">Main obstacle: {p.obstacle}</div>
                      </td>
                    </tr>
                  )}
                </>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="px-3 py-2 text-xs text-muted-foreground">
        Click a row for detail. No single number decides the comparison — what matters is the{" "}
        <span className="text-foreground">ratio</span> of coherence to gate time, together with connectivity and
        scale. These figures date quickly; check current roadmaps.
      </p>
    </div>
  )
}
