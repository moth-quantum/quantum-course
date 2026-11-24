"use client"

import type React from "react"
import { cn } from "@/lib/utils"
import { Tex, TexBlock } from "@/components/math"

/** The lead paragraph at the top of a slide. */
export function Lead({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("max-w-3xl text-pretty text-lg leading-relaxed text-muted-foreground", className)}>{children}</p>
}

/** A large centered formula, for the "one equation" moment on a slide. */
export function Formula({ children, className }: { children: string; className?: string }) {
  return (
    <div
      className={cn(
        "my-1 rounded-xl border border-border bg-card/50 px-4 py-3 text-center [&_.katex]:text-[1.35rem] md:[&_.katex]:text-[1.6rem]",
        className,
      )}
    >
      <TexBlock>{children}</TexBlock>
    </div>
  )
}

/** A bulleted list with generous, legible spacing. */
export function Bullets({
  items,
  className,
  marker = "var(--primary)",
}: {
  items: React.ReactNode[]
  className?: string
  marker?: string
}) {
  return (
    <ul className={cn("space-y-2.5", className)}>
      {items.map((it, i) => (
        <li key={i} className="flex gap-3 text-base leading-relaxed text-foreground/90">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: marker }} />
          <span className="min-w-0">{it}</span>
        </li>
      ))}
    </ul>
  )
}

/** Two-column layout that stacks on small screens. */
export function TwoCol({
  left,
  right,
  className,
  ratio = "1fr 1fr",
}: {
  left: React.ReactNode
  right: React.ReactNode
  className?: string
  ratio?: string
}) {
  return (
    <div className={cn("grid gap-5 md:[grid-template-columns:var(--cols)]", className)} style={{ ["--cols" as string]: ratio }}>
      <div className="min-w-0">{left}</div>
      <div className="min-w-0">{right}</div>
    </div>
  )
}

export function Card({
  title,
  tone = "default",
  children,
  className,
}: {
  title?: React.ReactNode
  tone?: "default" | "cyan" | "violet" | "emerald" | "rose" | "amber"
  children: React.ReactNode
  className?: string
}) {
  const toneText =
    tone === "cyan"
      ? "text-cyan"
      : tone === "violet"
        ? "text-violet"
        : tone === "emerald"
          ? "text-emerald"
          : tone === "rose"
            ? "text-rose"
            : tone === "amber"
              ? "text-amber"
              : "text-foreground"
  return (
    <div className={cn("rounded-xl border border-border bg-card/60 p-4", className)}>
      {title && <div className={cn("mb-2 font-display text-sm font-semibold uppercase tracking-wide", toneText)}>{title}</div>}
      {children}
    </div>
  )
}

/** Callout box: idea / note / warn / physics. */
export function Callout({
  children,
  variant = "idea",
  label,
}: {
  children: React.ReactNode
  variant?: "idea" | "note" | "warn" | "physics" | "cs"
  label?: string
}) {
  const map = {
    idea: { c: "var(--primary)", l: "Key idea" },
    note: { c: "var(--cyan)", l: "Note" },
    warn: { c: "var(--rose)", l: "Watch out" },
    physics: { c: "var(--emerald)", l: "Summary" },
    cs: { c: "var(--emerald)", l: "Summary" },
  }[variant]
  return (
    <div
      className="rounded-xl border-l-4 bg-card/50 py-3 pl-4 pr-4"
      style={{ borderLeftColor: map.c, background: `color-mix(in oklch, ${map.c} 7%, transparent)` }}
    >
      <div className="mb-1 text-xs font-semibold uppercase tracking-wider" style={{ color: map.c }}>
        {label ?? map.l}
      </div>
      <div className="text-[15px] leading-relaxed text-foreground/90">{children}</div>
    </div>
  )
}

/** Inline definition term. */
export function Term({ children }: { children: React.ReactNode }) {
  return <strong className="font-semibold text-foreground">{children}</strong>
}

export { Tex, TexBlock }
