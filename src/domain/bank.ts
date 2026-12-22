// Capa de dominio: fuente de verdad del estado. Pura, sin dependencias de Vue ni WebMCP.
import { INITIAL_BALANCE_CENTS, initialContacts, initialMovements } from './fixtures'
import type { BankState } from './types'

/** Construye el estado inicial con los datos ficticios. Cada carga empieza igual. */
export function createInitialState(): BankState {
  return {
    balanceCents: INITIAL_BALANCE_CENTS,
    movements: initialMovements(),
    contacts: initialContacts(),
    pending: null,
    log: [],
  }
}
