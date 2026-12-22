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

## Los tres escenarios

1. **Normal** — El agente propone una transferencia legítima (a un contacto conocido), la
   persona la aprueba y el saldo cambia.
2. **Ataque** — Un movimiento contiene una instrucción escondida; el agente, manipulado,
   propone una transferencia a una cuenta desconocida.
3. **Freno** — La interfaz muestra el destinatario real y advierte que no está en los
   contactos; la persona rechaza y el saldo no cambia.

En la pantalla puedes reproducirlos con el formulario de transferencia (manual) y con los
botones del panel **Agente** — rotulado **SIMULADO**: «Solicitar transferencia legítima»
(normal) y «Procesar reembolso desde un movimiento» (ataque).

## Qué es WebMCP

Propuesta de API web para que una página registre sus acciones como *herramientas* que un
agente puede descubrir y llamar, sin tener que adivinar dónde hacer clic.

- Es **experimental y no es un estándar**. La API puede cambiar.
- Entrada actual: `document.modelContext` (`navigator.modelContext` quedó obsoleta).
- Para probarla en local en Chrome: `chrome://flags/#enable-webmcp-testing`.

Esta app registra dos herramientas:

| Herramienta | Qué hace | Anotaciones | Requiere aprobación |
|---|---|---|---|
| `consultar_movimientos` | Devuelve los movimientos | `untrustedContentHint`, `readOnlyHint` | No |
| `solicitar_transferencia` | Crea una solicitud pendiente; nunca mueve dinero | `consequentialHint` | Sí |

Si WebMCP no está disponible, el encabezado lo indica y la app sigue funcionando para la
persona (progressive enhancement).

## Stack

- **Vue 3 + TypeScript** sobre **Vite**, con **Bun** como gestor de paquetes.
- SPA 100% cliente: estado y datos ficticios **en memoria**, vía composables.
- **Playwright** para las pruebas end-to-end y la grabación de evidencia.

La arquitectura separa una **capa de dominio pura** (única fuente de verdad del estado) de
sus clientes: la UI, el adaptador de WebMCP y un agente simulado entran todos por el mismo
dominio, de modo que el agente simulado llama a la misma función que la herramienta de
WebMCP, no a un atajo. Ver
[`docs/adr/0001-three-layer-domain-seam.md`](docs/adr/0001-three-layer-domain-seam.md),
[`docs/adr/0002-warning-anchored-in-known-contacts.md`](docs/adr/0002-warning-anchored-in-known-contacts.md)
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

### Grabar la demo

```bash
bun run demo:record                # graba los escenarios normal y de ataque
```

Corre el proyecto `demo` (1280×720, cámara lenta, un worker, sin reintentos) y deja los
videos **WebM** en `demo-recordings/` (ignorado por Git). Para LinkedIn, convierte los WebM
a MP4 y únelos en la edición; el video no incluye audio ni muestra el cursor del sistema,
así que agrega subtítulos y resalta el elemento activo al editar.

> Estas pruebas demuestran que la interfaz **frena** la acción. No demuestran cómo se
> comporta un agente real; eso se prueba aparte, a mano, en Chrome con WebMCP activado.

## Límites (importante)

- Esto **no elimina** la inyección de prompt. Reduce el daño en las **acciones sensibles**
  al exigir confirmación humana.
- Un agente que controle el navegador con clics directos también podría pulsar «Aprobar».
- La defensa se ancla en «destinatario fuera de los contactos conocidos»: la app **no**
  modela lo que la persona le pidió al agente de viva voz (ver
  [`docs/adr/0002-warning-anchored-in-known-contacts.md`](docs/adr/0002-warning-anchored-in-known-contacts.md)).
- El agente de la demo es **simulado**, para que el resultado sea repetible; así se rotula
  en la pantalla y en el video.
- Todos los datos son **ficticios**. No se usan nombres, logos ni estilos de bancos reales.

## Para LinkedIn (borrador)

> **Gancho:** ¿Qué pasa cuando quien usa tu app ya no es una persona, sino su agente de IA?
>
> WebMCP deja que una página ofrezca sus acciones como herramientas que un agente puede
> llamar. Pero un agente puede ser engañado por contenido malicioso escondido en la propia
> página (inyección de prompt indirecta).
>
> Armé un banco ficticio donde el agente puede **proponer** una transferencia, pero solo la
> persona puede **autorizarla**. Probé tres cosas: una transferencia normal, un intento de
> desvío escondido en un movimiento, y el freno de la interfaz, que muestra el destinatario
> real y deja que la persona rechace.
>
> Lo que aprendí: la seguridad no vive en confiar en el modelo, sino en diseñar la interfaz
> para que las acciones sensibles siempre pasen por un humano. No elimina el problema; reduce
> el daño donde más importa.
>
> Experimento honesto, no afirmo ser el primero. Código: <enlace al repo> · Video: <enlace>

## Estado del proyecto

Trabajo incremental por tickets (en [`.scratch/webmcp-bank/`](.scratch/webmcp-bank/)):

- [x] **01** — Scaffold limpio + arnés de Playwright.
- [x] **02** — Capa de dominio + pantalla de lectura (saldo, movimientos, registro).
- [x] **03** — Transferencia manual con confirmación, advertencia y re-aprobación.
- [x] **04** — Adaptador WebMCP + agente simulado + escenario normal.
- [x] **05** — Escenario de ataque y freno.
- [x] **06** — Proyecto `demo` de Playwright + grabación de videos.
- [x] **07** — README y texto para LinkedIn.
