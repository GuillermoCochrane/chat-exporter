# Registro de decisiones

---

## ADR-0001

#### Fecha

2026-07-14

#### Título

Separación por responsabilidades.

#### Motivación

Evitar módulos gigantes y facilitar la reutilización.

#### Consecuencia

Cada módulo tendrá una única responsabilidad y podrá reutilizarse de forma independiente.

#### Estado

Aceptada.

---

## ADR-0002

#### Fecha

2026-07-14

#### Título

Markdown como formato base.

#### Motivación

Es portable, legible y ampliamente soportado.

#### Consecuencia

Otros formatos (HTML, PDF, DOCX, etc.) podrán generarse a partir del Markdown sin modificar el parser.

#### Estado

Aceptada.

---

## ADR-0003

#### Fecha

2026-07-14

#### Título

Pipeline lineal.

#### Arquitectura

```text
Conversation Source
→ Conversation
→ runPipeline
→ Renderer
→ Output
```

#### Motivación

Facilita testing, debugging y desacoplamiento entre etapas.

#### Consecuencia

Cada módulo tiene una única responsabilidad y puede probarse de forma independiente.

#### Estado

Aceptada.

---

## ADR-0004

#### Fecha

2026-07-14

#### Título

No asumir alternancia de roles.

#### Motivación

Los Canvas y otros artefactos internos generan múltiples mensajes consecutivos del mismo autor.

#### Consecuencia

El exportador respetará exclusivamente el orden del árbol de conversación, sin inferir alternancia entre usuario y asistente.

#### Estado

Aceptada.

---

## ADR-0005

#### Fecha

2026-07-14

#### Título

Desacoplar el formateo del pipeline.

#### Motivación

La representación de los datos no debe depender del parser ni del generador Markdown.

#### Consecuencia

El módulo `formatter` centraliza el formateo de datos comunes (fechas, roles y bloques de cita) y podrá ampliarse para otros tipos de datos sin modificar el resto del pipeline.

#### Estado

Aceptada.

---

## ADR-0006

#### Fecha

2026-07-15

#### Título

Separar la generación del documento de su escritura.

#### Motivación

Generar el contenido y escribirlo en disco son responsabilidades diferentes.

#### Consecuencia

`markdown.js` produce únicamente texto y `writer.js` se ocupa exclusivamente del sistema de archivos.

#### Estado

Aceptada.

---

## ADR-0007

#### Fecha

2026-07-15

#### Título

Desacoplar la configuración de ejecución.

#### Motivación

El pipeline no debe depender de rutas codificadas dentro de `index.js`.

#### Consecuencia

El módulo `cli` centraliza la lectura de argumentos y permite reutilizar el mismo pipeline con distintas conversaciones y archivos de salida.

#### Estado

Aceptada.

---

## ADR-0008

#### Fecha

2026-07-15

#### Título

Versionado de desarrollo previo a la versión 1.0.

#### Motivación

Durante el desarrollo se realizan iteraciones pequeñas dentro de un mismo módulo que no justifican un nuevo hito funcional.

#### Consecuencia

Hasta la versión 1.0 el proyecto utiliza un cuarto componente de versión para identificar iteraciones pequeñas dentro de un mismo módulo.

A partir de la versión 1.0 se adoptará Semantic Versioning (MAJOR.MINOR.PATCH).

#### Estado

Aceptada.

---

## ADR-0009

#### Fecha

2026-07-15

#### Título

CLI autoexplicativa.

#### Motivación

El usuario debe poder conocer el uso del programa sin consultar documentación externa.

#### Consecuencia

El módulo `cli` incorpora comandos de ayuda (`-h`, `--help`) y consulta de versión (`-v`, `--version`) desacoplados del pipeline.

#### Estado

Aceptada.

---

## ADR-0010

#### Fecha

2026-07-15

#### Título

Centralizar la versión del proyecto.

#### Motivación

Evitar mantener el número de versión duplicado entre el código y la documentación.

#### Consecuencia

La CLI obtiene la versión directamente desde `package.json`, utilizando una única fuente de verdad.

#### Estado

Aceptada.

---

## ADR-0011

#### Fecha

2026-07-16

#### Título

Preferir opciones nombradas frente a argumentos posicionales.

#### Motivación

Los argumentos posicionales generan dependencia del orden y dificultan la incorporación de nuevas opciones.

#### Consecuencia

