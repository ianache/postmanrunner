# G5 — actualización de evidencia EXP-09

Estado de revisión: **CONDITIONAL**. Este documento no aprueba G5 ni inicia G6.

## Alcance y trazabilidad

- Concepto: C08 seleccionado en G4; adaptador mínimo de Postman Runtime, no producto completo.
- Paquete de evidencia: `experiments/exp09/results/automated-2026-12-19T14-42-47-621Z/registro.json` y los 16 reportes JSON individuales en la misma carpeta.
- Código base indicado en el registro: `7edd4a267b689947b3697037999eb6c3668fcbc3`; entradas de trabajo modificadas identificadas por SHA-256 en el registro. La evidencia fue incluida en el commit `c6d3a1303b7e982e9d1ce92ae0d2703de915f3a6` y el [PR #15](https://github.com/ianache/postmanrunner/pull/15), fusionado.
- Registro de integridad: 16 reportes, 16 SHA-256 recalculados y coincidentes durante la revisión local; no se afirma una segunda verificación independiente por un tercero.
- Operador automatizado `AI-01`, Node v24.23.0, npm 11.9.0, Newman 6.2.1 y Runtime C08 7.57.0. La API existente de `server.cjs` fue reutilizada; no se verificó su hora de inicio ni de manera independiente su contenido cargado en memoria.

## Observaciones

Dos rondas por escenario y herramienta, 16 intentos en total; el orden de las herramientas se alternó y se reinició el ambiente antes de cada intento. No se registraron incidencias de ejecución.

| Escenario | Resultado observado en ambas rondas y herramientas |
|---|---|
| Smoke dev | HTTP 201 y 200; 4 aserciones aprobadas. |
| Fixture de fallo dev | HTTP 400 y 200; 4 aserciones, 3 fallidas con los mismos nombres. |
| Smoke qa | HTTP 201 y 200; 4 aserciones aprobadas; reportes identifican `qa`. |
| Regresión dev | HTTP 404; 1 aserción aprobada. |

**Resultado técnico parcial:** equivalencia observada y reproducibilidad de esos resultados en estos escenarios sintéticos. Esto no prueba compatibilidad general, rendimiento, costo ni preferencia o usabilidad humana. El fallo fue una entrada fija, no una prueba de aleatorización por semilla. Las duraciones son descriptivas de procesos automatizados y no comparables con preparación humana.

## Decisión de alcance y pendientes

El 2026-12-19 se presentó a la persona solicitante la discrepancia entre el criterio original de seis participantes y el protocolo de equivalencia y reproducibilidad. Su decisión textual fue: «deseo mantener equivalencia y reproducibilidad». Se actualizó el plan conceptual `design/ideation/postmanrunner-ideation-001/experiment-plan.md` para reflejar el alcance revisado y conservar el criterio original en el historial. Esta decisión no aprueba G5 ni implica aceptación de riesgos. Las ejecuciones registradas son automatizadas y no corresponden a una sesión de operador humano.

El criterio original de preferencia no es evaluable: no hay muestra humana, medición de preferencia ni comparación válida de tiempos de preparación. Para el protocolo revisado funcional acotado, existe evidencia de dos repeticiones automatizadas, con Node 24 en vez del Node 22 documentado y las limitaciones anteriores. Mantener separados los resultados parciales de las evidencias históricas de G5; no sustituir ni alterar los alcances del SHA certificado de B07.

Persisten los riesgos y límites de G5, incluidos paridad general, seguridad y validez externa, según `b07-consolidated-evidence.md` y la documentación específica de cada experimento. No se declara PASS global, aprobación de riesgo ni certificación productiva.

## Siguiente decisión de gobierno

Revisar los resultados y riesgos residuales de todos los experimentos para G5, y registrar explícitamente la decisión humana y los riesgos aceptados o el trabajo restante. G6 sigue bloqueado mientras G5 no tenga aprobación registrada mediante el core oficial.

Validación documental del plan SOL: `innovation-experiment-designer/scripts/validate.py` informó `OK` (perfil documental, no aprobación humana). El intento local de consultar el core `workflow.py` no pudo instalar `iap-kbm-core 0.2.0` por error de acceso TLS/credenciales al repositorio; no se modificaron estados del workflow manualmente ni se simuló una transición de gate.
