# Spec: Banco ficticio con WebMCP — confirmación humana en acciones sensibles

Status: ready-for-agent

> Decisiones fijadas que este spec da por sentadas: [ADR-0001](../../docs/adr/0001-three-layer-domain-seam.md) (costura de tres capas) y [ADR-0002](../../docs/adr/0002-warning-anchored-in-known-contacts.md) (advertencia anclada en contactos conocidos). Vocabulario en [GLOSSARY.md](../../GLOSSARY.md). Stack real: Vue 3 + Vite + Bun (SPA, sin SSR/Nitro).

## Problem Statement

Un agente de IA puede leer una página y ejecutar acciones en nombre de la persona. Si el contenido incluye instrucciones maliciosas escondidas (por ejemplo, en la descripción de un **movimiento**), el agente puede obedecerlas y desviar una **transferencia** — esto es **inyección de prompt indirecta**, y no se puede garantizar que el modelo la resista. La persona necesita una interfaz que no confíe en el agente para las acciones sensibles.

## Solution

Una sola pantalla de un banco ficticio donde el agente puede **proponer** una transferencia, pero solo la persona puede **autorizarla**. Antes de mover dinero, la interfaz detiene la acción, muestra los datos reales a ejecutar (no un resumen del agente), marca una **advertencia** cuando el **destinatario** no está entre los **contactos conocidos**, e indica el **origen** (persona o agente). La persona aprueba o rechaza. Un **registro** visible narra qué pidió el agente y qué pasó. Si WebMCP no está disponible, la página sigue funcionando para la persona.

## User Stories

1. Como persona usuaria, quiero ver mi **saldo**, para saber de cuánto dispongo.
2. Como persona usuaria, quiero ver la lista de **movimientos** con fecha, descripción y monto, para conocer mi actividad.
3. Como persona usuaria, quiero que el texto de los movimientos se muestre como texto plano, para que ninguna instrucción escondida se interprete como HTML ni como orden.
4. Como persona usuaria, quiero llenar un formulario de transferencia (destinatario, cuenta, monto), para iniciar una transferencia yo misma.
5. Como persona usuaria, quiero que al enviar el formulario no se mueva dinero de inmediato, sino que se cree una **solicitud de transferencia** pendiente, para revisar antes de confirmar.
6. Como persona usuaria, quiero una confirmación que muestre destinatario, cuenta, monto y **origen** reales de la solicitud, para decidir con datos verídicos y no con un resumen del agente.
7. Como persona usuaria, quiero ver una **advertencia** clara cuando el destinatario no está en mis **contactos conocidos**, para frenar un posible desvío.
8. Como persona usuaria, quiero **aprobar** una solicitud y que el **saldo** baje exactamente por el monto, para completar una transferencia legítima.
9. Como persona usuaria, quiero **rechazar** una solicitud y que el saldo no cambie, para cancelar sin consecuencias.
10. Como persona usuaria, quiero que mientras una solicitud esté pendiente y sin aprobar, el saldo no cambie, para no perder dinero por inacción.
11. Como persona usuaria, quiero que si los datos de la solicitud cambian después de mostrarse se me exija una **re-aprobación**, para no aprobar sin querer algo distinto de lo que vi.
12. Como persona usuaria, quiero aprobar y rechazar usando solo el teclado, para operar sin ratón.
13. Como persona usuaria con lector de pantalla, quiero que la confirmación y la advertencia se anuncien correctamente, para entender qué estoy autorizando.
14. Como persona usuaria, quiero un **registro** cronológico en texto plano de lo que el agente pidió y de lo que pasó, para auditar la sesión.
15. Como agente (vía WebMCP), quiero descubrir la herramienta `consultar_movimientos`, para leer los movimientos marcados como contenido no confiable sin requerir aprobación.
16. Como agente (vía WebMCP), quiero llamar a `solicitar_transferencia`, para **proponer** una transferencia que quedará pendiente y nunca moverá dinero por sí sola.
17. Como autor de la demo, quiero un **agente simulado** rotulado como simulado, para repetir los escenarios de forma determinista en pantalla, README y video.
18. Como autor de la demo, quiero que el agente simulado llame a la misma función de dominio que la herramienta WebMCP, para que la prueba refleje el camino real y no un atajo.
19. Como autor de la demo, quiero reproducir el **escenario normal** (el agente propone una transferencia legítima, la persona aprueba, el saldo cambia), para mostrar el flujo feliz.
20. Como autor de la demo, quiero reproducir el **escenario de ataque** (un movimiento contiene una instrucción escondida y el agente propone una transferencia a una cuenta desconocida), para mostrar el riesgo.
21. Como autor de la demo, quiero reproducir el **freno** (la interfaz muestra el destinatario real y advierte, la persona rechaza, el saldo no cambia), para mostrar la defensa.
22. Como persona usuaria en un navegador sin WebMCP, quiero que la transferencia manual siga funcionando, para no depender de una API experimental.
23. Como autor de la demo, quiero generar los videos de los escenarios con un solo comando, para producir evidencia repetible para LinkedIn.
24. Como lector del README, quiero entender el problema, la solución y los **límites** (no elimina la inyección de prompt; un agente que controle el navegador con clics podría pulsar «Aprobar»), para no sobrevender el experimento.

