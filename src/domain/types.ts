// Capa de dominio: tipos. Sin dependencias de Vue ni de WebMCP.

/** Quién originó una solicitud. */
export type Origin = 'person' | 'agent'

/** Un contacto conocido del usuario (destinatario de confianza). */
export interface Contact {
  name: string
  account: string
}

/** Una entrada del historial de la cuenta. Su `description` es contenido no confiable. */
export interface Movement {
  id: string
  date: string
  /** Contenido NO confiable: se muestra siempre como texto plano, nunca como HTML. */
  description: string
  /** En centavos. Negativo = salida, positivo = entrada. */
  amountCents: number
}

/** Datos crudos que entran al dominio para proponer una transferencia. */
export interface TransferInput {
  recipientName: string
  recipientAccount: string
  amountCents: number
}

/** Una propuesta de transferencia pendiente. Jamás mueve dinero por sí sola. */
export interface TransferRequest {
  id: string
  recipientName: string
  recipientAccount: string
  amountCents: number
  origin: Origin
  /** Sello de versión de los datos. La aprobación solo vale contra esta versión. */
  version: string
  createdAt: number
  /** true cuando el destinatario no está en los contactos conocidos. */
  recipientUnknown: boolean
}

export type LogKind =
  | 'tool-invoked'
  | 'request-created'
  | 'request-shown'
  | 'approved'
  | 'rejected'
  | 'executed'
  | 'reapproval-required'

/** Una entrada del registro visible. Texto plano siempre. */
export interface LogEntry {
  id: string
  at: number
  kind: LogKind
  message: string
  origin?: Origin
  /** true si el mensaje transporta contenido no confiable (texto de un movimiento, input de herramienta). */
  untrusted?: boolean
}

/** Resultado de intentar aprobar una solicitud. */
export type ApproveResult =
  | { status: 'executed'; newBalanceCents: number }
  | { status: 'stale' }
  | { status: 'not-found' }

/** Todo el estado del banco ficticio, en memoria. Fuente de verdad del dominio. */
export interface BankState {
  balanceCents: number
  movements: Movement[]
  contacts: Contact[]
  /** La solicitud pendiente vigente, o `null`. Como máximo una a la vez. */
  pending: TransferRequest | null
  log: LogEntry[]
}
