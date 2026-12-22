import { defineConfig, devices } from '@playwright/test'

const PORT = 5173
const BASE_URL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  reporter: 'html',
  use: {
    baseURL: BASE_URL,
    // Guardar evidencia solo cuando algo falla (proyecto e2e).
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // Suite completa, velocidad normal. Correr con: bun run test:e2e
    {
      name: 'e2e',
      use: { ...devices['Desktop Chrome'] },
    },
    // Grabación de la demo: solo los escenarios @demo (normal y ataque), legible y en video.
    // Correr con: bun run demo:record (añade --workers=1 --retries=0).
    {
      name: 'demo',
      grep: /@demo/,
      outputDir: './demo-recordings',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        video: 'on',
        launchOptions: { slowMo: 450 },
      },
    },
  ],
  // Playwright levanta la app antes de las pruebas.
  webServer: {
    command: 'bun run dev',
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
