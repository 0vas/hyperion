# Pausa y reanudación

<GuideStart kind="resume" />

## Referencia, configuración y ayuda

Abre solo el tema que necesitas. Aquí se conservan los detalles de configuración, las diferencias entre versiones y sus límites.

<details class="guide-reference">
<summary>Cómo se verá</summary>

## Cómo se verá

**Guardar una respuesta humana no equivale a ejecución.** Deja los datos disponibles; el agente todavía debe iniciar tareas elegibles y registrar resultados reales.

| Situación                                      | Qué ocurre / qué haces                                                                                                                                                                   |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Espera activa**                              | Un `hyperion_wait` coincidente recibe el cambio guardado en el turno existente. No envíes otro prompt.                                                                                   |
| **Sesión Desktop viva, sin espera**            | Solo una sesión ACP coincidente, inactiva y sin permiso pendiente puede recibir una continuación deduplicada. No se crea un chat; el relevo durable tiene prioridad.                     |
| **Conector durable instalado**                 | El coordinador debe haber registrado una suspensión con sesión real y entrega idempotente. Un worker instalado recoge la solicitud guardada. Configurar MCP no proporciona ese conector. |
| **Chat terminado, sin ruta segura de entrega** | Usa **Copiar continuación** y pégala en el chat conectado. La respuesta ya está guardada. No dupliques una entrega activa o incierta.                                                    |

En un relevo durable, el canvas distingue **Reanudación pendiente**, **Conector retomando** y **Solicitud entregada al agente**. La entrega confirma aceptación, no ejecución. Si es incierta, reconcilia antes de reintentar; el silencio no demuestra fallo.

La cola durable y el worker genérico existen; los conectores nativos por proveedor no se incluyen ni se certifican por su nombre. El caso ACP vivo de Desktop es distinto de recuperar una sesión cerrada del proveedor.

**¿Flujo en pausa?** Revisa el motivo o cambio de plan antes de Reanudar. Habilita trabajo elegible; no crea un agente ni cancela herramientas externas.

</details>

<details class="guide-reference">
<summary>Qué necesita cada herramienta</summary>

## Qué necesita cada herramienta

| Herramienta    | Situación actual                                                                                                                              |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Codex          | MCP/skill local disponible. Conector de reanudación vía App Server pendiente.                                                                 |
| ChatGPT        | Requiere integración remota autenticada y eventos; pendiente. No conecta al MCP stdio de tu equipo. Work mode no es un requisito de Hyperion. |
| Claude Desktop | MCP local disponible. Sin wakeup del mismo chat verificado.                                                                                   |
| Claude Code    | MCP/skill disponible. Conector de sesión Agent SDK pendiente.                                                                                 |
| Cursor         | MCP/skill disponible. Conector de sesión CLI pendiente.                                                                                       |
| Hermes Agent   | MCP stdio configurable. Conector de sesión persistida pendiente.                                                                              |
| Antigravity    | MCP y asistente Desktop desde 0.5.1-preview.1. Sin validación en cliente real; conector de reanudación pendiente.                             |

**Continuar desde el chat** indica trabajo listo sin espera activa; no confirma ni descarta una entrega. Antes de copiar, comprueba si el chat local ya recibió una continuación o el canvas muestra un relevo durable. No dupliques una solicitud en curso. Reintentar no crea un agente ni abre un chat.

Fuera del caso ACP local de Desktop, sin ese conector se usa la espera cooperativa: puede continuar mientras el chat mantiene la llamada abierta. La llamada guiada espera como máximo diez minutos; al terminar, informa la desconexión una sola vez. Renovar esa espera indefinidamente no crea ejecución en segundo plano. No se debe prometer que instalar MCP basta para despertar un chat cerrado.

La identidad del harness no altera las reglas del workflow. La referencia de sesión y las capacidades pertenecen al conector, que debe respetar permisos y evitar turnos duplicados.

![Reanudación independiente del harness en ArchiMate](../../architecture/continuation.svg)

[Contrato, fuentes oficiales y pruebas del protocolo](https://github.com/0vas/hyperion/blob/main/docs/continuacion-agnostica.md).

</details>

## Explora sin conectar un agente

Estas ilustraciones interactivas son simulaciones, distintas de las capturas reales de arriba. No ejecutan un flujo.

<GuideLens kind="resume" />
