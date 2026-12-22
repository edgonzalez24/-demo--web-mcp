<script setup lang="ts">
import { formatSignedMoney } from '../lib/money'
import type { Movement } from '../domain/types'

defineProps<{ movements: readonly Movement[] }>()
</script>

<template>
  <section class="panel" aria-label="Movimientos">
    <h2>Movimientos</h2>
    <p class="hint">
      El texto de cada movimiento es contenido no confiable y se muestra tal cual,
      como texto plano.
    </p>
    <ul class="list">
      <li v-for="m in movements" :key="m.id" class="row">
        <div class="main">
          <!-- Interpolación {{ }}: Vue escapa el texto. Nunca v-html. -->
          <span class="desc">{{ m.description }}</span>
          <span class="date">{{ m.date }}</span>
        </div>
        <span class="amount" :class="m.amountCents < 0 ? 'neg' : 'pos'">
          {{ formatSignedMoney(m.amountCents) }}
        </span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.hint {
  font-size: 13px;
  color: var(--text);
  margin-bottom: 12px;
}
.list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  padding: 12px 0;
  border-top: 1px solid var(--border);
}
.main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.desc {
  color: var(--text-h);
  overflow-wrap: anywhere;
}
.date {
  font-size: 12px;
  color: var(--text);
}
.amount {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  font-weight: 600;
}
.amount.pos {
  color: var(--pos);
}
.amount.neg {
  color: var(--neg);
}
</style>
