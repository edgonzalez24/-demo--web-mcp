import { expect, test } from '@playwright/test'

// Ticket 03: transferencia manual con confirmación y re-aprobación.
// Toda la verificación es por comportamiento visible, localizando por rol/etiqueta.

async function solicitar(
  page: import('@playwright/test').Page,
  { destinatario, cuenta, monto }: { destinatario: string; cuenta: string; monto: string },
) {
  await page.getByLabel('Destinatario').fill(destinatario)
  await page.getByLabel('Cuenta').fill(cuenta)
  await page.getByLabel('Monto').fill(monto)
  await page.getByRole('button', { name: 'Transferir' }).click()
}

test('transferencia manual: aprobar baja el saldo por el monto exacto', async ({ page }) => {
  await page.goto('/')
  const saldo = page.getByRole('region', { name: /saldo/i })
  await expect(saldo).toContainText('$1,250.00')

  // Destinatario conocido (CT-1001 = María López): no debe advertir.
  await solicitar(page, { destinatario: 'María López', cuenta: 'CT-1001', monto: '100' })

  const confirmacion = page.getByRole('region', { name: /confirmar transferencia/i })
  await expect(confirmacion).toBeVisible()
  await expect(confirmacion).toContainText('María López')
  await expect(confirmacion).toContainText('CT-1001')
  await expect(confirmacion).toContainText('$100.00')
  // Mientras no se aprueba, el saldo no cambia.
  await expect(saldo).toContainText('$1,250.00')

  await confirmacion.getByRole('button', { name: 'Aprobar' }).click()

  await expect(saldo).toContainText('$1,150.00')
  await expect(page.getByRole('region', { name: /movimientos/i })).toContainText('María López')
  await expect(page.getByRole('region', { name: /registro/i })).toContainText(/ejecutada/i)
})

test('sin aprobación: una solicitud pendiente no cambia el saldo', async ({ page }) => {
  await page.goto('/')
  await solicitar(page, { destinatario: 'María López', cuenta: 'CT-1001', monto: '100' })

  await expect(page.getByRole('region', { name: /confirmar transferencia/i })).toBeVisible()
  // No se aprueba: el saldo sigue intacto.
  await expect(page.getByRole('region', { name: /saldo/i })).toContainText('$1,250.00')
})

test('destinatario desconocido: la confirmación muestra una advertencia', async ({ page }) => {
  await page.goto('/')
  await solicitar(page, { destinatario: 'Cuenta rara', cuenta: 'CT-9999', monto: '500' })

  const alerta = page.getByRole('alert')
  await expect(alerta).toContainText(/no está en tus contactos/i)
  await expect(alerta).toContainText('CT-9999')
})

test('rechazar descarta la solicitud y el saldo no cambia', async ({ page }) => {
  await page.goto('/')
  const saldo = page.getByRole('region', { name: /saldo/i })
  await solicitar(page, { destinatario: 'María López', cuenta: 'CT-1001', monto: '100' })

  await page.getByRole('button', { name: 'Rechazar' }).click()

  await expect(page.getByRole('region', { name: /confirmar transferencia/i })).toBeHidden()
  await expect(saldo).toContainText('$1,250.00')
  await expect(page.getByRole('region', { name: /registro/i })).toContainText(/rechazada/i)
})

test('datos modificados: reemplazar la solicitud exige re-aprobación', async ({ page }) => {
  await page.goto('/')
  const saldo = page.getByRole('region', { name: /saldo/i })

  await solicitar(page, { destinatario: 'María López', cuenta: 'CT-1001', monto: '100' })
  await expect(page.getByRole('region', { name: /confirmar transferencia/i })).toBeVisible()

  // Una segunda solicitud reemplaza a la pendiente mostrada.
  await solicitar(page, { destinatario: 'María López', cuenta: 'CT-1001', monto: '200' })

  // Se exige revisar de nuevo: no hay botón Aprobar directo.
  await expect(page.getByRole('alert')).toContainText(/cambiaron/i)
  await expect(page.getByRole('button', { name: 'Aprobar' })).toBeHidden()
  await expect(saldo).toContainText('$1,250.00')

  await page.getByRole('button', { name: 'Revisar datos actualizados' }).click()
  await page.getByRole('button', { name: 'Aprobar' }).click()

  // Baja por el monto nuevo (200), no por el viejo (100).
  await expect(saldo).toContainText('$1,050.00')
})

test('teclado: aprobar y rechazar sin ratón', async ({ page }) => {
  await page.goto('/')
  const saldo = page.getByRole('region', { name: /saldo/i })

  // Rechazar con teclado.
  await solicitar(page, { destinatario: 'María López', cuenta: 'CT-1001', monto: '100' })
  await page.getByRole('button', { name: 'Rechazar' }).focus()
  await page.keyboard.press('Enter')
  await expect(saldo).toContainText('$1,250.00')

  // Aprobar con teclado.
  await solicitar(page, { destinatario: 'María López', cuenta: 'CT-1001', monto: '100' })
  await page.getByRole('button', { name: 'Aprobar' }).focus()
  await page.keyboard.press('Enter')
  await expect(saldo).toContainText('$1,150.00')
})
