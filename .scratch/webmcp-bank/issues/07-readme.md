# 07: README — problema, solución, límites e instrucciones

**What to build:** Un README que explica el experimento a cualquiera que llegue desde LinkedIn: qué problema resuelve, cómo lo resuelve, qué NO resuelve (los límites honestos) y cómo correrlo. Es la cara pública del repositorio.

**Blocked by:** 06.

**Status:** ready-for-agent

- [ ] Explica el problema (inyección de prompt indirecta) y la solución (el agente propone, solo la persona autoriza) en lenguaje claro.
- [ ] Documenta los límites: no elimina la inyección de prompt (solo reduce el daño en acciones sensibles); un agente que controle el navegador con clics podría pulsar «Aprobar»; el agente de la demo es simulado para que sea repetible, y así se rotula.
- [ ] Explica que WebMCP es experimental y no es un estándar, y cómo probarlo en local en Chrome.
- [ ] Instrucciones para correr la app, las pruebas `e2e` y la grabación de la demo.
- [ ] Enlaza el video final (guardado aparte del repositorio).
- [ ] (Opcional, si el usuario lo pide) Borrador del texto para LinkedIn: gancho, qué se probó, qué se aprendió y enlace.
