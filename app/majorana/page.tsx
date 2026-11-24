import type { Metadata } from "next"
import { MajoranaDemo } from "@/components/qec/majorana-demo"

export const metadata: Metadata = {
  title: "Majorana Lattice — Braiding by Code Deformation",
  description:
    "Create, move, braid and fuse Majorana modes in a matching code by measuring two-qubit link operators, simulated exactly in the browser.",
}

export default function MajoranaPage() {
  return <MajoranaDemo />
}
