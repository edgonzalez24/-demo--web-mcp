// Formateo de moneda ficticia. El dominio guarda centavos enteros; esto es solo vista.
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

/** Formatea centavos como moneda, p. ej. 125000 -> "$1,250.00". */
export function formatMoney(cents: number): string {
  return formatter.format(cents / 100)
}

/** Como formatMoney pero con signo explícito para entradas/salidas. */
export function formatSignedMoney(cents: number): string {
  const sign = cents > 0 ? '+' : cents < 0 ? '−' : ''
  return `${sign}${formatter.format(Math.abs(cents) / 100)}`
}

/** Convierte unidades de moneda ("100", "100.5", 100.5) a centavos enteros; NaN si no es número. */
export function dollarsToCents(value: string | number): number {
  const n = Number(value)
  if (!Number.isFinite(n)) return NaN
  return Math.round(n * 100)
}
