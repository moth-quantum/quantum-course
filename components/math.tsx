"use client"

import { useMemo } from "react"
import katex from "katex"

export function Tex({ children, className }: { children: string; className?: string }) {
  const html = useMemo(
    () => katex.renderToString(children, { throwOnError: false, displayMode: false }),
    [children],
  )
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
}

export function TexBlock({ children, className }: { children: string; className?: string }) {
  const html = useMemo(
    () => katex.renderToString(children, { throwOnError: false, displayMode: true }),
    [children],
  )
  return (
    <div
      className={"overflow-x-auto py-1 " + (className ?? "")}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
