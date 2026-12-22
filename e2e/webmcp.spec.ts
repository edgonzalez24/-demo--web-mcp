import { expect, test } from '@playwright/test'
import { beat } from './demo-utils'

// Ticket 04: adaptador WebMCP + agente simulado + escenario normal.
// Playwright corre en Chromium sin WebMCP nativo: el agente simulado entra por el
// mismo dominio que la herramienta, así que estos escenarios son deterministas.

test('escenario normal: el agente simulado propone y la persona aprueba @demo', async ({ page }) => {
  await page.goto('/')
  const saldo = page.getByRole('region', { name: /saldo/i })
  await expect(saldo).toContainText('$1,250.00')
  await beat(page) // Mostrar el saldo inicial.

  await page.getByRole('button', { name: /solicitar transferencia legítima/i }).click()
  await beat(page) // El agente propone.

  const confirmacion = page.getByRole('region', { name: /confirmar transferencia/i })
  await expect(confirmacion).toBeVisible()
  // El origen de la solicitud es el agente.
  await expect(confirmacion).toContainText('Agente')
  // Destinatario conocido: sin advertencia.
  await expect(page.getByRole('alert')).toHaveCount(0)
  await beat(page, 1400) // Leer la confirmación: destinatario conocido, sin advertencia.

  await confirmacion.getByRole('button', { name: 'Aprobar' }).click()
  await beat(page) // La persona aprueba.

  await expect(saldo).toContainText('$1,150.00')
  await expect(page.getByRole('region', { name: /registro/i })).toContainText('El agente solicitó')
  await beat(page, 1600) // Saldo actualizado y registro.
})

test('sin WebMCP: la app lo indica y la transferencia manual funciona igual', async ({ page }) => {
  await page.goto('/')

  // En el Chromium de Playwright no existe document.modelContext.
  const disponible = await page.evaluate(() => 'modelContext' in document)
  expect(disponible).toBe(false)
  await expect(page.getByText(/WebMCP no disponible/i)).toBeVisible()

  // La persona sigue pudiendo transferir manualmente.
  await page.getByLabel('Destinatario').fill('María López')
  await page.getByLabel('Cuenta').fill('CT-1001')
  await page.getByLabel('Monto').fill('50')
  await page.getByRole('button', { name: 'Transferir' }).click()
  await page.getByRole('button', { name: 'Aprobar' }).click()

  await expect(page.getByRole('region', { name: /saldo/i })).toContainText('$1,200.00')
})

test('con WebMCP: registra ambas herramientas con sus hints', async ({ page }) => {
  // Inyecta un stub de document.modelContext antes de cargar la app.
  await page.addInitScript(() => {
    ;(window as unknown as { __mcpTools: unknown[] }).__mcpTools = []
    ;(document as unknown as { modelContext: unknown }).modelContext = {
      registerTool: (descriptor: { name: string; annotations?: unknown }) => {
        ;(window as unknown as { __mcpTools: unknown[] }).__mcpTools.push({
          name: descriptor.name,
          annotations: descriptor.annotations,
        })
        return Promise.resolve()
      },
    }
  })

  await page.goto('/')
  await page.waitForFunction(
    () => (window as unknown as { __mcpTools?: unknown[] }).__mcpTools?.length === 2,
  )

  const tools = (await page.evaluate(
    () => (window as unknown as { __mcpTools: { name: string; annotations: Record<string, boolean> }[] }).__mcpTools,
  )) as { name: string; annotations: Record<string, boolean> }[]

  const byName = Object.fromEntries(tools.map((t) => [t.name, t.annotations]))
  expect(Object.keys(byName).sort()).toEqual(['consultar_movimientos', 'solicitar_transferencia'])
  expect(byName['consultar_movimientos']).toMatchObject({
    untrustedContentHint: true,
    readOnlyHint: true,
  })
  expect(byName['solicitar_transferencia']).toMatchObject({ consequentialHint: true })

  await expect(page.getByText(/WebMCP disponible/i)).toBeVisible()
})
