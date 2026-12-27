# Documentation Workflow

## Filosofía de trabajo

Este workflow no busca acumular documentos por costumbre.

Busca mantener la documentación alineada con el estado real del proyecto sin perder coherencia entre archivos.

La prioridad no es escribir más texto, sino conservar una memoria útil del sistema.

Cada iteración debe dejar la documentación más clara, más precisa y más consistente que la anterior.

---

# Principios

## La documentación forma parte del desarrollo

La documentación no se escribe al final como un trámite separado.

Evoluciona junto con el código y acompaña cada cambio importante del proyecto.

Una decisión no documentada termina perdiéndose.

Una arquitectura no documentada termina siendo reinterpretada.

La documentación funciona como memoria externa del proyecto.

---

## Un documento por vez

La actualización documental se hace de manera secuencial.

No se modifican varios documentos al mismo tiempo si no es necesario.

Cada archivo se revisa, se corrige y se cierra antes de pasar al siguiente.

Esto evita que una corrección en un documento introduzca inconsistencias en otro.

---

## Cambiar solo lo afectado

No se reescribe un documento completo cuando solo cambió una parte.

Se modifican únicamente las secciones afectadas por la iteración actual.

El resto del documento conserva su forma original.

Ese criterio mantiene la continuidad histórica de la documentación y evita reescrituras innecesarias.

---

## Respetar el estilo existente

Cada documento tiene su propio tono, nivel de detalle y estructura.

La actualización no debe imponer un estilo nuevo sobre un documento que ya funciona.

La corrección debe sonar como si siempre hubiera pertenecido ahí.

La forma también es parte de la consistencia del proyecto.

---

## Documentar el estado resultante

La documentación describe cómo quedó el sistema, no el recorrido emocional o técnico que llevó hasta ahí.

No se escribe para contar la pelea con la implementación.

Se escribe para dejar claro qué quedó validado, qué cambió y qué responsabilidad tiene cada módulo.

La historia del proceso queda en la conversación, en los commits y en el Laboratory.

El documento técnico conserva el resultado.

---

# Ciclo de actualización documental

Cada iteración suele seguir este orden:

```text
Código

↓

Tests

↓

Documentación afectada

↓

Commit(s)

↓

Siguiente iteración
```

No siempre todos los pasos ocupan el mismo tiempo.

En iteraciones grandes, la documentación puede requerir varias pasadas antes de quedar alineada con el código.

En iteraciones pequeñas, una sola actualización puede alcanzar.

Lo importante es que la documentación se cierre junto con la iteración que describe.

---

# Cómo se decide qué documento actualizar

Cada documento responde una pregunta distinta.

La regla general es simple: se actualiza únicamente el archivo cuya responsabilidad cambió.

## ARCHITECTURE

Responde:

> ¿Cómo está estructurado el sistema?

Se actualiza cuando cambia la organización de módulos, responsabilidades o capas.

---

## DATA_FLOW

Responde:

> ¿Cómo circulan los datos por el sistema?

Se actualiza cuando cambia el recorrido conceptual de la información.

---

## INTEGRATION

Responde:

> ¿Cómo interactúan las interfaces con el Core?

Se actualiza cuando cambia el contrato entre entradas, procesamiento y salidas.

---

## ROADMAP

Responde:

> ¿Dónde estamos y qué sigue?

Se actualiza cuando cambian los hitos, el estado del proyecto o el siguiente objetivo.

---

## LABORATORY

Responde:

> ¿Qué descubrimos durante el desarrollo?

Se actualiza cuando un experimento confirma o refuta una hipótesis importante.

---

## DECISIONS

Responde:

> ¿Por qué elegimos esta solución y no otra?

Se actualiza cuando una decisión arquitectónica cambia o se consolida una nueva.

---

## CHANGELOG

Responde:

> ¿Qué cambió en esta versión?

Se actualiza al cierre de una versión o release.

No se usa para acompañar cada pequeño cambio interno durante la iteración.

---

# Método de actualización

## 1. Revisar el documento completo

Antes de tocar un archivo hay que leerlo entero.

No solo la sección que parece afectada.

Un cambio local puede alterar una definición anterior, una lista de responsabilidades o una referencia interna.

La lectura completa evita contradicciones.

---

## 2. Identificar el alcance real del cambio

No todo cambio técnico exige tocar toda la documentación.

Primero se determina qué responsabilidad cambió realmente.

Después se identifica qué documentos describen esa responsabilidad.

Si un cambio solo afecta al contrato de un módulo, no hace falta reescribir toda la arquitectura.

Si un cambio modifica el flujo de datos, sí hace falta revisar más de un documento.

---

## 3. Corregir solo lo necesario

Una vez identificado el alcance, se actualizan únicamente las secciones afectadas.

No se agregan explicaciones de más.

No se aprovecha la corrección para reescribir otras partes “ya que estamos”.

La documentación debe conservar su foco.

---


## 4. Verificar coherencia cruzada

Después de modificar un documento, se revisa si contradice a otro.

Por ejemplo:

* Architecture debe coincidir con Data Flow.
* Data Flow debe coincidir con Integration.
* Roadmap debe coincidir con el estado real del código.
* Laboratory debe reflejar descubrimientos ya confirmados.
* Decisions debe registrar cambios arquitectónicos reales.

