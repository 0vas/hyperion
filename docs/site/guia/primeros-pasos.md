# Tu primer flujo

Necesitas una herramienta de IA compatible y Hyperion conectado a ella. La conexión se hace una vez; tus siguientes peticiones se escriben en el chat.

<Quickstart />

## Pruébalo antes de instalar

<WorkflowDemo />

## 1. Abre Hyperion

<Downloads />

[Descargar Hyperion Desktop Beta](https://github.com/0vas/hyperion/releases/tag/v2026.12.11.0814).

Elige el instalador para tu equipo: `.dmg` para Mac Apple Silicon y `.exe` para Windows x64. Ábrelo e instala la aplicación. En Mac, mueve Hyperion a **Aplicaciones** antes de conectar tu IA. La firma, notarización y ticket del asset público deben verificarse sobre la descarga exacta antes de afirmar que Gatekeeper la aprobará. Windows no tiene firma de editor.

### macOS bloquea la app

Si Finder informa el error `-36` o macOS dice que la app está dañada, no fuerces la apertura: conserva el DMG para diagnóstico, compara su SHA-256 con el manifiesto oficial y reporta el texto exacto del aviso. No se debe asumir que otra descarga ni un log de CI validan ese archivo.

Si eliges conservar una copia oficial histórica sin notarizar y decides confiar en ella:

1. Mueve **Hyperion.app** a **Aplicaciones** e intenta abrirla una vez.
2. En el aviso, pulsa **Listo / Done**.
3. Abre **Ajustes del Sistema → Privacidad y seguridad**. En Seguridad, busca Hyperion y pulsa **Abrir igualmente**.
4. Confirma la apertura y autentícate si macOS lo solicita.

Esta excepción corresponde a Hyperion. No desactives Gatekeeper para todo el equipo. Si no aparece el botón, el Mac está administrado o el aviso dice que la app está dañada o contiene malware, no fuerces la apertura: consulta la [guía oficial de Apple](https://support.apple.com/en-us/102445) y reporta el texto exacto.

## 2. Conecta tu IA

Al abrir Hyperion, elige **Codex**, **Cursor**, **Claude Desktop**, **Claude Code** o **Antigravity** en el asistente. También puedes acceder desde **Hyperion → Conectar con mi IA**.

El asistente prepara la conexión local. Reinicia tu herramienta de IA y abre un chat nuevo para que cargue la integración. No necesitas Node.js ni editar archivos de configuración para el recorrido básico con Desktop. Si el trabajo usa **archivos o la terminal del proyecto**, el camino documentado es **Claude Code** (skill + MCP + `/mcp`); el canvas sigue en el navegador o Desktop—Code no incrusta un panel Hyperion. [Detalle](./integraciones.md#claude-code-camino-feliz-para-archivos-locales).

## 3. Pide lo que necesitas

Por ejemplo, desde un chat nuevo:

> Usa Hyperion para preparar una guía de bienvenida a mi proyecto.

::: tip Solo describe el objetivo
No tienes que diseñar el flujo ni explicar cómo usar Hyperion. El agente organiza los pasos y pide la información que falta **en el canvas**, no como un cuestionario en el chat.
:::

El agente comparte el enlace a tu flujo. Un chat vacío puede empezar con esa petición; la conexión debe estar instalada.

También puedes indicar dónde verlo:

> Usa Hyperion en una ventana de escritorio para organizar mi actividad.

O pedir verlo junto al chat. La disponibilidad de una vista dividida depende de tu herramienta; el enlace abre el mismo flujo en el navegador.

## 4. Participa en el canvas

Abre la tarea marcada **Tu turno**, responde y guarda. Las opciones conocidas aparecen como desplegables en los planes que las declaran; las preguntas abiertas admiten texto.

Si el agente sigue esperando tu respuesta («Agente conectado»), al confirmar en el canvas retoma el trabajo en ese mismo turno y debe ejecutar todos los pasos de agente listos—no hace falta escribir «listo» en el chat. Si el chat ya terminó, pulsa **Copiar continuación** (incluye cada paso listo) y pega ese mensaje en el chat. La decisión ya quedó guardada: no tienes que escribirla otra vez.

## Comprueba tu primera prueba

- El flujo refleja tu petición y muestra el responsable de cada tarea.
- Los datos que introduces aparecen en I/O y llegan a las tareas siguientes.
- El borrador y sus avances reales se registran en el flujo.
- Puedes revisar el resultado y volver al chat para pedir cambios.

Preparar una guía no implica publicarla. La integración debe respetar el alcance de tu petición.

[Aprende a usar el canvas](./usar-el-flujo.md) o consulta [problemas de conexión](./integraciones.md).

## Peticiones listas para probar

<UseCases />

Elige un caso, copia la petición y pégala en tu herramienta de IA conectada. El agente adapta el plan a tu contexto. Son recorridos esperados, no ejecuciones garantizadas.

::: details Probar desde el código fuente
Para desarrollo, como alternativa a Desktop. Requiere Node.js 22.13 o superior.

```sh
git clone https://github.com/0vas/hyperion.git
cd hyperion
npm ci
npm run build
npm start
```

En otra terminal, conecta tu herramienta una vez:

```sh
npm run hyperion -- setup cursor
# Alternativas: setup codex / setup claude
```

Reinicia esa herramienta y abre un chat nuevo. Cargar las herramientas es pasivo: Hyperion no inicia nada ni interviene hasta que escribes una petición explícita como «Usa Hyperion para…». Entonces pega una de las peticiones de arriba; el primer uso de una herramienta `hyperion_*` inicia el servicio y devuelve el canvas. Este recorrido ejecuta el código de `main`, no el instalador preview anterior.
:::

## Idioma, versión y conexiones

Hyperion incluye **español e inglés** en el canvas y en los menús y diálogos de Desktop. Abre **Ajustes → Idioma** para elegir **Automático (sistema)**, **Español** o **English**. En Desktop también puedes cambiarlo desde **Hyperion → Idioma**.

El modo automático toma el idioma del sistema o del navegador; si no está soportado, usa inglés. La selección manual se conserva al volver a abrir la app. En Desktop, el menú y el canvas comparten la preferencia; en el navegador se guarda por separado.

La versión CalVer aparece en la vista **Conexiones** y en **Acerca de** (macOS). La cabecera muestra el **servicio local** y un acceso a **Conexiones** (Codex, Cursor, Claude Desktop, Claude Code, Antigravity). «Conectado» no significa que tu IA ya tenga las herramientas cargadas; tras configurar, reinicia el cliente y abre un chat nuevo. Hyperion no sobrescribe una entrada distinta.

::: tip Tu contenido conserva su idioma
Cambiar la interfaz no traduce nombres de tareas, preguntas del agente, respuestas, resultados ni logs. Tampoco reinicia el flujo ni descarta un formulario sin enviar. Los diagnósticos originales de herramientas y del servicio mantienen su texto para poder investigarlos.
:::

Incluido en el instalador **2026.11.20.1708 UTC · Preview**, junto con el chat local Desktop para Codex, Claude Code, Cursor Agent y Antigravity, un artefacto HTML complejo e inerte para probar la vista previa aislada, artefactos por paso como burbujas compactas tipadas con nombres completos accesibles sin cortes, resultados de compuertas con rutas y destinos humanos, el interruptor **Trabajos** y los recorridos enlazados.

## Actualizar Desktop

**Corrección en preparación, aún no publicada:** el actualizador macOS prepara y verifica una copia completa antes de colocarla en la ruta de Aplicaciones. La Beta 2026.12.12.0005 no incluye este cambio. Si aparece «app dañada» durante una actualización, cancela el aviso y conserva la app y el instalador para diagnóstico; no borres tus datos ni quites la cuarentena. Que la firma pase una comprobación posterior no confirma que el reinicio haya funcionado. La recuperación y el relanzamiento deben validarse en un Mac real antes de dar el incidente por resuelto.

La corrección distingue una app sin modificar de una restauración confirmada. Si no puede restaurar el respaldo, registra **recuperación incompleta**, conserva su ruta exacta y no abre automáticamente la app rechazada. Conserva también el resultado de actualización y el respaldo para revisión; no los borres ni fuerces la apertura. Los dos movimientos no son atómicos: una caída o apertura concurrente puede dejar la recuperación pendiente. Una Beta antigua sigue usando su ayudante antiguo en el primer salto; este cambio aún no confirma una recuperación del incidente.

En el **Desktop empaquetado**, Hyperion comprueba actualizaciones al arrancar. Si hay una versión más reciente del mismo canal, un diálogo nativo indica que conviene actualizar y muestra la CalVer y el canal instalados frente a los disponibles. No bloquea el uso: puedes elegir **Actualizar y reiniciar**, **Ahora no** o **Descargar instalador…**. Sin actualización o sin red, esa comprobación automática no interrumpe. El canvas web y Desktop sin empaquetar no hacen auto-check; en Desktop también puedes abrir **Hyperion → Buscar actualizaciones…** en cualquier momento.

Desde la versión CalVer **2026.10.12.0638 UTC**, el menú consulta GitHub y ofrece el instalador de tu equipo. Con **Actualizar y reiniciar**, descarga el instalador oficial, verifica tamaño y SHA-256 y aplica el cambio reiniciando Hyperion. En macOS primero comprueba la firma estricta y, tras cerrar la app, un ayudante reemplaza la misma copia de **Hyperion.app** (incluida una instalación normal en **Aplicaciones**), vuelve a comprobarla y la reabre; el nuevo inicio solo confirma la CalVer si la identidad CalVer compilada desde `release.json` dentro del bundle firmado coincide con la esperada. `app.getVersion()` usa una codificación de compatibilidad de Electron y no es esa identidad pública. No arrastra de nuevo el DMG en el caso normal. En Windows lanza el instalador NSIS verificado. En **2026.12.07.2144**, la comprobación estricta macOS tiene un límite fijo de cinco minutos y no puede instalar 2026.12.08.0545: descarga este DMG e instálalo manualmente una vez, conservando `~/Library/Application Support/Hyperion`. Desde 2026.12.08.0545, la verificación estricta espera hasta quince minutos y muestra **Verificando firma e integridad…** sin fingir porcentaje ni instalar antes de validar. Si falla la verificación, no se ofrece instalar ese DMG y la app actual permanece. Si macOS bloquea específicamente el reemplazo después de verificarlo, Hyperion reabre la copia anterior y muestra **Mostrar instalador** para investigar una recuperación segura; no confirma una copia manual ni recomienda quitar cuarentena. **Descargar instalador…** guarda el archivo para una instalación manual elegida por la persona. Puedes cancelar desde **Hyperion → Cancelar descarga**. Tus flujos permanecen en el almacenamiento local. La actualización no es un flujo del canvas.

**La primera migración desde 0.4 o 0.5.1 a CalVer es manual desde esta página**: el actualizador antiguo no reconoce las nuevas etiquetas. La versión pública usa **AAAA.MM.DD.HHMM UTC**, con hora y minuto; Preview, Beta y Stable son canales separados. Preview recibe los tres niveles; Beta recibe Beta y Stable; Stable recibe solo Stable. Las siguientes actualizaciones se comparan cronológicamente.

La versión 0.4.0 necesita una actualización manual. Su bundle macOS tiene una firma incompleta; volver a descargar el mismo instalador no corrige esa firma. Antes de recomendar cualquier Beta de Apple Silicon, se exige evidencia del asset público exacto: firma Developer ID, ticket stapled, evaluación Gatekeeper de una descarga nueva con cuarentena y primer arranque real. Si macOS informa que la app está dañada, consulta la [guía de Apple](https://support.apple.com/102445); no desactives la protección global del equipo.

Desde **2026.10.12.2101**, al abrir la app actualizada, Hyperion respalda y reinicia automáticamente el servicio antiguo de la misma instalación. Conserva flujos, archivos, respuestas e historial; no vuelve a ejecutar tareas. No necesitas reiniciar el ordenador. La copia previa queda en `backups` dentro del almacenamiento local. Si después del relanzamiento no se pueden actualizar las conexiones de esa instalación, Hyperion conserva la actualización confirmada, registra el diagnóstico y te avisa para revisarlas en **Conexiones**; ese problema no convierte la actualización instalada en un fallo de arranque.

Si el puerto predeterminado (`127.0.0.1:4317`) lo ocupa otro Hyperion —por ejemplo de otra cuenta de este Mac u otra instalación— Desktop no lo detiene: arranca este instalador en otro puerto libre de loopback, guarda esa URL en `~/.hyperion/workspace.json` y reabre ahí mientras ese servicio siga vivo y autenticado (así no se abren dos servidores sobre el mismo almacenamiento). Tras actualizar, Desktop cierra solo servidores propios de la misma instalación que aún tienen abierta esa carpeta de datos en otros puertos; no mata procesos ajenos ni borra flujos. Si la base sigue bloqueada, verás un mensaje honesto (no solo `INTERNAL`). Si el puerto alterno ya no responde con tus credenciales, el siguiente arranque vuelve a preferir `4317`. Un directorio portable recordado se descarta al sticky-remap a `~/.hyperion` (incluido su puerto). El valor por defecto sigue siendo `4317` cuando no hay URL recordada o cuando abres con ese puerto libre. Los datos del Desktop empaquetado viven en `~/.hyperion`. Si el conflicto no se puede recuperar (otro programa en el puerto, respaldo imposible o un servicio más reciente), conserva el proceso ajeno y muestra un mensaje accionable. Las opciones Reintentar, Ver diagnóstico y Buscar actualizaciones siguen disponibles. **Ver → Recargar** (⌘R) vuelve a montar el canvas contra ese servicio resuelto (no un refresco vacío del `BrowserWindow`); un fallo de carga muestra el diálogo de recuperación, no una ventana oscura en blanco. Esta corrección está incluida en el instalador **2026.11.20.1708**.