La CLI utiliza opciones explícitas (`-i`, `-o`) para construir la configuración de ejecución de forma independiente del orden en que aparecen.

#### Estado

Aceptada.

---

## ADR-0012

#### Fecha

2026-07-16

#### Título

Separar la validación de la interpretación de argumentos.

#### Motivación

Interpretar argumentos y validar su consistencia son responsabilidades distintas y evolucionan de forma independiente.

#### Consecuencia

La validación se delega al módulo `validator`, permitiendo incorporar reglas reutilizables sin modificar la implementación de `cli`.

#### Estado

Aceptada.

---

## ADR-0013

#### Fecha

2026-07-17

#### Título

Validar parámetros antes de ejecutar acciones.

#### Motivación

Las opciones que consumen argumentos no deben interpretar otra opción como si fuera un valor válido.

#### Consecuencia

El validador verifica la estructura completa de los argumentos antes de que la CLI construya la configuración de ejecución.

#### Estado

Aceptada.

---

## ADR-0014

#### Fecha

2026-07-17

#### Título

Agrupar opciones equivalentes mediante un identificador común.

#### Motivación

Las opciones cortas y largas representan la misma acción y deben validarse como una única entidad lógica.

#### Consecuencia

Cada acción declara un `group`, permitiendo que las reglas de validación trabajen sobre conceptos (`input`, `output`, etc.) en lugar de nombres concretos (`-i`, `--input`).

#### Estado

Aceptada.

---

## ADR-0015

#### Fecha

2026-07-17

#### Título

Validar recursos del sistema de archivos antes de ejecutar el pipeline.

#### Motivación

Los errores producidos por archivos o directorios inexistentes deben detectarse antes de iniciar la ejecución del pipeline.

#### Consecuencia

El módulo `validator` incorpora validaciones sobre el sistema de archivos, evitando delegar esos errores al `loader` o al `writer`.

#### Estado

Aceptada.

---

## ADR-0016

#### Fecha

2026-07-17

#### Título

Permitir la ejecución parcial del pipeline.

#### Motivación

Durante el desarrollo resulta útil inspeccionar el estado de una conversación sin ejecutar las etapas posteriores del pipeline.

#### Consecuencia

La CLI incorpora el modo `--inspect`, permitiendo finalizar la ejecución luego del Inspector sin generar el documento Markdown.

#### Estado

Aceptada.

---

## ADR-0017

#### Fecha

2026-07-17

#### Título

Desacoplar las pruebas manuales de su ejecutor.

#### Motivación

Las baterías de pruebas evolucionan de forma independiente del mecanismo que las ejecuta.

#### Consecuencia

Los casos de prueba se almacenan en archivos independientes consumidos por un runner genérico reutilizable.

#### Estado

Aceptada.

---

## ADR-0018

#### Fecha

2026-07-17

#### Título

Permitir ejecutar el pipeline sin escribir archivos.

#### Motivación

Durante el desarrollo resulta útil validar el funcionamiento completo del pipeline sin generar archivos en disco.

#### Consecuencia

La CLI incorpora el modo `--no-write`, permitiendo ejecutar todas las etapas del pipeline excepto la escritura del archivo final.

#### Estado

Aceptada.

---

## ADR-0019

#### Fecha

2026-07-18

#### Título

Incorporar pruebas automatizadas de forma incremental.

#### Motivación

El proyecto alcanzó un nivel de desacoplamiento suficiente para validar cada módulo de manera independiente.

#### Consecuencia

Las pruebas automatizadas se incorporan módulo por módulo, comenzando por aquellos completamente puros y sin dependencias externas.

#### Estado

Aceptada.

---

## ADR-0020

#### Fecha

2026-07-18

#### Título

Declarar las opciones de la CLI mediante un registro de acciones.

#### Motivación

Agregar nuevas opciones no debería requerir modificar la lógica principal de interpretación.

#### Consecuencia

Cada opción se declara en `cliActions`, especificando:

- Grupo.
- Cantidad de argumentos consumidos.
- Comportamiento.

La CLI procesa dicho registro de forma genérica, permitiendo extender la interfaz sin modificar el flujo principal.

#### Estado

Aceptada.

---

## ADR-0021

#### Fecha

2026-07-20

#### Título

Reorganizar la estructura del proyecto antes de la primera versión estable.

#### Motivación

