# 06: Proyecto `demo` + grabación de videos

**What to build:** Un segundo proyecto de Playwright, `demo`, que corre solo los escenarios normal y de ataque a una velocidad legible y los graba en video, para producir la evidencia del post de LinkedIn. Un solo comando genera los videos desde cero, de forma repetible.

**Blocked by:** 05.

**Status:** ready-for-agent

- [ ] Proyecto `demo` en la config de Playwright: corre solo los escenarios normal y de ataque, con `video: 'on'`, viewport fijo 1280×720, `slowMo` para que se entienda, un solo worker y sin reintentos.
- [ ] El rótulo «simulado» del agente es visible durante la grabación.
- [ ] Un script (p. ej. `bun run demo:record`) corre el proyecto `demo` y deja los videos WebM en una ubicación conocida.
- [ ] Cada escenario empieza desde los mismos datos ficticios, de modo que el resultado grabado es siempre el mismo.
- [ ] `test-results/` y `playwright-report/` siguen excluidos de Git (verificar).
