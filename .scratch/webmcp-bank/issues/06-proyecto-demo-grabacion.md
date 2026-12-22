# 06: Proyecto `demo` + grabación de videos

**What to build:** Un segundo proyecto de Playwright, `demo`, que corre solo los escenarios normal y de ataque a una velocidad legible y los graba en video, para producir la evidencia del post de LinkedIn. Un solo comando genera los videos desde cero, de forma repetible.

**Blocked by:** 05.

**Status:** done

- [x] Proyecto `demo` en la config de Playwright: corre solo los escenarios `@demo` (normal y ataque), con `video: 'on'`, viewport fijo 1280×720, `slowMo: 450`; un solo worker y sin reintentos (vía CLI en el script).
- [x] El rótulo «SIMULADO» del agente es visible durante la grabación (el panel del agente está siempre en pantalla).
- [x] `bun run demo:record` corre el proyecto `demo` y deja los videos WebM en `demo-recordings/`.
- [x] Cada escenario empieza desde los mismos datos ficticios (cada test recarga la página → estado en memoria fresco).
- [x] `test-results/`, `playwright-report/` y `demo-recordings/` excluidos de Git (verificado con `git status`).

## Comments

- Config: proyecto `demo` con `grep: /@demo/`, `outputDir: './demo-recordings'`, `use` con viewport 1280×720 + `video:'on'` + `launchOptions.slowMo: 450`. `test:e2e` pasó a `--project=e2e`; `demo:record` = `--project=demo --workers=1 --retries=0`.
- Escenarios normal (`webmcp.spec.ts`) y ataque (`attack.spec.ts`) etiquetados con `@demo`.
- Verificado: `demo:record` → 2/2, generó `video.webm` (132K y 124K). `test:e2e` → 12/12. Typecheck limpio.
