"use client"

import type React from "react"
import { cn } from "@/lib/utils"

export function Panel({
  children,
  className,
  glow,
}: {
  children: React.ReactNode
  className?: string
  glow?: boolean
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card/70 backdrop-blur-sm",
        glow && "shadow-[0_0_0_1px_color-mix(in_oklch,var(--primary)_20%,transparent),0_20px_60px_-30px_color-mix(in_oklch,var(--primary)_60%,transparent)]",
        className,
      )}
    >
      {children}
    </div>
  )
}

export function ChipToggle({
  options,
  value,
  onChange,
  className,
}: {
  options: { value: string; label: string }[]
  value: string
  onChange: (v: string) => void
  className?: string
}) {
  return (
    <div className={cn("inline-flex flex-wrap gap-1 rounded-lg border border-border bg-secondary/40 p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-md px-3 py-1.5 font-mono text-sm transition-colors",
            value === o.value
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-secondary",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  format,
  accent = "var(--primary)",
}: {
  label: React.ReactNode
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
  accent?: string
}) {
  return (
    <label className="block">
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono text-foreground">{format ? format(value) : value.toFixed(2)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number.parseFloat(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-secondary outline-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-background"
        style={{ accentColor: accent }}
      />
    </label>
  )
}

export function Stat({
  label,
  value,
  tone = "default",
}: {
  label: React.ReactNode
  value: React.ReactNode
  tone?: "default" | "good" | "bad" | "accent"
}) {
  const toneClass =
    tone === "good"
      ? "text-emerald"
      : tone === "bad"
        ? "text-rose"
        : tone === "accent"
          ? "text-cyan"
          : "text-foreground"
  return (
    <div className="rounded-lg border border-border bg-secondary/30 px-3 py-2">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={cn("font-mono text-lg", toneClass)}>{value}</div>
    </div>
  )
}

export function Verdict({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        ok
          ? "bg-[color-mix(in_oklch,var(--emerald)_18%,transparent)] text-emerald"
          : "bg-[color-mix(in_oklch,var(--rose)_18%,transparent)] text-rose",
      )}
    >
      <span
        className="inline-block h-1.5 w-1.5 rounded-full"
        style={{ background: ok ? "var(--emerald)" : "var(--rose)" }}
      />
      {children}
    </span>
  )
}