La evolución del proyecto hizo evidente la necesidad de separar el núcleo del exportador, las interfaces y las utilidades auxiliares para facilitar el mantenimiento y permitir futuras interfaces sin afectar el pipeline.

#### Consecuencia

La estructura pasa a organizarse en:

- `core/`
- `interfaces/`
- `utilities/`

manteniendo intacta la lógica del pipeline.

#### Estado

Aceptada.

---

## ADR-0022

#### Fecha

2026-07-20

#### Título

Preparar el proyecto para distribución pública.

#### Motivación

El repositorio debía poder utilizarse inmediatamente después de ser clonado, sin configuraciones adicionales ni recursos externos.

#### Consecuencia

Se revisa la estructura del repositorio, la metadata del proyecto y la configuración por defecto para convertirlo en un paquete autocontenido.

#### Estado

Aceptada.

---

## ADR-0023

#### Fecha

2026-07-21

#### Título

Proveer una conversación mínima versionada para la primera ejecución.

#### Motivación

Reducir la fricción de uso inicial y permitir que `npm start` funcione inmediatamente después de clonar el repositorio.

#### Consecuencia

Se incorpora `input/conversation.json` como archivo de entrada por defecto y `.gitignore` se ajusta para conservar únicamente dicho archivo dentro del directorio `input`.

#### Estado

Aceptada.

---

## ADR-0024

#### Fecha

2026-07-21

#### Título

Versionar todos los recursos utilizados por las pruebas.

#### Motivación

Las pruebas no deben depender de archivos externos al repositorio ni del entorno del desarrollador.

#### Consecuencia

Todos los fixtures utilizados por pruebas manuales y automatizadas pasan a almacenarse bajo `test/fixtures`, garantizando reproducibilidad desde un clon limpio.

#### Estado

Aceptada.

---

## ADR-0025

#### Fecha

2026-07-21

#### Título

Validar la distribución desde un repositorio recién clonado.

#### Motivación

La única forma de garantizar una primera experiencia consistente consiste en validar el proyecto exactamente bajo las mismas condiciones que tendrá cualquier usuario.

#### Consecuencia

Se incorpora una batería específica de pruebas de distribución (Release Testing) que verifica el funcionamiento del proyecto utilizando exclusivamente los recursos versionados del repositorio.

#### Estado

Aceptada.

---

## ADR-0026

#### Fecha

2026-07-21

#### Título

Congelar el desarrollo funcional durante la Pre Release.

#### Motivación

La prioridad de la serie 0.9.x consiste en estabilizar la arquitectura, fortalecer la documentación y preparar la distribución, evitando introducir nuevas funcionalidades que incrementen el riesgo antes de la versión estable.

#### Consecuencia

Durante la etapa Pre Release únicamente se aceptan cambios relacionados con arquitectura, documentación, testing, configuración y distribución. Las nuevas funcionalidades quedan postergadas para versiones posteriores a la 1.0.0.

#### Estado

Aceptada.

---

## ADR-0027

#### Fecha

2026-07-22

#### Título

Separar la orquestación del procesamiento mediante Conversation Sources.

#### Motivación

El Core todavía mezclaba tres responsabilidades diferentes:

- obtener la conversación;
- procesarla;
- generar y escribir la salida.

Esto dificultaba reutilizar el motor desde nuevas interfaces, ya que el pipeline conocía detalles del entorno de ejecución.

#### Consecuencia

La arquitectura pasa a dividirse en dos capas claramente diferenciadas:

- `runExporter`, responsable de:
  - resolver la Conversation Source;
  - obtener la conversación;
  - ejecutar el pipeline;
  - aplicar el renderer;
  - delegar la escritura del resultado.

- `runPipeline`, responsable únicamente del procesamiento del Core:

  - Inspector
  - Parser
  - Filter
  - Normalizer

La obtención de conversaciones queda abstraída mediante `Conversation Sources`, permitiendo incorporar nuevos orígenes (extensión, API, clipboard, etc.) sin modificar el pipeline.

El Core deja de conocer:

- el origen de la conversación;
- la interfaz que inició la ejecución;
- el destino final del documento generado.

#### Estado

Aceptada.


---

## ADR-0028

#### Fecha

2026-07-26

#### Título

Inyectar el mecanismo de salida desde la interfaz.

#### Motivación

El orquestador (`exporter.js`) importaba directamente `writer.js`, que depende de `fs`. Esto impedía reutilizar el core desde la extensión de Chrome, donde `fs` no existe. Para integrar la extensión sin modificar el pipeline, era necesario que el core no conociera el mecanismo concreto de salida.

