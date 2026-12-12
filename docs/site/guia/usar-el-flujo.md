# Usar el canvas

<GuideStart kind="canvas" />

## Referencia, configuración y ayuda

Abre solo el tema que necesitas. Aquí se conservan los detalles de configuración, las diferencias entre versiones y sus límites.

<details class="guide-reference">
<summary>Chat al costado del canvas</summary>

## Chat al costado del canvas

Chat de Desktop permanece junto al workflow. Puedes pedir un flujo nuevo desde Inicio o trabajar sobre el seleccionado. Abrir la burbuja o conectar un proveedor no envía una petición.

- Los formularios, aprobaciones y confirmaciones irreversibles siguen en el canvas.
- Cerrar Chat conserva el borrador y no detiene el turno. **Detener** solicita interrupción.
- Menú, Conexiones y otros diálogos globales cierran Chat para que una sola capa reciba interacción.
- Cambia de IA solo entre turnos. **Disponible localmente** no significa autenticado.

### Ask/Auto global: Beta 2026.11.26.1345

**Ask** pide permisos del proveedor. **Auto** puede permitir solicitudes delegables verificadas durante la sesión; no es permiso ilimitado. Las decisiones humanas del workflow, los permisos del sistema y las restricciones del proveedor siguen vigentes. Las solicitudes no verificables requieren respuesta humana.

