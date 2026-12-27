# Development Workflow

## Filosofía de trabajo

Este workflow no busca escribir código lo más rápido posible.

Busca construir software que pueda seguir creciendo sin perder coherencia.

La prioridad no es terminar una funcionalidad, sino comprender el problema que esa funcionalidad intenta resolver.

Cada iteración intenta dejar al proyecto en un estado más claro que el anterior.

---

# Principios

## KISS como punto de partida

Toda solución comienza siendo lo más simple posible.

La complejidad sólo se incorpora cuando el problema la justifica.

---

## DRY pragmático

No se elimina duplicación porque "queda feo".

Se elimina cuando la duplicación comienza a dificultar la evolución del sistema.

---

## Arquitectura antes que velocidad

Es preferible dedicar más tiempo a una arquitectura clara que ahorrar tiempo escribiendo código difícil de mantener.

El costo inicial suele recuperarse rápidamente durante las siguientes iteraciones.

---

## La documentación es parte del desarrollo

La documentación no se escribe al finalizar.

Evoluciona junto con el código.

Una decisión no documentada termina perdiéndose.

La documentación funciona como memoria para el futuro.

---

# Cómo nace una funcionalidad

El desarrollo comienza intentando comprender el problema.

Nunca se empieza implementando la solución completa.

La estrategia consiste en identificar primero cuál es el contrato estable del sistema y construir alrededor de él.

Por ejemplo:

```text
Problema final

↓

Comprender el dominio

↓

Identificar el contrato estable

↓

Resolver únicamente ese contrato

↓

Validarlo

↓

Construir el siguiente nivel
```

La solución completa aparece como consecuencia de resolver correctamente cada contrato antes de incorporar nuevas responsabilidades.

Este enfoque permite que cada iteración reutilice la base construida por la anterior y reduzca el impacto de futuros cambios.

---

# Ciclo de una iteración

Cada iteración suele seguir este orden.

```text
Comprender

↓

Investigar

↓

Experimentar

↓

Documentar descubrimientos

↓

Diseñar

↓

Implementar

↓

Refactorizar

↓

Actualizar documentación

↓

Actualizar web (si el cambio afecta changelog, roadmap o textos)

↓

Testear

↓

Versionar

↓

Comenzar la siguiente iteración
```

No siempre todos los pasos tienen el mismo tamaño.

En investigaciones complejas pueden existir varias iteraciones de experimentación antes de escribir una sola línea de código estable.

La documentación acompaña todo el proceso y evoluciona junto con el conocimiento adquirido.

---

# Refactor

Un refactor nunca ocurre únicamente por estética.

Siempre existe un disparador.

Por ejemplo:

* apareció duplicación;
* apareció una segunda implementación;
* apareció una responsabilidad mezclada;
* apareció una abstracción mejor;
* apareció un nuevo problema que evidencia una mala estructura.

Si el refactor no mejora algo concreto, probablemente no vale la pena hacerlo.

---

# Testing

Las pruebas aparecen cuando el módulo ya es comprendido.

No se utiliza TDD como regla general.

El flujo habitual es:

```
Entender

↓

Resolver

↓

Estabilizar

↓

Blindar mediante tests
```

Los tests protegen conocimiento adquirido.

No sirven únicamente para detectar errores.

Sirven para impedir que ese conocimiento se pierda durante futuras modificaciones.

---

# Organización de los tests

Cada módulo posee su propia batería.

Los casos de prueba viven separados de la lógica del test.

Ejemplo:

```
test/

    formatter.test.js

    cases/

        formatter-cases.js
```

Esto permite:

* agregar nuevos casos sin modificar el ejecutor;
* mantener los tests declarativos;
* reutilizar fixtures;
* reducir duplicación.

---

# Commits

Un commit representa una idea.

Nunca representa una cantidad de archivos.

Por ejemplo:

Correcto:

```
feat: agregar modo compacto
```

Incorrecto:

```
actualizar varios archivos
```

Si una única idea modifica diez archivos, continúa siendo un único commit.

Por el contrario, dividir artificialmente una idea en varios commits sólo agrega ruido.

---

# Microcommits

Se favorecen los microcommits.

Pero únicamente cuando representan unidades conceptuales independientes.

No se realizan microcommits porque sí.

Por ejemplo, la documentación suele modificar varios archivos (`CHANGELOG`, `ROADMAP`, `LABORATORY`) dentro del mismo commit porque todos describen exactamente la misma evolución.

---

# Git como documentación

El historial de commits debe poder leerse como la historia del proyecto.

Idealmente, alguien debería poder comprender cómo evolucionó el software únicamente leyendo:

```
git log
```

Cada commit agrega un capítulo.