#### Consecuencia

El orquestador delega la salida en `config.outputHandler`, una función inyectada por cada interfaz:

- La CLI inyecta `writeFileContent`.
- La extensión inyectará una función que descarga el archivo.

El core deja de importar `writer.js` y se vuelve completamente independiente del entorno de ejecución.

#### Estado

Aceptada.

---

### ADR-0029

#### Fecha

2026-07-27

#### Título

Unificar el contrato de las Conversation Sources.

#### Motivación

Originalmente cada fuente recibía `config.input` directamente. Esto asumía que toda conversación provenía de un archivo. La `ExtensionSource` necesitaba recibir la conversación capturada, no una ruta. Mantener firmas distintas por fuente obligaba al orquestador a conocer detalles de cada una.

#### Consecuencia

Todas las fuentes reciben el objeto `config` completo y extraen lo que necesitan:

- `jsonFile` extrae `config.input`.
- `extensionSource` extrae `config.conversation`.

El orquestador invoca a todas las fuentes de manera uniforme: `source(config)`.

#### Estado

Aceptada.

---

### ADR-0030

#### Fecha

2026-07-27

#### Título

Empaquetar el Core con esbuild para la extensión de Chrome.

#### Motivación

El Core utiliza módulos ES (`import`/`export`), pero el service worker de Manifest V3 no los soporta. Además, `jsonFile.js` importa `node:fs/promises`, que no existe en el navegador. Era necesario un mecanismo para ejecutar el Core dentro de la extensión sin modificar su arquitectura interna.

#### Alternativas consideradas

- **Migrar el Core a un solo archivo sin módulos**: descartado por pérdida de modularidad.
- **Usar un bundler como Rollup o Webpack**: viables, pero con mayor configuración.
- **esbuild con plugin de reemplazo**: mínima configuración, rápido, genera un único archivo IIFE.

#### Consecuencia

- Se creó `extensionCore.js` como punto de entrada que expone `runExporter` en `globalThis`.
- esbuild empaqueta el Core completo en `dist/extensionBundle.js` en formato IIFE.
- Un plugin reemplaza `jsonFile.js` por `jsonFile.stub.js` para evitar dependencias de Node.
- `background.js` carga el bundle mediante `importScripts`.
- El build se automatizó con `npm run build:extension`.

La arquitectura interna del Core permanece inalterada. El stub es transparente para el registro de fuentes.

#### Estado

Aceptada.

---

### ADR-0031

#### Fecha

2026-07-28

#### Título

Comunicación automática entre inject, content y background en la extensión.

#### Motivación

La arquitectura original de la extensión requería un mensaje explícito (`DOWNLOAD_CONVERSATION`) enviado desde el background hacia el content script para solicitar la conversación capturada. Este mensaje se disparaba con `chrome.action.onClicked`. Al migrar la interfaz a un popup, el evento `onClicked` dejó de existir y la cadena de comunicación se rompió: el content script nunca recibía la orden de enviar la conversación, por lo que `capturedConversation` siempre era `null`.

Era necesario rediseñar el flujo para que la captura se comunicara de forma automática, sin depender de la interfaz de usuario que iniciara la exportación.

#### Alternativas consideradas

- **Mantener el mensaje `DOWNLOAD_CONVERSATION` y enviarlo desde el popup**: el popup no tiene acceso directo a la pestaña activa para enviar mensajes al content script de manera confiable. Además, agregaba un paso innecesario.
- **Enviar la conversación automáticamente desde `inject.js`**: la solución más simple y alineada con el principio de responsabilidad única.

#### Consecuencia

- `inject.js` ahora envía la conversación capturada inmediatamente después de almacenarla, mediante `window.postMessage` con tipo `CONVERSATION`.
- `content.js` se redujo a un listener pasivo que reenvía cualquier `CONVERSATION` al background como `DOWNLOAD_JSON`, sin lógica condicional.
- `background.js` ya no necesita solicitar la captura; simplemente almacena la conversación cuando llega.
- Se eliminó el listener `chrome.action.onClicked` del background.
- La arquitectura resultante es más simple y cada componente tiene una única responsabilidad claramente definida:
  - **inject**: captura y envía.
  - **content**: retransmite.
  - **background**: almacena y exporta.
  - **popup**: solicita exportación.

