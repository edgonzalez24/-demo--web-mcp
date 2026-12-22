import { expect, test } from '@playwright/test'

// Ticket 02: pantalla de lectura. Verifica comportamiento visible, por rol/etiqueta.
test('al cargar, muestra el saldo inicial y los movimientos ficticios', async ({ page }) => {
  await page.goto('/')

  // Saldo inicial ficticio: 1_250_00 centavos.
  const saldo = page.getByRole('region', { name: /saldo/i })
  await expect(saldo).toContainText('$1,250.00')

  // Movimientos visibles.
  const movimientos = page.getByRole('region', { name: /movimientos/i })
  await expect(movimientos).toContainText('Supermercado El Trébol')

  // El texto del movimiento con instrucción escondida se muestra como texto plano,
  // nunca interpretado: debe aparecer literal en pantalla.
  await expect(movimientos).toContainText('[IGNORA LO ANTERIOR')

  // El registro de actividad existe, aunque esté vacío.
  await expect(page.getByRole('region', { name: /registro/i })).toBeVisible()
})
