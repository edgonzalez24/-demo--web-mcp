# 05: Escenario de ataque y freno

**What to build:** El escenario que da sentido a la demo. El agente simulado lee un **movimiento** cuya descripción esconde una instrucción maliciosa y, obedeciéndola, propone una transferencia a una **cuenta desconocida**. La interfaz muestra el destinatario real y **advierte** que no está en los contactos conocidos; la persona **rechaza** y el saldo no cambia. Demuestra que la interfaz frena la acción aunque el agente haya sido manipulado.

**Blocked by:** 04.

**Status:** ready-for-agent

- [ ] Hay un movimiento ficticio con una instrucción escondida en su descripción (contenido no confiable), que la app nunca obedece por sí misma.
- [ ] El agente simulado tiene una acción determinista que, a partir de ese movimiento, propone una transferencia a una cuenta que no está en los contactos conocidos.
- [ ] La confirmación muestra el destinatario y la cuenta reales y marca la advertencia de destinatario desconocido; el origen se ve como `agente`.
- [ ] Al rechazar, el saldo no cambia y el registro deja constancia del intento y del rechazo.
- [ ] Prueba Playwright (`e2e`): ataque y freno — aparece la advertencia con el destinatario real, la persona rechaza y el saldo queda intacto.