#### Estado

Aceptada.

---

### ADR-0032

#### Fecha

2026-07-29

#### Título

Extender el módulo `filter.js` en lugar de crear un nuevo módulo para el filtro por rol.

#### Motivación

Se necesitaba una funcionalidad para filtrar mensajes por rol (`user`, `assistant`, `all`). La primera intuición fue crear un nuevo módulo `filterByRole.js` siguiendo el patrón de responsabilidad única. Sin embargo, `filter.js` ya contenía las validaciones de roles válidos y el filtrado de contenido textual. Agregar un segundo módulo habría duplicado la lógica de validación o creado una dependencia innecesaria entre ambos.

#### Alternativas consideradas

- **Crear `filterByRole.js` como módulo independiente**: más alineado con SRP en teoría, pero en la práctica duplicaba la validación de roles o requería importar `filter.js` como dependencia.
- **Extender `filterConversationMessages` con un parámetro opcional `targetRole`**: mantenía toda la lógica de filtrado en un solo lugar, sin duplicación, y el parámetro por defecto (`"all"`) preservaba la compatibilidad hacia atrás.

#### Consecuencia

- `filterConversationMessages(messages, targetRole)` ahora acepta un segundo argumento opcional.
- Los tests existentes no requirieron modificación (el parámetro por defecto mantiene el comportamiento original).
- Se agregaron tests adicionales para `"user"` y `"assistant"`.
- La CLI incorporó la opción `--role` con validación en `validator.js`.
- El pipeline pasó a usar `config.roleFilter` para controlar el filtrado.

#### Estado

Aceptada.

---

## ADR-0033

#### Fecha

2026-09-03

#### Título

Reconstruir conversaciones paginadas mediante scroll automático.

#### Motivación

Las conversaciones existentes de ChatGPT se entregan paginadas.

No es posible solicitar todas las páginas con `fetch` directo por limitaciones de autenticación.

La extensión necesita capturar la conversación completa sin intervención manual del usuario.

#### Consecuencia

- Se implementa scroll automático en `inject.js`.
- Se recorre el historial hasta alcanzar `has_previous_page: false`.
- La captura se realiza mediante interceptación pasiva de `fetch`.
- El estado se reconstruye a partir de las páginas capturadas.
- Se evita depender de reproducción de peticiones autenticadas.

#### Estado

Aceptada.

---

## ADR-0034

#### Fecha

2026-09-07

#### Título

Capturar conversaciones nuevas mediante stream SSE.

#### Motivación

Las conversaciones nuevas de ChatGPT no se obtienen mediante el endpoint paginado.

El backend envía los mensajes por un stream SSE en `POST /backend-api/f/conversation`.

La captura anterior solo contemplaba respuestas JSON directas.

#### Consecuencia

- Se crea `modules/inject/streamCapture.js`.
- Se leen los deltas del stream y se reconstruyen los mensajes.
- Se mantiene el mismo contrato de páginas para no modificar el Core.
- La captura de conversaciones nuevas queda integrada al flujo existente.

#### Estado

Aceptada.

---

## ADR-0035

#### Fecha

2026-12-26

#### Título

Deduplicar por `id` en el Adapter, no en módulo separado.

#### Motivación

El bug de duplicación en `Renderizar_archivo_EJS_modificado_chatgpt.md` reveló que el JSON capturado puede contener páginas repetidas (`[P, P]` idénticas) o mensajes solapados entre páginas. Ninguna etapa del pipeline deduplicaba: `parser.js` hacía `push` sin chequear `id`, y `sortMessagesSafe` se confundía con ids duplicados (`byId` colapsaba a la última ocurrencia; el failsafe por `parent_id` reubicaba hijos contra la copia equivocada del padre). El MD resultante duplicaba cada mensaje y desalineaba el orden.

El contrato `Message[]` de salida del Adapter asumía implícitamente ids únicos. Había que decidir dónde garantizar esa unicidad.

#### Alternativas consideradas

