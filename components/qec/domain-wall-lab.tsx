"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Panel, Verdict } from "@/components/lecture/kit"

const D = 11
const START = [1, 2, 3, 8]

function Row({ base, errors, onToggle }: { base: number; errors: Set<number>; onToggle: (k: number) => void }) {
  const bits = Array.from({ length: D }, (_, k) => (errors.has(k) ? 1 - base : base))
  return (
    <div className="flex flex-wrap items-center font-mono text-xl md:text-2xl">
      {bits.map((b, k) => (
        <span key={k} className="flex items-center">
          <button
            type="button"
            onClick={() => onToggle(k)}
            aria-label={`Flip bit ${k + 1}`}
            className={cn(
              "grid h-10 w-8 place-items-center rounded-md transition-colors hover:bg-secondary",
              errors.has(k) ? "text-rose" : "text-foreground",
            )}
          >
            {b}
          </button>
          {k < D - 1 && (
            <span className={cn("w-5 text-center", b !== bits[k + 1] ? "text-cyan" : "text-transparent")} aria-hidden>
              {"\u2260"}
            </span>
          )}
        </span>
      ))}
    </div>
  )
}

/** The same error pattern on encoded 0 and encoded 1 gives identical parities. */
export function DomainWallLab() {
  const [errors, setErrors] = useState(() => new Set(START))
  const toggle = (k: number) =>
    setErrors((s) => {
      const n = new Set(s)
      if (n.has(k)) n.delete(k)
      else n.add(k)
      return n
    })
  const syndrome = Array.from({ length: D - 1 }, (_, k) => Number(errors.has(k) !== errors.has(k + 1)))
  const majorityFlipped = errors.size > D / 2

  return (
    <Panel className="p-5">
      <p className="mb-4 text-sm text-muted-foreground">
        Click any bit to flip it. The same flips are applied to both encoded values; the cyan marks are the neighbour
        parities that differ.
      </p>
      <div className="space-y-3 overflow-x-auto">
        <div>
          <div className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">Encoded 0</div>
          <Row base={0} errors={errors} onToggle={toggle} />
        </div>
        <div>
          <div className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">Encoded 1</div>
          <Row base={1} errors={errors} onToggle={toggle} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-4 text-sm">
        <span className="text-muted-foreground">Syndrome</span>
        <span className="font-mono text-base tracking-wider">{syndrome.join("")}</span>
        <Verdict ok>identical for 0 and 1</Verdict>
        {majorityFlipped && <Verdict ok={false}>more than half flipped: decoding will guess wrong</Verdict>}
        <button
          type="button"
          onClick={() => setErrors(new Set())}
          className="ml-auto rounded-md border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
        >
          Clear
        </button>
      </div>
    </Panel>
  )
}