Ni un recibo de herramienta ni un turno abierto prueban que un paso terminó. [Casos de continuación](./reanudacion.md#como-se-vera) · [Alcance de permisos y referencia de versiones](https://github.com/0vas/hyperion/blob/main/docs/decisions/0040-global-desktop-permission-mode.md).

</details>

<details class="guide-reference">
<summary>Encuentra tu siguiente tarea</summary>

## Encuentra tu siguiente tarea

Selecciona una tarea en la navegación superior y usa **Enfocar tarea**. **Seguir actividad** mantiene cerca el trabajo activo. En Ajustes puedes elegir orientación vertical u horizontal y el tema; los trabajos agrupan pasos que puedes desplegar. Para alternar rápidamente el aspecto, usa el botón de **sol/luna** junto a **Menú** en la parte superior derecha: cambia de inmediato entre claro y oscuro y conserva tu elección al reabrir Desktop. Sin una elección guardada, Hyperion inicia con el tema del sistema. Este control solo cambia la vista; no modifica el flujo, borradores ni respuestas.

| Señal              | Qué significa                                                            |
| ------------------ | ------------------------------------------------------------------------ |
| Inicio verde       | Punto de partida; en dependencias simples es un ancla visual, no un paso |
| Compuerta amarilla | Divide o reúne caminos                                                   |
| Fin rojo           | Cierre del proceso, no necesariamente un error                           |
| Tarea verde        | Completada                                                               |
| Tarea azul         | Lista para el agente o en ejecución; lee su estado                       |
| Tarea ámbar        | Requiere tu intervención                                                 |
| Tarea roja         | Fallo o rechazo                                                          |
| Ruta gris          | Pendiente u omitida, según su trazo                                      |

Las rutas muestran el avance registrado. La animación no garantiza que el agente siga conectado. El movimiento se reduce si así lo configuras en el sistema.

</details>

<details class="guide-reference">
<summary>Responde lo necesario</summary>

## Responde lo necesario

1. Selecciona la tarea marcada **Tu turno**. **Resultado** muestra su pregunta, contexto y siguiente acción.
2. Completa los campos declarados y guarda tu elección. Las opciones conocidas usan selectores; los datos obligatorios controlan la disponibilidad. Ninguna decisión se aprueba por defecto.
3. Revisa la evidencia guardada. **I/O**, **Logs** y **Artefactos** revelan detalles sin sustituir el workflow.

En ventanas amplias Resultado queda junto al canvas; bajo 960px es una hoja inferior. Escape o el lienzo vacío lo cierran sin responder y devuelven el foco al nodo.

Para corregir una respuesta tipada guardada en un flujo activo, usa **Corregir respuesta**, indica el motivo y revisa los efectos irreversibles. El historial se conserva; Hyperion no deshace acciones externas.

Los logs son resúmenes públicos enviados por el agente, no una grabación automática de sus herramientas o razonamiento privado. Una animación no prueba ejecución. [Contrato de decisiones y corrección](https://github.com/0vas/hyperion/blob/main/docs/process-contract.md).

</details>

<details class="guide-reference">
<summary>Retomar el trabajo</summary>

## Retomar el trabajo

**Espera al agente** significa que el trabajo está habilitado, no que se está ejecutando. Guardar una respuesta humana no ejecuta herramientas.

- Un `hyperion_wait` activo recibe el cambio en su turno existente; no envíes otro prompt.
- Sin espera ni relevo durable, Desktop puede enviar una continuación a una sesión ACP coincidente, viva, inactiva y sin permiso pendiente.
- Una continuación durable registrada se entrega mediante su worker/conector instalado, no por MCP solo.
- En los demás casos usa **Copiar continuación**. No dupliques una entrega incierta.

[Condiciones y acciones de los cuatro casos](./reanudacion.md#como-se-vera). **Enviar** exige un conector válido configurado; copiar, entregar y ejecutar son estados distintos. Los conectores nativos para sesiones cerradas de proveedores siguen pendientes.

</details>

<details class="guide-reference">
<summary>Reintentar</summary>

## Reintentar

Pulsa **Reintentar** en una tarea de IA pendiente o fallida —también tras un abandono automático por falta de progreso (~180 s sin espera). Si quedó en curso, usa **Recuperar tarea** y confirma. Se conservan tus respuestas y los logs; el agente que esté esperando recibe la solicitud por evento. La recuperación no cancela herramientas externas: el agente debe comprobar qué ocurrió antes de repetir una acción. Los resultados tardíos de un intento anterior se rechazan.

Con el runtime 0.4.1, el formulario muestra **Agente conectado** cuando hay una espera activa. Al confirmar, la respuesta se entrega sin pedir otro mensaje. Si ya no hay espera activa, distingue una sesión local viva de un chat cerrado y de un conector durable: [casos de continuación](./reanudacion.md#como-se-vera). El instalador preview 0.4.0 aún no incluye estas mejoras.

</details>

<details class="guide-reference">
<summary>Cambiar el plan</summary>

## Cambiar el plan

Puedes decir en el chat: «Desde esta fase, necesitamos añadir una revisión». El agente puede revisar el trabajo futuro con una explicación. Hyperion conserva lo ya ejecutado y pausa el plan revisado para tu revisión en el canvas. Cambiar el objetivo no debe reescribir el historial.

</details>

<details class="guide-reference">
<summary>Compuertas</summary>

## Compuertas

- **Exclusiva (×):** elige un camino según la respuesta.
- **Inclusiva (○):** habilita uno o varios caminos que cumplen la condición.
- **Paralela (+):** habilita varios caminos y espera su reunión.

Que dos tareas estén habilitadas no implica que se ejecuten simultáneamente: depende de las capacidades reales del agente.

</details>

<details class="guide-reference">
<summary>Espera conectada desde el chat</summary>

## Espera conectada desde el chat

La skill del runtime **0.4.2** crea el flujo y mantiene la herramienta esperando mientras respondes. Abre el canvas desde el mensaje de progreso sin detener el chat. Cuando confirmas, el agente recibe tus datos y puede ejecutar el siguiente paso en ese mismo turno. Los desplegables necesitan opciones declaradas; ahora se rechazan nuevas listas de elección escritas como instrucciones de texto libre en el patrón detectado.

Las integraciones MCP reciben la siguiente acción y los argumentos de espera en cada respuesta. Un host que termina su turno todavía necesita reconexión. El instalador preview anterior no incluye este cambio y los formularios ya creados se conservan.

</details>

<details class="guide-reference">
<summary>Abre los artefactos del paso</summary>

## Abre los artefactos del paso

Abre **Artefactos** dentro de **Resultado** para ver los archivos y enlaces registrados por el agente. Los intentos anteriores conservan su etiqueta; Hyperion no explora tu disco ni publica archivos automáticamente.

- A partir de 900px, los archivos compatibles aparecen además como burbujas de tipo junto a su paso productor. Hover o foco revela el nombre completo.
- Selecciona una burbuja para abrir la vista previa; **Expandir** usa la superficie de Hyperion y **Volver** regresa. Moverla no modifica el proceso.
- Bajo 900px, usa Resultado. Los archivos Office se descargan; no hay vista Office WYSIWYG.
- **Ocultar artefactos / Mostrar artefactos** cambia su visibilidad, no los archivos guardados.

Las vistas HTML/SVG usan un iframe con sandbox vacío: sin JavaScript ni red. Puedes alternar **Vista previa / Código**; se puede incluir CSS hermano compatible, sin prometer equivalencia al navegador ni análisis antimalware. Cada archivo subido admite hasta **10 MiB**. Las descargas requieren autenticación.

[Contrato y formatos de artefactos](https://github.com/0vas/hyperion/blob/main/docs/protocol.md) · [Límites de seguridad](https://github.com/0vas/hyperion/blob/main/SECURITY.md).

</details>

<details class="guide-reference">
<summary>Continúa después del final</summary>

## Continúa después del final

Puedes decir en el mismo chat: «Ahora traduce esta guía al inglés». El agente crea otro recorrido enlazado, y el gráfico muestra **Fin anterior → nuevo inicio**. Pulsa la tarjeta del recorrido para navegar entre ambos. El flujo terminado conserva sus decisiones, archivos e historial.

**Continuar desde aquí**, al final del gráfico, te ayuda a preparar esa petición. En Desktop, **Continuar en el chat** abre el chat local con la petición y el flujo padre ya preparados; revísala y pulsa **Enviar**. No entrega el mensaje sola ni cambia el flujo completado: el agente crea el recorrido enlazado después de recibirla. **Copiar petición para el chat** sigue disponible en Desktop y es el camino en web (copiar ≠ entregar). MCP solo no despierta un chat cerrado. Si el proceso sigue abierto y necesitas cambiarlo, usa la revisión del plan; si falló una tarea, usa reintentar.

::: info Disponibilidad
Los instaladores **2026.11.20.1708 UTC · Preview** incluyen el chat local Desktop para Codex, Claude Code, Cursor Agent y Antigravity, un artefacto HTML complejo e inerte para probar la vista previa aislada, burbujas compactas tipadas con nombres completos accesibles sin cortes y resultados de compuertas con rutas y destinos humanos (vista previa HTML/SVG aislada), el interruptor **Trabajos**, el marco estándar y recorridos enlazados. [Descarga la nueva versión](primeros-pasos.md) si conservas una anterior.
:::

</details>

<details class="guide-reference">
<summary>Mueve y ordena los nodos</summary>

## Mueve y ordena los nodos

El canvas abre a una escala legible. En un recorrido largo, usa **Vista general** para encajar todo o **Enfocar paso actual** para revisar una tarea. **Completado** significa que ese paso terminó; abre su icono de paquete para consultar los artefactos.

Arrastra el asa de puntos sobre una tarjeta o símbolo. Con teclado, enfoca el nodo, pulsa Intro y usa las flechas. **Ordenar flujo** restaura la distribución automática de la vista actual.

::: tip Tu distribución, el mismo proceso
Las posiciones se conservan en este navegador por flujo, orientación y vista de pasos/trabajos, incluso al recibir actividad del agente. No cambian las dependencias ni el historial, y no se sincronizan con otros dispositivos.
:::

Disponible en los instaladores **2026.11.20.1708 UTC · Preview**. [Descargar](primeros-pasos.md).

> En la preview publicada 2026.11.20.1708, la burbuja **Chat** mantiene el compositor visible junto al canvas y conecta el proveedor local al enviar el primer mensaje. El selector ofrece Codex, Claude Code, Cursor Agent y Antigravity mediante ACP. Se puede cambiar de proveedor cuando no hay un turno activo, incluso tras un fallo; el borrador se conserva.

Las opciones de ejecutable y reconexión están en **Opciones de conexión**. Un fallo de autenticación se muestra como aviso con instrucciones de inicio de sesión, separado de la respuesta del agente. Enter envía; Shift+Enter añade una línea. El primer mensaje proporciona las reglas de colaboración de Hyperion y cada turno aporta la selección actual; el agente lee estado reciente en vez de suponerlo.

El canvas mantiene decisiones, aprobaciones y correcciones. No se promete recuperación del transcript después de cerrar Desktop ni compatibilidad con Gemini/ChatGPT. Ambos instaladores pasaron pruebas nativas; Claude autenticado sigue sin verificar. Consulta las [notas y limitaciones de la preview](https://github.com/0vas/hyperion/releases/tag/v2026.11.20.1708).

</details>

## Explora sin conectar un agente

Estas ilustraciones interactivas son simulaciones, distintas de las capturas reales de arriba. No ejecutan un flujo.

<GuideLens kind="canvas" />
