---
type: SOL
ideation_stage: opportunity
id: PSR-SOL-001
title: "Mapa de oportunidades — Postman Runner"
description: "Propuesta exploratoria de orquestación selectiva de pruebas API y provisión de datos y secretos."
version: "0.1.0"
status: draft
owner: team:engineering
classification: public
tags: [ideation, innovation, api-testing]
product: PSR
pack: solution-ideation
skill: innovation-opportunity-scout
generated:
  by: innovation-opportunity-scout/0.4.0
  at: "2026-12-17T07:12:00-05:00"
sources:
  - id: scope
    resource: /docs/ideation/G0-HUMAN-DECISION.md
  - id: initial
    resource: /docs/ideation/SOLUTION-IDEATION.md
  - id: newman
    resource: https://github.com/postmanlabs/newman
  - id: postman
    resource: https://learning.postman.com/docs/postman-cli/postman-cli-options/
  - id: karate
    resource: https://github.com/karatelabs/karate
  - id: vault
    resource: https://developer.hashicorp.com/vault/docs/secrets/kv/kv-v2
related: []
---
# Mapa de oportunidades

## Justificación y contexto
Propuesta original derivada del alcance aprobado en G0. Los usuarios objetivo son QA, desarrollo y DevOps. La necesidad de reducir tiempos y duplicación es una hipótesis, no un resultado de entrevistas. Las referencias externas son puntos de contraste documental; no se ha ejecutado un benchmark ni verificado exhaustivamente sus versiones actuales.

## Inventario de oportunidades
| ID | Oportunidad | Valor hipotético | Incertidumbre |
|---|---|---|---|
| OP-01 | Etiquetas heredadas y filtros booleanos | Alto | Semántica y dependencias |
| OP-02 | Reutilizar colecciones Postman v2.1 | Alto | Compatibilidad de scripts |
| OP-03 | Datapools CSV, Excel, JSON, YAML y SQL | Alto | Paridad con Postman CLI actual |
| OP-04 | Iteración secuencial y aleatoria con semilla | Alto | Reproducción y aislamiento |
| OP-05 | Vault KV v2 con rutas interpoladas | Alto | Autenticación y filtrado de secretos |
| OP-06 | Contextos DEV/QA/PRE | Alto | Precedencia y configuración |
| OP-07 | CI/CD desatendido | Alto | Compatibilidad de runners |
| OP-08 | JSON, JUnit, Allure y métricas | Medio | Esquemas e integración |
| OP-09 | Adaptadores de proveedores | Medio | Coste de mantenimiento |
| OP-10 | Identidad y trazabilidad de test cases | Alto | Modelo de casos y correlación |

## Alternativas y señales
Newman es referencia de compatibilidad y ejecución de colecciones. Postman CLI debe contrastarse especialmente en datasets y selección; no se presume exclusividad de SQL. Karate representa una alternativa con DSL propio y posible coste de migración. Vault KV v2 es candidato para secretos por campo. Las capacidades exactas y versiones requieren contraste adicional. Alternativas: extender Newman, orquestar Postman Runtime o adoptar otro framework. No se selecciona ninguna en esta etapa.

## Propuesta de valor
Separar selección, provisión de datos, resolución de secretos y contexto del motor de ejecución compatible. Priorizar reutilización, reproducibilidad y seguridad. El valor diferencial potencial es la combinación, no cada capacidad aislada.

## Hipótesis y experimentos futuros
H01: filtros reducen duración de pipeline (medir tiempo y cobertura).
H02: reutilización reduce migración (medir compatibilidad de colecciones).
H03: datapools reducen duplicación (medir casos reutilizados).
H04: semilla permite reproducir fallos (comparar secuencias).
H05: Vault reduce exposición (inspeccionar logs y artefactos con secretos sintéticos).
H06: contexto reduce cambios entre ambientes (contar modificaciones).
No existen resultados experimentales todavía.

## Restricciones y riesgos
No sustituir editor Postman ni k6. Proteger secretos en memoria, logs, scripts y reportes; considerar exfiltración por scripts no confiables, TLS y mínimo privilegio. SQL debe limitar permisos y evitar datos personales reales. No publicar credenciales ni datos internos en este repositorio público. Riesgos adicionales: divergencia del runtime, dependencias entre requests y mantenimiento de adaptadores.

## Evidencias y handoff
G0: decisión humana registrada en el run oficial. Las fuentes externas anteriores son referencias para revisión; faltan verificación de versiones, entrevistas y mediciones. T02 deberá separar problemas de soluciones, confirmar actores y criterios de éxito. No hay selección humana de concepto ni aprobación G1.
