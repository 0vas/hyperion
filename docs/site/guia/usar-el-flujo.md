# Usar el canvas

## Chat al costado del canvas

La burbuja de Hyperion Desktop abre un panel lateral no modal junto al workflow, sin reemplazarlo por otra pantalla. También puedes pedir un flujo nuevo desde Inicio. Cerrar el panel con su botón o Escape no detiene el turno; usa **Detener** para solicitarlo. Abrir Conexiones, Ajustes u otro diálogo global cierra el panel para no superponer controles; el borrador queda conservado. La selección de contexto no cambia automáticamente al navegar por el canvas y no puede redirigir un turno o permiso en curso. El selector compacto de IA local conserva la marca SVG local y el nombre elegidos; su menú muestra si cada ejecutable es utilizable, falta o requiere configuración. Ese estado no certifica autenticación. Los cuatro harness reciben una entrada Hyperion compartida y el contexto seleccionado actualizado; no se crea trabajo sólo por abrir la burbuja. Cambiar la selección inicia otra sesión del proveedor; recuperar un transcript visible no restaura su memoria nativa. El agente coordinador puede crear, ejecutar, registrar evidencia, recuperar tareas y proponer revisiones; comprueba efectos externos antes de repetir trabajo. Una revisión pausa el flujo hasta que la persona lo revise y reanude. Los formularios y aprobaciones continúan en el canvas; la burbuja no existe en la versión web. La Beta publicada incluye el chat; consulta [la guía de integración](./integraciones.md#chat-lateral-de-desktop) para los límites de sesión, permisos y validación.

Mientras Conexiones, Ajustes, Ayuda o una confirmación están abiertos, el chat se oculta y vuelve después solo si la persona lo tenía abierto; conserva el borrador y la sesión local. Al guardar una decisión, un `hyperion_wait` activo del mismo coordinador recibe el cambio en su propio turno, sin prompt adicional. Sin espera, Desktop envía automáticamente una continuación solo a una sesión local ya viva, coincidente, inactiva y sin permiso pendiente; si no, usa **Copiar continuación**. La respuesta queda pendiente hasta evidencia posterior real.

En la Beta publicada 2026.11.26.0203, las llamadas aparecen agrupadas en **Actividad**, contraída y desplegable con teclado. Cada identificador de llamada actualiza una sola fila; sin identificador, los eventos se conservan por separado. Un éxito final verificado muestra una marca y texto verde; un fallo final real muestra una cruz y texto rojo, con su evidencia disponible al desplegar. Solo una relación explícita con el ID de una llamada previa puede marcar un fallo como recuperado: etiquetas iguales no se fusionan. Las respuestas del agente conservan su contenido y los fallos o resultados sin confirmar siguen visibles fuera del desplegable. **Turno en curso** solo indica que el proveedor mantiene un turno abierto: no certifica ejecución ni éxito de una tarea del canvas. **Esperando permiso** identifica una autorización pendiente, y el historial de permisos resueltos queda contraído. Esta presentación se incluye en esa Beta; los instaladores anteriores pueden no tenerla.

El chat define el objetivo, el progreso breve y la continuación cuando haga falta. El alcance, las rutas y las decisiones viven en formularios del canvas—no en un cuestionario paralelo en el chat.

En esa compilación, **Permisos del proveedor** permite elegir **Preguntar** (predeterminado) o **Auto Hyperion (esta sesión)** una vez conectado. Auto solo permite llamadas de coordinación verificadas, una vez por llamada; no concede shell, acceso a archivos, herramientas desconocidas ni decisiones del canvas, y respeta la política del proveedor. Las solicitudes fuera del alcance siguen visibles. Abre **Alcance del permiso** para revisar el límite. Volver a Preguntar revoca Auto y cancela solicitudes pendientes; detener, fallar, desconectar o cambiar contexto/proveedor también restablece el modo. No se persiste entre sesiones y el selector no aparece en versiones del bridge que no lo soportan. Auto no evita por sí mismo que una tarea del canvas sea abandonada por falta de progreso.

### Ask/Auto global: Beta 2026.11.26.1345

Las preguntas del proveedor, cambios de modo plan y concesiones de sandbox siguen requiriendo intervención. Hyperion respeta las restricciones que el proveedor expone, pero no puede certificar políticas internas que no le comunica.

Abre el control para ver las dos opciones y su explicación. Puedes recorrerlas con las flechas o Inicio/Fin, elegir con Enter/Espacio y cerrar con Escape, que devuelve el foco al control. Tab o un clic fuera también cierran el menú.

La Beta 2026.11.26.1345 reúne el selector de proveedor y **Ask / Auto** con un escudo en la barra del compositor. Puedes elegir el modo antes de conectar o sin conexión. **Ask** es el valor inicial; **Auto** permite una vez solicitudes de herramientas delegables verificadas, incluidos archivos, shell y MCP de Codex/Claude. No es permiso ilimitado: no salta reglas explícitas de preguntar o denegar del proveedor, permisos del sistema ni decisiones humanas del canvas. Las solicitudes sin evidencia verificable —incluidas las formas todavía no verificadas de Cursor/Antigravity— siguen siendo manuales. Esto no certifica conversaciones nativas autenticadas.

El modo se guarda para todo Desktop, no para un flujo o proveedor. Persiste al detener, fallar, desconectar, cambiar contexto/proveedor y reiniciar. Si falta una preferencia válida, se usa Ask; el Auto antiguo por sesión no se convierte automáticamente en este Auto más amplio. Un error al guardar conserva el modo anterior. Los permisos pendientes no se guardan ni se transfieren: sus tokens se cancelan en los límites de sesión/turno. Volver a Ask cancela solicitudes pendientes; no deshace acciones ya autorizadas. Auto nunca instala una regla de permiso permanente en el proveedor.

Cada mensaje real refuerza que el agente debe intentar trabajar mediante Hyperion: crear un flujo desde Inicio o leer y continuar el seleccionado. Son instrucciones best-effort, no una garantía de cumplimiento o éxito. Abrir Chat no inicia trabajo. Un permiso pendiente tampoco suspende el abandono tras unos 180 segundos sin progreso ni espera activa; este límite sigue pendiente.

::: tip Disponible desde Beta 2026.11.26.1345
El selector global persistente está publicado en la Beta **2026.11.26.1345**. La Beta **2026.11.26.0203** conserva el modo por sesión descrito arriba; sus instaladores no se reemplazaron.
:::

<GuideLens kind="canvas" />

## Encuentra tu siguiente tarea

Selecciona una tarea en la navegación superior y usa **Enfocar tarea**. **Seguir actividad** mantiene cerca el trabajo activo. En Ajustes puedes elegir orientación vertical u horizontal y el tema; los trabajos agrupan pasos que puedes desplegar.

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

## Responde lo necesario

La Beta publicada **2026.12.10.0435** añade el ancla visual verde **Inicio** antes de las primeras tareas en dependencias simples. En Desktop, **Continuar desde aquí** abre el chat local con la petición y el flujo padre preparados para revisión; no la envía ni crea un recorrido. Si un proveedor reporta fallida una creación pero entrega un UUID, Desktop solo la muestra como verificada después de confirmar en Hyperion el mismo UUID, título, petición, linaje y contexto ACP; el texto del modelo o el UUID aislado no prueban éxito y no hay reintento de creación. El textarea de ese modal ahora conserva contraste legible entre texto introducido, placeholder, hover, foco y disabled en claro y oscuro, sin cambiar esa lógica. Las marcas de proveedores mantienen una base legible en claro y oscuro; solo el punto y texto de estado expresan disponibilidad. También es un puente manual único desde 2026.12.07.2144: esa app no puede validar este bundle dentro de su límite de cinco minutos. Una vez instalada, las comprobaciones estrictas macOS posteriores pueden esperar hasta quince minutos y nombran la fase de verificación. La tarjeta de decisión de Resultado conserva menos padding acumulado, título ajustado al panel y opciones largas apiladas cuando falta espacio. El contenido y las acciones siguen accesibles al desplazarte, incluso con zoom nativo de Electron al 200%. No cambia qué confirmaciones debes responder.

Cada formulario debe tener una pregunta concreta. El agente puede usar desplegables, Sí/No, cantidades o texto según el dato. Ninguna elección debe estar aprobada por defecto. La ayuda y los detalles opcionales se despliegan cuando los necesitas.

Al seleccionar un paso se abre **Resultado** a la derecha (≥960px: canvas ~60% / panel ~38%, 320–480px). Bajo 960px, una hoja inferior con **Volver al canvas**. Prioriza la evidencia: artefacto, si no salidas tipadas, si no un resumen público de log; si aún no hay nada, lo dice sin inventar progreso. Si el paso espera tu respuesta, el formulario aparece primero. En una **compuerta**, convierte las rutas registradas en títulos de pasos: muestra tipo y operación, rutas activadas, rutas no tomadas cuando el snapshot las distingue y una salida registrada solo cuando su valor es seguro para el resumen; los destinos ausentes y las decisiones sin evidencia se indican con claridad. Las claves y datos técnicos se consultan en **I/O** y **Logs**, no en el resumen. **Detalle**, **I/O**, **Logs** y **Actividad** del paso se revelan en el mismo panel (la Actividad del flujo sigue en el menú). Escape o el lienzo vacío cierran Resultado y devuelven el foco al nodo. Conexiones y Ajustes siguen en diálogos.

Si ya guardaste un paso manual con campos tipados y el flujo sigue activo, abre el paso en **Resultado** y usa **Corregir respuesta**. Edita los valores, escribe el **Motivo de la corrección** y guarda. Si hubo trabajo del agente completado o con artefactos, confirma la lista de efectos irreversibles: Hyperion no deshace acciones externas. Con la lista vacía no aparece ese diálogo. No uses el chat para confirmar por ti; la corrección es solo desde el canvas con tu sesión humana.

En **I/O** ves las entradas y salidas; en **Logs**, resúmenes, acciones y observaciones públicas. Se actualizan cuando el agente envía eventos. El trabajo largo en el host debe aparecer aquí (incluye latidos); un timeout o permiso denegado debe dejar el paso **Falló**, no **En curso** sin fin. No son una grabación automática de todas sus herramientas ni de su razonamiento privado.

## Retomar el trabajo

**Espera al agente** significa que la tarea está habilitada y aún no se ha iniciado. Guardar tu respuesta no ejecuta por sí mismo acciones en otra aplicación.

Si el chat está esperando mediante la integración (`hyperion_wait` / «Agente conectado») y esa espera activa coincide con el coordinador, flujo y revisión anterior, confirmar en el canvas recibe el cambio en ese mismo turno—sin pedirte «listo» en el chat—y debe ejecutar **todos** los pasos de agente listos. No se envía otro prompt ACP y la respuesta queda pendiente hasta un evento real del paso. Sin espera, Desktop envía automáticamente una única continuación solo a una sesión ACP local ya viva, coincidente, inactiva y sin permiso pendiente del mismo coordinador. Antes de entregar vuelve a comprobar flujo, revisión, espera y continuación durable; la sesión deduplica por flujo, revisión y sesión. Si no existe esa sesión, terminó, se reinició, está ocupada, no coincide, es incierta o entra en carrera, ofrece **Copiar continuación** (un prompt con el ID del flujo y cada `stepId` listo): pégalo en el chat conectado. **Enviar** requiere un conector de reanudación real; entrega ≠ ejecución de pasos. MCP solo no despierta el chat. En Desktop 2026.11.26.0203 Beta, la burbuja **Chat** abre ACP local junto al canvas para Codex, Claude Code, Cursor Agent o Antigravity. El selector compacto usa sus SVG locales y mantiene el menú dentro del panel para revisar el estado seguro de cada harness. Si falta un ejecutable o autenticación, el aviso conduce a **Conexiones** sin abrir configuración dentro del compositor. **Menú** y Chat se excluyen: abrir uno oculta el otro; Conexiones, Ajustes, ayuda o una confirmación también ocultan Chat sin perder su borrador. Esta vía no sustituye el canvas para aprobar, corregir o confirmar efectos irreversibles.

Si no avanza, comprueba si está pausado, si falta otra respuesta o si el agente informó un error. Una tarea **En curso** sin espera activa tras un permiso denegado suele necesitar **Recuperar tarea** o **Copiar continuación** cuando ya concediste el acceso. Consulta la actividad de la tarea; no vuelvas a aprobar lo mismo ni crees otro flujo para eludir el bloqueo.

## Reintentar

Pulsa **Reintentar** en una tarea de IA pendiente o fallida —también tras un abandono automático por falta de progreso (~180 s sin espera). Si quedó en curso, usa **Recuperar tarea** y confirma. Se conservan tus respuestas y los logs; el agente que esté esperando recibe la solicitud por evento. La recuperación no cancela herramientas externas: el agente debe comprobar qué ocurrió antes de repetir una acción. Los resultados tardíos de un intento anterior se rechazan.

Con el runtime 0.4.1, el formulario muestra **Agente conectado** cuando hay una espera activa. Al confirmar, la respuesta se entrega sin pedir otro mensaje. Si el chat terminó su turno, todavía necesita una continuación para reconectarse. El instalador preview 0.4.0 aún no incluye estas mejoras.

## Cambiar el plan

Puedes decir en el chat: «Desde esta fase, necesitamos añadir una revisión». El agente puede revisar el trabajo futuro con una explicación. Hyperion conserva lo ya ejecutado y pausa el plan revisado para tu revisión en el canvas. Cambiar el objetivo no debe reescribir el historial.

## Compuertas

- **Exclusiva (×):** elige un camino según la respuesta.
- **Inclusiva (○):** habilita uno o varios caminos que cumplen la condición.
- **Paralela (+):** habilita varios caminos y espera su reunión.

Que dos tareas estén habilitadas no implica que se ejecuten simultáneamente: depende de las capacidades reales del agente.

## Espera conectada desde el chat

La skill del runtime **0.4.2** crea el flujo y mantiene la herramienta esperando mientras respondes. Abre el canvas desde el mensaje de progreso sin detener el chat. Cuando confirmas, el agente recibe tus datos y puede ejecutar el siguiente paso en ese mismo turno. Los desplegables necesitan opciones declaradas; ahora se rechazan nuevas listas de elección escritas como instrucciones de texto libre en el patrón detectado.

Las integraciones MCP reciben la siguiente acción y los argumentos de espera en cada respuesta. Un host que termina su turno todavía necesita reconexión. El instalador preview anterior no incluye este cambio y los formularios ya creados se conservan.

## Abre los artefactos del paso

En **Artefactos** (dentro de **Resultado**) encontrarás los archivos y enlaces que el agente haya registrado. El icono de paquete del nodo abre Resultado centrado en esa lista. Puedes ver textos pequeños e imágenes compatibles, descargar archivos o abrir el enlace de un documento. Los resultados de intentos anteriores permanecen identificados.

En pantallas ≥900px, un artefacto previsualizable aparece **comprimido por defecto en una burbuja SVG semántica** junto al productor: web para HTML/SVG, nota para Markdown/texto, tabla para CSV/TSV e icono de archivo para Office. La burbuja muestra esa clase breve, nunca un fragmento engañoso del nombre. Al pasar el cursor o enfocarla, un tooltip y la etiqueta accesible muestran el nombre completo e intacto; el mosaico abierto también lo muestra completo. Pulsa la burbuja para abrir su mosaico (vista previa inerte). Cuando varios mosaicos aparecen en el mismo tramo, Hyperion los ordena en carriles deterministas sin superponerlos; lo que hayas movido conserva su posición. Notas se ven como papel y CSV como tabla sencilla. **Ampliar** usa toda la superficie disponible dentro de Hyperion para el contenido y deja solamente **Volver** como control flotante; el sandbox HTML/SVG sigue inerte. Lo remoto puede salir al navegador del sistema. DOCX/XLSX/PPTX y documentos Office similares aparecen como una burbuja SVG que descarga el archivo al pulsarla, sin WYSIWYG Office. Al ocultar un mosaico queda una burbuja compacta, restaurable y movible mediante su agarre. Cada burbuja conserva una conexión visual independiente hacia su paso productor; moverla actualiza solo esa conexión y no cambia el flujo. La barra inferior muestra **Trabajos**, para alternar entre fases y pasos, además de **Ocultar artefactos** / **Mostrar artefactos**. La misma vista está en **Ajustes**. Un clic en el título selecciona el productor y abre Resultado. Bajo 900px esos mosaicos se ocultan y la vista previa queda en Resultado. No son nodos del proceso ni un editor de diseño. La vista previa HTML/SVG usa un marco mate alrededor del iframe (página en claro; sin invertir el CSS del documento).

La etiqueta visible es un token de tipo que cabe completo —por ejemplo HTML, CSV, XLSX o PPTX—; el nombre original no se encoge ni se fragmenta dentro de la burbuja.

::: tip Entregables a mano
Por ejemplo, el paso «Preparar guía» puede contener `bienvenida.md`, una ilustración y el enlace al documento compartido. **I/O** conserva sus datos y **Logs** explica las acciones; **Artefactos** te permite acceder al resultado.
:::

El agente debe registrar el archivo; Hyperion no recorre tu disco ni publica documentos automáticamente. HTML y SVG se muestran en un `iframe` con `sandbox=""` vacío: alterna **Vista previa** y **Código**; bajo Vista previa aparece el aviso de vista previa inerte (sin JavaScript ni red; el aspecto puede diferir del navegador completo). Las hojas `text/css` hermanas del mismo paso se pueden incorporar en esa vista previa inerte; no implica paridad con un navegador completo ni renderizado Office. Los archivos subidos tienen un límite de 10 MiB.

## Continúa después del final

Puedes decir en el mismo chat: «Ahora traduce esta guía al inglés». El agente crea otro recorrido enlazado, y el gráfico muestra **Fin anterior → nuevo inicio**. Pulsa la tarjeta del recorrido para navegar entre ambos. El flujo terminado conserva sus decisiones, archivos e historial.

**Continuar desde aquí**, al final del gráfico, te ayuda a preparar esa petición. En Desktop, **Continuar en el chat** abre el chat local con la petición y el flujo padre ya preparados; revísala y pulsa **Enviar**. No entrega el mensaje sola ni cambia el flujo completado: el agente crea el recorrido enlazado después de recibirla. **Copiar petición para el chat** sigue disponible en Desktop y es el camino en web (copiar ≠ entregar). MCP solo no despierta un chat cerrado. Si el proceso sigue abierto y necesitas cambiarlo, usa la revisión del plan; si falló una tarea, usa reintentar.

::: info Disponibilidad
Los instaladores **2026.11.20.1708 UTC · Preview** incluyen el chat local Desktop para Codex, Claude Code, Cursor Agent y Antigravity, un artefacto HTML complejo e inerte para probar la vista previa aislada, burbujas compactas tipadas con nombres completos accesibles sin cortes y resultados de compuertas con rutas y destinos humanos (vista previa HTML/SVG aislada), el interruptor **Trabajos**, el marco estándar y recorridos enlazados. [Descarga la nueva versión](primeros-pasos.md) si conservas una anterior.
:::

## Mueve y ordena los nodos

El canvas abre a una escala legible. En un recorrido largo, usa **Vista general** para encajar todo o **Enfocar paso actual** para revisar una tarea. **Completado** significa que ese paso terminó; abre su icono de paquete para consultar los artefactos.

Arrastra el asa de puntos sobre una tarjeta o símbolo. Con teclado, enfoca el nodo, pulsa Intro y usa las flechas. **Ordenar flujo** restaura la distribución automática de la vista actual.

::: tip Tu distribución, el mismo proceso
Las posiciones se conservan en este navegador por flujo, orientación y vista de pasos/trabajos, incluso al recibir actividad del agente. No cambian las dependencias ni el historial, y no se sincronizan con otros dispositivos.
:::

Disponible en los instaladores **2026.11.20.1708 UTC · Preview**. [Descargar](primeros-pasos.md).

> En la preview publicada 2026.11.20.1708, la burbuja **Chat** mantiene el compositor visible junto al canvas y conecta el proveedor local al enviar el primer mensaje. El selector ofrece Codex, Claude Code, Cursor Agent y Antigravity mediante ACP. Se puede cambiar de proveedor cuando no hay un turno activo, incluso tras un fallo; el borrador se conserva. Las opciones de ejecutable y reconexión están en **Opciones de conexión**. Un fallo de autenticación se muestra como aviso con instrucciones de inicio de sesión, separado de la respuesta del agente. Enter envía; Shift+Enter añade una línea. El primer mensaje proporciona las reglas de colaboración de Hyperion y cada turno aporta la selección actual; el agente lee estado reciente en vez de suponerlo. El canvas mantiene decisiones, aprobaciones y correcciones. No se promete recuperación del transcript después de cerrar Desktop ni compatibilidad con Gemini/ChatGPT. Ambos instaladores pasaron pruebas nativas; Claude autenticado sigue sin verificar. Consulta las [notas y limitaciones de la preview](https://github.com/0vas/hyperion/releases/tag/v2026.11.20.1708).
