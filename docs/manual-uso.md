# Hyperion: del chat al flujo

La pausa persistente y el alcance por herramienta se explican en [Reanudación agnóstica](continuacion-agnostica.md). La conexión MCP local y la reanudación de un chat cerrado son capacidades distintas.

**Tú describes la actividad en el chat. La IA conecta Hyperion, crea el plan y ejecuta sus pasos. Tú sigues el avance y decides en el canvas.**

## Conectarlo una vez

Instala Hyperion Desktop y elige **Codex**, **Cursor**, **Claude Desktop** o **Claude Code** en el asistente inicial. Reinicia esa aplicación y abre una conversación nueva. No necesitas terminal ni instalar Node. Para conectar otra aplicación: **Hyperion → Conectar con mi IA**. [Descarga, instalación y ayuda](conexion.md).

## Idioma y versión

Hyperion incluye **español e inglés** en el canvas y en los menús y diálogos de Desktop. Abre **Ajustes → Idioma** para elegir **Automático (sistema)**, **Español** o **English**. En Desktop también puedes cambiarlo desde **Hyperion → Idioma**.

La versión CalVer (p. ej. `2026.11.20.1708 UTC · Preview`) aparece al abrir **Menú** (al pie), en la vista **Conexiones** y en **Acerca de Hyperion** / **Hyperion → Acerca de** (macOS).

En Desktop, **Ver → Recargar** (⌘R) vuelve a montar el canvas contra el servicio local resuelto —incluido un puerto alterno recordado—; no es un refresco vacío del `BrowserWindow`. Si la carga falla, aparece el mismo diálogo de recuperación del arranque (Reintentar / Ver diagnóstico / …), no una ventana oscura en blanco. Esta corrección está incluida en el instalador **2026.11.20.1708**.

## Conexiones e integraciones

En las fuentes de desarrollo, cuando aparece **Tu turno** en la esquina inferior del canvas, el botón **Chat** queda por encima y el panel abierto reserva espacio para ambos controles. Siguen disponibles para clic y teclado, también en ventanas estrechas. Este ajuste visual no está incluido en la Beta `2026.12.12.0005`: requiere un nuevo instalador; no modifica ni acredita el actualizador de macOS.

La cabecera muestra el **servicio local** Hyperion y un único **Menú** (sin iconos sueltos de Ajustes/Guía/Ayuda). «Conectado» solo dice que el proceso local responde; no afirma que un chat tenga las herramientas cargadas.

La vista **Conexiones** muestra el catálogo compatible (Codex, Cursor, Claude Desktop, Claude Code, Antigravity), el resultado disponible de su configuración local y la CalVer sin buscarla en Ajustes. Hyperion no sobrescribe una entrada distinta: el conflicto se muestra para que la resuelvas en el cliente (con **Reemplazar…** confirmado si eliges sobrescribir). Tras **Actualizar y reiniciar** en Desktop, Hyperion refresca automáticamente solo las entradas Hyperion de _esta_ instalación que chocan porque el update cambió rutas o argumentos (con respaldo del archivo); las entradas ajenas o desconocidas siguen en conflicto y requieren el Resolver. Un arranque normal sin update no reemplaza nada. Tras configurar, reinicia esa aplicación y abre un chat nuevo.

En la Beta **2026.11.26.0203** de Hyperion Desktop, el chat se abre como una burbuja lateral junto al canvas. Ofrece Codex, Claude Code, Cursor Agent y Antigravity por ACP; puedes consultar o trabajar en el flujo seleccionado y pedir uno nuevo incluso desde Inicio, sin un flujo abierto. Abrir Chat o conectar un proveedor no crea un flujo: cada petición real sin selección crea primero su flujo Hyperion con el texto original en `plan.request` antes de responder de forma sustantiva. Con un flujo seleccionado, el harness primero lee su estado y continúa trabajo elegible o propone una revisión explícita; no responde una consulta general fuera de ese flujo. El selector desplegable compacto conserva la marca SVG local y el nombre elegidos, y su menú queda dentro del panel. **Disponible localmente** solo confirma un ejecutable absoluto utilizable; no afirma autenticación, herramientas MCP cargadas ni una conversación certificada. Cambia de IA solo entre turnos; se conserva tu borrador y no se puede redirigir un turno o permiso pendiente. Abrir **Conexiones**, Ajustes u otro diálogo de configuración oculta el chat para que un solo diálogo reciba foco y clics; al cerrarlo, el borrador y el estado se conservan. Si falta una ruta o autenticación, el aviso conduce a **Conexiones**, no expande configuración dentro del compositor. El chat es exclusivo de Desktop y las decisiones tipadas, formularios, correcciones humanas, aprobaciones y confirmaciones irreversibles siguen en el canvas. Claude autenticado sigue sin certificarse y no se promete recuperación del transcript tras cerrar Desktop.

