# Git Guidelines

## Objetivo

Este documento define la convención de commits utilizada por el proyecto.

No pretende explicar el funcionamiento de Git ni reemplazar las buenas prácticas generales, sino documentar cómo el historial de este repositorio comunica la evolución del software.

El objetivo es que el historial pueda leerse como una narración técnica del proyecto y no como una simple lista de archivos modificados.

---

## Filosofía

En este proyecto un commit representa una decisión, una funcionalidad o una mejora conceptual.

Cada commit constituye una unidad narrativa dentro de la evolución del proyecto.

El historial debe poder leerse como una secuencia de decisiones técnicas, donde cada commit explica un paso concreto de esa evolución.

Nunca representa una cantidad de archivos modificados.

Si una única idea requiere cambios en diez archivos, continúa siendo un único commit.

Por el contrario, dividir artificialmente una misma idea en múltiples commits sólo agrega ruido al historial.

El criterio principal es que cada commit pueda responder claramente la pregunta:

> ¿Qué cambió en el proyecto?

No:

> ¿Qué archivos fueron modificados?

---

## Estructura del mensaje

Los commits siguen el formato:

```text
tipo(scope): descripción
```

Ejemplos:

```text
feat(extension): capturar automáticamente la conversación completa

docs(core): definir el contrato de integración entre interfaces y el motor

refactor(test): actualizar rutas tras la reorganización del proyecto

build(package): completar la metadata del proyecto
```

Cuando el cambio afecta a todo el proyecto el *scope* puede omitirse.

Ejemplo:

```text
refactor: reorganizar la estructura del proyecto

docs: actualizar documentación para la Pre Release
```

---

## Tipos de commit

### feat

Incorpora una nueva capacidad al proyecto.

Ejemplos:

```text
feat(extension): interceptar el JSON completo de conversaciones

feat(cli): incorporar modo inspect a la CLI

feat(writer): implementar escritura de archivos Markdown
```

---

### fix

Corrige un comportamiento incorrecto sin modificar el diseño general.

Ejemplo:

```text
fix(normalizer): implementar failsafe para los mensajes
```

---

### refactor

Modifica la estructura interna del proyecto sin cambiar su comportamiento observable.

Ejemplos:

```text
refactor: reorganizar la estructura del proyecto

refactor(test): actualizar rutas tras la reorganización del proyecto
```

---

### docs

Actualiza o incorpora documentación.

La documentación acompaña la evolución del proyecto y forma parte del desarrollo.

Ejemplos:

```text
docs(extension): documentar la investigación y decisiones de diseño

docs(core): definir el contrato de integración entre interfaces y el motor
```

---

### test

Agrega o mejora pruebas automáticas o manuales.

Ejemplos:

```text
test: incorporar pruebas automatizadas para loader

test: utilizar fixtures versionados en validator.test
```

---

### build

Describe cambios relacionados con la construcción o distribución del proyecto.

Ejemplo:

```text
build(package): completar la metadata del proyecto
```

---

### chore

Registra tareas de mantenimiento que no modifican el comportamiento funcional del proyecto.

Ejemplos:

```text
chore: actualizar versión a 1.1.2

chore(development): separar la documentación reutilizable del proyecto
```

---

## Uso del scope

El *scope* identifica el área conceptual afectada.

No representa un archivo específico.

Algunos ejemplos utilizados en este proyecto son:

```text
(extension)

(core)

(cli)

(package)

(readme)

(test)

(development)
```

El objetivo es indicar rápidamente qué parte del sistema evolucionó sin necesidad de inspeccionar el diff.

---

## Cómo redactar un commit

El mensaje describe el resultado obtenido.

No describe las operaciones realizadas sobre los archivos.

Correcto:

```text
feat(extension): capturar automáticamente la conversación completa

docs(core): definir el contrato de integración entre interfaces y el motor
```

Incorrecto:

```text
agregar archivos

actualizar varios módulos

modificar loader.js
```

La descripción debe expresar la decisión o capacidad incorporada al proyecto.

---

## Un commit = una idea

La cantidad de archivos modificados nunca determina la cantidad de commits.

Una única idea puede requerir modificaciones en múltiples módulos, documentación, tests o configuraciones.

Mientras todos esos cambios formen parte de la misma decisión técnica, deben permanecer dentro del mismo commit.

Por el contrario, si durante el desarrollo aparecen dos decisiones independientes, deben convertirse en commits separados, aunque modifiquen un único archivo.

---

## Commits de documentación

La documentación sigue exactamente la misma filosofía que el código.

Un commit de documentación representa una única idea.

Aunque modifique varios documentos (`README`, `ROADMAP`, `CHANGELOG`, `LABORATORY`, etc.), continúa siendo un único commit si todos describen el mismo cambio conceptual.

Ejemplo:

```text
docs(extension): actualizar la documentación tras validar la captura automática
```

El commit documenta una validación técnica.

Los archivos modificados son únicamente la consecuencia de esa validación.

La documentación no sigue al código.

Evoluciona junto con él.

Por ese motivo, los commits de documentación poseen el mismo nivel conceptual que los commits funcionales y forman parte de la historia técnica del proyecto.

---

# Flujo habitual

No existe un flujo rígido.

Cada iteración evoluciona según las necesidades del proyecto.

Sin embargo, el historial suele mostrar un patrón similar:

```text
Investigación

↓

Diseño

↓

Implementación

↓

Documentación

↓

Estabilización

↓

Versionado
```
La implementación no siempre es el primer paso.

En muchas ocasiones primero se documenta una investigación, se valida una estrategia o se define una decisión arquitectónica antes de escribir una sola línea de código.

---

## Versionado

Las versiones representan estados estables del proyecto.

Una versión no marca el final del desarrollo.

Marca un punto de estabilidad desde el cual puede comenzar la siguiente iteración

No se actualizan por cantidad de commits.

Se actualizan cuando una iteración queda cerrada y documentada.

Habitualmente una nueva versión implica:

- funcionalidad completa;
- documentación actualizada;
- pruebas incorporadas cuando corresponde;
- roadmap sincronizado con el estado actual.

---

## El historial como documentación

El historial del repositorio forma parte de la documentación del proyecto.

Idealmente, un desarrollador debería poder comprender la evolución del software únicamente leyendo:

```text
git log
```

Cada commit representa un capítulo de esa historia.

Por ese motivo se evita utilizar mensajes ambiguos como:

```text
misc

updates

changes

fixes

wip
```

La consistencia del historial tiene más valor que seguir una convención estricta.

Si un mensaje describe correctamente la evolución conceptual del proyecto, cumple su objetivo aunque la modificación interna haya afectado numerosos archivos.

Todo commit debe expresar claramente qué cambió en el modelo del proyecto y por qué ese cambio merece formar parte de la historia del repositorio.

---

> El objetivo no es producir muchos commits.
> 
> El objetivo es que, dentro de varios meses, cualquier persona —incluido el propio autor— pueda reconstruir el razonamiento que llevó al estado actual del proyecto leyendo únicamente el historial de Git.