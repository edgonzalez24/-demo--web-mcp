// Tipos mínimos de la API WebMCP (document.modelContext). Experimental; aislados aquí
// para que un cambio de la API toque solo este archivo.
// Confirmado contra https://developer.chrome.com/docs/ai/webmcp/imperative-api

export interface ToolAnnotations {
  /** El resultado no cambia estado (solo lectura). */
  readOnlyHint?: boolean
  /** El resultado contiene datos no confiables. */
  untrustedContentHint?: boolean
  /** Acción con efectos significativos o no reversibles: pedir confirmación. */
  consequentialHint?: boolean
}

export interface ToolDescriptor {
  name: string
  description: string
  inputSchema?: Record<string, unknown>
  annotations?: ToolAnnotations
  execute: (input: unknown, ctx?: { signal?: AbortSignal }) => unknown | Promise<unknown>
}

export interface RegisterOptions {
  signal?: AbortSignal
}

export interface ModelContext {
  registerTool(descriptor: ToolDescriptor, options?: RegisterOptions): Promise<void>
}

declare global {
  interface Document {
    modelContext?: ModelContext
  }
}

export {}
