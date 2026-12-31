/** Non-Abelian charges borrow the original Decodoku logo's lettering. */
export function logoGlyphClass(label: string) {
  if (label === "Φ") return "font-logo font-bold not-italic text-logo-phi fill-logo-phi"
  if (label === "Λ") return "font-logo font-bold not-italic text-logo-lambda fill-logo-lambda"
  return ""
}