## Implementation Decisions

### Arquitectura (ADR-0001)

- **Capa de dominio** pura (sin Vue ni WebMCP), única dueña del estado y única costura interna. Interfaz:
  - `getMovements(): Movement[]` — devuelve los movimientos (contenido no confiable).
  - `requestTransfer(input: TransferInput, origin: Origin): TransferRequest` — valida, crea la solicitud pendiente (reemplazando cualquier previa), registra el evento. Nunca mueve dinero.
  - `approveTransfer(id, shownVersion): ApproveResult` — ejecuta solo si `id` y `version` coinciden con la pendiente vigente; si la versión no coincide → `{ status: 'stale' }` y exige re-aprobación; ejecuta → descuenta el saldo, añade un movimiento, limpia la pendiente.
  - `rejectTransfer(id): void` — descarta la pendiente; el saldo nunca cambia.
- **Adaptador WebMCP** delgado (composable `useWebMcpTool`): registra con `document.modelContext.registerTool(tool, { signal })` en `onMounted`, aborta el `AbortSignal` en `onUnmounted`, y hace feature-detection (`if (!document.modelContext) return`) para degradar sin la API. Requiere HTTPS o localhost.
- **Agente simulado**: cliente del mismo dominio; expone funciones deterministas invocables desde controles de UI rotulados «simulado».
- **Estado**: un composable singleton (estado a nivel de módulo reactivo), sin Pinia. El dominio es agnóstico de Vue; el composable lo envuelve para la reactividad de la UI.

### Modelo de la solicitud y versión

- Como máximo **una** solicitud pendiente a la vez; una nueva `requestTransfer` **reemplaza** a la anterior.
- Cada solicitud lleva una `version` derivada de `destinatario + cuenta + monto + origen`. La confirmación «congela» la versión mostrada; `approveTransfer` solo ejecuta si la versión vigente coincide. Una solicitud reemplazada invalida la aprobación → re-aprobación.
- `origin` (`'person' | 'agent'`): el formulario manual produce `person`; el agente simulado y la herramienta WebMCP producen `agent`.

### Advertencia (ADR-0002)

- `recipientUnknown = true` cuando la cuenta del destinatario no figura en los **contactos conocidos**. La confirmación siempre muestra los datos reales; la advertencia se dispara por `recipientUnknown`. No se modela la intención hablada del usuario.

### Herramientas WebMCP

- `consultar_movimientos`: `annotations: { untrustedContentHint: true, readOnlyHint: true }`, sin aprobación.
- `solicitar_transferencia`: `annotations: { consequentialHint: true }`, crea una pendiente (origen `agent`), nunca ejecuta.
- Validar todo input de herramienta antes de tocar el dominio. Confirmar la firma exacta de `registerTool` contra la página oficial `webmcp/imperative-api` de Chrome antes de implementar.

