"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import type { Lecture } from "./types"

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-border bg-secondary/60 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
      {children}
    </kbd>
  )
}

export function Deck({ lectures }: { lectures: Lecture[] }) {
  const [active, setActive] = useState<number | null>(null)
  const [slide, setSlide] = useState(0)
  const [agenda, setAgenda] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const lecture = active === null ? null : lectures[active]
  const total = lecture?.slides.length ?? 0

  // Deep-link via hash: #L1-3
  useEffect(() => {
    const apply = () => {
      const m = /^#([a-z0-9]+)-(\d+)$/i.exec(window.location.hash)
      if (!m) return
      const li = lectures.findIndex((l) => l.id === m[1])
      if (li >= 0) {
        setActive(li)
        setSlide(Math.max(0, Math.min(lectures[li].slides.length - 1, Number(m[2]) - 1)))
      }
    }
    apply()
    window.addEventListener("hashchange", apply)
    return () => window.removeEventListener("hashchange", apply)
  }, [lectures])

  useEffect(() => {
    if (lecture) window.history.replaceState(null, "", `#${lecture.id}-${slide + 1}`)
  }, [lecture, slide])

  // Reset scroll to top on slide change
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [slide, active])

  const go = useCallback(
    (dir: 1 | -1) => {
      setSlide((s) => Math.max(0, Math.min(total - 1, s + dir)))
    },
    [total],
  )

  const openLecture = useCallback((i: number) => {
    setActive(i)
    setSlide(0)
    setAgenda(false)
  }, [])

  const home = useCallback(() => {
    setActive(null)
    setAgenda(false)
    window.history.replaceState(null, "", "#")
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (active === null) return
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault()
        go(1)
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault()
        go(-1)
      } else if (e.key === "Escape") {
        if (agenda) setAgenda(false)
        else home()
      } else if (e.key.toLowerCase() === "g") {
        setAgenda((a) => !a)
      } else if (e.key.toLowerCase() === "f") {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.()
        else document.exitFullscreen?.()
      } else if (e.key === "Home") {
        setSlide(0)
      } else if (e.key === "End") {
        setSlide(total - 1)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [active, agenda, go, home, total])

  if (active === null || !lecture) {
    return <Home lectures={lectures} onOpen={openLecture} />
  }

  const s = lecture.slides[slide]

  return (
    <div className="quantum-bg flex h-[100dvh] flex-col overflow-hidden">
      {/* Progress bar */}
      <div className="h-1 w-full bg-secondary/40">
        <div
          className="h-full transition-[width] duration-300"
          style={{ width: `${((slide + 1) / total) * 100}%`, background: lecture.accent }}
        />
      </div>

      {/* Header */}
      <header className="flex items-center gap-3 border-b border-border/60 px-4 py-2.5 md:px-6">
        <button
          onClick={home}
          className="group flex items-center gap-2 rounded-lg px-2 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Back to lecture list"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="hidden sm:inline">Lectures</span>
        </button>
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="grid h-6 w-8 shrink-0 place-items-center rounded-md font-mono text-xs font-bold"
            style={{ background: `color-mix(in oklch, ${lecture.accent} 22%, transparent)`, color: lecture.accent }}
          >
            {lecture.tag}
          </span>
          <span className="truncate font-display text-sm font-semibold md:text-base">{lecture.title}</span>
          {lecture.wip && (
            <span className="shrink-0 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              WIP
            </span>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {s.block && (
            <span className="hidden rounded-full border border-border bg-card/60 px-2.5 py-1 text-xs text-muted-foreground md:inline">
              {s.block}
            </span>
          )}
          <button
            onClick={() => setAgenda((a) => !a)}
            className="rounded-lg border border-border bg-card/60 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Toggle slide overview"
          >
            <span className="font-mono">{slide + 1}</span>
            <span className="text-muted-foreground/60"> / {total}</span>
          </button>
        </div>
      </header>

      {/* Slide body */}
      <div ref={scrollRef} className="relative flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-5xl flex-col px-4 py-6 md:px-8 md:py-10">
          <div className="mb-4">
            {s.block && <div className="mb-1 text-xs font-semibold uppercase tracking-widest md:hidden" style={{ color: lecture.accent }}>{s.block}</div>}
            <h2 className="text-balance font-display text-2xl font-bold leading-tight md:text-4xl">{s.title}</h2>
            {s.subtitle && <p className="mt-1.5 text-pretty text-muted-foreground md:text-lg">{s.subtitle}</p>}
          </div>
          <div className="flex flex-col gap-4">{s.content}</div>
        </div>
      </div>

      {/* Footer nav */}
      <footer className="flex items-center gap-3 border-t border-border/60 px-4 py-2.5 md:px-6">
        <button
          onClick={() => go(-1)}
          disabled={slide === 0}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-card/60 px-3 py-1.5 text-sm transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="hidden sm:inline">Prev</span>
        </button>

        {/* Dots */}
        <div className="mx-auto flex max-w-full items-center gap-1.5 overflow-x-auto px-2">
          {lecture.slides.map((sl, i) => (
            <button
              key={sl.id}
              onClick={() => setSlide(i)}
              title={sl.title}
              aria-label={`Go to slide ${i + 1}: ${sl.title}`}
              className={cn("h-2 rounded-full transition-all", i === slide ? "w-6" : "w-2 bg-secondary hover:bg-muted-foreground/50")}
              style={i === slide ? { background: lecture.accent } : undefined}
            />
          ))}
        </div>

        <div className="hidden items-center gap-2 text-[11px] text-muted-foreground lg:flex">
          <Kbd>←</Kbd>
          <Kbd>→</Kbd>
          <span>navigate</span>
          <Kbd>G</Kbd>
          <span>overview</span>
          <Kbd>F</Kbd>
          <span>full</span>
        </div>

        <button
          onClick={() => go(1)}
          disabled={slide === total - 1}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          style={{ background: lecture.accent }}
        >
          <span className="hidden sm:inline">Next</span>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </footer>

      {/* Agenda overlay */}
      {agenda && (
        <div className="absolute inset-0 z-20 flex flex-col bg-background/90 backdrop-blur-sm">
          <div className="flex items-center justify-between border-b border-border/60 px-6 py-3">
            <h3 className="font-display text-lg font-semibold">{lecture.title} — overview</h3>
            <button onClick={() => setAgenda(false)} className="rounded-lg border border-border px-3 py-1.5 text-sm hover:border-primary">
              Close
            </button>
          </div>
          <div className="grid flex-1 gap-2 overflow-y-auto p-6 sm:grid-cols-2 lg:grid-cols-3">
            {lecture.slides.map((sl, i) => (
              <button
                key={sl.id}
                onClick={() => {
                  setSlide(i)
                  setAgenda(false)
                }}
                className={cn(
                  "flex flex-col gap-1 rounded-xl border p-4 text-left transition-colors",
                  i === slide ? "border-primary bg-card" : "border-border bg-card/50 hover:border-muted-foreground/50",
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  {sl.block && <span className="text-[10px] uppercase tracking-wider" style={{ color: lecture.accent }}>{sl.block}</span>}
                </div>
                <span className="font-medium leading-snug">{sl.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const UPCOMING_QEC = [
  { tag: "RC", title: "The repetition code" },
  { tag: "SC", title: "The surface code" },
  { tag: "SF", title: "The stabilizer formalism" },
]

function Home({ lectures, onOpen }: { lectures: Lecture[]; onOpen: (i: number) => void }) {
  const indexed = lectures.map((l, i) => ({ l, i }))
  return (
    <div className="quantum-bg min-h-[100dvh]">
      <div className="mx-auto max-w-5xl px-4 py-14 md:py-20">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Quantum Computation — University of Basel
        </div>
        <h1 className="max-w-3xl text-balance font-display text-4xl font-bold leading-tight md:text-6xl">
          Quantum Computation and{" "}
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Error Correction</span>
        </h1>
        <p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
          Interactive lectures accompanying a course on quantum computing at the University of Basel by Moth Quantum
        </p>

        <h2 className="mt-12 font-display text-2xl font-bold leading-tight md:text-3xl">From qubits to linear algebra</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {indexed.filter(({ l }) => (l.group ?? "core") === "core").map(({ l, i }) => (
            <LectureCard key={l.id} l={l} onOpen={() => onOpen(i)} />
          ))}
        </div>

        <h2 className="mt-14 font-display text-2xl font-bold leading-tight md:text-3xl">Quantum algorithms</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {indexed.filter(({ l }) => l.group === "algs").map(({ l, i }) => (
            <LectureCard key={l.id} l={l} onOpen={() => onOpen(i)} />
          ))}
        </div>

        <h2 className="mt-14 font-display text-2xl font-bold leading-tight md:text-3xl">Noise, mitigation and error correction</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {indexed.filter(({ l }) => l.group === "qec").map(({ l, i }) => (
            <LectureCard key={l.id} l={l} onOpen={() => onOpen(i)} />
          ))}
          {UPCOMING_QEC.filter((u) => !lectures.some((l) => l.tag === u.tag)).map((l) => (
            <div
              key={l.tag}
              aria-disabled="true"
              className="flex flex-col rounded-2xl border border-dashed border-border bg-card/40 p-5 text-left"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-9 w-11 place-items-center rounded-lg bg-secondary font-mono text-sm font-bold text-muted-foreground">
                  {l.tag}
                </span>
                <span className="rounded-full border border-border bg-secondary/60 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Coming soon
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold leading-tight">{l.title}</h3>
            </div>
          ))}
        </div>

        <h2 className="mt-14 font-display text-2xl font-bold leading-tight md:text-3xl">Vision</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {indexed.filter(({ l }) => l.group === "vision").map(({ l, i }) => (
            <LectureCard key={l.id} l={l} onOpen={() => onOpen(i)} />
          ))}
        </div>

        <h2 className="mt-14 font-display text-2xl font-bold leading-tight md:text-3xl">Interactive Demos</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {DEMOS.map((d) => (
            <DemoCard key={d.href} {...d} />
          ))}
        </div>

        <p className="mt-10 text-sm text-muted-foreground">
          Tip: inside a lecture use <Kbd>←</Kbd> <Kbd>→</Kbd> to move, <Kbd>G</Kbd> for the overview grid, <Kbd>F</Kbd> for
          fullscreen, and <Kbd>Esc</Kbd> to return here.
        </p>
      </div>
    </div>
  )
}

type Demo = {
  href: string
  tag: string
  accent: string
  title: string
  desc: string
  external?: boolean
  wip?: boolean
}

const DEMOS: Demo[] = [
  {
    href: "https://hello-qubits.vercel.app",
    tag: "HQ",
    accent: "var(--cyan)",
    title: "Hello Qubits",
    desc: "A hands-on introduction to qubits and quantum circuits, by Moth Quantum.",
    external: true,
  },
  {
    href: "/decodoku",
    tag: "DK",
    accent: "var(--rose)",
    title: "Decodoku",
    desc: "Play decoder: match up the defects left by errors without completing a logical error.",
    wip: true,
  },
  {
    href: "/majorana",
    tag: "ML",
    accent: "var(--violet)",
    title: "Majorana lattice",
    desc: "Create, teleport, braid and fuse Majorana modes in a matching code, one link measurement at a time.",
    wip: true,
  },
]

function DemoCard({ href, tag, accent, title, desc, external, wip }: Demo) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex flex-col rounded-2xl border border-border bg-card/60 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[color:var(--accent)] hover:shadow-[0_20px_60px_-30px_var(--accent)]"
    >
      <div className="flex items-center justify-between">
        <span
          className="grid h-9 w-11 place-items-center rounded-lg font-mono text-sm font-bold"
          style={{ background: `color-mix(in oklch, ${accent} 22%, transparent)`, color: accent }}
        >
          {tag}
        </span>
        <div className="flex items-center gap-2">
          {wip && (
            <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              WIP
            </span>
          )}
          {external && <span className="sr-only">(opens in a new tab)</span>}
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <h3 className="mt-4 font-display text-xl font-bold leading-tight">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{desc}</p>
    </a>
  )
}

function LectureCard({ l, onOpen }: { l: Lecture; onOpen: () => void }) {
  return (
            <button
              onClick={onOpen}
              className="group flex flex-col rounded-2xl border border-border bg-card/60 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[color:var(--accent)] hover:shadow-[0_20px_60px_-30px_var(--accent)]"
            >
              <div className="flex items-center justify-between">
                <span
                  className="grid h-9 w-11 place-items-center rounded-lg font-mono text-sm font-bold"
                  style={{ background: `color-mix(in oklch, ${l.accent} 22%, transparent)`, color: l.accent }}
                >
                  {l.tag}
                </span>
                <div className="flex items-center gap-2">
                  {l.wip && (
                    <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      WIP
                    </span>
                  )}
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
              <h2 className="mt-4 font-display text-xl font-bold leading-tight">{l.title}</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">{l.subtitle}</p>
              <ul className="mt-4 space-y-1.5 border-t border-border/60 pt-4">
                {l.blocks.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm text-foreground/80">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full" style={{ background: l.accent }} />
                    {b}
                  </li>
                ))}
              </ul>
              <div className="mt-4 text-xs text-muted-foreground">{l.slides.length} slides</div>
            </button>
  )
}
