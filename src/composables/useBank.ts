// Envoltura reactiva (Vue) sobre la capa de dominio pura. Singleton a nivel de módulo.
// El estado vive en memoria y se reinicia en cada carga de la página.
import { reactive, readonly } from 'vue'
import {
  approveTransfer,
  createInitialState,
  rejectTransfer,
  requestTransfer,
} from '../domain/bank'
import type { Origin, TransferInput } from '../domain/types'

const state = reactive(createInitialState())

export function useBank() {
  return {
    /** Vista de solo lectura del estado del dominio. */
    state: readonly(state),

    /** Crea una solicitud pendiente. Nunca mueve dinero. */
    requestTransfer: (input: TransferInput, origin: Origin = 'person') =>
      requestTransfer(state, input, origin),

    /** Aprueba y ejecuta, solo contra la versión mostrada. */
    approve: (id: string, shownVersion: string) => approveTransfer(state, id, shownVersion),

    /** Rechaza y descarta la solicitud pendiente. */
    reject: (id: string) => rejectTransfer(state, id),
  }
}
