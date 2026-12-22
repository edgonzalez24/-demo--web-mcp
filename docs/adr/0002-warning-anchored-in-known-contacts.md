# La advertencia se ancla en contactos conocidos, no en la intención hablada

**Contexto.** El escenario de ataque exige que la interfaz «advierta que no coincide con lo esperado». La app solo ve la llamada a la herramienta; no tiene acceso a lo que la persona le pidió al agente de viva voz.

**Decisión.** «Lo esperado» se ancla en estado de la app: una lista de **destinatarios conocidos** (contactos ficticios). La confirmación siempre muestra los datos reales y marca una **advertencia cuando el destinatario no está en los contactos conocidos**. No modelamos ni intentamos recuperar la intención hablada del usuario.

**Por qué, y la alternativa rechazada.** La alternativa intuitiva —comparar la solicitud contra lo que la persona pidió— es imposible honestamente: esa intención nunca llega a la app, y fingir que sí daría una falsa sensación de seguridad. Anclar en «destinatario desconocido» es verificable, determinista y refleja la defensa real: «este dinero va a una cuenta que no reconoces, confírmalo tú». El límite (un destinatario nuevo y legítimo también se marca como desconocido) se documenta en el README; es el precio de no inventar una intención que no tenemos.
