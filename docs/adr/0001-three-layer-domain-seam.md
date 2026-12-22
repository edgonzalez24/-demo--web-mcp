# Costura de tres capas: dominio, adaptador WebMCP, agente simulado

**Contexto.** El brief exige que el agente simulado llame «a la misma función que usa la herramienta de WebMCP, no a un atajo», y que la demo/tests sean deterministas sin depender de `document.modelContext` real (que solo existe en Chrome tras un flag).

**Decisión.** La lógica de negocio vive en una **capa de dominio** pura (`requestTransfer`, `approveTransfer`, `rejectTransfer`), única dueña del estado. Hay dos clientes delgados sobre ella: un **adaptador WebMCP** que registra las herramientas y delega en el dominio, y un **agente simulado** que llama al mismo dominio. La UI y los tests también entran por el dominio.

**Por qué, y la alternativa rechazada.** La alternativa obvia era que el agente simulado invocara las herramientas WebMCP directamente. Se rechazó porque ataría los tests a una API experimental ausente en Chromium de Playwright, haría la demo no determinista, y permitiría que la herramienta y el agente divergieran. Con el dominio como fuente de verdad, WebMCP es una capa de adaptación reemplazable (la API puede cambiar) y la garantía central —«ninguna herramienta mueve dinero sin pasar por la confirmación»— se prueba en un solo lugar.
