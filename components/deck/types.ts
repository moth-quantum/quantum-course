import type { ReactNode } from "react"

export type Slide = {
  /** Stable id used for deep-linking via the hash. */
  id: string
  /** Short block label shown in the slide chrome, e.g. "Block 1 · States". */
  block?: string
  /** Slide title. */
  title: string
  /** Optional one-line subtitle under the title. */
  subtitle?: string
  /** The slide body. */
  content: ReactNode
}

export type Lecture = {
  id: string
  /** Display number, e.g. "L1". */
  tag: string
  title: string
  subtitle: string
  /** CSS color token used as the lecture accent, e.g. "var(--cyan)". */
  accent: string
  /** High-level agenda shown on the home card. */
  blocks: string[]
  /** Marks the lecture as a work in progress; surfaces a "WIP" badge. */
  wip?: boolean
  /** Which section of the home page the lecture belongs to. */
  group?: "core" | "algs" | "qec" | "vision"
  slides: Slide[]
}
