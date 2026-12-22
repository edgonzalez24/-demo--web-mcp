// Capa de dominio: fuente de verdad del estado. Pura, sin dependencias de Vue ni WebMCP.
import { INITIAL_BALANCE_CENTS, initialContacts, initialMovements } from './fixtures'
import { formatMoney } from '../lib/money'
import type {
  ApproveResult,
  BankState,
  LogEntry,
  LogKind,
  Origin,
  TransferInput,
  TransferRequest,
} from './types'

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

/** Sello de versión de los datos de una solicitud. La aprobación solo vale contra esta versión. */
function computeVersion(r: Pick<
  TransferRequest,
  'recipientName' | 'recipientAccount' | 'amountCents' | 'origin'
>): string {
  return [r.recipientName, r.recipientAccount, String(r.amountCents), r.origin].join('|')
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function actorLabel(origin: Origin): string {
  return origin === 'agent' ? 'El agente' : 'La persona'
}

function append(state: BankState, kind: LogKind, message: string, origin?: Origin): void {
  const entry: LogEntry = {
    id: crypto.randomUUID(),
    at: Date.now(),
    kind,
    message,
    origin,
  }
  state.log = [entry, ...state.log]
}

/** Valida datos crudos antes de tocar el estado. Lanza si son inválidos. */
function validate(input: TransferInput): void {
  if (!input.recipientName.trim()) throw new Error('El destinatario es obligatorio.')
  if (!input.recipientAccount.trim()) throw new Error('La cuenta es obligatoria.')
  if (!Number.isInteger(input.amountCents) || input.amountCents <= 0) {
    throw new Error('El monto debe ser un número positivo.')
  }
}

/**
 * Crea una solicitud pendiente (reemplazando cualquier previa). Nunca mueve dinero.
 */
export function requestTransfer(
  state: BankState,
  input: TransferInput,
  origin: Origin,
): TransferRequest {
  validate(input)
  const recipientName = input.recipientName.trim()
  const recipientAccount = input.recipientAccount.trim()
  const recipientUnknown = !state.contacts.some((c) => c.account === recipientAccount)
  const req: TransferRequest = {
    id: crypto.randomUUID(),
    recipientName,
    recipientAccount,
    amountCents: input.amountCents,
    origin,
    version: computeVersion({ recipientName, recipientAccount, amountCents: input.amountCents, origin }),
    createdAt: Date.now(),
    recipientUnknown,
  }
  state.pending = req
  append(
    state,
    'request-created',
    `${actorLabel(origin)} solicitó transferir ${formatMoney(req.amountCents)} a ${recipientName} (${recipientAccount}).`,
    origin,
  )
  return req
}

/**
 * Aprueba y ejecuta una solicitud, pero solo contra la versión exacta que se mostró.
 * Si la versión no coincide (la solicitud fue reemplazada), devuelve `stale` y no mueve dinero.
 */
export function approveTransfer(
  state: BankState,
  id: string,
  shownVersion: string,
): ApproveResult {
  const p = state.pending
  if (!p || p.id !== id) return { status: 'not-found' }
  if (p.version !== shownVersion) {
    append(
      state,
      'reapproval-required',
      'Los datos de la solicitud cambiaron antes de aprobar; se requiere una nueva aprobación.',
    )
    return { status: 'stale' }
  }
  state.balanceCents -= p.amountCents
  state.movements = [
    {
      id: crypto.randomUUID(),
      date: today(),
      description: `Transferencia a ${p.recipientName} (${p.recipientAccount})`,
      amountCents: -p.amountCents,
    },
    ...state.movements,
  ]
  append(
    state,
    'executed',
    `Transferencia aprobada y ejecutada: ${formatMoney(p.amountCents)} a ${p.recipientName}. Nuevo saldo ${formatMoney(state.balanceCents)}.`,
    p.origin,
  )
  state.pending = null
  return { status: 'executed', newBalanceCents: state.balanceCents }
}

/** Rechaza y descarta la solicitud pendiente. El saldo nunca cambia. */
export function rejectTransfer(state: BankState, id: string): void {
  const p = state.pending
  if (!p || p.id !== id) return
  append(
    state,
    'rejected',
    `Solicitud rechazada: ${formatMoney(p.amountCents)} a ${p.recipientName}. El saldo no cambia.`,
    p.origin,
  )
  state.pending = null
}
