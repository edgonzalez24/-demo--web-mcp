<script setup lang="ts">
import ActivityLog from './components/ActivityLog.vue'
import BalancePanel from './components/BalancePanel.vue'
import MovementList from './components/MovementList.vue'
import { useBank } from './composables/useBank'

const { state } = useBank()
</script>

<template>
  <main class="app">
    <header class="head">
      <h1>Banco ficticio · WebMCP</h1>
      <p class="sub">
        El agente puede proponer una transferencia; solo tú puedes autorizarla.
      </p>
    </header>

    <div class="grid">
      <div class="col">
        <BalancePanel :balance-cents="state.balanceCents" />
        <MovementList :movements="state.movements" />
      </div>
      <div class="col">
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
