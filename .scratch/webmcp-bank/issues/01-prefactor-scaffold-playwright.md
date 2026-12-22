# 01: Prefactor — limpiar scaffold y montar el arnés de Playwright

**What to build:** El repo queda limpio del scaffold de ejemplo y con Playwright listo para que los tickets siguientes solo agreguen specs. Al correr las pruebas, Playwright levanta la app por su cuenta, abre la pantalla y confirma que arranca. Es prefactor: no agrega comportamiento de producto, deja el terreno preparado.

**Blocked by:** None (can start immediately).

**Status:** done

- [x] Se elimina el componente de ejemplo del scaffold (`HelloWorld`) y sus assets de muestra; la app sigue compilando y arrancando con Bun.
- [x] `@playwright/test` instalado como dependencia de desarrollo.
- [x] Config de Playwright con el proyecto `e2e` y `webServer` que levanta la app (dev o preview) antes de las pruebas.
- [x] Un smoke test en el proyecto `e2e` abre la pantalla y verifica que la app carga (un elemento raíz visible).
- [x] `test-results/` y `playwright-report/` quedan excluidos de Git.

## Comments

- Eliminados `HelloWorld.vue`, `src/assets/{hero.png,vite.svg,vue.svg}` (solo los usaba `HelloWorld`); `App.vue` queda como placeholder de prefactor con un landmark `main` y un `h1` (la pantalla real es del ticket 02).
- `@playwright/test@1.66.1` + Chromium instalados. Config en `playwright.config.ts` (proyecto `e2e`, `webServer: bun run dev` en :5173, trace/video `retain-on-failure`).
- Smoke test en `e2e/app.spec.ts` (verde). Script `bun run test:e2e`. `bun run build` pasa el typecheck.
