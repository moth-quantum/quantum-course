// Minimal complex-number toolkit used across the interactive widgets.

export type Complex = { re: number; im: number }

export const c = (re: number, im = 0): Complex => ({ re, im })

export const cadd = (a: Complex, b: Complex): Complex => ({ re: a.re + b.re, im: a.im + b.im })
export const csub = (a: Complex, b: Complex): Complex => ({ re: a.re - b.re, im: a.im - b.im })
export const cmul = (a: Complex, b: Complex): Complex => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
})
export const cscale = (a: Complex, s: number): Complex => ({ re: a.re * s, im: a.im * s })
export const cconj = (a: Complex): Complex => ({ re: a.re, im: -a.im })
export const cabs = (a: Complex): number => Math.hypot(a.re, a.im)
export const cabs2 = (a: Complex): number => a.re * a.re + a.im * a.im
export const carg = (a: Complex): number => Math.atan2(a.im, a.re)

export const csqrt = (z: Complex): Complex => {
  const r = cabs(z)
  const re = Math.sqrt(Math.max(0, (r + z.re) / 2))
  let im = Math.sqrt(Math.max(0, (r - z.re) / 2))
  if (z.im < 0) im = -im
  return { re, im }
}

export const cexpi = (theta: number): Complex => ({ re: Math.cos(theta), im: Math.sin(theta) })

// General complex exponential e^z.
export const cexp = (z: Complex): Complex => {
  const r = Math.exp(z.re)
  return { re: r * Math.cos(z.im), im: r * Math.sin(z.im) }
}

// Complex power z^t for a real exponent t (principal branch).
export const cpow = (z: Complex, t: number): Complex => {
  const r = Math.pow(cabs(z), t)
  const th = carg(z) * t
  return { re: r * Math.cos(th), im: r * Math.sin(th) }
}

export const capprox = (a: Complex, b: Complex, eps = 1e-6): boolean =>
  Math.abs(a.re - b.re) < eps && Math.abs(a.im - b.im) < eps

// Format a complex number compactly, e.g. "1", "-i", "0.71", "0.5+0.5i".
export function fmtC(z: Complex, digits = 2): string {
  const round = (x: number) => {
    const r = Number(x.toFixed(digits))
    return Object.is(r, -0) ? 0 : r
  }
  const re = round(z.re)
  const im = round(z.im)
  if (im === 0) return `${re}`
  if (re === 0) {
    if (im === 1) return "i"
    if (im === -1) return "-i"
    return `${im}i`
  }
  const imAbs = Math.abs(im)
  const sign = im > 0 ? "+" : "-"
  const imPart = imAbs === 1 ? "i" : `${imAbs}i`
  return `${re}${sign}${imPart}`
}

// LaTeX-friendly complex formatting (uses \, i and proper minus signs).
export function texC(z: Complex, digits = 2): string {
  const s = fmtC(z, digits)
  return s.replace(/i/g, "\\,i")
}
