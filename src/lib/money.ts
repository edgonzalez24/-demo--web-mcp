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