En la Beta publicada 2026.11.26.0203, el chat agrupa las llamadas de herramientas en **Actividad**, contraída y desplegable con teclado. Los cambios de una misma llamada actualizan su fila cuando el proveedor entrega un identificador; llamadas sin identificador se conservan por separado. Las respuestas del agente mantienen su contenido. Los fallos y resultados sin confirmar permanecen visibles fuera del desplegable. **Turno en curso** indica un turno del proveedor abierto, no prueba de éxito ni de que una tarea del canvas siga ejecutándose. **Esperando permiso** señala una autorización pendiente; los permisos resueltos quedan contraídos en el historial. Estos cambios se incluyen en esa Beta; no afirman disponibilidad en instaladores anteriores.

**Histórico de esa Beta:** **Permisos del proveedor** ofrece **Preguntar** (predeterminado) o **Auto Hyperion (esta sesión)** después de conectar. Auto solo permite una vez cada llamada de coordinación Hyperion cuya identidad y operación el host puede verificar. No autoriza shell, archivos, herramientas desconocidas ni decisiones humanas; los controles del proveedor y del sistema siguen vigentes. Una solicitud que no cumple ese alcance sigue visible para responderla. **Alcance del permiso** explica el límite; volver a **Preguntar** revoca el modo y cancela permisos pendientes. Detener, un error, desconectar o cambiar de contexto/proveedor restablece Preguntar. El modo no se guarda entre sesiones. Si el bridge de Desktop no soporta esta función, el selector no aparece.

### Ask/Auto global — Beta 2026.11.26.1345

Las preguntas del proveedor, cambios de modo plan y concesiones de sandbox siguen requiriendo intervención. Hyperion respeta las restricciones que el proveedor expone, pero no puede certificar políticas internas que no le comunica.

La Beta 2026.11.26.1345 coloca **Ask / Auto** con un escudo junto al selector de proveedor en la barra del compositor. Puedes elegirlo antes de conectar o sin conexión. **Ask** es el valor inicial y pide autorización; **Auto** permite una vez las solicitudes de herramientas delegables verificadas, incluidos archivos, shell y MCP de Codex/Claude. No equivale a permiso ilimitado: las reglas explícitas del proveedor, los permisos del sistema y las decisiones humanas del canvas siguen vigentes. Las solicitudes no verificables —incluidas las formas aún no verificadas de Cursor/Antigravity— requieren respuesta manual. Esto no certifica conversaciones nativas autenticadas.

La elección se guarda para todo Desktop y persiste al detener, fallar, desconectar, cambiar flujo/proveedor o reiniciar. Si no hay una preferencia válida, se usa Ask; el antiguo Auto por sesión no se convierte automáticamente en este Auto más amplio. El control confirma el cambio solo después de guardarlo; un error conserva el modo anterior. Lo que se guarda es el modo, no los permisos pendientes: sus tokens se cancelan y no se transfieren a otra sesión. Volver a Ask cancela solicitudes pendientes; no revierte acciones ya autorizadas. Auto no crea reglas permanentes en el proveedor.

Cada mensaje real recuerda al agente que debe intentar trabajar mediante Hyperion: crear un flujo desde Inicio o leer y continuar el seleccionado. Estas instrucciones no garantizan cumplimiento ni éxito. Abrir Chat no crea trabajo. Tampoco se corrige el abandono tras unos 180 segundos sin progreso ni espera activa; un permiso de Desktop pendiente no suspende ese detector. **La Beta 2026.11.26.0203 conserva el modo por sesión descrito arriba; no incluye este cambio global.**

El **Menú** y el chat son capas excluyentes: abrir uno oculta el otro. Mientras **Conexiones**, Ajustes, Ayuda o una confirmación están abiertos, el chat también se oculta para que no haya controles superpuestos. Al cerrar el Menú o el diálogo vuelve a abrirse si ya estaba abierto, con el mismo borrador, conversación y contexto.

En las fuentes de desarrollo, **Menú → Conexiones** muestra una lista compacta de aplicaciones. El menú reúne Conexiones y Ajustes, las opciones de ayuda y las acciones de ventana (web) o actualizaciones (Desktop), seguidas de Acerca de Hyperion. Si hay un flujo abierto, **Este flujo** incluye Petición original, Actividad y Pausar o Reanudar cuando está permitido. La CalVer completa y el canal aparecen al pie del menú y en la cabecera de Conexiones. Si **Buscar actualizaciones…** no está disponible o falla, su aviso se puede leer y cerrar tanto en Inicio como en el canvas; sigue el idioma elegido sin volver a solicitar la comprobación.

Las filas muestran **Configurada localmente**, **Sin configurar**, **Conflicto · sin cambios** o **No se pudo comprobar**. **Configuradas localmente** cuenta archivos coincidentes del catálogo, no aplicaciones instaladas ni herramientas cargadas en un chat. Pulsa el nombre de una aplicación para desplegar su explicación, sus acciones y la ruta completa con **Copiar ruta**. Solo hay una aplicación desplegada; la selección se conserva al comprobar o cambiar de idioma. **Mensaje de diagnóstico original** permite desplegar el texto recibido, tanto reconocido como desconocido, sin traducirlo ni deducir causas. Solo se anuncia éxito si el portapapeles acepta la copia; un fallo muestra un error. Abrir detalles no modifica archivos ni respuestas del flujo. Una lista cargando o no disponible no se presenta como cero aplicaciones configuradas.

