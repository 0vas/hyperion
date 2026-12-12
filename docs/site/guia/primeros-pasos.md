# Tu primer flujo

<GuideStart kind="start" />

## Instala Desktop

<Downloads />

[Descargar Hyperion Desktop Beta](https://github.com/0vas/hyperion/releases/tag/v2026.12.11.0814).

## Referencia, configuración y ayuda

Abre solo el tema que necesitas. Aquí se conservan los detalles de configuración, las diferencias entre versiones y sus límites.

<details class="guide-reference">
<summary>1. Abre Hyperion</summary>

## 1. Abre Hyperion

Elige el instalador para tu equipo: `.dmg` para Mac Apple Silicon y `.exe` para Windows x64. Ábrelo e instala la aplicación. En Mac, mueve Hyperion a **Aplicaciones** antes de conectar tu IA. La firma, notarización y ticket del asset público deben verificarse sobre la descarga exacta antes de afirmar que Gatekeeper la aprobará. Windows no tiene firma de editor.

### macOS bloquea la app

Si Finder informa el error `-36` o macOS dice que la app está dañada, no fuerces la apertura: conserva el DMG para diagnóstico, compara su SHA-256 con el manifiesto oficial y reporta el texto exacto del aviso. No se debe asumir que otra descarga ni un log de CI validan ese archivo.

Si eliges conservar una copia oficial histórica sin notarizar y decides confiar en ella:

1. Mueve **Hyperion.app** a **Aplicaciones** e intenta abrirla una vez.
2. En el aviso, pulsa **Listo / Done**.
3. Abre **Ajustes del Sistema → Privacidad y seguridad**. En Seguridad, busca Hyperion y pulsa **Abrir igualmente**.
4. Confirma la apertura y autentícate si macOS lo solicita.

Esta excepción corresponde a Hyperion. No desactives Gatekeeper para todo el equipo. Si no aparece el botón, el Mac está administrado o el aviso dice que la app está dañada o contiene malware, no fuerces la apertura: consulta la [guía oficial de Apple](https://support.apple.com/en-us/102445) y reporta el texto exacto.

</details>

<details class="guide-reference">
<summary>2. Conecta tu IA</summary>

## 2. Conecta tu IA

Al abrir Hyperion, elige **Codex**, **Cursor**, **Claude Desktop**, **Claude Code** o **Antigravity** en el asistente. También puedes acceder desde **Hyperion → Conectar con mi IA**.

El asistente prepara la conexión local. Reinicia tu herramienta de IA y abre un chat nuevo para que cargue la integración. No necesitas Node.js ni editar archivos de configuración para el recorrido básico con Desktop. Si el trabajo usa **archivos o la terminal del proyecto**, el camino documentado es **Claude Code** (skill + MCP + `/mcp`); el canvas sigue en el navegador o Desktop—Code no incrusta un panel Hyperion. [Detalle](./integraciones.md#claude-code-camino-feliz-para-archivos-locales).

</details>

<details class="guide-reference">
<summary>3. Pide lo que necesitas</summary>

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

</details>

<details class="guide-reference">
<summary>4. Participa en el canvas</summary>

## 4. Participa en el canvas

Abre la tarea marcada **Tu turno**, responde y guarda. Las opciones conocidas aparecen como desplegables en los planes que las declaran; las preguntas abiertas admiten texto. El canvas admite español e inglés; elige tu idioma en **Ajustes → Idioma** sin traducir el contenido del flujo.

Si el agente sigue esperando tu respuesta («Agente conectado»), al confirmar en el canvas retoma el trabajo en ese mismo turno y debe ejecutar todos los pasos de agente listos—no hace falta escribir «listo» en el chat. Si no hay espera activa, consulta los [casos de continuación](./reanudacion.md#como-se-vera): sesión local viva, conector durable o copia manual. La decisión ya quedó guardada; una entrega no demuestra ejecución.

</details>

<details class="guide-reference">
<summary>Comprueba tu primera prueba</summary>

## Comprueba tu primera prueba

- El flujo refleja tu petición y muestra el responsable de cada tarea.
- Los datos que introduces aparecen en I/O y llegan a las tareas siguientes.
- El borrador y sus avances reales se registran en el flujo.
- Puedes revisar el resultado y volver al chat para pedir cambios.

Preparar una guía no implica publicarla. La integración debe respetar el alcance de tu petición.

[Aprende a usar el canvas](./usar-el-flujo.md) o consulta [problemas de conexión](./integraciones.md).

</details>

<details class="guide-reference">
<summary>Idioma, versión y conexiones</summary>

## Idioma, versión y conexiones

Hyperion incluye **español e inglés** en el canvas y en los menús y diálogos de Desktop. Abre **Ajustes → Idioma** para elegir **Automático (sistema)**, **Español** o **English**. En Desktop también puedes cambiarlo desde **Hyperion → Idioma**.

El modo automático toma el idioma del sistema o del navegador; si no está soportado, usa inglés. La selección manual se conserva al volver a abrir la app. En Desktop, el menú y el canvas comparten la preferencia; en el navegador se guarda por separado.

La versión CalVer aparece en la vista **Conexiones** y en **Acerca de** (macOS). La cabecera muestra el **servicio local** y un acceso a **Conexiones** (Codex, Cursor, Claude Desktop, Claude Code, Antigravity). «Conectado» no significa que tu IA ya tenga las herramientas cargadas; tras configurar, reinicia el cliente y abre un chat nuevo. Hyperion no sobrescribe una entrada distinta.

::: tip Tu contenido conserva su idioma
Cambiar la interfaz no traduce nombres de tareas, preguntas del agente, respuestas, resultados ni logs. Tampoco reinicia el flujo ni descarta un formulario sin enviar. Los diagnósticos originales de herramientas y del servicio mantienen su texto para poder investigarlos.
:::

Incluido en el instalador **2026.11.20.1708 UTC · Preview**, junto con el chat local Desktop para Codex, Claude Code, Cursor Agent y Antigravity, un artefacto HTML complejo e inerte para probar la vista previa aislada, artefactos por paso como burbujas compactas tipadas con nombres completos accesibles sin cortes, resultados de compuertas con rutas y destinos humanos, el interruptor **Trabajos** y los recorridos enlazados.

</details>

<details class="guide-reference">
<summary>Actualizar Desktop</summary>

## Actualizar Desktop

1. Comprueba la CalVer instalada en **Menú** o **Acerca de Hyperion**. El código fuente y las notas no prueban que un instalador anterior incluya un cambio.
2. Lee las [notas y hashes del asset exacto](https://github.com/0vas/hyperion/releases/tag/v2026.12.11.0814). Conserva flujos y preferencias al reemplazar la app.
3. Si falla la descarga, firma o apertura, detente y conserva el instalador y el error exacto. No quites cuarentena ni desactives Gatekeeper.

**Compatibilidad:** 0.4 y 0.5.1 necesitan migración manual a CalVer. El límite de firma de cinco minutos de 2026.12.07.2144 también requiere un puente manual; las versiones posteriores admiten quince minutos. Una firma válida no demuestra que todos los reemplazos o restauraciones funcionen.

Desktop empaquetado puede buscar actualizaciones y pedir consentimiento. **Descargar instalador…** es una ruta manual distinta; un fallo no autoriza reemplazar archivos ni reintentar a ciegas. El navegador no instala actualizaciones de Desktop.

**Datos y recuperación del servicio:** conserva la app actual y el almacenamiento local antes de mantenimiento. Un conflicto de puerto no debe detener otra instalación. Para diagnóstico, puertos alternativos, respaldos y comportamiento por versión, consulta la [referencia Desktop](https://github.com/0vas/hyperion/blob/main/desktop/README.md) y la [guía de conexión](https://github.com/0vas/hyperion/blob/main/docs/conexion.md).

La identidad pública es CalVer UTC, con canales Preview/Beta/Stable. Esta revisión de documentación no publica una versión ni valida una ruta de actualización.

</details>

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

## Pruébalo antes de instalar

Estas ilustraciones interactivas son simulaciones, distintas de las capturas reales de arriba. No ejecutan un flujo.

<Quickstart />

<WorkflowDemo />

## Peticiones listas para probar

Elige un caso y copia la petición a tu herramienta conectada. Son ejemplos de objetivos, no ejecuciones garantizadas.

<UseCases />
