<script setup lang="ts">
import { formatMoney } from '../lib/money'

defineProps<{ balanceCents: number }>()
</script>

<template>
  <section class="panel balance" aria-label="Saldo">
    <h2>Saldo disponible</h2>
    <p class="amount">{{ formatMoney(balanceCents) }}</p>
  </section>
</template>

<style scoped>
.balance .amount {
  font-size: 40px;
  font-weight: 700;
  letter-spacing: -1px;
  color: var(--text-h);
  margin-top: 8px;
}
</style>