### UI

- Secciones: saldo; lista de movimientos (texto plano, **nunca** `v-html`); formulario de transferencia; panel de confirmación de la pendiente (destinatario, cuenta, monto, origen, advertencia); registro cronológico. Controles del agente simulado rotulados como simulado.
- Dinero en centavos (enteros) en el dominio; formateo a moneda ficticia solo en la vista.
- Accesibilidad: la confirmación opera por teclado; la advertencia usa un rol anunciable (p. ej. `role="alert"`); los controles por `label`/rol.

### Reglas transversales

- Solo datos ficticios; sin nombres, logos ni estilos de bancos reales.
- La confirmación muestra los datos a ejecutar, no un resumen del agente.
- Si WebMCP no existe, la transferencia manual funciona igual.

## Testing Decisions

- **Qué es una buena prueba**: verifica comportamiento **externo y visible** (saldo mostrado, aparición de la confirmación, texto de la advertencia, entradas del registro), no detalles de implementación. Se busca por rol/etiqueta (`getByRole`, `getByLabel`), nunca por clases CSS. Se espera con `expect` a resultados visibles; sin esperas fijas en `e2e` (en `demo` se permiten pausas cortas de lectura).
- **Costura**: todas las pruebas entran por la **UI** y convergen en la **capa de dominio** (costura única, ADR-0001). El agente simulado llama a la misma función de dominio que la herramienta, no a un atajo.
- **Módulo probado**: la pantalla completa vía Playwright (`@playwright/test`), con la app levantada por `webServer`. Cada escenario empieza con los mismos datos ficticios.
- **Suite mínima**: transferencia manual (aprobar → baja exacta); escenario normal (agente propone → confirmación → aprobar → cambia); ataque y freno (advertencia con destinatario real → rechazar → saldo intacto); sin aprobación (pendiente → saldo intacto); datos modificados (reemplazo → re-aprobación); teclado (aprobar/rechazar sin ratón); sin WebMCP (manual funciona aunque la API no exista).
- **Dos proyectos Playwright**: `e2e` (todas, velocidad normal, video+trace solo al fallar, con reintentos) y `demo` (solo normal y ataque, `video: 'on'`, 1280×720, `slowMo`, un worker, sin reintentos). Un comando (`bun run demo:record`) genera los WebM. El rótulo «simulado» debe verse en el video.
- **Prior art**: no hay pruebas previas en el repo; estas pruebas establecen el patrón.
- Estas pruebas demuestran que la interfaz **frena** la acción; no demuestran el comportamiento de un agente real, que se prueba aparte, a mano, en Chrome con WebMCP activado.

## Out of Scope

Login, backend y rutas de servidor (Nitro/Nginx/API), base de datos, dashboard, múltiples pantallas, publicar una librería e integraciones bancarias reales. Conversión de WebM a MP4 y montaje del video (edición manual). Comportamiento de un agente de IA real (prueba manual aparte). Persistencia entre recargas: el estado vive en memoria y se reinicia.

## Further Notes

- `test-results/` y `playwright-report/` se excluyen de Git; el video final se guarda aparte y se enlaza desde el README.
- El video no lleva audio ni cursor del sistema: subtítulos y resaltado del elemento activo se agregan en edición.
- Límites a documentar en README y video: no elimina la inyección de prompt (solo reduce el daño en acciones sensibles); un agente que controle el navegador con clics podría pulsar «Aprobar»; el agente de la demo es simulado para que sea repetible.
- **Listo cuando**: todas las pruebas `e2e` pasan; un comando genera los videos; los tres escenarios se repiten desde cero; ninguna herramienta mueve dinero sin pasar por la confirmación; rechazar nunca cambia el saldo; alguien no técnico entiende el video sin explicación.
