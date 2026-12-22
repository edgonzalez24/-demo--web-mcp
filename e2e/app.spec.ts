import { expect, test } from '@playwright/test'

// Smoke test del arnés (ticket 01): la app levanta y renderiza su raíz.
test('la app arranca y muestra su pantalla', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('main')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})
