---
type: SOL
ideation_stage: problem
id: PSR-SOL-002
title: "Problem framing — Postman Runner"
description: "Propuesta conceptual de reducción de fricciones en la ejecución de pruebas API."
version: "0.1.0"
status: draft
owner: team:engineering
classification: public
tags: [ideation, innovation, api-testing]
product: PSR
pack: solution-ideation
skill: problem-framing-researcher
generated:
  by: problem-framing-researcher/0.4.0
  at: "2026-12-17T12:24:00Z"
sources:
  - id: scope
    resource: /docs/ideation/G0-HUMAN-DECISION.md
  - id: approval
    resource: /docs/ideation/G1-HUMAN-DECISION.md
  - id: opportunities
    resource: /design/ideation/postmanrunner-ideation-001/opportunity-map.md
related: []
---
# Problem framing

## Contexto y justificación
Propuesta original derivada de G0 y G1. Los problemas son hipótesis de trabajo, no hallazgos de entrevistas. El objetivo es reducir esfuerzo y riesgo de ejecutar pruebas API reutilizables en CI/CD sin fijar todavía el motor de ejecución.

## Actores y segmentos
QA diseña y ejecuta casos; desarrolladores reproducen fallos; DevOps opera pipelines y contextos; seguridad gobierna secretos; liderazgo QA consume resultados; liderazgo de ingeniería decide adopción y presupuesto. Roles propuestos, no entrevistas realizadas.

## As-Is hipotético
Preparar colección y ambiente → seleccionar casos → preparar datos y credenciales → ejecutar → investigar fallos → consolidar reportes. Posibles fricciones: duplicación, selección manual, dependencia de datos y secretos, resultados dispersos. No se ha observado un pipeline real ni medido tiempos.

## Problemas y JTBD
| ID | Problema hipotético | Job-to-be-Done | Prioridad propuesta |
|---|---|---|---|
| PF-01 | Selección poco flexible | QA: ejecutar subconjuntos por intención sin duplicar colecciones | Alta |
| PF-02 | Duplicación de configuraciones | Dev: reutilizar casos existentes sin perder semántica | Alta |
| PF-03 | Datos heterogéneos difíciles de gestionar | QA: variar datos por caso sin modificar lógica | Alta |
| PF-04 | Fallos aleatorios difíciles de reproducir | Dev: repetir exactamente una secuencia fallida | Alta |
| PF-05 | Exposición potencial de secretos | Seguridad: entregar credenciales autorizadas sin persistirlas en reportes | Crítica |
| PF-06 | Cambio de ambiente costoso | DevOps: ejecutar el mismo caso en DEV, QA, PRE cambiando contexto | Alta |
| PF-07 | Resultados fragmentados | QA lead: correlacionar casos, iteraciones y resultados | Media |

## Pains y gains
QA: preparación repetitiva / reutilización; Dev: reproducción difícil / diagnóstico consistente; DevOps: configuración dispersa / ejecución portable; seguridad: riesgo de filtración / control y auditoría; liderazgo: métricas inconexas / trazabilidad. Todos son supuestos pendientes de contraste.

## Baseline y criterios de éxito
No hay baseline medida. Propuesta para G5, no requisitos aprobados:
- M01: reducción de duración >=30% frente a ejecución completa para un subconjunto representativo, manteniendo cobertura seleccionada.
- M02: 100% de casos seleccionados esperados, sin casos no seleccionados salvo dependencias declaradas.
- M03: mismo orden de datos en 10 repeticiones con igual semilla y snapshot.
- M04: cero secretos sintéticos detectados en logs y artefactos de las pruebas de fuga; no implica seguridad absoluta.
- M05: cero cambios a colección para alternar tres contextos configurados.
- M06: >=95% de casos de un corpus acordado conservan resultados respecto al runner de referencia; analizar cada divergencia.
- M07: 100% de resultados correlacionables por run, caso e iteración.
Medir baseline con corpus autorizado, runner y versiones fijadas, mismas condiciones, tiempos y denominadores registrados.

## Opciones y trade-offs
Mantener herramientas existentes y convenciones: menor coste inicial, posible duplicación. Extender runner existente: compatibilidad potencial, acoplamiento. Orquestar runtime: mayor control, coste de mantenimiento. Migrar a otro DSL: capacidades maduras, coste de migración. No se selecciona alternativa en G2.

## Propuesta de valor y restricciones
Separar intención de prueba, datos, contexto y credenciales de la ejecución; conservar reutilización y trazabilidad. Considerar CSV, Excel, JSON, YAML y SQL, Vault con interpolación, iteración secuencial y aleatoria. Excluir editor visual, reemplazo completo de Postman y pruebas de carga equivalentes a k6. Proteger secretos, restringir SQL y scripts, preservar compatibilidad y CI/CD.

## Evidencias, incertidumbres y handoff
G0 y G1 aprobados; T01 DONE. Faltan entrevistas, baseline, corpus y confirmación de prioridades y umbrales. Solicitar revisión humana de problemas y criterios antes de declarar G2 READY; G3 explorará alternativas sin asumir una selección. G5 comprobará hipótesis. No se declaran resultados experimentales.