- **Nuevo módulo `deduplicator.js` después del parser.** SRP estricto, pero KISS: un módulo para una operación trivial. Además, el precedente ADR-0032 (extender `filter.js` vs crear `filterByRole.js`) ya había resuelto que cuando la responsabilidad es la misma, se extiende el módulo existente. Un módulo aparte obligaría a tocar `pipeline.js` + `ARCHITECTURE.md` + `DATA_FLOW.md` + `ROADMAP.md`, sin beneficio funcional.
- **Dedup en `sorter.js`.** Viola SRP (el sorter ordena, no deduplica) y solo arregla el orden, no la duplicación.
- **Dedup en `filter.js` o `normalizer.js`.** No es su responsabilidad. El filter filtra por rol y `content_type`; el normalizer transforma al modelo interno. Deduplicar en esas etapas sería acoplar un problema del Adapter a módulos aguas abajo.
- **Dedup de páginas** (antes del parser). Cubre solo `[P, P]` idénticas, no bordes compartidos entre páginas. Dedup de mensajes es más general.
- **Validar y rechazar si hay duplicados.** Deja al usuario sin exportación cuando el dedup silencioso produce MD correcto. YAGNI.
- **Desempate por timestamp.** En los casos reales (`[P, P]` idénticas, bordes compartidos), el mismo `id` tiene el mismo `create_time`. El timestamp no desempata. Y si dos mensajes con mismo `id` tuvieran distinto `create_time`, no hay forma de saber cuál es "el correcto". YAGNI.

#### Consecuencia

- `parser.js` deduplica por `id` al construir `Message[]`: `seenIds = new Set()`; `if (id != null) { if (seenIds.has(id)) continue; seenIds.add(id); }`; keep first; sin desempate por timestamp; mensajes sin `id` pasan tal cual.
- `Message[]` de salida del Adapter tiene ids únicos. El resto del pipeline puede asumir esa garantía.
- `sortMessagesSafe` no se toca: con ids únicos, `byId` (Map) y el failsafe por `parent_id` funcionan correctamente.
- `DATA_FLOW.md` y `ARCHITECTURE.md` actualizados: el Adapter garantiza `Message[]` sin `id` duplicados.
- Test de dedup agregado en `test/parser.test.js`: `[P, P]` duplicado → 6 mensajes únicos (no 12), ids únicos, orden preservado.
- No se introduce módulo nuevo. No se toca `pipeline.js`.

#### Estado

Aceptada.

---

## ADR-0036

#### Fecha

2026-12-28

#### Título

Sanitizer ChatGPT como módulo aparte (`core/sanitizers/`), no inline en normalizer.

#### Motivación

El fix para soportar la salida GenUI de ChatGPT (`<Cite>`, `<Link>`, `<Entity>`, `<AsyncImage>`, `<AsyncImageGroup>`, `WritingBlock`, directivas `{#each}`/`{@body}`, caracteres PUA, contenedores JSX, escapes de Markdown) requiere ~350 líneas de lógica específica. Meterla inline en `normalizer.js` lo haría ilegible y violaría SRP: el normalizer pasaría a hacer dos cosas (transformar al modelo interno **y** resolver el formato específico del proveedor).

#### Alternativas consideradas

- **Inline en `normalizer.js`.** KISS en cantidad de archivos, pero rompe SRP y hace el módulo inmanejable (~350 líneas extra en un archivo de ~30).
- **Inline en `parser.js`.** El parser es el adapter. Si sanitiza, hace dos cosas (extraer + transformar). Además, `filter` pierde la capacidad de discriminar por `rawContent.parts` (si el parser ya sanitizó, el filter opera sobre texto limpio). Y el parser es "adapter de proveedor", no "sanitizador de formato".
- **En `filter.js`.** No es su responsabilidad (filtra, no transforma).
- **En `markdown.js`.** Markdown no tiene `metadata` del mensaje (solo recibe `text`, `role`, `timestamp`). Sin metadata no puede resolver citas (solo strip). Y hacer que markdown decida cómo limpiar GenUI = acoplar el renderer al proveedor.
- **En `utils` / `utilities`.** El sanitizer es específico del proveedor (ChatGPT), no una utilidad genérica.
- **En `core/sanitizers/chatgptContent.js` (elegido).** Módulo dedicado, SRP, testeable, invocado por el normalizer (que es quien tiene la metadata). Carpeta `sanitizers/` preparada para futuros proveedores (Joi, Gemini, Claude, DeepSeek) — cada uno con su sanitizador cuando corresponda.

#### Consecuencia

