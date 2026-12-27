# Mini Sprint Method

## Flujo de trabajo personal para proyectos de desarrollo

> Documento vivo.
>
> No describe un proyecto en particular, sino una metodología de trabajo refinada durante el desarrollo de **Chat Exporter**.

---

# Filosofía

El objetivo no es escribir código rápido.

El objetivo es construir un sistema que pueda seguir evolucionando sin depender de la memoria.

Cada decisión importante debe quedar registrada.

Cada módulo debe poder probarse de forma independiente.

Cada iteración debe dejar el proyecto en un estado estable.

---

# Principios

## KISS

Resolver el problema más simple posible.

Evitar agregar abstracciones antes de necesitarlas.

---

## DRY

Una única fuente de verdad para cada responsabilidad.

Si una decisión empieza a repetirse, probablemente deba convertirse en una función, módulo o configuración.

---

## Desacoplamiento

Cada módulo debe tener una única responsabilidad.

Las dependencias entre módulos deben ser mínimas.

Siempre que sea posible:

```
Datos
↓

Transformación

↓

Representación
```

Nunca mezclar responsabilidades.

---

## Documentación como parte del desarrollo

La documentación no es una tarea posterior.

Es una etapa del pipeline.

Cuando termina una iteración también termina su documentación.

---

# Ciclo de una iteración

Cada funcionalidad sigue el mismo orden.

```
Análisis

↓

Implementación

↓

Pruebas

↓

Documentación

↓

Actualización web (si afecta changelog / roadmap / textos del sitio)

↓

Versionado
```

Nunca invertir ese orden.

---

# Flujo de trabajo

## 1. Analizar

Antes de escribir código responder:

* ¿Cuál es exactamente el problema?
* ¿Existe una forma más simple?
* ¿Puede resolverse reutilizando algo existente?
* ¿Qué responsabilidad debería tener este módulo?

---

## 2. Implementar

Crear la solución mínima que funcione.

No optimizar.

No generalizar.

Resolver únicamente el problema actual.

---

## 3. Refactorizar

Cuando la solución funciona:

* eliminar duplicación;
* simplificar nombres;
* separar responsabilidades;
* mejorar legibilidad.

Nunca refactorizar antes de validar el comportamiento.

---

## 4. Testing

Crear una batería específica para el módulo.

Siempre que sea posible:

* funciones puras;
* fixtures;
* casos declarativos;
* un único runner.

Los tests deben ser independientes del resto del pipeline.

---

## 5. Documentación

Actualizar únicamente los documentos afectados. Si el cambio afecta la web (changelog, roadmap, textos), actualizar
también las páginas correspondientes antes de subir la versión.

### CHANGELOG

Qué cambió.

---

### LABORATORY

Qué se descubrió.

Qué hipótesis quedaron confirmadas.

Qué experimentos se realizaron.

---

### ROADMAP

Estado del proyecto.

Qué falta.

Próximos pasos.

---

### ADR

Solo cuando cambia una decisión arquitectónica.

No utilizar ADR para documentar implementación.

---

### ARCHITECTURE

Actualizar únicamente cuando cambia la estructura del sistema.

---

## 6. Commit

Separar implementación y documentación.

Generalmente:

```
feat/refactor/test

↓

docs

↓

chore (versión)
```

Cada commit debe representar una única idea.

---

# Forma de resolver problemas

El desarrollo comienza entendiendo el problema, no escribiendo código.

La implementación suele surgir después de construir un modelo mental suficientemente claro.

Es frecuente:

* experimentar;
* validar hipótesis;
* refutar ideas;
* volver atrás.

Retroceder no se considera una pérdida de tiempo.

Forma parte del proceso de descubrimiento.

---

# Uso de hipótesis

Cada problema comienza como una hipótesis.

Ejemplo:

```
Creo que...

↓

Experimento

↓

Confirmada

o

Refutada
```

Las hipótesis importantes quedan registradas en el Laboratory.

---

# Preferencia por sistemas declarativos

Cuando aparecen listas de reglas, configuraciones o casos repetitivos, se prefiere reemplazar lógica por datos.

Ejemplos:

* cliActions
* validatorMessages
* casos de tests
* formatos de fecha

La información debe vivir en estructuras de datos antes que en condicionales.

---

# Testing

Los tests siguen la misma filosofía.

Separar:

```
Casos

+

Runner
```

Ejemplo:

```
cases/

formatter-cases.js

markdown-cases.js

loader-cases.js

...
```

El runner únicamente ejecuta los casos.

---

# Documentación incremental

Nunca reescribir documentación completa.

Solo actualizar la parte afectada.

Cada iteración modifica únicamente lo necesario.

---

# Qué constituye un sprint

Un sprint termina cuando:

* la funcionalidad funciona;
* los tests pasan;
* la documentación quedó actualizada;
* el roadmap refleja el nuevo estado;
* existe un commit limpio.

Recién entonces comienza el siguiente.

---

# Criterios para cerrar una iteración

Antes de pasar al siguiente módulo verificar:

* funciona;
* está probado;
* está documentado;
* el código quedó más simple que antes;
* no quedaron decisiones importantes únicamente en la memoria.

---

# Regla más importante

No confiar en la memoria.

Confiar en el sistema.

La memoria humana es temporal.

La documentación, los tests y el historial de commits forman una memoria externa mucho más confiable.

El objetivo final no es recordar cómo funciona el proyecto.

Es que el proyecto pueda explicarse a sí mismo.

---

## Regla para asistentes de IA

Si no estás seguro de la versión actual de un archivo, no la supongas.

Pedila antes de responder.

El historial de commits, el tree y los archivos frescos son la única fuente de verdad.


---

# RESUMEN  DE LOGICA DE DESARROLLO

comprender → abstraer → sistematizar

---
