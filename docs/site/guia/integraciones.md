# Conectar tu IA

<GuideStart kind="connect" />

## Referencia, configuración y ayuda

Abre solo el tema que necesitas. Aquí se conservan los detalles de configuración, las diferencias entre versiones y sus límites.

<details class="guide-reference">
<summary>Camino recomendado</summary>

## Camino recomendado

Abre **Menú → Conexiones**, elige tu herramienta, reinicia ese cliente y abre un chat nuevo.

| Herramienta    | Conexión necesaria                             |
| -------------- | ---------------------------------------------- |
| Codex / Cursor | MCP local                                      |
| Claude Desktop | MCP local y skill portable                     |
| Claude Code    | Skill + registro MCP aparte; verifica `/mcp`   |
| Antigravity    | MCP local; Desktop 0.5.1-preview.1 o posterior |

Los conflictos de configuración requieren tu confirmación. Un archivo guardado no prueba que se cargaron herramientas ni que la autenticación funcionó.

### Chat lateral de Desktop

La burbuja de Desktop es una conversación ACP local, no un formulario de aprobación humana. Abrirla no crea trabajo. Una petición real sin flujo seleccionado crea primero su workflow registrado; con selección, el agente debe leerlo antes de continuar tareas elegibles. Las decisiones humanas siguen en el canvas. Un permiso del proveedor no aprueba el workflow.

