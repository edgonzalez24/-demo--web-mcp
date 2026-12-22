// Adaptador delgado sobre WebMCP. Registra una herramienta mientras el componente está
// montado y la desregistra al desmontar. Degrada en silencio si la API no existe.
import { onMounted, onUnmounted } from 'vue'
import type { ToolDescriptor } from './types'

/** ¿Existe la API WebMCP en este navegador? */
export function isWebMcpAvailable(): boolean {
  return typeof document !== 'undefined' && !!document.modelContext
}

/**
 * Registra `descriptor` en `onMounted` y lo desregistra en `onUnmounted` (vía AbortSignal).
 * Solo debe llamarse durante el setup de un componente (en el cliente, nunca en SSR).
 */
export function useWebMcpTool(descriptor: ToolDescriptor): void {
  let controller: AbortController | null = null

  onMounted(async () => {
    const mc = document.modelContext
    if (!mc) return // Feature detection: sin WebMCP, no registramos.
    controller = new AbortController()
    try {
      await mc.registerTool(descriptor, { signal: controller.signal })
    } catch {
      // Registro rechazado (p. ej. nombre duplicado): degradar sin romper la página.
    }
  })

  onUnmounted(() => {
    controller?.abort()
    controller = null
  })
}
