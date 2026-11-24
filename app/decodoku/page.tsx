import type { Metadata } from "next"
import { Decodoku } from "@/components/qec/decodoku"

export const metadata: Metadata = {
  title: "Decodoku — Quantum Error Correction Puzzle",
  description:
    "Play decoder: move the defects left by errors so they cancel or vanish into a boundary, without completing a logical error.",
}

export default function DecodokuPage() {
  return <Decodoku />
}
