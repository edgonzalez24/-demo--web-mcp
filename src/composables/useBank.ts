// Envoltura reactiva (Vue) sobre la capa de dominio pura. Singleton a nivel de módulo.
// El estado vive en memoria y se reinicia en cada carga de la página.
import { reactive, readonly } from 'vue'
import { createInitialState } from '../domain/bank'

const state = reactive(createInitialState())

export function useBank() {
  return {
    /** Vista de solo lectura del estado del dominio. */
    state: readonly(state),
  }
}
