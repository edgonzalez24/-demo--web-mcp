<script setup lang="ts">
import ActivityLog from './components/ActivityLog.vue'
import BalancePanel from './components/BalancePanel.vue'
import ConfirmationPanel from './components/ConfirmationPanel.vue'
import MovementList from './components/MovementList.vue'
import SimulatedAgent from './components/SimulatedAgent.vue'
import TransferForm from './components/TransferForm.vue'
import { useBank } from './composables/useBank'
import { useBankTools } from './webmcp/useBankTools'
import { isWebMcpAvailable } from './webmcp/useWebMcpTool'

const { state, approve, reject } = useBank()

// Registra las herramientas WebMCP (si la API existe). Degrada en silencio si no.
useBankTools()
const webmcpAvailable = isWebMcpAvailable()

function onApprove(id: string, shownVersion: string) {
  approve(id, shownVersion)
}
function onReject(id: string) {
  reject(id)
}
</script>

<template>
  <main class="app">
    <header class="head">
      <h1>Banco ficticio · WebMCP</h1>
      <p class="sub">
        El agente puede proponer una transferencia; solo tú puedes autorizarla.
      </p>
      <p class="webmcp-status" :class="webmcpAvailable ? 'on' : 'off'">
        <template v-if="webmcpAvailable">WebMCP disponible en este navegador.</template>
        <template v-else>WebMCP no disponible en este navegador — la demo funciona igual.</template>
      </p>
    </header>

    <div class="grid">
      <div class="col">
        <BalancePanel :balance-cents="state.balanceCents" />
        <TransferForm />
        <MovementList :movements="state.movements" />
      </div>
      <div class="col">
        <SimulatedAgent />
        <ConfirmationPanel
          v-if="state.pending"
          :request="state.pending"
          @approve="onApprove"
          @reject="onReject"
        />
        <ActivityLog :entries="state.log" />
      </div>
    </div>
  </main>
</template>

<style scoped>
.app {
  max-width: 60rem;
  margin: 0 auto;
  padding: 2rem 1.25rem 4rem;
}
.head {
  margin-bottom: 1.5rem;
}
.sub {
  color: var(--text);
  font-size: 15px;
}
.webmcp-status {
  margin-top: 8px;
  font-size: 13px;
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
}
.webmcp-status.on {
  color: var(--pos);
  border-color: color-mix(in srgb, var(--pos) 40%, transparent);
}
.webmcp-status.off {
  color: var(--text);
}
.grid {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: 1rem;
  align-items: start;
}
.col {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}
@media (max-width: 720px) {
  .grid {
    grid-template-columns: 1fr;
  }
}

:deep(.panel) {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 1.25rem;
}
</style>
