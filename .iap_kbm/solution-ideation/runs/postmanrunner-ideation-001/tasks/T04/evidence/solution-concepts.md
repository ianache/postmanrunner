---
type: SOL
ideation_stage: concept
id: PSR-SOL-004
title: "Síntesis conceptual — Postman Runner"
description: "Comparación y recomendación provisional de una solución híbrida para pruebas API."
version: "0.1.0"
status: draft
owner: team:engineering
classification: public
tags: [ideation, innovation, api-testing]
product: PSR
pack: solution-ideation
skill: solution-concept-architect
generated:
  by: solution-concept-architect/0.4.0
  at: "2026-12-17T12:43:00Z"
sources:
  - id: portfolio
    resource: /design/ideation/postmanrunner-ideation-001/concept-portfolio.md
  - id: problem
    resource: /design/ideation/postmanrunner-ideation-001/problem-framing.md
  - id: approval
    resource: /docs/ideation/G3-HUMAN-DECISION.md
  - id: scope
    resource: /docs/ideation/SOLUTION-IDEATION.md
related: []
---
# Síntesis conceptual
## Contexto
Greenfield, G3 aprobado. Propuesta original basada en PF-01–07 y ocho conceptos. No es ADR ni requisito aprobado.

## Evaluación multicriterio
Escala ordinal 1 desfavorable, 3 intermedio, 5 favorable; estimaciones de diseño, no mediciones. Pesos confirmados preliminarmente: compatibilidad 25, seguridad 20, flexibilidad 20, extensibilidad 15, reproducibilidad 10, CI/CD 10. Seguridad es restricción obligatoria: ningún concepto tiene conformidad demostrada; una fuga o incumplimiento crítico impide adopción independientemente del puntaje.
| Concepto | Compat | Seg | Flex | Ext | Reprod | CI | Total /5 |
|---|---:|---:|---:|---:|---:|---:|---:|
| C01 | 5 | 2 | 2 | 2 | 3 | 5 | 3.15 |
| C02 | 4 | 4 | 4 | 3 | 4 | 4 | 3.85 |
| C03 | 3 | 3 | 4 | 3 | 4 | 4 | 3.40 |
| C04 | 2 | 4 | 5 | 4 | 5 | 3 | 3.70 |
| C05 | 3 | 4 | 5 | 5 | 4 | 4 | 4.10 |
| C06 | 3 | 3 | 5 | 4 | 5 | 4 | 3.85 |
| C07 | 5 | 2 | 2 | 2 | 3 | 5 | 3.15 |
| C08 | 4 | 4 | 5 | 5 | 5 | 4 | 4.45 |
Justificación: C01/C07 reutilizan Newman pero ofrecen control limitado de secretos y datos; C02 controla runtime con acoplamiento; C03 transforma colecciones con riesgo de semántica; C04 DSL nuevo penaliza compatibilidad; C05 adaptadores favorecen extensión pero motor no definido; C06 DAG favorece aislamiento y reproducibilidad con complejidad; C08 combina C02/C03/C05/C06, gana flexibilidad a coste de integración. C08 no recibe 5 en seguridad o compatibilidad por falta de pruebas. C01/C07 empatan en esta rúbrica, aunque difieren en despliegue.
## Sensibilidad
Pesos alternativos en orden anterior: compatibilidad 40/20/15/10/5/10; seguridad 15/35/15/15/10/10; extensión 15/15/20/30/10/10.
| Concepto | Base | Compatibilidad | Seguridad | Extensión |
|---|---:|---:|---:|---:|
| C01 | 3.15 | 3.55 | 2.85 | 2.85 |
| C02 | 3.85 | 3.90 | 3.85 | 3.70 |
| C03 | 3.40 | 3.30 | 3.35 | 3.40 |
| C04 | 3.70 | 3.30 | 3.85 | 3.90 |
| C05 | 4.10 | 3.85 | 4.15 | 4.35 |
| C06 | 3.85 | 3.60 | 3.75 | 4.00 |
| C07 | 3.15 | 3.55 | 2.85 | 2.85 |
| C08 | 4.45 | 4.30 | 4.40 | 4.60 |
C08 lidera estos escenarios bajo las puntuaciones asumidas; no prueba robustez ante incertidumbre de puntuaciones ni coste. Si el runtime falla paridad, considerar C01 como fallback; si C08 pierde un punto en flexibilidad, extensión y reproducibilidad por complejidad, su base cae 0.45. Evaluar coste y esfuerzo en G5.
## Concept cards
C08 recomendado provisionalmente: QA reutiliza colecciones, Dev reproduce casos, DevOps cambia ambiente, seguridad controla secretos. Diferenciador potencial: plan independiente, proveedores y runtime compatible. C02 finalista: runtime directo con menor abstracción; C05 finalista: extensibilidad prioritaria con motor pendiente. C01 fallback incremental. C03 y C06 se incorporan como patrones, C04 se difiere por migración, C07 como baseline de bajo coste. Ninguna decisión humana de selección todavía.
## Arquitectura conceptual
CLI/CI → Context Resolver → Collection + Sidecar Loader → Tag Selector → Execution Plan (dependencias explícitas) → Case Orchestrator → Postman Runtime adapter → API. Data Provider Registry (CSV/Excel/JSON/YAML/SQL) → snapshot → sequential/seeded random → case variables. Vault Provider KV v2 → secret resolution just in time → runtime memory. Reporter recibe eventos sanitizados → JSON/JUnit/Allure y métricas. No persistir secretos en plan, snapshot ni artefactos. Scripts no confiables requieren aislamiento y política de red; redacción sola insuficiente.
## Storyboards
QA: etiqueta folder smoke, excluye destructive, selecciona caso con datapool y ejecuta; plan muestra dependencias explícitas. Dev: reproduce fallo con snapshot y semilla registrados. DevOps: cambia env=qa a pre sin editar colección; referencia vault:secret/${env}/microservicio1/client_secret se interpreta mount secret, path qa/microservicio1, field client_secret. Seguridad: política de mínimo privilegio y fallo cerrado; nunca imprimir valor.
## Service blueprint ligero
| Etapa | Usuario | Frontstage | Backstage | Evidencia |
|---|---|---|---|---|
| Preparar | QA define caso | CLI validate | parseo y schema | diagnóstico |
| Seleccionar | QA aplica filtro | dry-run | herencia y cierre dependencias | plan sin secretos |
| Provisionar | DevOps fija contexto | CLI run | snapshot y Vault | IDs no sensibles |
| Ejecutar | Dev observa | progreso | runtime y teardown | eventos sanitizados |
| Analizar | QA lead revisa | reportes | correlación | JSON/JUnit/Allure |
## Mapa de capacidades y MVP candidato
CAP-01–04 importación v2.1, tags sidecar folder/request, herencia y booleanos (PF-01/02, M02/M06). CAP-05–10 casos, datapools, secuencial y aleatorio con semilla, inyección, setup/teardown (PF-03/04, M03). CAP-11/12 JSON/JUnit y Allure (PF-07,M07). CAP-14 CSV/Excel/JSON/YAML y SQL read-only como fuente requerida en alcance, entrega por incrementos sin excluir SQL unilateralmente. CAP-17/18 Vault KV v2 y contexto interpolado (PF-05/06,M04/05). M01 mide selección. CAP-13 concurrencia, CAP-15 sintéticos, CAP-16 combinatoria candidatos posteriores. MVP CLI sin editor visual ni k6; Node/TypeScript candidato, no ADR. Proponer ejecución serial primero, selección determinista y semántica explícita de agotamiento de datos; decidir detalles en requisitos.
## Riesgos y handoff
G5 debe probar paridad, selección, semilla, fuentes incluyendo SQL y Excel, cambio de contexto, fugas sintéticas, reportes y coste de integración. Vault autenticación CI mediante AppRole/JWT según entorno, TLS, permisos mínimos, sin credenciales en CLI. SQL consultas autorizadas, snapshot sin PII. No hay benchmark ni PoC. G4 requiere selección humana explícita de C08 u otro concepto; propuesta READY solo documental.
