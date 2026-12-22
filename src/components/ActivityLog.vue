<script setup lang="ts">
import type { LogEntry } from '../domain/types'

defineProps<{ entries: readonly LogEntry[] }>()
</script>

<template>
  <section class="panel" aria-label="Registro">
    <h2>Registro de actividad</h2>
    <p v-if="entries.length === 0" class="empty">
      Aún no hay actividad. Aquí se anotará qué pide el agente y qué pasa.
    </p>
    <ol v-else class="list">
      <li v-for="e in entries" :key="e.id" class="entry">
        <span class="msg">{{ e.message }}</span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.empty {
  font-size: 14px;
  color: var(--text);
}
.list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.entry {
  font-size: 14px;
  font-family: var(--mono);
  color: var(--text-h);
  overflow-wrap: anywhere;
}
</style>
