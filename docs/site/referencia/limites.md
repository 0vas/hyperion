# Alcance y límites

## Disponible

Canvas vertical u horizontal, trabajos y pasos, decisiones humanas, entradas y salidas tipadas, logs enviados por el agente, reintentos y revisión del trabajo futuro. Integraciones locales mediante MCP o skill; Desktop incluye su runtime.

El núcleo 0.5 incluye un contrato de pausa persistente y un worker independiente del harness. Los conectores nativos que reactivan conversaciones aún deben implementarse y certificarse; [consulta su alcance](../guia/reanudacion.md).

El perfil `bpmn-lite` admite inicio, fin y compuertas exclusivas, inclusivas y paralelas con divisiones y reuniones estructuradas.

## Lo que aún no hace

- Despertar de forma universal un chat que terminó su turno. La espera cooperativa puede recibir respuestas durante un turno activo.
- Ejecutar herramientas por sí mismo o interceptar todas las llamadas del agente.
- Importar o exportar BPMN XML ni ofrecer BPMN completo: no hay ciclos, temporizadores, compensaciones ni mensajes entre pools.
- Ofrecer un servicio remoto multiusuario, instalación universal desde una frase o conexión entre equipos.
- Publicar cambios o completar decisiones humanas sin la intervención y autorización correspondientes.

## Distribución actual

La Beta publicada `2026.12.10.0435` ofrece macOS Apple Silicon (arm64) y Windows x64. Sus instaladores y SHA-256 están publicados con la release. La app macOS está firmada con Developer ID y notarizada por Apple; Windows no tiene firma de editor. Es un puente manual para 2026.12.07.2144 porque su límite fijo de cinco minutos no permite validar este bundle; los [enlaces de descarga](../guia/primeros-pasos.md) explican el paso manual único y corresponden solo a la release publicada.

Las nuevas compilaciones y publicaciones incluyen solo macOS arm64 y Windows x64. Ambos deben superar las pruebas nativas y del instalador empaquetado; ya no se generan paquetes nuevos para Mac Intel. La release histórica `v0.4.0-preview.1` sí incluyó Apple Silicon, Intel y Windows; sus archivos se conservan. Las pruebas nativas no certifican una conversación real en cada cliente de IA.

La documentación sigue `main`, que puede incluir cambios todavía ausentes de los instaladores publicados. Una compilación o un artefacto de CI no equivale a una nueva release disponible para actualizar la aplicación.

La Beta incluye Ask/Auto global persistente y actividad compacta. Auto permite una vez herramientas delegables verificadas de Codex/Claude; no salta restricciones explícitas del proveedor ni decisiones humanas del canvas. Cursor/Antigravity mantienen permisos manuales cuando no hay una forma verificable. Las instrucciones workflow-first de cada prompt no garantizan cumplimiento del modelo. No certifica sesiones autenticadas con todos los proveedores. Un permiso ACP pendiente durante más de 180 segundos puede seguir terminando en abandono de la tarea si no hay espera de flujo ni progreso registrado; este límite no está corregido.

## Privacidad

El proceso y sus eventos se guardan en el equipo que ejecuta Hyperion. El proveedor de IA sigue aplicando sus propias condiciones al contenido que recibe. Los logs pueden contener información de tu trabajo: comparte solo lo necesario y nunca credenciales.

GitHub Pages publica esta documentación estática. No recibe ni ejecuta tus flujos, no hospeda SQLite y no sustituye la aplicación local.
