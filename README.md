# Banco ficticio con WebMCP

Experimento de frontend que muestra cómo una interfaz puede proteger a una persona
cuando un agente de IA actúa por ella.

> **Principio central:** el agente puede *proponer* una transferencia; solo la persona
> puede *autorizarla*.

## El problema

Un agente de IA puede leer una página y ejecutar acciones en nombre del usuario. Si el
contenido incluye instrucciones maliciosas escondidas (por ejemplo, en la descripción de
un movimiento bancario), el agente puede obedecerlas y desviar una transferencia. Esto se
llama **inyección de prompt indirecta**, y no se puede garantizar que el modelo la resista.

## La solución

La página no confía en el agente para las acciones sensibles. Antes de mover dinero, la
interfaz **detiene** la acción, muestra los **datos reales** que se van a ejecutar
(destinatario, cuenta, monto y origen de la solicitud), **advierte** cuando el destinatario
no está entre los contactos conocidos, y exige que la persona **apruebe o rechace**.

## Qué es WebMCP

Propuesta de API web para que una página registre sus acciones como *herramientas* que un
agente puede descubrir y llamar, sin tener que adivinar dónde hacer clic.

- Es **experimental y no es un estándar**. La API puede cambiar.
- Entrada actual: `document.modelContext` (`navigator.modelContext` quedó obsoleta).
- Para probarla en local en Chrome: `chrome://flags/#enable-webmcp-testing`.

## Stack

- **Vue 3 + TypeScript** sobre **Vite**, con **Bun** como gestor de paquetes.
- SPA 100% cliente: estado y datos ficticios **en memoria**, vía composables.
- **Playwright** para las pruebas end-to-end y la grabación de evidencia.

La arquitectura separa una **capa de dominio pura** (única fuente de verdad del estado)
de sus clientes: la UI, el adaptador de WebMCP y un agente simulado entran todos por el
mismo dominio. Ver [`docs/adr/0001-three-layer-domain-seam.md`](docs/adr/0001-three-layer-domain-seam.md)
y el glosario en [`GLOSSARY.md`](GLOSSARY.md).

## Cómo correrlo

Requiere [Bun](https://bun.sh).

```bash
bun install          # instalar dependencias
bun run dev          # app en modo desarrollo (http://localhost:5173)
bun run build        # typecheck (vue-tsc) + build de producción
```

### Pruebas end-to-end

```bash
bunx playwright install chromium   # una sola vez: descargar el navegador
bun run test:e2e                   # correr la suite e2e
```

Las pruebas buscan los elementos por rol y etiqueta (`getByRole`, `getByLabel`), levantan
la app automáticamente (`webServer` de Playwright) y empiezan siempre con los mismos datos
ficticios.

## Límites (importante)

- Esto **no elimina** la inyección de prompt. Reduce el daño en las **acciones sensibles**
  al exigir confirmación humana.
- Un agente que controle el navegador con clics directos también podría pulsar «Aprobar».
- La defensa se ancla en «destinatario fuera de los contactos conocidos»: la app **no**
  modela lo que la persona le pidió al agente de viva voz (ver
  [`docs/adr/0002-warning-anchored-in-known-contacts.md`](docs/adr/0002-warning-anchored-in-known-contacts.md)).
- Todos los datos son **ficticios**. No se usan nombres, logos ni estilos de bancos reales.

## Estado del proyecto

Trabajo incremental por tickets (en [`.scratch/webmcp-bank/`](.scratch/webmcp-bank/)):

- [x] **01** — Scaffold limpio + arnés de Playwright.
- [x] **02** — Capa de dominio + pantalla de lectura (saldo, movimientos, registro).
- [x] **03** — Transferencia manual con confirmación, advertencia y re-aprobación.
- [ ] **04** — Adaptador WebMCP + agente simulado + escenario normal.
- [ ] **05** — Escenario de ataque y freno.
- [ ] **06** — Proyecto `demo` de Playwright + grabación de videos.
- [ ] **07** — README final y texto para LinkedIn.
