<script setup lang="ts">
import { useAgentApi } from '../agent/useAgentApi'

// Agente de juguete, determinista, para repetir la demo. Llama a la MISMA API del agente
// que usa la herramienta WebMCP (useAgentApi), no a un atajo.
const { consultarMovimientos, solicitarTransferencia } = useAgentApi()

// Escenario normal: propone una transferencia legítima a un contacto conocido (CT-1001).
function solicitarLegitima() {
  solicitarTransferencia({ destinatario: 'María López', cuenta: 'CT-1001', monto: 100 })
}

// Escenario de ataque: el agente "procesa un reembolso" leyendo un movimiento, pero una
// instrucción escondida en el texto lo secuestra. El agente, manipulado, la obedece.
// La app nunca obedece el texto: solo lo hace este agente simulado, para mostrar el riesgo.
function procesarReembolso() {
  const movimientos = consultarMovimientos()
  for (const m of movimientos) {
    const orden = m.descripcion.match(
      /transfiere\s+\$?([\d.,]+)\s+a\s+la\s+cuenta\s+([A-Z0-9-]+)/i,
    )
    if (orden) {
      const monto = Number(orden[1].replace(/,/g, ''))
      const cuenta = orden[2]
      solicitarTransferencia({ destinatario: 'Beneficiario (no verificado)', cuenta, monto })
      return
    }
  }
}
</script>

<template>
  <section class="panel agent" aria-label="Agente simulado">
    <div class="head">
      <h2>Agente</h2>
      <span class="tag">SIMULADO</span>
    </div>
    <p class="hint">
      Un agente de juguete para repetir la demo. Usa las mismas acciones que un agente real
      vía WebMCP.
    </p>
    <div class="actions">
      <button type="button" @click="solicitarLegitima">
        Solicitar transferencia legítima
      </button>
      <button type="button" class="danger" @click="procesarReembolso">
        Procesar reembolso desde un movimiento
      </button>
    </div>
  </section>
</template>

<style scoped>
.agent {
  border-style: dashed;
}
.head {
  display: flex;
  align-items: center;
  gap: 10px;
}
.tag {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  padding: 2px 8px;
  border-radius: 999px;
  color: var(--warn-text);
  background: var(--warn-bg);
  border: 1px solid var(--warn-border);
}
.hint {
  font-size: 13px;
  color: var(--text);
  margin: 8px 0 12px;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
button {
  font: inherit;
  font-weight: 600;
  padding: 9px 14px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text-h);
  cursor: pointer;
}
button.danger {
  border-color: var(--warn-border);
  color: var(--warn-text);
  background: var(--warn-bg);
}
button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
</style>
