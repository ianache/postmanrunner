---
type: SOL
ideation_stage: experiment
id: PSR-SOL-005
title: "Plan experimental — Postman Runner"
description: "Protocolo de validación falsable del concepto C08."
version: "0.1.0"
status: draft
owner: team:engineering
classification: public
tags: [ideation, innovation, api-testing]
product: PSR
pack: solution-ideation
skill: innovation-experiment-designer
generated:
  by: innovation-experiment-designer/0.4.0
  at: "2026-12-17T13:00:00Z"
sources:
  - id: concept
    resource: /design/ideation/postmanrunner-ideation-001/solution-concepts.md
  - id: problem
    resource: /design/ideation/postmanrunner-ideation-001/problem-framing.md
  - id: decision
    resource: /docs/ideation/G4-HUMAN-DECISION.md
related: []
---
# Plan experimental
## Contexto
C08 seleccionado en G4. Greenfield. Este plan propone pruebas, no resultados. Baseline y corpus empresarial pendientes. Usar datos sintéticos y servicios locales aislados; fijar versiones, SHA, configuración, semilla, hardware y denominadores en cada ejecución.

## Matriz de incertidumbre
| Dimensión | Hipótesis | Riesgo | Experimento |
|---|---|---|---|
| Factibilidad | Runtime preserva semántica | Crítico | EXP-01 |
| Factibilidad | Secretos no se filtran | Crítico | EXP-06 |
| Factibilidad | Selección y datos deterministas | Alto | EXP-02/04/05/07 |
| Viabilidad | Ahorro supera coste de integración | Alto | EXP-03/09 |
| Deseabilidad | QA y DevOps prefieren flujo reutilizable | Alto | EXP-09 |
| Factibilidad | Reportes correlacionables | Medio | EXP-08 |

## Protocolos
Todos los experimentos tienen estado not-tested. Los tamaños son propuestas de exploración, no muestras representativas estadísticas.
| ID | Hipótesis y procedimiento | Muestra y umbral | Evidencia |
|---|---|---|---|
| EXP-01 P0 | Comparar Newman y Runtime candidato sobre servidor HTTP local; cubrir scripts, auth, variables, cookies, errores y control de flujo | 20 casos distintos para detectar divergencias; M06 >=95% paridad, investigar cada diferencia; ninguna divergencia crítica | resultados pareados y versiones |
| EXP-02 P1 | Construir árbol de folders y requests, evaluar filtros booleanos, herencia, dependencias, ciclos y exclusiones | 12 escenarios positivos/negativos; M02 100% selección esperada; ciclos y conflictos fallan explícitamente | planes y oracle independiente |
| EXP-03 P2 | Comparar ejecución completa y subconjunto representativo sobre misma colección, datos y servidor | 30 requests, subconjunto 10, 10 pares alternados tras warmup; M01 mediana reducción >=30%, cobertura seleccionada intacta | tiempos crudos y dispersión |
| EXP-04 P1 | Leer fixtures equivalentes CSV, XLSX, JSON, YAML y SQL read-only; normalizar tipos, nulos, errores y límites | 5 fuentes x 4 casos; equivalencia exacta de filas esperadas; errores explícitos | snapshots sintéticos y hashes |
| EXP-05 P1 | Ejecutar secuencial y aleatorio con algoritmo y semilla fijados; probar agotamiento | 10 filas, 10 repeticiones por estrategia; M03 10/10 secuencias iguales con misma semilla/snapshot; sin omisiones en shuffle | secuencias e IDs |
| EXP-06 P0 | Vault KV v2 local con credenciales sintéticas, permisos por ambiente; comprobar errores, logs, reportes, plan, stdout/stderr y exfiltración por scripts | 12 escenarios incluyendo acceso denegado, token expirado, secreto ausente, codificación y egress; M04 cero canarios detectados fuera del destino autorizado; fallo cerrado | informe redaccionado, nunca valores |
| EXP-07 P1 | Ejecutar mismo caso con env=dev,qa,pre; resolver vault:secret/${env}/microservicio1/client_secret; probar variable ausente e intento de escape de ruta | 3 ambientes y 3 casos negativos; M05 cero cambios a colección y ruta correcta, negativos rechazados | hashes y referencias no sensibles |
| EXP-08 P2 | Emitir eventos sanitizados y transformar JSON/JUnit/Allure; validar esquemas y correlación | 6 casos x 3 iteraciones incluyendo fallo y teardown; M07 100% correlación run/case/iteration y estados coherentes | reportes sintéticos |
| EXP-09 P2 | Comparar flujo actual y prototipo con QA, Dev y DevOps voluntarios; medir tiempo, errores y esfuerzo de mantenimiento | 2 participantes por rol como piloto cualitativo; propuesta >=4/6 prefieren prototipo y mediana de preparación menor; registrar horas de construcción y mantenimiento estimado | notas anonimizadas y mediciones |

## Ética, seguridad y ejecución
No usar secretos reales, PII ni endpoints de producción. Consentimiento para entrevistas; no publicar identidad. Vault dev solo en entorno aislado, nunca producción. SQL con permisos mínimos y consultas autorizadas. Restringir egress de scripts; si no es posible, marcar brecha crítica. Ejecutar P0 primero, luego P1, P2. Registrar resultados PASS/FAIL/INCONCLUSIVE con evidencia, fecha y SHA; no convertir ausencia de evidencia en PASS. Comparar C01 como fallback si C08 falla paridad o coste.

## Decision log
EXP-01 a EXP-09: not-tested; resultados vacíos. Persevere si P0 cumple y restantes alcanzan umbrales o riesgos explícitamente aceptados; pivot si paridad, seguridad o coste exigen reducir alcance o cambiar motor; stop si no existe mitigación viable de seguridad. No aprobar adopción productiva por una PoC. G5 requiere revisión humana; si se difiere ejecución, declarar brechas y mantener outcome CONDITIONAL hasta decisión de gobierno compatible con el core.
