# 07: README — problema, solución, límites e instrucciones

**What to build:** Un README que explica el experimento a cualquiera que llegue desde LinkedIn: qué problema resuelve, cómo lo resuelve, qué NO resuelve (los límites honestos) y cómo correrlo. Es la cara pública del repositorio.

**Blocked by:** 06.

**Status:** done

- [x] Explica el problema (inyección de prompt indirecta) y la solución (el agente propone, solo la persona autoriza) en lenguaje claro.
- [x] Documenta los límites: no elimina la inyección de prompt (solo reduce el daño en acciones sensibles); un agente que controle el navegador con clics podría pulsar «Aprobar»; el agente de la demo es simulado para que sea repetible, y así se rotula.
- [x] Explica que WebMCP es experimental y no es un estándar, y cómo probarlo en local en Chrome.
- [x] Instrucciones para correr la app, las pruebas `e2e` y la grabación de la demo (`demo:record`).
- [x] Documenta dónde quedan los videos (`demo-recordings/`, fuera del repo) y deja un hueco para el enlace del video final.
- [x] Borrador del texto para LinkedIn: gancho, qué se probó, qué se aprendió y enlaces.

## Comments

- README final con: problema, solución, los tres escenarios (y cómo reproducirlos con el formulario y los botones del agente SIMULADO), qué es WebMCP + tabla de herramientas con hints, stack + arquitectura de tres capas (enlaces a ADRs y GLOSSARY), instrucciones de ejecución/pruebas/grabación, límites y borrador de LinkedIn.
- Checklist de tickets 01–07 marcado completo. Suite 12/12 verde.
