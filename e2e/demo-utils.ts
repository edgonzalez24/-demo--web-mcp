import { test } from '@playwright/test'
import type { Page } from '@playwright/test'

// Pausa legible SOLO durante la grabación de la demo (proyecto `demo`).
// En el proyecto `e2e` (suite normal) es un no-op, así que no ralentiza las pruebas.
export async function beat(page: Page, ms = 900): Promise<void> {
  if (test.info().project.name === 'demo') {
    await page.waitForTimeout(ms)
  }
}
