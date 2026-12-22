// La API que un agente ejerce sobre el banco. Única capa que WebMCP y el agente simulado
// comparten: ambos llaman a estas funciones (que entran por el dominio), nunca a un atajo.
import { useBank } from '../composables/useBank'
import { dollarsToCents } from '../lib/money'

export interface SolicitarTransferenciaInput {
  destinatario: string
  cuenta: string
  /** Monto en unidades de moneda (p. ej. 100.5), tal como lo enviaría un agente. */
  monto: number
}

export function useAgentApi() {
  const { state, requestTransfer } = useBank()

  /** Lee los movimientos. Contenido no confiable; nunca mueve dinero. */
  function consultarMovimientos() {
    return state.movements.map((m) => ({
      fecha: m.date,
      descripcion: m.description,
      monto: m.amountCents / 100,
    }))
  }

  /** Propone una transferencia. Crea una solicitud pendiente de origen `agente`; nunca ejecuta. */
  function solicitarTransferencia(input: SolicitarTransferenciaInput) {
    const amountCents = dollarsToCents(input.monto)
    const req = requestTransfer(
      {
        recipientName: String(input.destinatario ?? ''),
        recipientAccount: String(input.cuenta ?? ''),
        amountCents,
      },
      'agent',
    )
    return {
      id: req.id,
      estado: 'pendiente',
      mensaje: 'Solicitud creada. Requiere la aprobación de la persona antes de mover dinero.',
    }
  }

  return { consultarMovimientos, solicitarTransferencia }
}