La coherencia entre documentos vale más que la perfección aislada de uno solo.

---

## 5. Verificar el diff antes de commitear

Después de modificar un documento, se ejecuta `git diff` sobre el archivo para confirmar que el cambio es exactamente el esperado.

El diff es la red de seguridad de la transcripción. Permite detectar:

* typos introducidos al copiar y pegar;
* líneas perdidas o duplicadas;
* inserciones en la ubicación equivocada;
* ruido (cambios accidentales que no corresponden a la iteración).

Si el diff no está limpio, se corrige antes de commitear. Un diff limpio confirma que el documento quedó como se esperaba, sin necesidad de releerlo entero.

---

## 6. Cerrar el documento antes de seguir

Un documento se considera cerrado cuando:

* describe correctamente el estado actual;
* no contradice a otros documentos;
* mantiene el estilo del archivo original;
* no contiene restos visibles del diseño anterior;
* quedó alineado con el código o con la decisión documentada.

Solo entonces se pasa al siguiente documento.

---

# Orden habitual de trabajo documental

Cuando un sprint modifica arquitectura o comportamiento importante, el orden habitual de actualización suele ser:

```text
ARCHITECTURE

↓

DATA_FLOW

↓

INTEGRATION

↓

ROADMAP

↓

LABORATORY

↓

DECISIONS

↓

CHANGELOG
```

No siempre se modifican todos.

El orden existe para mantener prioridad y evitar que un documento secundario arrastre una interpretación equivocada sobre el proyecto.

---

# Laboratory

El Laboratory registra conocimiento descubierto durante el desarrollo.

No documenta únicamente cambios de código.

Documenta también:

* hipótesis;
* experimentos;
* validaciones;
* refutaciones;
* descubrimientos permanentes.

Cada entrada idealmente conserva:

* objetivo;
* resultado;
* observaciones;
* conclusión.

El Laboratory sirve como puente entre la conversación de desarrollo y la documentación final.

---

# Roadmap

El Roadmap representa el estado actual del proyecto.

No intenta contar la historia completa.

Su función es responder:

* dónde estamos;
* qué quedó listo;
* qué falta;
* cuál es el siguiente objetivo.

Si cambia la arquitectura, el Roadmap debe reflejarlo.

Si un hito queda completado, debe marcarse como tal.

Si una tarea deja de tener sentido, debe retirarse o reemplazarse.

---

# Decisions

Los ADR registran decisiones arquitectónicas consolidadas.

No se usan para explicar implementaciones menores.

Se usan cuando el proyecto adopta una forma nueva de resolver un problema estructural.

Un ADR debe responder:

* cuál era el problema;
* qué opciones había;
* cuál se eligió;
* por qué;
* qué consecuencia deja en el sistema.

Cuando una decisión nueva cambia la manera en que se entiende el proyecto, el ADR debe quedar escrito en la misma iteración.

---

# Changelog

El Changelog registra la evolución de la versión.

No es un documento de trabajo.

Se actualiza al cierre de una versión o release.

Su objetivo es describir qué cambió en una publicación estable, no seguir cada movimiento interno de la iteración.

Por eso se deja para el final.

---

# Reglas prácticas

## No reescribir por reflejo

Si un documento ya describe bien el estado actual, no se toca.

La corrección innecesaria también introduce ruido.

---

## No mezclar responsabilidades

Si un cambio corresponde a Architecture, no se fuerza en Roadmap.

Si un cambio corresponde a Laboratory, no se disfraza como ADR.

Cada documento tiene un propósito distinto.

---

## No duplicar contenido

Cuando una idea ya está bien expresada en un documento, los demás solo la referencian en el nivel que les corresponde.

La repetición innecesaria hace que la documentación diverja más rápido.

---

## No adelantar documentación futura

No se documenta como hecho algo que todavía no fue implementado o validado.

La documentación debe reflejar el estado real del proyecto, no la expectativa.

---

## No perder el contexto del sprint

Si un cambio afecta a varias piezas, primero se termina la revisión de las piezas actuales y después se pasa al siguiente bloque.

No se salta entre documentos sin cerrar una línea de actualización.

---

# Cierre de una iteración documental

Una iteración documental queda cerrada cuando:

* el código correspondiente fue validado;
* los documentos afectados fueron corregidos;
* el Laboratory registra los descubrimientos relevantes;
* el Roadmap refleja el estado actual;
* el ADR fue agregado si correspondía;
* el Changelog quedó reservado para el cierre de la versión;
* no quedaron restos evidentes de la arquitectura anterior.

En ese punto la documentación deja de estar “en ajuste” y pasa a describir el proyecto con precisión.

---

# Criterio principal

La documentación debe ayudar a entender el sistema sin obligar a reconstruirlo desde cero.

Si una persona abre los documentos después de un tiempo, debería poder responder:

* qué hace el proyecto;
* cómo está dividido;
* por qué está dividido así;
* qué cambió en la última iteración;
* qué falta por hacer.

Si eso se cumple, la documentación está funcionando.

Si no se cumple, todavía falta una pasada más.

---

# Resumen

```text
Entender

↓

Actualizar solo lo afectado

↓

Mantener coherencia entre documentos

↓

Registrar descubrimientos y decisiones

↓

Cerrar la iteración

↓

Seguir con el siguiente documento
```

La documentación no persigue al código.

Camina a su lado.