Nunca un parche sin contexto.

---

# Versionado

Cada versión representa un estado estable.

Una versión suele cerrarse cuando:

* la funcionalidad quedó completa;
* la documentación fue actualizada;
* la web fue actualizada si el cambio impactaba en changelog, roadmap o textos del sitio.
* los tests fueron incorporados;
* el roadmap refleja el nuevo estado.

Recién entonces comienza la siguiente versión.

---

# Estrategia de versionado

Se utiliza versionado semántico con un enfoque incremental durante el desarrollo.

```text
Mayor.Menor.Parche
```

## Mayor

Representa cambios incompatibles o una nueva etapa importante del proyecto.

## Menor

Representa una funcionalidad nueva que modifica el comportamiento visible del sistema.

## Parche

Representa iteraciones internas sobre una funcionalidad en desarrollo.

Incluye, por ejemplo:

- estabilización;
- refactors;
- mejoras internas;
- documentación;
- correcciones.

Una funcionalidad puede evolucionar mediante múltiples versiones de parche antes de considerarse finalizada.

---

# Documentación

La documentación se divide por responsabilidad.

Por ejemplo:

```
Architecture

↓

ADR

↓

Laboratory

↓

Roadmap

↓

Changelog
```

Cada documento responde preguntas diferentes.

No deben duplicar información.

---

# Laboratory

El Laboratory registra conocimiento descubierto.

No registra únicamente cambios.

Cada experimento deja:

* objetivo;
* resultado;
* observaciones;
* conclusión.

Con el tiempo termina explicando por qué el proyecto terminó siendo como es.

---

# Roadmap

El Roadmap describe el estado actual.

No intenta contar historia.

Su función es responder:

```
¿Dónde estamos?

¿Qué falta?

¿Qué sigue?
```

---

# Changelog

El Changelog registra la evolución versión por versión.

Explica qué cambió.

No explica por qué.

---

# ADR

Los ADR registran decisiones arquitectónicas.

Explican por qué se eligió una solución y no otra.

---

# Resolver problemas

El objetivo nunca es construir inmediatamente el producto final.

Siempre se intenta identificar primero cuál es la abstracción estable sobre la que podrá construirse el resto del sistema.

Por ejemplo:

No se desarrolló primero la extensión de Chrome.

Antes fue necesario resolver el motor capaz de transformar una conversación exportada en un modelo interno consistente.

Más adelante, ese mismo motor permitió incorporar una nueva interfaz sin modificar el pipeline existente.

Cada etapa construye una base reutilizable para la siguiente.

Resolver correctamente una abstracción suele simplificar varios problemas futuros al mismo tiempo.

---

# Escalabilidad

Cada módulo intenta tener una única responsabilidad.

Cuando un módulo crece demasiado, se divide.

Cuando dos módulos comienzan a compartir comportamiento, se abstrae.

Cuando una responsabilidad evoluciona con mayor frecuencia que las demás, se convierte en una interfaz independiente.

El objetivo no es evitar cambios.

El objetivo es que los cambios futuros tengan el menor impacto posible y permanezcan localizados.

La arquitectura debe permitir incorporar nuevas interfaces, nuevos formatos de salida o nuevos proveedores reutilizando el mismo núcleo de procesamiento.

---

# Contratos

Los módulos no dependen entre sí por implementación.

Dependen de contratos de datos claramente definidos.

El pipeline actual puede representarse como una secuencia de transformaciones:

```text
Conversation

↓

Message[]

↓

NormalizedMessage[]

↓

Markdown

↓

Archivo
```

Cada módulo conoce únicamente el contrato que recibe y el contrato que produce.

Mientras esos contratos permanezcan estables, las implementaciones pueden cambiar sin afectar al resto del sistema.

Este enfoque permite reutilizar el Core desde distintas interfaces (CLI, extensión, API, etc.) y generar múltiples formatos de salida sin modificar el pipeline principal.

---

# Relación entre planificación e intuición

La planificación existe.

Pero funciona como una hoja de ruta.

No como una obligación.

Durante la implementación es normal descubrir mejores soluciones.

El diseño puede modificarse si aparece una alternativa más coherente.

La arquitectura guía.

No encadena.

---

# El criterio principal

No se busca la solución más sofisticada.

Ni siquiera necesariamente la más rápida.

Se busca aquella que permita comprender mejor el problema y dejar una base más sólida para la siguiente iteración.

Cada mejora debería aumentar la claridad del sistema.

Cuando una implementación hace que el proyecto resulte más fácil de explicar, normalmente también resulta más fácil de mantener, extender y reutilizar.

La claridad no es solamente una consecuencia del diseño.

Es uno de los objetivos principales de la arquitectura.
