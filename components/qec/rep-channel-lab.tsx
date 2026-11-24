"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { ChipToggle, Panel, Slider, Stat, Verdict } from "@/components/lecture/kit"
import { majorityFailure } from "./rep-math"

type Shot = { sent: number; received: number[]; decoded: number }

function transmit(bit: number, d: number, p: number): Shot {
  const received = Array.from({ length: d }, () => (Math.random() < p ? 1 - bit : bit))
  const ones = received.reduce((a, b) => a + b, 0)
  return { sent: bit, received, decoded: ones > d / 2 ? 1 : 0 }
}

/** Send a yes/no answer down a noisy line, repeated d times, decoded by majority vote. */
export function RepChannelLab() {
  const [bit, setBit] = useState(1)
  const [d, setD] = useState(3)
  const [p, setP] = useState(0.1)
  const [shot, setShot] = useState<Shot | null>(null)
  const [tally, setTally] = useState({ n: 0, fail: 0 })

  const send = (count: number) => {
    let last: Shot | null = null
    let fail = 0
    for (let k = 0; k < count; k++) {
      last = transmit(bit, d, p)
      if (last.decoded !== last.sent) fail++
    }
    setShot(last)
    setTally((t) => ({ n: t.n + count, fail: t.fail + fail }))
  }

  const reset = (fn: () => void) => {
    fn()
    setShot(null)
    setTally({ n: 0, fail: 0 })
  }

  const theory = majorityFailure(p, d)
  const word = (b: number) => (b ? "yes" : "no")

  return (
    <Panel className="p-5">
      <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <div>
            <div className="mb-1.5 text-sm text-muted-foreground">Your answer</div>
            <ChipToggle
              options={[
                { value: "1", label: "yes = 1" },
                { value: "0", label: "no = 0" },
              ]}
              value={String(bit)}
              onChange={(v) => reset(() => setBit(Number(v)))}
            />
          </div>
          <div>
            <div className="mb-1.5 text-sm text-muted-foreground">Repetitions d</div>
            <ChipToggle
              options={[1, 3, 5, 7, 9].map((k) => ({ value: String(k), label: String(k) }))}
              value={String(d)}
              onChange={(v) => reset(() => setD(Number(v)))}
            />
          </div>
          <Slider
            label="Flip probability p"
            value={p}
            min={0}
            max={0.5}
            step={0.01}
            onChange={(v) => reset(() => setP(v))}
            accent="var(--rose)"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => send(1)}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Send once
            </button>
            <button
              type="button"
              onClick={() => send(1000)}
              className="rounded-lg border border-border bg-secondary/60 px-4 py-2 text-sm font-medium hover:bg-secondary"
            >
              Send 1000 times
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-secondary/20 p-4">
            <div className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">What arrives</div>
            {shot ? (
              <>
                <div className="flex flex-wrap gap-1.5 font-mono text-2xl">
                  {shot.received.map((b, k) => (
                    <span
                      key={k}
                      className={cn(
                        "grid h-10 w-9 place-items-center rounded-md border",
                        b !== shot.sent ? "border-rose/60 bg-rose/15 text-rose" : "border-border text-foreground",
                      )}
                    >
                      {b}
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Majority vote:</span>
                  <span className="font-mono font-semibold">{word(shot.decoded)}</span>
                  <Verdict ok={shot.decoded === shot.sent}>
                    {shot.decoded === shot.sent ? "message survives" : "logical error"}
                  </Verdict>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Press send to transmit your answer.</p>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Sent" value={tally.n} />
            <Stat
              label="Observed fail"
              value={tally.n ? (tally.fail / tally.n).toFixed(3) : "\u2014"}
              tone={tally.n && tally.fail / tally.n > p ? "bad" : "default"}
            />
            <Stat label="Theory" value={theory < 1e-3 ? theory.toExponential(1) : theory.toFixed(3)} tone="accent" />
          </div>
          <p className="text-xs text-muted-foreground">
            Without encoding the failure rate is just p = {p.toFixed(2)}. Repetition wins whenever p is below 1/2.
          </p>
        </div>
      </div>
    </Panel>
  )
}
