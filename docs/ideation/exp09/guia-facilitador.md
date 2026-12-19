# Guía del facilitador — EXP-09

## Participantes y asignación

Seis participantes: dos QA, dos Developers y dos DevOps. Cada uno recibe un ID anónimo. El orden contrabalanceado alterna la línea base y el candidato.

| ID | Rol | Orden |
|---|---|---|
| P01 | QA | Línea base primero |
| P02 | QA | Candidato primero |
| P03 | Developer | Línea base primero |
| P04 | Developer | Candidato primero |
| P05 | DevOps | Línea base primero |
| P06 | DevOps | Candidato primero |

## Antes de la sesión

1. Obtener el consentimiento firmado (`consentimiento-plantilla.md`). Sin consentimiento, no hay sesión.
2. Verificar que el prototipo integrado está validado en CI sobre el SHA acordado. El protocolo exige esta condición.
3. Preparar la colección sintética y los datos de prueba. No usar credenciales de producción.
4. Dar a todos las mismas instrucciones y la misma formación.

## Durante la sesión

- Ejecutar las cuatro tareas de `tareas-participante.md` en el orden asignado.
- Medir el tiempo de cada tarea desde que el participante la empieza hasta que declara terminada.
- Anotar en `registro-resultados.csv`: corrección, ayuda necesitada, errores y preferencia.
- Si hay un incidente de seguridad, detener la sesión y registrarlo.

## Criterios de aceptación (del protocolo)

- Al menos 4 de 6 prefieren C08.
- La mediana del tiempo de preparación es menor que la de la línea base.
- No hay regresión crítica de corrección ni de seguridad.

Se informan los tiempos pareados individuales, la mediana, la tasa de finalización y las limitaciones. Una muestra de conveniencia de seis personas es exploratoria y no estadísticamente representativa.

## Decisión

Tras la ejecución, se registra PASS, FAIL o INCONCLUSIVE, y la decisión: **persevere**, **pivot** o **stop**. Esa decisión la toma una persona, no este kit.
