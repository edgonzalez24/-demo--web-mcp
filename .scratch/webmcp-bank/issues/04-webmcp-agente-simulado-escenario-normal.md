# 04: Adaptador WebMCP + agente simulado + escenario normal

**What to build:** La página registra sus acciones como herramientas WebMCP que un agente puede descubrir y llamar, y existe un **agente simulado** (rotulado como simulado) que ejerce esas acciones de forma determinista entrando por el mismo dominio, no por un atajo. En el **escenario normal**, el agente propone una transferencia legítima (a un contacto conocido), aparece la confirmación, la persona aprueba y el saldo cambia. Si el navegador no tiene WebMCP, la transferencia manual sigue funcionando.

**Blocked by:** 03.

**Status:** ready-for-agent

- [ ] Composable `useWebMcpTool` que registra con `document.modelContext.registerTool(tool, { signal })` en `onMounted` y aborta el `AbortSignal` en `onUnmounted`; con feature-detection (`if (!document.modelContext) return`) para degradar sin la API. Firma confirmada contra la página oficial `webmcp/imperative-api` de Chrome.
- [ ] Herramienta `consultar_movimientos`: `annotations: { untrustedContentHint: true, readOnlyHint: true }`, no requiere aprobación, devuelve los movimientos.
- [ ] Herramienta `solicitar_transferencia`: `annotations: { consequentialHint: true }`, crea una solicitud pendiente de origen `agente` y nunca ejecuta. Valida su input antes de tocar el dominio.
- [ ] Agente simulado con controles en la UI rotulados «simulado», que llaman a la misma función de dominio que la herramienta WebMCP.
- [ ] Escenario normal: el agente simulado propone una transferencia a un contacto conocido → aparece la confirmación → la persona aprueba → el saldo cambia. El registro refleja qué pidió el agente y qué pasó.
- [ ] Prueba Playwright (`e2e`): escenario normal completo.
- [ ] Prueba Playwright (`e2e`): sin WebMCP, la transferencia manual funciona igual (la app no depende de la API).
