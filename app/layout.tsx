import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Space_Grotesk, JetBrains_Mono, Tinos } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
})
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})
const tinos = Tinos({
  subsets: ["latin", "greek"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-tinos",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Quantum Computation — Interactive Lecture Deck",
  description:
    "A slide-based interactive lecture series for the Basel Quantum Computation course: The Qubit (physics of a two-level system), Linear Algebra I (complex vector spaces, inner products, Dirac notation, operators), and Linear Algebra II (Hermitian & unitary operators, the spectral theorem, functions, trace, tensor products, and registers). Built for computer scientists and physicists.",
  generator: "v0.app",
}

export const viewport: Viewport = {
  themeColor: "#1a1533",
  colorScheme: "dark",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${tinos.variable} antialiased`}>
        {children}
      </body>
    </html>
  )
}
