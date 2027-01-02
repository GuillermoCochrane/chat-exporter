# Chat Exporter Roadmap

## Objetivo

Convertir conversaciones exportadas desde plataformas de inteligencia artificial en documentos Markdown abiertos, legibles y reutilizables.

---

# Estado actual

## Versión

**1.5.4 (Development)**

## Estado general

### Núcleo

- [x] Pipeline desacoplado
- [x] Conversation Sources
- [x] Pipeline Profiles
- [x] Inspector
- [x] Selector de parsers por proveedor con sniffing estructural
- [x] Parser de Joi
- [x] Override `--provider` con warning por desajuste
- [x] Parser adaptado a conversaciones paginadas
- [x] Deduplicación por id en parser
- [x] Soporte de salida GenUI de ChatGPT (citas, Entity, AsyncImage, AsyncImageGroup, WritingBlock, DIL)
- [x] Sorter con failsafe por `parent_id`
- [x] Filter
- [x] Filtro por rol (user/assistant/all)
- [x] Normalizer
- [x] Formatter
- [x] Markdown Builder
- [x] Writer

### Interfaces

- [x] CLI
- [x] Chrome Extension con popup y opciones avanzadas
- [x] Captura de conversaciones existentes con paginación
- [x] Captura de conversaciones nuevas vía SSE
- [x] Confirmación real de descarga
- [x] Notificación de actualizaciones
- [x] Detección automática del proveedor por URL
- [x] Proveedor dinámico en encabezado del popup
- [x] Nombre de archivo descriptivo (título + proveedor)
- [x] Opción `--provider` (`-p`) para forzar parser específico
- [x] Web (GitHub Pages)
- [ ] REST API

### Testing

#### Automatizado

- [x] Formatter
- [x] Validator
- [x] Parser (ChatGPT)
- [x] Parser (Joi)
- [x] Selector de parsers
- [x] Caracterización del normalizer
- [x] Filter
- [x] Filter (filtro por rol)
- [x] Normalizer
- [x] Sorter
- [x] Markdown
- [x] Markdown (modo compacto)
- [x] JsonFileSource
- [x] Writer
- [x] Inspector
- [x] ChatGptContent

#### Manual

- [x] Casos generales
- [x] Modo inspect
- [x] Modo no-write
- [x] Validación de distribución
- [x] Conversación existente con paginación
- [x] Conversación nueva desde cero
- [x] Recarga + mensajes nuevos
- [x] Conversación larga con múltiples páginas

### Distribución

- [x] Metadata del proyecto
- [x] README
- [x] Configuración por defecto (`assets/input/conversation.json`)
- [x] Fixtures versionados
- [x] Repositorio ejecutable inmediatamente después de clonar
- [x] Materiales para publicación en Chrome Web Store
- [x] Extensión enviada a revisión en la Chrome Web Store

### Arquitectura

- [x] Core desacoplado de las interfaces
- [x] Pipeline basado en perfiles
- [x] Conversation Sources
- [x] Preparado para múltiples proveedores
- [x] OutputHandler inyectado
- [x] Contrato unificado de fuentes (reciben `config` completo)
- [x] ExtensionSource
- [x] Build de extensión con esbuild
- [x] Modularización de `inject` y `background`
- [x] Módulo declarativo de proveedores (`providers.js`)
- [x] Servicio de proveedor en background (`providerService.js`)
- [x] Helper de nombres de archivo (`filename.js`)
- [x] Captura de streams SSE sin acoplar al Core

### Extensión — UX

- [x] Popup con selector de formato (Markdown / JSON)
- [x] Modo compacto en popup
- [x] Filtro de roles en popup
- [x] Indicador de progreso y manejo de errores visual
- [x] Feedback de progreso durante la exportación
- [x] Timeout por inactividad
- [x] Deshabilitar controles durante la exportación
- [x] Confirmación real de descarga
- [x] Notificación de descarga finalizada
- [x] Aviso de actualización
- [x] Proveedor dinámico en encabezado
- [x] Nombre de archivo sugerido con título y proveedor
- [x] Sistema multi‑idioma (español / inglés) con toggle visual
- [x] Popup refactorizado en handlers modulares

### Web

- [x] Landing page
- [x] Páginas internas (Privacy, FAQ, CLI, Changelog, Sitemap)
- [x] Sistema multiidioma (español / inglés)
- [x] Meta tags SEO y redes sociales
- [x] Transiciones de vista

### Deuda técnica

- [x] Advertencia de recarga para mitigar captura incompleta.
- [x] Recuperar conversación desde la página al exportar para evitar dependencia del estado del Service Worker.
- [x] Captura de conversaciones nuevas vía SSE.
- [x] Captura de mensajes nuevos en conversaciones activas.
- [x] Captura de conversaciones nuevas desde cero.
- [x] Advertencia de recarga desactivada temporalmente para el flujo actual.
- [ ] Evaluar reactivación de advertencia para futuros proveedores.
- [ ] Explorar captura incremental más avanzada (investigación futura, no prioritaria).

---

# Pipeline

```mermaid
flowchart TD
    A[Interface] --> B[Pipeline Profile]
    B --> C[Pipeline Config]
    C --> D[runExporter]
    D --> E[Conversation Source]
    E --> F[Conversation]
    F --> G[runPipeline]
    G --> H[Inspector]
    H --> I[Parser Selector]
    I --> J[Parser]
    J --> K[Sorter]
    K --> L[Filter]
    L --> M[Normalizer]
    M --> N[Renderer]
    N --> O[Output]
```

---

## Próximo objetivo

### DeepSeek

- Investigar la estructura del JSON de DeepSeek para integrarlo como nuevo Conversation Source.

---

# Evoluciones previstas

Una vez estabilizado el núcleo del proyecto podrán incorporarse nuevas capacidades reutilizando el mismo pipeline.
Las funcionalidades listadas a continuación no forman parte del objetivo de la versión 1.5.0 y representan posibles líneas de evolución del proyecto.

## Nuevos exportadores

- HTML
- PDF
- Obsidian

## Nuevas plataformas

### Infraestructura

- [x] Detección automática del formato de conversación (sniffing estructural).
- [x] Selección dinámica del parser correspondiente (Parser Selector con override).

### Conversation Sources y Adapters previstos

- Gemini
- Claude
- DeepSeek
- Google AI Mode

## Nuevas interfaces

- API.
- Aplicación de escritorio.

## Mejores futuras

- Templates de Markdown.
- Configuración avanzada de exportación.
- Advertencia interactiva de sobrescritura en la CLI.
- Configuración persistente de usuario.
- Soporte para perfiles de exportación.
- Nuevos modos de formateo Markdown.
- Renderers desacoplados.
- Outputs desacoplados.

---
