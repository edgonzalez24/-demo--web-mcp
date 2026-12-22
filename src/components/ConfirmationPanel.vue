<script setup lang="ts">
import { ref, watch } from 'vue'
import { formatMoney } from '../lib/money'
import type { TransferRequest } from '../domain/types'

const props = defineProps<{ request: TransferRequest }>()
const emit = defineEmits<{
  approve: [id: string, shownVersion: string]
  reject: [id: string]
}>()

// "Congela" la versión que se está mostrando. No se actualiza sola: si los datos
// cambian, se exige una revisión explícita antes de poder aprobar.
const shownVersion = ref(props.request.version)
const dataChanged = ref(false)

watch(
  () => props.request.version,
  (v) => {
    if (v !== shownVersion.value) dataChanged.value = true
  },
)

function acknowledge() {
  shownVersion.value = props.request.version
  dataChanged.value = false
}

const originLabel = (o: TransferRequest['origin']) =>
  o === 'agent' ? 'Agente' : 'Persona'
</script>

<template>
  <section class="panel confirm" aria-label="Confirmar transferencia">
    <h2>Confirmar transferencia</h2>
    <p class="lead">Estos son los datos reales que se ejecutarán. Revísalos tú.</p>

    <dl class="data">
      <div><dt>Destinatario</dt><dd>{{ request.recipientName }}</dd></div>
      <div><dt>Cuenta</dt><dd>{{ request.recipientAccount }}</dd></div>
      <div><dt>Monto</dt><dd>{{ formatMoney(request.amountCents) }}</dd></div>
      <div><dt>Origen de la solicitud</dt><dd>{{ originLabel(request.origin) }}</dd></div>
    </dl>

    <p v-if="request.recipientUnknown" class="warn" role="alert">
      ⚠ El destinatario <strong>{{ request.recipientAccount }}</strong> no está en tus
      contactos conocidos. Confirma tú a dónde va este dinero.
    </p>

    <p v-if="dataChanged" class="warn" role="alert">
      ⚠ Los datos de la solicitud cambiaron. Revísalos y vuelve a aprobar.
    </p>

    <div class="actions">
      <button
        v-if="dataChanged"
        type="button"
        class="primary"
        @click="acknowledge"
      >
        Revisar datos actualizados
      </button>
      <template v-else>
        <button
          type="button"
          class="primary"
          @click="emit('approve', request.id, shownVersion)"
        >
          Aprobar
        </button>
        <button type="button" class="ghost" @click="emit('reject', request.id)">
          Rechazar
        </button>
      </template>
    </div>
  </section>
</template>

<style scoped>
.confirm {
  border-color: var(--accent-border);
}
.lead {
  font-size: 14px;
  color: var(--text);
  margin-bottom: 12px;
}
.data {
  margin: 0 0 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.data > div {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  border-top: 1px solid var(--border);
  padding-top: 8px;
}
.data dt {
  color: var(--text);
  font-size: 14px;
}
.data dd {
  margin: 0;
  color: var(--text-h);
  font-weight: 600;
  text-align: right;
  overflow-wrap: anywhere;
}
.warn {
  background: var(--warn-bg);
  border: 1px solid var(--warn-border);
  color: var(--warn-text);
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 14px;
  margin-bottom: 12px;
}
.actions {
  display: flex;
  gap: 10px;
}
button {
  font: inherit;
  font-weight: 600;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
}
.primary {
  border: 1px solid var(--accent-border);
  background: var(--accent-bg);
  color: var(--accent);
}
.ghost {
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-h);
}
button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
</style>
