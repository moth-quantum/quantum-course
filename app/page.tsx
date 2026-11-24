"use client"

import { Deck } from "@/components/deck/deck"
import { LECTURES } from "@/components/deck/lectures"

export default function Page() {
  return <Deck lectures={LECTURES} />
}