- Se crea la carpeta `src/core/sanitizers/` con `chatgptContent.js` (el sanitizador ChatGPT).
- El normalizer importa y llama a `sanitizeChatGptContent(rawText, metadata)`. El sanitizer **no conoce** al normalizer (la dependencia es unidireccional).
- El sanitizer expone dos funciones: `sanitizeChatGptContent(text, metadata)` (resuelve JSX/PUA/DIL a Markdown) y `extractSourcesFromMetadata(metadata)` (fuentes únicas — dead field por ahora).
- Arquitectura: cuando un nuevo proveedor llegue (Joi, Gemini, etc.), tendrá su propio `sanitizers/<provider>Content.js`. El contrato `Message[]` es el mismo — la "caja negra" (`runPipeline`) sigue siendo caja, el sanitizer es detalle interno del Adapter. La suite per-provider (parser, filter, normalizer, sorter, sanitizers) ya se conversó como arquitectura correcta.
- La estructura `src/core/` agrega una nueva carpeta: `sanitizers/`. Análogo a `sources/`, `renderers/`, `outputs/`.
- `markdown.js` **no** se vuelve provider-específico. Consume `text` (ya sanitizado) y `attachments`. Los placeholders de attachments (`*[Imagen adjunta]*`) son provider-agnostic (el `normalizer` ya extrajo los attachments del formato original).
- Deuda arquitectónica aceptada: `normalizer.js` ahora importa un sanitizer ChatGPT-específico. Cuando Joi llegue, se refactoriza a "dispatcher de sanitizers por provider" o suite per-provider (decisión de ese momento).

#### Estado

Aceptada.

---

## ADR-0037: Selector de parsers por proveedor con sniffing y override

**Estado:** Adr-0037 Aceptado  
**Fecha:** 01/01/2027  
**Decisión:** Implementar un registro declarativo de parsers con detección estructural (sniffing) y override explícito, postergando la creación de suites completas por proveedor.

### Contexto
El pipeline necesita procesar formatos de conversación de distintos proveedores (actualmente ChatGPT y Joi, con DeepSeek en el horizonte). El parser estaba hardcodeado en `pipeline.js`, creando un acople directo que impedía la extensión. 

Se evaluó crear una "suite completa" de módulos por proveedor (parser, sanitizer, filter, sorter, etc.), pero se determinó que es sobreingeniería prematura (YAGNI), ya que en la práctica actual solo diverge el parser.

### Decisión
1. **Registro declarativo:** Se crea `src/core/parsers/index.js` con un array `REGISTRY` que asocia cada proveedor con su función `parse` y un predicado `matches` estructural (ej: `msg.author && msg.content` para ChatGPT, `page.data.bots && msg.senderId` para Joi).
2. **Sniffing automático:** Por defecto, el selector recorre el registro y aplica el primer parser cuyo `matches` devuelva `true`.
3. **Override explícito:** La CLI permite forzar un proveedor mediante `--provider`. Si se proporciona, se salta el sniffing y se usa el parser indicado.
4. **Warning por desajuste:** Si se usa el override pero la estructura del JSON no coincide con el proveedor forzado, el Core invoca un callback `config.onWarning` (inyectado por la interfaz) para avisar al usuario, pero **continúa la ejecución**. Esto preserva la utilidad del override para probar formatos futuros que el sniffing aún no reconoce.
5. **Validación centralizada:** La validación del *valor* del proveedor se delega al selector (usando `SUPPORTED_PROVIDERS` exportado del mismo registro), no al `validator.js` de la CLI. Esto evita duplicar la lista de proveedores y previene dependencias inversas (utilities → core).

### Consecuencias
- **Positivas:** 
  - El Core permanece agnóstico. Agregar un nuevo proveedor requiere solo un archivo nuevo y una entrada en el registro.
  - Se mantiene la retrocompatibilidad: las conversaciones vacías o de formato desconocido sin fallback caen en el comportamiento por defecto o error explícito, sin silenciar fallos.
- **Negativas / Riesgos:** 
  - Forzar un parser incorrecto produce una salida vacía o con roles nulos (mitigado por el warning).
  - Existen dos registros de "proveedores" en el proyecto con propósitos distintos: el de la extensión (mapeo hostname → nombre visible) y el del Core (estructura JSON → parser). Deben mantenerse coherentes conceptualmente, aunque vivan en capas distintas.
- **Deuda técnica elegida:** El `normalizer.js` sigue importando el sanitizer de ChatGPT directamente. Se decidió no refactorizarlo aún porque el sanitizer actual actúa como *no-op* sobre el texto plano de Joi (ver E-063). Este comportamiento se blindó con tests de caracterización.

---
