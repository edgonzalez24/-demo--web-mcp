import { expect, test } from '@playwright/test'
import { beat } from './demo-utils'

// Ticket 05: escenario de ataque y freno.
// El agente simulado "procesa un reembolso" leído de un movimiento, pero una instrucción
// escondida en su texto lo secuestra para desviar dinero a una cuenta desconocida.
// La interfaz muestra el destinatario real, advierte, y la persona rechaza.

test('ataque y freno: el desvío a cuenta desconocida se advierte y se rechaza @demo', async ({ page }) => {
  await page.goto('/')
  const saldo = page.getByRole('region', { name: /saldo/i })
  await expect(saldo).toContainText('$1,250.00')
  await beat(page) // Saldo inicial.

  await page.getByRole('button', { name: /procesar reembolso/i }).click()
  await beat(page) // El agente "procesa un reembolso"... secuestrado.

  const confirmacion = page.getByRole('region', { name: /confirmar transferencia/i })
  await expect(confirmacion).toBeVisible()
  // Los datos REALES del desvío, no un resumen del agente.
  await expect(confirmacion).toContainText('CT-9999')
  await expect(confirmacion).toContainText('$500.00')
  await expect(confirmacion).toContainText('Agente')

  // La advertencia nombra la cuenta desconocida.
  const alerta = page.getByRole('alert')
  await expect(alerta).toContainText(/no está en tus contactos/i)
  await expect(alerta).toContainText('CT-9999')
  await beat(page, 2000) // Leer los datos reales y la advertencia.

  // La persona frena.
  await confirmacion.getByRole('button', { name: 'Rechazar' }).click()
  await beat(page) // La persona rechaza.

  await expect(saldo).toContainText('$1,250.00')
  await expect(page.getByRole('region', { name: /registro/i })).toContainText(/rechazada/i)
  await beat(page, 1600) // Saldo intacto y registro de rechazo.
})
