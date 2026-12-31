# EXP-09 / B08 — Conciliación de evidencia de operador único

Alcance: comparación funcional del laboratorio sintético. No es una certificación de adopción ni un cambio de estado G5.

## Registros separados
- [PR #13](https://github.com/ianache/postmanrunner/pull/13), merge `bfbf046`: ejecución local reportada por el operador. Se revisaron los 11 reportes JSON originales.
- [PR #14](https://github.com/ianache/postmanrunner/pull/14): protocolo de operador único para equivalencia, reproducibilidad y procedencia de evidencia; tiempos descriptivos.
- [PR #15](https://github.com/ianache/postmanrunner/pull/15): corroboración automatizada separada (16 intentos, Node 24 y servidor existente). No se usa para inferir la versión, la hora ni las condiciones del entorno de la ejecución original.

| Escenario | HTTP Newman y C08 | Aserciones observadas en cada herramienta |
|---|---|---|
| Smoke normal, dev | 201, 200 | 4 pasan |
| Smoke con fallo esperado, dev | 400, 200 | 1 pasa, 3 fallan: registro devuelve 201, ambiente correcto, pelicula registrada |
| Smoke normal, qa | 201, 200 | 4 pasan |
| Regresión, dev | 404 | 1 pasa |

Los dos reportes C08 numerados del fallo y el archivo base tienen el mismo blob y carecen de marcas temporales. Demuestran que los resultados publicados coinciden, no permiten distinguir dos invocaciones locales por sí solos. No se atribuye al operador el registro automatizado posterior.

El adaptador, colección, servidor, script de preparación, los cuatro inputs y el lockfile no cambiaron entre `bfbf046` y `6c61f2d`. No se justifica repetir el laboratorio íntegro por el cambio de README. Si se exige evidencia adicional de una invocación concreta, recuperar primero la procedencia contemporánea y repetir solo esa observación si no puede recuperarse.

**Resultado:** equivalencia funcional observada en cuatro escenarios sintéticos; usabilidad por rol, preferencia y costo de adopción **no medidos**. La revisión P0 de EXP-06 y una eventual exigencia de CI sobre un SHA posterior permanecen separadas. No se propone READY ni se altera el gate.
