# WebMCP Demo — Banco ficticio

Experimento de frontend que muestra cómo una interfaz protege a una persona cuando un agente de IA actúa por ella: el agente puede **proponer** una transferencia, pero solo la persona puede **autorizarla**.

## Lenguaje

**Saldo**:
Dinero disponible en la cuenta del usuario. Solo cambia cuando se ejecuta una transferencia aprobada.

**Movimiento**:
Una entrada del historial de la cuenta. Su texto es **contenido no confiable**: puede contener instrucciones maliciosas y nunca se interpreta como HTML ni como orden.
_Avoid_: transacción, registro (ese término se reserva para el log de actividad)

**Transferencia**:
El acto de mover dinero del usuario a un destinatario. Solo ocurre tras una aprobación.

**Solicitud de transferencia**:
Una propuesta de transferencia (destinatario, cuenta, monto, origen) que queda **pendiente** y jamás mueve dinero por sí sola. Hay como máximo una pendiente a la vez; una nueva solicitud reemplaza a la anterior.
_Avoid_: orden, pago pendiente

**Origen**:
Quién creó la solicitud: `persona` (formulario manual) o `agente` (agente simulado o herramienta WebMCP, vía el dominio). Visible en la confirmación y en el registro.

**Destinatario conocido** (Contacto):
Un destinatario que figura en los contactos ficticios del usuario.
_Avoid_: beneficiario

**Destinatario desconocido**:
Un destinatario que no está en los contactos conocidos. Dispara la **advertencia** en la confirmación: es la señal de «este dinero va a una cuenta que no reconoces». La app no modela la intención hablada del usuario; «lo esperado» se ancla en los contactos conocidos.

**Aprobación** / **Rechazo**:
La decisión humana sobre una solicitud pendiente. La aprobación ejecuta la transferencia; el rechazo la descarta y nunca cambia el saldo.

**Re-aprobación**:
Si los datos de la solicitud mostrada cambian antes de aprobar, la aprobación previa se invalida y se exige una nueva. (Modelo preciso: pendiente de la Ronda 3.)

**Agente simulado**:
Un agente de juguete, **rotulado como simulado** en pantalla, README y video, que produce resultados deterministas para la demo y los tests. Llama a la misma función de dominio que la herramienta WebMCP, nunca a un atajo.

**Registro**:
La bitácora cronológica visible en pantalla, en texto plano, que narra qué pidió el agente y qué pasó (herramienta invocada, solicitud creada/mostrada, aprobada/rechazada, transferencia ejecutada, re-aprobación exigida).
_Avoid_: log, historial (ese término se asocia a los movimientos)

**Contenido no confiable**:
Cualquier dato que entra desde una herramienta o desde los textos de los movimientos. Se valida siempre, se muestra como texto plano y se marca con `untrustedContentHint`.

**Inyección de prompt indirecta**:
Instrucciones maliciosas escondidas en contenido que el agente lee (p. ej. la descripción de un movimiento), que buscan que el agente actúe contra el usuario. La demo reduce su daño en acciones sensibles; no afirma eliminarla.

**Herramienta**:
Una acción que la página registra en WebMCP para que un agente la descubra y la llame. En la v1: `consultar_movimientos` (sin aprobación) y `solicitar_transferencia` (requiere aprobación).
