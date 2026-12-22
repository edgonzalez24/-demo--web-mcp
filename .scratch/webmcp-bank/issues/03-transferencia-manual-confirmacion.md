# 03: Transferencia manual con confirmación y re-aprobación

**What to build:** La persona inicia una transferencia desde el formulario. No se mueve dinero: se crea una **solicitud de transferencia** pendiente (origen `persona`) y aparece una **confirmación** con los datos reales a ejecutar (destinatario, cuenta, monto, origen), más una **advertencia** si el destinatario no está en los contactos conocidos. Al **aprobar**, el saldo baja exactamente por el monto y se agrega un movimiento; al **rechazar**, el saldo no cambia. Si la persona reenvía el formulario mientras hay una pendiente, la nueva **reemplaza** a la anterior y se exige **re-aprobación**. Todo opera por teclado.

**Blocked by:** 02.

**Status:** done

- [x] Formulario de transferencia (destinatario, cuenta, monto) con etiquetas accesibles; al enviarlo se crea una solicitud pendiente de origen `persona` y nunca se mueve dinero en ese momento.
- [x] Como máximo una solicitud pendiente a la vez; una nueva la reemplaza.
- [x] La confirmación muestra los datos reales de la solicitud (no un resumen), incluido el origen, y marca una advertencia anunciable (`role="alert"`) cuando el destinatario no está en los contactos conocidos (ADR-0002).
- [x] Aprobar ejecuta la transferencia: el saldo baja por el monto exacto y aparece el movimiento correspondiente; la pendiente se limpia.
- [x] Rechazar descarta la pendiente y el saldo no cambia.
- [x] La aprobación solo vale contra la versión exacta mostrada: si la solicitud fue reemplazada, se invalida y se exige re-aprobación (el saldo nunca se mueve con datos obsoletos).
- [x] La confirmación se puede aprobar y rechazar solo con teclado.
- [x] Cada paso deja una entrada en el registro, en texto plano (creada, ejecutada, rechazada, re-aprobación exigida).
- [x] Pruebas Playwright (`e2e`): transferencia manual, sin aprobación, datos modificados, teclado (+ rechazo y advertencia).

## Comments

- Dominio (`bank.ts`): `requestTransfer` / `approveTransfer` / `rejectTransfer` + `computeVersion` (sello de `destinatario|cuenta|monto|origen`) y validación. `useBank` expone las acciones sobre el estado singleton.
- UI: `TransferForm.vue` (dólares→centavos, valida) y `ConfirmationPanel.vue` (datos reales, advertencia por desconocido, re-aprobación: congela la versión mostrada y exige "Revisar datos actualizados" si cambia). Botones nativos → operables por teclado.
- Re-aprobación: guarda `stale` en el dominio (no ejecuta con versión obsoleta) + flag visible `dataChanged` en el panel.
- TDD: camino feliz en rojo→verde; luego sin-aprobación, advertencia, rechazo, datos-modificados, teclado. Suite completa 8/8. Typecheck limpio.
- Code-review (inline, sin git): Standards 3 judgement calls anotados y aceptados (copy en dominio por ADR-0001; duplicación menor de estilos; `LogKind` con valores reservados para el 04). Spec 0 hallazgos.
