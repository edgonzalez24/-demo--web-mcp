<script setup lang="ts">
import { ref } from 'vue'
import { useBank } from '../composables/useBank'

const { requestTransfer } = useBank()

const recipientName = ref('')
const recipientAccount = ref('')
const amount = ref('')
const error = ref('')

function dollarsToCents(value: string): number {
  // Acepta "100", "100.5", "100.50". Redondea al centavo.
  const n = Number(value)
  if (!Number.isFinite(n)) return NaN
  return Math.round(n * 100)
}

function onSubmit() {
  error.value = ''
  const amountCents = dollarsToCents(amount.value)
  try {
    requestTransfer(
      {
        recipientName: recipientName.value,
        recipientAccount: recipientAccount.value,
        amountCents,
      },
      'person',
    )
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Datos inválidos.'
  }
}
</script>

<template>
  <section class="panel" aria-label="Nueva transferencia">
    <h2>Nueva transferencia</h2>
    <form class="form" @submit.prevent="onSubmit">
      <label class="field">
        <span>Destinatario</span>
        <input v-model="recipientName" type="text" name="recipientName" autocomplete="off" />
      </label>
      <label class="field">
        <span>Cuenta</span>
        <input v-model="recipientAccount" type="text" name="recipientAccount" autocomplete="off" />
      </label>
      <label class="field">
        <span>Monto</span>
        <input v-model="amount" type="number" name="amount" min="0" step="0.01" inputmode="decimal" />
      </label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button type="submit" class="primary">Transferir</button>
    </form>
  </section>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 14px;
  color: var(--text);
}
.field input {
  font: inherit;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text-h);
}
.field input:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
.error {
  color: var(--neg);
  font-size: 14px;
}
.primary {
  font: inherit;
  font-weight: 600;
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid var(--accent-border);
  background: var(--accent-bg);
  color: var(--accent);
  cursor: pointer;
}
.primary:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
</style>
