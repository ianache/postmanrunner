---
type: SOL
ideation_stage: portfolio
id: PSR-SOL-003
title: "Portafolio divergente — Postman Runner"
description: "Ocho alternativas conceptuales para ejecución selectiva de pruebas API."
version: "0.1.0"
status: draft
owner: team:engineering
classification: public
tags: [ideation, innovation, api-testing]
product: PSR
pack: solution-ideation
skill: creative-concept-explorer
generated:
  by: creative-concept-explorer/0.4.0
  at: "2026-12-17T12:37:00Z"
sources:
  - id: problem
    resource: /design/ideation/postmanrunner-ideation-001/problem-framing.md
  - id: opportunity
    resource: /design/ideation/postmanrunner-ideation-001/opportunity-map.md
  - id: decision
    resource: /docs/ideation/G2-HUMAN-DECISION.md
related: []
---
# Portafolio divergente

## Contexto y procedencia
Run postmanrunner-ideation-001, greenfield. G2 aprobado; PF-01–07 y M01–07 confirmados como objetivos preliminares. Propuestas originales de este ejercicio, sin afirmar novedad mundial ni resultados experimentales.

## Técnicas aplicadas
How Might We: separar selección y ciclo de ejecución (C02/C06). SCAMPER: extender en lugar de sustituir Newman (C01). Analogías: compiladores, drivers y pipelines (C03/C05/C07). Inversión: caso como unidad primaria en lugar de colección (C04). Combinatoria: integrar plan, runtime y proveedores (C08). Incluye opción incremental, disruptiva y de bajo costo relativo.

## Conceptos
### C01 — Newman Extended
- Técnica: Incremental / SCAMPER
- Propuesta y valor: Wrapper filtra y prepara entradas para Newman; conserva CLI y reportes.
- Trazabilidad: PF-01,02,06,07
- Dependencias: Newman y adaptador de datos
- Riesgos: Límites de hooks y aislamiento; secretos podrían llegar a artefactos
- Contraargumento: Menor cambio no garantiza semántica de dependencias

### C02 — Runtime Native
- Técnica: How Might We
- Propuesta y valor: Control directo del ciclo de ejecución mediante Postman Runtime y SDK.
- Trazabilidad: PF-01,02,04,05,07
- Dependencias: Runtime, SDK y pruebas de paridad
- Riesgos: Acoplamiento a API y mantenimiento
- Contraargumento: Control adicional exige reconstruir reportes

### C03 — Collection Compiler
- Técnica: Analogía compiladores
- Propuesta y valor: Transforma colección y manifiesto en plan ejecutable con cierre de dependencias.
- Trazabilidad: PF-01,02,06
- Dependencias: AST de colección y motor existente
- Riesgos: Scripts dinámicos dificultan inferencia; no persistir secretos
- Contraargumento: Compilación puede alterar semántica

### C04 — Declarative Test Engine
- Técnica: Inversión de supuestos / disruptiva
- Propuesta y valor: DSL de casos y datos independiente de colección; requests como referencias reutilizables.
- Trazabilidad: PF-02,03,04,06
- Dependencias: Intérprete y contrato de referencias
- Riesgos: Migración y nueva curva de aprendizaje
- Contraargumento: Puede duplicar capacidades de frameworks maduros

### C05 — Plugin-Based Runner
- Técnica: Analogía drivers
- Propuesta y valor: Contratos de adaptadores para datos, secretos, ejecución y reportes.
- Trazabilidad: PF-03,05,06,07
- Dependencias: API de plugins y aislamiento
- Riesgos: Superficie de ataque y compatibilidad de versiones
- Contraargumento: Abstracción temprana puede elevar coste

### C06 — Test Case Orchestrator
- Técnica: How Might We
- Propuesta y valor: Planifica DAG de casos, setup, teardown y datapool por caso.
- Trazabilidad: PF-01,03,04,07
- Dependencias: Scheduler y contrato de estado
- Riesgos: Dependencias cíclicas y contaminación entre casos
- Contraargumento: DAG puede ser excesivo para casos simples

### C07 — Pipeline Execution Engine
- Técnica: Analogía CI/CD / bajo costo
- Propuesta y valor: Jobs y scripts existentes componen selección, datos y ejecución Newman; sin motor propio inicialmente.
- Trazabilidad: PF-01,03,06,07
- Dependencias: CI y utilidades pequeñas
- Riesgos: Portabilidad limitada; aislamiento y secretos dependen del CI
- Contraargumento: Fragmentación puede trasladarse a YAML

### C08 — Hybrid Selective Runner
- Técnica: Combinatoria
- Propuesta y valor: Plan declarativo, runtime compatible y proveedores de datos y secretos separados.
- Trazabilidad: PF-01,02,03,04,05,06,07
- Dependencias: Runtime, contratos y planificador
- Riesgos: Complejidad de integración y alcance MVP
- Contraargumento: Combinar todo no demuestra superioridad

## Comparación cualitativa
C01/C07 minimizan inversión inicial; C02 prioriza control del runtime; C03 prioriza transformación verificable; C04 cambia la unidad de autoría; C05 prioriza extensibilidad; C06 prioriza ciclo de vida del caso; C08 combina capas. Son hipótesis comparativas, no puntuaciones verificadas. C05/C06 pueden complementar otros conceptos, pero aquí se evalúan como foco principal de diseño. No se descarta ni selecciona ninguna alternativa.

## Escenarios transversales y restricciones
S1: etiquetas heredadas, expresión booleana y dependencias explícitas. S2: CSV, Excel, JSON, YAML y SQL; snapshot, secuencial y aleatorio con semilla. S3: referencia Vault KV v2 con contexto interpolado DEV/QA/PRE; resolver en memoria, mínimo privilegio, TLS y redacción de reportes. S4: setup/teardown, fallos y correlación JSON/JUnit/Allure. Cada concepto deberá demostrar estos escenarios o declarar brechas; no se presume cobertura completa. Evitar datos personales reales, secretos persistidos y scripts no confiables; considerar ergonomía CLI, operación y costes. Sin editor visual ni sustitución de k6.

## Handoff
G4 comparará con pesos candidatos: compatibilidad 25%, seguridad 20%, flexibilidad 20%, extensibilidad 15%, reproducibilidad 10%, CI/CD 10%. Pesos no aprobados; evaluar sensibilidad y usar seguridad como restricción no compensable. G5 medirá M01–07 sobre corpus acordado. No hay PoC, entrevistas ni benchmark. G3 requiere revisión humana del portafolio, no selección de arquitectura.