Abre **Diagnóstico**, al pie de la lista, para ver la dirección del servicio y **Archivos del adaptador**. Este panel es independiente de la aplicación seleccionada; incluye las sugerencias para investigar fallos. Una lectura correcta solo indica que Hyperion puede leer el ejecutable y el lanzador esperados de esta instalación; no comprueba permiso de ejecución, dependencias, autenticación ni el entorno del cliente. **Inicio MCP y llamada de herramienta: sin comprobar** y **Herramientas en este chat: desconocidas** permanecen separados. Una entrada guardada en conflicto y la skill de Claude Code no se validan con esta comprobación.

Un archivo ausente, no regular o que Hyperion no puede leer por permisos muestra un aviso encima de la lista de aplicaciones. **No se pudo comprobar** es un resultado incompleto, no prueba que falte un archivo. Sin metadatos de un servidor anterior se muestra **Sin comprobar**, sin inventar un resultado ni una hora. **Ver diagnóstico** abre la información existente; **Comprobar** repite la inspección sin modificar archivos ni registrar credenciales. Si la lista falla o está cargando, no se presenta como cero aplicaciones configuradas. No hay reparación ni reemplazo automático. Este rediseño y estos diagnósticos están incluidos en la Preview `2026.11.20.1708`.

**Resolver conflicto…** compara una vista previa limitada: las URL muestran solo protocolo, host y puerto; los valores privados del entorno se omiten, y los argumentos se ocultan desde el primer elemento no admitido con `••••`. La marca ámbar compara lo que se muestra, incluidos los valores permitidos del entorno, no el archivo completo. Conserva las credenciales fuera de nombres de ejecutables, rutas, hosts e identificadores. Esta corrección está incluida en la Preview `2026.11.20.1708`. [Alcance y límites de la vista previa](../SECURITY.md#connection-conflict-previews).

**Cancelar**, **Escape** o pulsar fuera de la confirmación vuelve al Resolver y enfoca **Reemplazar conexión**, sin escribir cambios. Cerrar el Resolver devuelve el foco al control de la aplicación de origen; **Volver al canvas** o Escape desde Conexiones vuelve al control que abrió la vista. Solo el diálogo superior recibe teclado y clics. Mientras se guarda, la confirmación permanece bloqueada para evitar repetir o abandonar la solicitud; si falla, muestra el error y permite reintentar o cancelar. Si termina correctamente, cierra la confirmación y el Resolver, actualiza la lista y devuelve el foco a un control de Conexiones. Esta navegación está incluida en la Preview `2026.11.20.1708`.

El modo automático toma el idioma del sistema o del navegador; si no está soportado, usa inglés. La selección manual se conserva al volver a abrir la app. En Desktop, el menú y el canvas comparten la preferencia; en el navegador se guarda por separado.

**Tu contenido conserva su idioma.**
Cambiar la interfaz no traduce nombres de tareas, preguntas del agente, respuestas, resultados ni logs. Tampoco reinicia el flujo ni descarta un formulario sin enviar. En las fuentes de desarrollo, las explicaciones conocidas de Hyperion sobre conflictos, lectura y configuración de conexiones, y sus avisos de éxito, siguen el idioma elegido incluso si ya están abiertos. Las rutas y los diagnósticos no reconocidos de herramientas o del servicio mantienen su texto original para poder investigarlos; no se traducen mensajes arbitrarios ni se deducen causas nuevas.

Incluido en el instalador **2026.11.20.1708 UTC · Preview**, junto con el chat local Desktop para Codex, Claude Code, Cursor Agent y Antigravity, un artefacto HTML complejo e inerte para probar la vista previa aislada, burbujas compactas tipadas, nombres completos accesibles sin cortes, y resultados de compuertas con rutas y destinos humanos.

## Invocarlo desde una conversación

Escribe, por ejemplo:

> Usa Hyperion para preparar una guía de bienvenida a mi proyecto.

Con la conexión preparada, eso es todo: tu agente crea un flujo específico y te entrega su enlace.

Si solo dices «Quiero usar Hyperion», el agente te preguntará qué actividad quieres realizar. El plan nace de tu respuesta.

## Desde un chat nuevo o una aplicación sin contexto

La misma frase sirve aunque el chat esté vacío:

> Usa Hyperion para preparar una guía de bienvenida a mi proyecto.

Si la herramienta no sabe qué proyecto es, el flujo recoge primero esa información: por ejemplo, «¿Qué hace tu proyecto?» y «¿Para quién es la guía?». Tus respuestas alimentan los pasos siguientes. No tienes que traer una conversación previa, un repositorio ni explicar cómo debe funcionar Hyperion. Si el objetivo ya está claro, no añade preguntas de preparación.

Para retomar un flujo desde otro chat, puedes compartir su enlace y decir **«Continúa este flujo»**. La integración recupera los pasos, datos y decisiones guardados. Si hay varios flujos posibles, te pide identificar el correcto.

Esto requiere que la aplicación tenga habilitada su conexión con Hyperion. El contexto de tu actividad puede estar vacío; la conexión técnica es independiente. Una aplicación sin agente de IA necesita un adaptador que genere y ejecute el plan; el servidor actual de Hyperion no incorpora un modelo propio.

## Tu caso de prueba, desde este chat

Copia este mensaje aquí:

> Usa Hyperion para preparar una guía de bienvenida a mi proyecto.

El agente construye el plan desde tu petición y utiliza contexto adicional solo si está disponible. Si falta información relevante —por ejemplo, el público de la guía— te la pide en el canvas. Si ya la conoce, continúa. Organizar fases, conectar entradas y salidas y registrar avances son responsabilidades de la integración: no tienes que pedirlas en cada mensaje.

1. Abre el enlace y observa el plan generado para tu objetivo.
2. Si aparece **Tu turno**, responde la pregunta o decisión concreta. No todos los flujos necesitan una intervención humana.
3. Mientras aparezca **Agente conectado**, confirma en el canvas: la integración devuelve tu respuesta al agente y este continúa en el mismo turno. Si el chat se cerró o la conexión se perdió, usa **Copiar continuación**; no repitas tus respuestas.
4. Consulta el resultado y sus registros. Solo debe pedirse aprobación cuando corresponda a la actividad o tú la hayas solicitado.

**Para probar un cambio de plan:** mientras quede trabajo pendiente, puedes escribir:

> Mejor quiero una checklist de cinco puntos, con lenguaje sencillo.

El agente interpreta el cambio dentro del flujo actual y conserva por sí mismo las respuestas, lo ejecutado y el historial. No necesitas indicarle cómo aplicar una revisión.

Codex aplica la revisión al mismo flujo y lo deja **en pausa**. Pulsa **El plan cambió** para ver lo añadido, modificado o retirado. Si coincide con tu petición, usa **Más opciones → Reanudar** y escribe aquí **«Continúa con el plan actualizado»**. No necesitas instalar nada ni escribir comandos.

Si respondiste preguntas anteriores, comprueba que esas respuestas siguen en I/O. Revisa también los pasos nuevos y el motivo del cambio en Actividad. La revisión es excepcional: no se modifican pasos ya ejecutados o iniciados, compuertas resueltas ni decisiones que el canvas ya te haya presentado. Si hay una tarea ejecutándose, primero debe terminar o registrar su fallo. Si el proceso terminó, se crea otro flujo.

## Qué pasa después

1. **Abre el enlace.** «Petición original» conserva lo que pediste.
2. **Revisa el plan.** Pulsa **Trabajos** en la barra inferior para alternar entre el resumen de fases y los pasos del canvas. También está disponible en **Ajustes → Vista del flujo**. Pulsa un trabajo para desplegar sus pasos. Cada paso conserva su responsable, estado, datos y logs.
3. **Enfoca el trabajo.** Selecciona un paso en «Ir a tarea» y activa «Seguir actividad». La vista acompaña el avance; al arrastrar o cambiar el zoom puedes explorar libremente.
4. **Decide cuando diga «Tu turno».** Al seleccionar el paso se abre **Resultado** junto al canvas: verás qué se te pregunta, por qué hace falta y qué sucederá después. Elige los valores y pulsa «Guardar elección», o revisa el resultado y aprueba/rechaza.
5. **Confirma y sigue el avance.** Si ves «Agente conectado», tu respuesta se entrega al agente que está esperando y puede continuar en ese turno. Si el chat terminó, usa «Copiar continuación» para conectarlo de nuevo. No repitas la respuesta.

Si tienes varios flujos, pulsa «Copiar continuación» dentro del que quieres retomar y pega aquí el texto copiado. Ese botón copia la petición; no envía mensajes por ti.

## Un ejemplo completo

**Tú, aquí:** «Usa Hyperion para preparar mi guía de bienvenida».

**Codex:** lee el contexto disponible, genera el plan adecuado y comparte su enlace.

**Si falta el público destinatario**, Hyperion puede preguntarte «¿Para quién es la guía?». Respondes en el canvas. Si el contexto ya lo aclara, no repite la pregunta.

**Tú, en el canvas:** guardas tu respuesta mientras el agente sigue conectado.

**Codex:** recoge tu respuesta, redacta la guía y registra el resultado. Puedes leerlo y pedir ajustes en lenguaje natural.

Los títulos y decisiones se generan para tu actividad; este ejemplo no es una plantilla obligatoria.

## Controles útiles

| Control                    | Uso                                                                                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vista del flujo (Ajustes)  | Alternar pasos detallados y resumen de trabajos                                                                                                    |
| Ir a tarea / Enfocar tarea | Centrar un paso, incluso si ya terminó                                                                                                             |
| Seguir actividad           | Acompañar la tarea que requiere atención                                                                                                           |
| Vista general              | Volver al flujo completo                                                                                                                           |
| I/O                        | Ver lo que recibe y entrega un paso                                                                                                                |
| Logs                       | Consultar acciones y resultados que registró el agente                                                                                             |
| Actividad                  | Revisar el historial del proceso                                                                                                                   |
| Ajustes                    | Idioma, apariencia, enlace a **Conexiones** y navegación                                                                                           |
| Cabecera · Servicio local  | «Conectado», «Restaurando servicio local…» o «Sin conexión» del proceso Hyperion en este equipo — no implica que tu IA tenga herramientas cargadas |
| Cabecera · Menú            | Un solo control: CalVer al pie, Conexiones, Ajustes, Guía, Ayuda y Acerca de (sin iconos sueltos)                                                  |
| Pausar                     | Evitar que se inicien nuevas tareas hasta reanudar                                                                                                 |

Los ajustes se guardan en este navegador. No alteran tus decisiones ni conceden permisos al agente. Escape cierra un popup o el panel **Resultado** sin responder.

## Qué significa el estado

**En espera:** falta un paso previo. **Espera al agente:** la IA puede retomarlo desde el chat. **En curso:** la IA registró que empezó. **Tu turno:** necesita tu decisión. **Completado:** hay un resultado. **Omitido:** esa rama no fue elegida. **Falló:** abre los logs y pide al agente que lo revise.

Inicio y fin marcan los límites. Las compuertas indican todas las ramas (`+`), una sola (`X`) o las que cumplen una condición (`○`). El agente las usa solo cuando aportan sentido al proceso.

## Codex, Cursor y Claude

La misma petición funciona en un harness que tenga Hyperion conectado. Hyperion acepta skills, MCP o su API; el flujo no depende de una marca de IA. Esta conversación de Codex ya dispone de la skill.

En otra herramienta puedes pedir: «Conecta Hyperion y úsalo para [actividad]». Si aún no tiene acceso a Hyperion, necesitará que su integración esté habilitada; reconocer el nombre no instala una aplicación por sí solo. La [guía de conexión para integradores](conexion.md) contiene esa configuración, separada del uso diario.

La integración actualizada mantiene la espera mientras respondes. El canvas no despierta conversaciones cerradas ni ejecuta por sí mismo las herramientas de la IA; si la conexión terminó, retoma con **Copiar continuación**.

## Leer los colores y las flechas

- **Inicio verde:** círculo de borde fino. En un gráfico simple de dependencias Hyperion muestra el mismo **Inicio** como ancla visual antes de las primeras tareas; no es un paso persistido ni cambia qué puede ejecutar el agente. **Compuertas amarillas:** rombos con +, X u ○. **Fin rojo:** círculo de borde grueso. Estos colores identifican el símbolo, no su estado.
- **Verde:** paso completado y ruta recorrida.
- **Azul:** «Espera al agente» indica una tarea habilitada; «En curso» indica que el agente inició la tarea.
- **Ámbar:** el proceso espera tu intervención o está en pausa. La etiqueta distingue ambos casos.
- **Rojo en tareas o conexiones:** error o rechazo que requiere revisión. El círculo rojo de fin no es un error.
- **Gris discontinuo:** ruta pendiente; el punteado más tenue identifica una rama omitida.

Pulsa **Más opciones → Colores del flujo** para abrir la leyenda. Las cajas usan iconos SVG para distinguir agente, persona y aprobación; mantienen datos y logs a un clic. El color siempre va acompañado de texto o símbolos.

Las conexiones SVG muestran una corriente: tres cintas finas con ondas lentas y continuas que avanzan desde lo hecho hasta la tarea disponible o que espera tu respuesta. Las cintas no llevan punta de flecha; las rutas pendientes conservan la flecha para indicar dirección. No circula por ramas pendientes u omitidas. Se detiene al terminar, pausar, cancelar, perder conexión o activar movimiento reducido; no indica que un agente siga vivo fuera de Hyperion. En la vista de trabajos, los pasos internos pueden seguir ejecutándose aunque la conexión de entrada al trabajo ya figure como recorrida.

## Junto al chat o en una ventana independiente

En una ventana dividida, la cabecera muestra el flujo y la fila inferior permite elegir y enfocar una tarea. El canvas ocupa el espacio central; zoom y «Tu turno» quedan abajo. Los iconos muestran su nombre al mantener el cursor encima.

**Más opciones (⋯)** reúne la petición original, actividad, continuación y pausa. La vista pasos/trabajos está en **Ajustes → Vista del flujo**. Al ampliar la ventana, las acciones del flujo también aparecen en la barra inferior (incluido **Ocultar artefactos**).

Para trabajar fuera del panel del chat, pulsa **Más opciones → Abrir en ventana**. Se abre el mismo flujo en una ventana web independiente que puedes colocar junto a Codex, Cursor o Claude. No requiere comandos. Si el navegador bloquea la apertura, permite ventanas para Hyperion y vuelve a pulsar el botón. Esta opción abre otra ventana del navegador. Para el cliente de escritorio, usa la opción siguiente.

## Elegir escritorio o split desde el chat

Puedes decir:

> Usa Hyperion en split para preparar mi guía.

> Abre este mismo flujo de Hyperion en escritorio.

> Vuelve a mostrarlo junto al chat.

El agente mantiene el mismo flujo: decisiones y resultados aparecen en ambas vistas. **Split** usa el enlace web: la herramienta `hyperion_open` con presentación split **solo devuelve esa URL**; Claude Desktop no tiene un panel Hyperion nativo. Abre esa URL en el panel Browse / vista dividida del cliente (o en el navegador externo si Browse no carga el loopback) para que el panel derecho muestre el canvas—no lo dejes en blanco. **Escritorio** abre Hyperion Desktop después de instalarlo y abrirlo una vez. El usuario no tiene que copiar comandos ni configurar puertos. La herramienta de IA sí necesita la integración local de Hyperion, como en el uso web.

Los instaladores publicados son **DMG para macOS Apple Silicon** y **EXE para Windows x64**. Ambos pasaron las pruebas nativas y sobre el instalador empaquetado en la publicación `2026.11.20.1708`; ya no se producen paquetes Intel Mac. El DMG tiene firma de integridad ad-hoc, no está notarizado por Apple ni acredita Developer ID, y Windows no tiene firma de editor. La release estable sigue pendiente.

## Orientación, decisiones y reintentos

La Beta **2026.12.03.0550** mantiene una sola tarjeta para la decisión, con menos padding y un título ajustado al ancho disponible. Las opciones largas se apilan en paneles estrechos y conservan sus iconos dentro del control. El contenido y las acciones siguen accesibles al desplazarte, también con zoom nativo de Electron al 200%. No cambian las respuestas ni la necesidad de tu confirmación.

- **Horizontal / vertical:** pulsa la flecha de dirección junto al selector de tareas, o cambia **Ajustes → Dirección**. Se conserva tu preferencia. «Vista general» muestra el proceso completo; «Enfocar paso actual» vuelve al trabajo pendiente.
- **Compuertas:** los rombos SVG usan **+** (todas las ramas), **X** (una) y **○** (una o más). Abre **Más opciones → Colores del flujo** para ver sus reglas. Solo aparecen las compuertas que el agente incluyó en tu proceso.
- **Animación:** la corriente avanza por las rutas alcanzadas y llega hasta el punto de espera. Las rutas pendientes no se mueven. Funciona en horizontal y vertical, en split y escritorio; respeta el movimiento reducido.
- **Tu respuesta:** responde la pregunta principal y pulsa **Guardar elección**. Si hay varias preguntas obligatorias, verás cuántas faltan. Sí y No son respuestas válidas; ninguna viene seleccionada.
- **Corregir respuesta:** en un paso manual ya guardado (flujo activo), abre el paso y pulsa **Corregir respuesta**. Edita los campos tipados, escribe el **Motivo de la corrección** y guarda. Si hubo trabajo del agente completado o con artefactos, confirma la lista de efectos irreversibles: Hyperion no deshace acciones externas. Con la lista vacía no aparece ese diálogo extra. No uses el chat para confirmar por ti.
- **Ayuda y comentarios:** abre **Ver instrucciones** si necesitas contexto. Los campos **Opcionales** se despliegan al pulsarlos y conservan lo escrito al cerrarlos. Cada campo puede incluir una ayuda o un ejemplo; los errores se explican junto al dato. **Detalles del paso** reúne responsable, dependencias e historial.
- **Reintentar:** aparece en tareas pendientes o fallidas y avisa al agente que esté esperando. Conserva el historial y habilita otro intento. Para una tarea en curso, usa **Recuperar tarea**. El botón no ejecuta herramientas por su cuenta.

## Si aprobaste y el flujo está esperando

**Espera al agente** significa que tu decisión se guardó y la siguiente tarea está habilitada. Si el agente sigue conectado con una espera activa (`hyperion_wait` / «Agente conectado»), al confirmar en el canvas la espera se reanuda en ese mismo turno: no hace falta escribir «listo» en el chat, y el CTA de continuación permanece oculto. El agente debe ejecutar **todos** los pasos de agente listos. Si terminó el turno sin esperar—común cuando Claude Desktop no dejó la herramienta en espera—, el canvas muestra **Continuar desde el chat** / Resultado con **Copiar continuación** (un solo texto con el ID del flujo y los `stepId` listos): vuelve al **mismo chat conectado** (mejor un chat nuevo si regeneraste un hilo antiguo) y pega la petición. **Enviar** solo aparece con un conector de reanudación real (en Desktop, un `outbound-send.json` válido: W1 `clipboard-open` o W2 `harness-cli`); MCP solo no despierta el chat. W2 Cursor CLI está certificado en pruebas sintéticas; Codex/Claude Code no lo están en este corte. Enviar asienta la **entrega** del texto (p. ej. portapapeles), no la ejecución de los pasos. Confirma herramientas `hyperion_*` cargadas. No necesitas comandos. Sin conector, el canvas no puede despertar por sí solo un chat inactivo.

**I/O** abre las entradas, salidas y el contexto anterior. Expande solo la fuente que necesitas consultar. **Logs** muestra registros reales del paso; selecciona **Todo el proceso** para ampliar la vista. Los iconos pulsan brevemente al recibir registros o valores nuevos. Si dejan de pulsar, no significa necesariamente un error: no han llegado datos nuevos. La interfaz no puede mostrar acciones que la herramienta de IA no haya registrado.

Las ramas booleanas muestran **✓** para Sí y **×** para No, dibujados en SVG. Al mantener el cursor aparece su significado; también tienen nombre accesible. La cruz indica una respuesta negativa, no un error. Las opciones con etiquetas específicas conservan su texto. El símbolo SVG identifica al agente; su nombre sigue disponible como ayuda y para lectores de pantalla.

## Recuperar una tarea atascada

En una tarea de IA pendiente o fallida, pulsa **Reintentar** (icono de flecha circular). Si sigue marcada en curso, abre **Recuperar tarea** y confirma la recuperación. El historial y tus respuestas se conservan; solo se habilita de nuevo esa tarea.

Si el chat terminó tras un bloqueo de permiso del sistema (por ejemplo acceso denegado a Documentos) o un **timeout** de herramienta del host y la tarea quedó **En curso** sin espera activa, el agente debió registrar un **fallo** con mensaje público; si solo hay un log o Logs queda casi vacío tras mucho trabajo en el chat, usa **Recuperar tarea** o **Copiar continuación** tras conceder el permiso o reintentar, y pide que registre progreso en Logs. Si Hyperion abandona el intento por falta de progreso (~180 s sin espera activa), el paso pasa a **Falló** con un evento `abandon` y puedes usar **Reintentar**. **Actividad** solo muestra lo que el agente envió a Hyperion (más ese abandono del sistema). No apruebes ni completes tú el trabajo del agente.

El botón avisa al agente que esté esperando este flujo. Sin un agente esperando, la solicitud queda en el historial y puedes retomar desde el chat mediante **Copiar continuación**. Recuperar no cancela descargas ni otras herramientas externas: el agente comprueba lo que ya ocurrió antes de repetirlo.

Esta capacidad corresponde al runtime 0.4.1 del repositorio; el instalador preview 0.4.0 publicado anteriormente no la incluye.

## Probar la integración actualizada

Desde un chat nuevo, pide **«Usa Hyperion para [tu actividad]»**. Si falta una decisión, el agente comparte el canvas y mantiene su herramienta esperando. Abre el enlace sin detener la ejecución del chat. Para una elección conocida debe aparecer un desplegable vacío, con opciones concretas y «Otro» o ayuda cuando corresponda. Al guardar, la respuesta se devuelve al agente y continúa la tarea; no necesitas avisarle otra vez.

Esta espera adjunta corresponde al runtime **0.4.2** y a su skill actualizada. La distribución anterior y las integraciones que solo crean un plan por HTTP no incorporan ese ciclo. Una conversación ya cerrada no se reactiva retroactivamente. Los flujos anteriores conservan sus formularios y respuestas, incluso si fueron creados como texto libre.

## Artefactos dentro del paso

Al seleccionar un paso, **Resultado** se acopla a la derecha del canvas (≥960px: canvas ~60% / Resultado ~38%, mín. 320px máx. 480px). En pantallas más estrechas aparece una hoja inferior con **Volver al canvas**. Muestra primero la evidencia registrada: artefacto (reutiliza la vista previa aislada), si no hay salidas tipadas, si no un resumen público de log; si aún no hay nada, lo dice con claridad. Si el paso espera tu respuesta, el formulario aparece primero. Al abrir una **compuerta**, Resultado convierte las rutas registradas en títulos de pasos: muestra su tipo y operación, rutas activadas, rutas no tomadas cuando el snapshot las distingue y una salida registrada solo si su valor es seguro para el resumen; los destinos no disponibles y las decisiones ausentes se indican con claridad. Las claves y datos técnicos se consultan en **I/O** y **Logs**, no en el resumen. **Detalle**, **I/O**, **Logs** y **Actividad** (del paso) quedan como revelación progresiva en el mismo panel; la Actividad del flujo completo sigue en el menú. Escape o el lienzo vacío cierran Resultado y devuelven el foco al nodo. El icono de paquete abre artefactos. Conexiones, Ajustes y el resto del menú siguen en diálogos modales.

En pantallas ≥900px, cuando un paso de agente o humano tiene un artefacto previsualizable registrado, el canvas lo muestra **comprimido por defecto en una burbuja SVG semántica** junto al productor: web para HTML/SVG, nota para Markdown/texto, tabla para CSV/TSV e icono de archivo para Office. La burbuja muestra una clase breve, no un nombre de archivo fragmentado. Al pasar el cursor o enfocarla, el tooltip y su etiqueta accesible muestran el nombre íntegro y sin traducir; el mosaico abierto también lo muestra completo. Pulsa la burbuja para abrir su mosaico; si varios mosaicos aparecen en el mismo tramo, Hyperion los distribuye en carriles deterministas sin taparlos; un mosaico o burbuja que moviste conserva su posición. Notas se presentan como papel y CSV/TSV como tabla (con tope de filas/columnas). El botón **Ampliar** usa toda la superficie disponible dentro de Hyperion para el contenido y deja únicamente **Volver** como control flotante; nunca cambia el sandbox HTML/SVG. DOCX/XLSX/PPTX y formatos Office similares aparecen como una **burbuja SVG** que descarga el archivo al pulsarla, sin WYSIWYG Office. Al ocultar cualquier mosaico queda una burbuja compacta, restaurable y movible mediante su agarre; cada burbuja mantiene una conexión visual independiente hacia su paso productor y moverla actualiza solo esa conexión, sin cambiar el workflow. Enlaces remotos pueden salir al navegador del sistema. Preferencias solo de cliente. En **canvas-tools**, **Ocultar artefactos** / **Mostrar artefactos** oculta mosaicos sin borrar archivos. Bajo 900px los mosaicos se ocultan y la vista previa queda en Resultado. Sandbox inerte HTML/SVG sin cambios. HOLD: WYSIWYG Office, W2, pen.dev-complete.

La etiqueta visible es un token de tipo que cabe completo —por ejemplo HTML, CSV, XLSX o PPTX—; el nombre original no se encoge ni se fragmenta dentro de la burbuja.

En **Artefactos** puedes ver el nombre, fecha y tipo de cada archivo, abrir enlaces y descargar. Los textos pequeños e imágenes compatibles tienen vista previa. **HTML** (y SVG) se muestran en un `iframe` con `sandbox=""` vacío; puedes alternar **Vista previa** y **Código fuente**. En Vista previa verás el aviso: vista previa inerte, sin JavaScript ni red (el aspecto puede diferir del navegador completo). Si el mismo paso registra hojas `text/css` hermanas, Hyperion las incorpora en la vista previa inerte (sin abrir la red desde el iframe); si faltan archivos o el tamaño supera el tope, lo indica con honestidad. Notas, CSV y documentos Office usan la estética descrita arriba (icono de tipo, no render Office). No es un navegador completo ni un escudo antimalware. Los demás formatos se descargan. La lista se actualiza cuando el agente registra el resultado; no explora automáticamente tu disco.

Si se reintenta una tarea, los artefactos anteriores permanecen identificados por intento. I/O sigue mostrando los datos del contrato y Logs la actividad: un artefacto es el entregable que puedes abrir.

## Un final puede ser otro inicio

Después de completar el flujo puedes continuar la conversación, por ejemplo: «Ahora traduce esta guía al inglés». El agente crea un nuevo recorrido enlazado al anterior, con tu nueva petición y el contexto relevante. El canvas dibuja **Fin anterior → nuevo inicio** y permite navegar entre ambos. El trabajo completado conserva su historial.

También puedes usar **Continuar desde aquí** al final del gráfico para preparar la nueva petición. En Desktop, **Continuar en el chat** abre el chat local con ese texto y el identificador del flujo padre ya preparados: revísalo y pulsa **Enviar** tú mismo. No crea ni modifica el flujo terminado, no manda nada automáticamente y el agente debe registrar el nuevo recorrido enlazado. **Copiar petición para el chat** sigue disponible en Desktop y es el único camino en web. Copiar no notifica al agente; MCP solo no despierta un chat cerrado. Una continuación nueva no sirve para saltar una aprobación pendiente ni para recuperar una tarea atascada; esas situaciones usan los controles existentes.

La base de artefactos, el artefacto HTML complejo e inerte para la vista previa aislada, las burbujas compactas tipadas con nombres completos sin cortes, los resultados de compuertas con rutas y destinos humanos, el interruptor **Trabajos**, el marco estándar, los recorridos enlazados y el chat Desktop local multiharness están incluidos en el instalador **2026.11.20.1708 UTC · Preview**. El chat no da shell arbitrario, reanudación automática, recuperación durable de transcript ni paridad certificada en todos los proveedores; el canvas conserva las decisiones humanas. En Desktop empaquetado, al arrancar Hyperion puede avisar si conviene actualizar (CalVer y canal); no bloquea el uso. También puedes actualizar desde [la página de descarga](conexion.md) o desde **Hyperion → Buscar actualizaciones…** (**Actualizar y reiniciar** aplica el instalador verificado y reinicia; también puedes solo descargarlo). El canvas web no hace auto-check.

## Organizar el canvas

La vista inicial mantiene las tarjetas legibles; un flujo largo puede quedar parcialmente fuera del encuadre. Usa **Vista general** para ver todo el recorrido o **Enfocar paso actual** para revisar una tarea. Un paso marcado **Completado** ya terminó: abre su icono de paquete para consultar **Artefactos**, o **Logs** para revisar lo que ocurrió.

Arrastra el asa de puntos de cualquier tarea, evento, compuerta, trabajo o enlace de continuación. También puedes enfocar el nodo, pulsar Intro y moverlo con las flechas. Los botones de la tarjeta siguen abriendo sus detalles. **Ordenar flujo** restaura la distribución automática de la vista actual.

Las posiciones se guardan localmente por flujo, orientación y vista de pasos/trabajos. Las actualizaciones del agente no las borran. Mover un nodo no cambia dependencias, ejecución, decisiones ni historial; tampoco mueve el mismo flujo en otro navegador o dispositivo.

Disponible en los instaladores **2026.11.20.1708 UTC · Preview**.