Tras una respuesta humana, una espera activa conserva su turno. Si no existe, solo una sesión coincidente, viva, inactiva y sin permiso pendiente puede recibir una continuación deduplicada. La continuación durable tiene prioridad. [Cuatro casos de continuación](./reanudacion.md#como-se-vera).

#### Elegir la IA local

**Disponible localmente** significa que existe un ejecutable, no que el proveedor esté autenticado. Cambia de IA solo entre turnos; se conserva el borrador. Menú y diálogos globales cierran la capa del chat sin aprobar nada. **Detener** solicita interrupción; cerrar el panel no detiene trabajo.

No se promete recuperar sesiones cerradas ni el transcript. Las pruebas de protocolo no certifican conversaciones autenticadas para todos los proveedores. [Alcance Desktop e historial](https://github.com/0vas/hyperion/blob/main/docs/decisions/0038-desktop-local-multiharness.md).

</details>

<details class="guide-reference">
<summary>Claude Code (camino feliz para archivos locales)</summary>

## Claude Code (camino feliz para archivos locales)

Para actividades que leen o escriben en el disco o usan la terminal del proyecto, usa **Claude Code** con Hyperion:

1. En Desktop: **Hyperion → Conectar con mi IA → Claude Code** (instala la skill en `~/.claude/skills/hyperion`).
2. Registra el servidor MCP de Hyperion en Code (`setup claude` desde fuentes, o `claude mcp add` con las rutas de **Conexiones → Diagnóstico → Archivos del adaptador**). Desktop no registra MCP automáticamente para Code.
3. Chat nuevo en el proyecto → ejecuta **`/mcp`** y confirma `hyperion`.
4. Pide «Usa Hyperion para…». Abre la URL del canvas en el **navegador** o en Desktop: Code **no** tiene un panel Hyperion nativo.
5. Decisiones y formularios solo en el canvas. Si el chat terminó sin conector durable registrado, **Copiar continuación**. [Comprueba el caso de continuación](./reanudacion.md#como-se-vera).

| Frente a…      | Diferencia honesta                                                                 |
| -------------- | ---------------------------------------------------------------------------------- |
| Claude Desktop | Mejor para chat MCP; peor camino para carpetas/shell; tampoco abre panel nativo.   |
| Codex / Cursor | También locales vía MCP o skill; Code destaca en el contexto de proyecto/terminal. |

[Detalle técnico](https://github.com/0vas/hyperion/blob/main/docs/conexion.md#claude-code-camino-feliz-archivos-y-shell-locales).

</details>

<details class="guide-reference">
<summary>Revisar la configuración local</summary>

## Revisar la configuración local

1. Abre **Menú → Conexiones**. **Servicio local · Conectado** significa que responde el servicio, no que tu chat cargó las herramientas.
2. Despliega la fila de tu herramienta. Distingue configurada, conflicto, ausente y sin comprobar; no los confundas con autenticación.
3. Tras configurar, reinicia ese cliente y abre un chat nuevo. Pide `hyperion_list_runs`; una lectura correcta verifica la conexión real.

**Diagnóstico** muestra rutas del adaptador y estados seguros. No compartas credenciales, tokens ni referencias de sesión. Hyperion conserva la configuración de otras aplicaciones; usa **Reemplazar…** solo tras revisar el conflicto.

Para herramientas ausentes, puertos alternativos o rutas de cada instalación, consulta la [guía técnica de conexión](https://github.com/0vas/hyperion/blob/main/docs/conexion.md). Un archivo legible no identifica por sí solo un fallo del cliente Windows.

</details>

<details class="guide-reference">
<summary>Revisar un conflicto</summary>

## Revisar un conflicto

**Menú → Conexiones → aplicación → Resolver conflicto…** compara una vista previa limitada. Las URL muestran solo protocolo, host y puerto; se eliminan credenciales, rutas, parámetros y fragmentos. Los valores privados del entorno se omiten. Los argumentos se muestran solo mientras sigan los formatos admitidos; desde el primero no admitido o ambiguo, el resto aparece como `••••`. La marca ámbar compara los valores visibles, incluidos los valores permitidos del entorno.

Esta vista previa no es un detector universal de secretos: los nombres de ejecutables, rutas locales, hosts e identificadores se consideran metadatos públicos. No pongas credenciales en ellos ni compartas archivos de configuración sin revisarlos. **Reemplazar conexión** requiere confirmación, crea un respaldo y conserva los demás servidores MCP. Esta corrección está incluida en la Preview `2026.11.20.1708`. [Política exacta y límites](https://github.com/0vas/hyperion/blob/main/SECURITY.md#connection-conflict-previews).

**Cancelar**, **Escape** o pulsar fuera de la confirmación vuelve al Resolver y enfoca **Reemplazar conexión**, sin escribir. Cerrar el Resolver devuelve el foco al control de la aplicación de origen; **Volver al canvas** o Escape desde Conexiones vuelve a su control de apertura. Solo el diálogo superior recibe teclado y clics. Durante el guardado, no se puede cerrar ni repetir la confirmación. Si falla, puedes leer el error, reintentar o cancelar; si termina, se cierran ambos diálogos y se actualiza la lista. Esta navegación está incluida en la Preview `2026.11.20.1708`.

</details>

<details class="guide-reference">
<summary>Si no reconoce Hyperion</summary>

## Si no reconoce Hyperion

Si otro Hyperion rechaza las credenciales de esta instalación en la dirección solicitada, el lanzador MCP usa el puerto alternativo local elegido durante el arranque. No cambia la configuración guardada del cliente ni detiene la otra instancia. La corrección está incluida en la Preview `2026.11.20.1708`. Comprueba una llamada de lectura, como `hyperion_list_runs`: que la configuración exista o se muestre la lista de herramientas no demuestra que las llamadas funcionen en ese chat.

1. Comprueba que elegiste la herramienta correcta en el asistente.
2. Si acabas de configurar, reinicia esa herramienta y abre un **chat nuevo** (no regenerues un hilo antiguo sin Hyperion). Si ya lo hiciste y siguen faltando herramientas, revisa el estado real del servidor Hyperion y su configuración en el cliente.
3. En Claude Desktop, confirma en herramientas cargadas que aparecen `hyperion_*` (p. ej. `hyperion_create_run`). En Claude Code, ejecuta `/mcp` y confirma `hyperion`.
4. Pide «Usa Hyperion para…» con un objetivo concreto.
5. Si sigue fallando, revisa el error del asistente o del servidor MCP de tu herramienta.

Claude Desktop no requiere Claude Code; la conexión de Desktop empaquetado tampoco necesita una instalación separada de Node. Conectar Claude Desktop también refresca la skill en `~/.claude/skills/hyperion`. Tras una decisión en el canvas, el agente debe mantener `hyperion_wait` en el mismo turno; sin esa espera ni un conector durable registrado, el chat no retoma solo. `hyperion_open` en modo split solo entrega la URL del navegador—no abre un panel Hyperion dentro de Claude. Los archivos del adaptador legibles no identifican la causa de herramientas ausentes en Windows. Todavía hacen falta los datos reales del cliente.

No compartas archivos de credenciales ni tokens al reportar un error.

</details>

<details class="guide-reference">
<summary>Si el flujo no sigue tras guardar</summary>

## Si el flujo no sigue tras guardar

Tu respuesta queda guardada; guardarla no ejecuta el trabajo del agente. Revisa los [cuatro casos de continuación](./reanudacion.md#como-se-vera): espera activa, sesión Desktop viva coincidente, conector durable instalado o continuación manual.

No dupliques una entrega activa o incierta. Si no hay una ruta segura de entrega, usa **Copiar continuación** y pégala en tu chat conectado. MCP por sí solo no despierta un chat cerrado.

Tras un flujo completado, **Continuar en el chat** prepara una nueva petición; tú la revisas y envías. No crea automáticamente un workflow hijo.

</details>

<details class="guide-reference">
<summary>Antigravity</summary>

## Antigravity

En Desktop 0.5.1-preview.1 o posterior, abre **Hyperion → Conectar con mi IA → Antigravity**. El asistente prepara `mcpServers.hyperion` en la configuración global documentada de Antigravity, conserva otros servidores y respalda el archivo anterior. El runtime incluido inicia Hyperion cuando el cliente carga MCP.

Reinicia Antigravity o recarga sus servidores MCP. Comprueba que aparecen las herramientas de Hyperion y pide: **«Usa Hyperion para preparar una guía de bienvenida a mi proyecto»**.

::: warning Versión necesaria
El botón está incluido desde **0.5.1-preview.1**. Si todavía tienes **0.4.0-preview.1**, instala la nueva versión; la [conexión técnica](https://github.com/0vas/hyperion/blob/main/docs/conexion.md#antigravity) ofrece también `setup antigravity` para instalaciones desde fuentes. No necesitas editar JSON con el asistente nuevo.
:::

::: info Alcance verificado
Las pruebas cubren configuración, respaldo, conflictos y el protocolo MCP con identidad Antigravity. Falta validar una conversación en la aplicación de Google. El conector para reactivar automáticamente un chat terminado sigue pendiente.
:::

[Documentación MCP de Antigravity](https://antigravity.google/docs/mcp).

</details>

<details class="guide-reference">
<summary>Otras aplicaciones</summary>

## Otras aplicaciones

Un cliente compatible puede usar el servidor MCP, la CLI o la API local. Debe aportar un agente que planifique y ejecute: Hyperion no incluye un modelo de IA ni interpreta peticiones por sí solo. Hermes puede usar una conexión MCP stdio configurada a mano.

**ChatGPT Desktop** no usa el MCP stdio local de este equipo. Una integración remota autenticada sigue pendiente y no está incluida. **Work mode** de ChatGPT no es un requisito de Hyperion: para trabajar en local usa Cursor, Codex, Claude Desktop o Claude Code desde **Menú → Conexiones**.

La edición actual comunica aplicaciones en el mismo equipo. No expongas el servicio local como un servidor remoto para conectar otros equipos.

Para integradores: [conexión técnica](https://github.com/0vas/hyperion/blob/main/docs/conexion.md), [protocolo](https://github.com/0vas/hyperion/blob/main/docs/protocol.md) y [contrato del proceso](https://github.com/0vas/hyperion/blob/main/docs/process-contract.md).

</details>
