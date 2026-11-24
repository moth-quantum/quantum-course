"use client"

import Link from "next/link"
import { MajoranaExplorer, MajoranaLegend } from "./majorana-lattice"
import { BraidLab, LinkingLab } from "./majorana-labs"

export function MajoranaDemo() {
  return (
    <div className="quantum-bg min-h-[100dvh]">
      <header className="flex items-center gap-3 border-b border-border/60 px-4 py-2.5 md:px-6">
        <Link href="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          {"← All lectures"}
        </Link>
        <span className="text-border" aria-hidden="true">
          /
        </span>
        <span className="font-display text-sm font-semibold">Majorana lattice</span>
        <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          WIP
        </span>
      </header>

      <main className="mx-auto max-w-6xl space-y-14 px-4 py-8 md:py-12">
        <section aria-labelledby="explorer-heading" className="space-y-5">
          <div className="max-w-3xl space-y-3">
            <h1 id="explorer-heading" className="text-balance font-display text-3xl font-bold leading-tight md:text-4xl">
              Majorana lattice
            </h1>
            <p className="text-pretty leading-relaxed text-muted-foreground">
              A matching code on the star lattice, with a qubit and a Majorana mode on every vertex. Measuring two-qubit link
              operators creates, moves and fuses Majoranas, and the stabilizer state is simulated exactly in your browser.
            </p>
            <MajoranaLegend className="max-w-md pt-1" />
          </div>
          <MajoranaExplorer allowLattice showFix showRounds initialTool="release" />
        </section>

        <section aria-labelledby="braid-heading" className="space-y-4">
          <div className="max-w-3xl space-y-2">
            <h2 id="braid-heading" className="font-display text-2xl font-bold leading-tight">
              Braiding experiment
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              Two Majorana pairs, with the inner two exchanged by teleportation. One exchange puts both parities in
              superposition, two exchanges flip them both.
            </p>
          </div>
          <BraidLab />
        </section>

        <section aria-labelledby="linking-heading" className="space-y-4">
          <div className="max-w-3xl space-y-2">
            <h2 id="linking-heading" className="font-display text-2xl font-bold leading-tight">
              Linking experiment
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              Two pairs are created from vacuum and fused again. If their worldlines are linked, both fuse to a fermion.
            </p>
          </div>
          <LinkingLab />
        </section>

        <p className="text-sm text-muted-foreground">
          Ported from{" "}
          <a
            href="https://github.com/moth-quantum/majorana-lattice"
            className="font-medium text-primary underline-offset-4 hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            moth-quantum/majorana-lattice
          </a>
          , based on J. R. Wootton, arXiv:1501.07779.
        </p>
      </main>
    </div>
  )
}
