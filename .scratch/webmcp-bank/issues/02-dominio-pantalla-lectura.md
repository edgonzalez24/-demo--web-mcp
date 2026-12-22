# 02: Dominio + pantalla de lectura

**What to build:** La persona abre la pantalla y ve su estado bancario ficticio: el **saldo**, la lista de **movimientos** con fecha, descripción y monto, y un **registro** de actividad (aún vacío). El texto de los movimientos se muestra como texto plano, nunca como HTML. Es la base demoable sobre la que se construyen las acciones.

**Blocked by:** 01.

**Status:** done

- [x] Existe la capa de dominio (fuente de verdad del estado en memoria) y un composable singleton que la envuelve para la reactividad de la UI, según ADR-0001. El dominio no depende de Vue.
- [x] Datos ficticios iniciales: saldo, movimientos y contactos conocidos. Sin nombres, logos ni estilos de bancos reales.
- [x] La pantalla muestra el saldo formateado como moneda ficticia (el dominio guarda centavos enteros).
- [x] La pantalla lista los movimientos (fecha, descripción, monto) renderizando la descripción como texto plano; no se usa `v-html` en ningún punto.
- [x] La pantalla incluye una sección de registro de actividad, visible aunque esté vacía.
- [x] Prueba Playwright (`e2e`): al cargar, el saldo inicial y los movimientos ficticios son visibles, localizados por rol/etiqueta.

## Comments

- Dominio puro: `src/domain/bank.ts` (`createInitialState`) sobre `types.ts` (nuevo `BankState`) y `fixtures.ts`. Composable singleton reactivo `src/composables/useBank.ts` expone `state` como `readonly`.
- Pantalla: `App.vue` compone `BalancePanel`, `MovementList`, `ActivityLog`. Descripciones por interpolación `{{ }}` (escapadas); sin `v-html`. Formateo en `src/lib/money.ts`. Regiones accesibles por `aria-label` (Saldo/Movimientos/Registro).
- Limpieza: `style.css` depurado de reglas muertas del scaffold, conservando tokens y dark mode.
- TDD: `e2e/screen.spec.ts` escrito en rojo → implementación → verde. Suite completa 2/2.
- Code-review (inline; el repo no es git): quitado `getMovements` no usado (speculative generality, vuelve en el ticket 04); unificado el import de Vue en `useBank.ts`. Spec: 0 hallazgos.
