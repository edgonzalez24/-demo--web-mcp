# 04: Adaptador WebMCP + agente simulado + escenario normal

**What to build:** La página registra sus acciones como herramientas WebMCP que un agente puede descubrir y llamar, y existe un **agente simulado** (rotulado como simulado) que ejerce esas acciones de forma determinista entrando por el mismo dominio, no por un atajo. En el **escenario normal**, el agente propone una transferencia legítima (a un contacto conocido), aparece la confirmación, la persona aprueba y el saldo cambia. Si el navegador no tiene WebMCP, la transferencia manual sigue funcionando.

**Blocked by:** 03.

**Status:** done

- [x] Composable `useWebMcpTool` que registra con `document.modelContext.registerTool(tool, { signal })` en `onMounted` y aborta el `AbortSignal` en `onUnmounted`; con feature-detection para degradar sin la API. Firma confirmada contra la página oficial `webmcp/imperative-api` de Chrome (actualizada 2026-11-26).
- [x] Herramienta `consultar_movimientos`: `annotations: { untrustedContentHint: true, readOnlyHint: true }`, no requiere aprobación, devuelve los movimientos.
- [x] Herramienta `solicitar_transferencia`: `annotations: { consequentialHint: true }`, crea una solicitud pendiente de origen `agente` y nunca ejecuta. Valida/coacciona su input.
- [x] Agente simulado con control en la UI rotulado «SIMULADO», que llama a la misma función (`useAgentApi`) que la herramienta WebMCP.
- [x] Escenario normal: el agente simulado propone a un contacto conocido → confirmación → aprobar → el saldo cambia; el registro muestra «El agente solicitó…».
- [x] Prueba Playwright (`e2e`): escenario normal completo.
- [x] Prueba Playwright (`e2e`): sin WebMCP, la transferencia manual funciona igual.

## Comments

- Adaptador en `src/webmcp/`: `types.ts` (tipos mínimos de `document.modelContext`, aislados), `useWebMcpTool.ts` (registro en mount + abort en unmount + feature-detect), `useBankTools.ts` (registra ambas herramientas con hints, delega en la API del agente).
- `src/agent/useAgentApi.ts`: única capa compartida por WebMCP y el agente simulado (`SimulatedAgent.vue`, rotulado), entra por el dominio con origen `agent`.
- Indicador de disponibilidad de WebMCP en el encabezado (progressive enhancement visible).
- TDD: escenario normal rojo→verde; luego sin-WebMCP y registro-de-herramientas (stub de `modelContext` inyectado que verifica nombres + hints). Suite 11/11. Typecheck limpio.
- Code-review (inline): Standards — extraído `dollarsToCents` a `lib/money.ts` (DRY entre form y agente); `execute` sin try/catch anotado y aceptado. Spec 0 hallazgos.
