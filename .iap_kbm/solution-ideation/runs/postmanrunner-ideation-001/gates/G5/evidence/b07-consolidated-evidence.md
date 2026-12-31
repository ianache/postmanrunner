# G5 — Evidencia consolidada (B07)

Estado de G5: **CONDITIONAL**. Este documento no aprueba G5 ni declara PASS de ningún gate.

> **Actualización 2026-12-25:** el §9 concilia cada experimento con los umbrales de `experiment-plan.md` y **prevalece** sobre los resultados de §4, §5 y §6 cuando difieran.

## 1. SHA certificado

- **SHA de código certificado:** `3f8cb724d01b96767698fe60db79c9520210fd10` (`main`, merge del PR #6).
- Los tres workflows G5 se dispararon manualmente (`workflow_dispatch`) sobre ese mismo SHA y terminaron en éxito.
- El commit documental de B07 solo añade archivos bajo `.iap_kbm/` y no cambia código ni rutas que disparan workflows, así que no altera el SHA certificado.

## 2. Ejecuciones CI (mismo SHA)

| Workflow | Run | Jobs (ID → resultado) | Conclusión |
|---|---|---|---|
| G5 common SHA certification | 50462684821 | integration 155705673047 ✔, smoke 155705673157 ✔, critical/vault 155705673271 ✔, critical/runtime 155705673309 ✔, hardening 155705673315 ✔, evidence 155705859148 ✔ | success |
| G5 integrated runtime probe | 50462686506 | integrated 155705678320 ✔ | success |
| G5 new experimental probes | 50462688257 | probes 155705684389 ✔ | success |

URLs:
- https://github.com/ianache/postmanrunner/actions/runs/50462684821
- https://github.com/ianache/postmanrunner/actions/runs/50462686506
- https://github.com/ianache/postmanrunner/actions/runs/50462688257

Evidencia de log verificada: `B01 selection checks passed: 33 groups`; `Ran 10 tests … OK` (corpus datapool negativo y positivo); `junit and allure correlated across 18 cases`; sin el mensaje `Integrated probe failed` en el probe integrado.

## 3. Artefactos y digests

Los digests SHA-256 son **los que GitHub guardó al subir cada artefacto**. Los **recalculó de forma independiente** el workflow `G5 artifact digest verification` (runs de verificación `50483636624`, `50483638696` y `50483640822`): descargó cada zip dentro de GitHub, recalculó su SHA-256 y lo comparó con el digest guardado. **8 de 8 coinciden** (sin `MISMATCH`).

| Run | Artefacto | ID | Tamaño (B) | SHA-256 (reportado por GitHub) |
|---|---|---|---|---|
| certification | exp-01 | 17299127520 | 414 | d6cd08f9e49d0b615f664d53d2f155175d5c8b7e239b2faa3a08269cc73641ba |
| certification | runtime-smoke-result | 17299388233 | 320 | 5001b502676af6923f49b205415fb9fdedc27b0ffbfcfae7539bcfd7c19ee06a |
| certification | exp-06-runtime | 17299412664 | 311 | 7d8aa2596df30dccb18572302b573beed6194d975bf906118ad9e48eb3654bb4 |
| certification | exp-06 | 17299801638 | 250 | 8663c78823a8b02b1683e9def19ba30ced877678134e25883478d3e4865d7aa0 |
| certification | hardening-evidence | 17299402686 | 16877 | 12371f91b16043cc2e67a59ec7579b6f91ddfc0f9cfcbdbddffac9452a5cf3f1 |
| certification | g5-certification | 17299762253 | 933 | 285744b897a610ba4e5cbe9b92f83f6983323fa18ee3092c3b6f43bdc764beb2 |
| integrated | g5-integrated | 17299402709 | 5929 | 7dd859dbfb8aa70b66e3419d58bdd80826008090d14891d2cc2e0b6bb51fa4e3 |
| probes | g5-probes | 17299721424 | 6942 | 3cb9dc2340804d920bfa3a26c65da4b578481b31236f502809449ea876e67a5e |

**Limitación del workflow de certificación:** el job `evidence` comprueba consistencia interna, no integridad frente a una referencia independiente. La verificación independiente es la del workflow de digests, descrita arriba.

## 4. Resultados por experimento

Escala: **PASS** = aserción de CI verde con alcance declarado; **PENDIENTE** = sin ejecución; **INCONCLUSIVE** = evidencia insuficiente para la afirmación.

| Experimento | Bloque | Resultado | Alcance real de la evidencia |
|---|---|---|---|
| EXP-01 | Runtime smoke / corpus | PASS (alcance limitado) | Corpus implementado de 20 aserciones; no establece compatibilidad general. |
| EXP-02 | B01 selección | PASS (lógica) | 33 comprobaciones sobre `predicate`, `flatten` y `plan`; no ejecuta Postman Runtime. |
| EXP-03 | B02 benchmark | PASS (solo loopback) | Umbral de mediana ≥ 30 % cumplido en CI contra servidor local sin retardo artificial; no demuestra rendimiento sobre tráfico real. Mediana no recuperada: artefacto bloqueado. |
| EXP-04 | B03 datapool | PASS (alcance limitado) | 10 tests (negativos y positivos) sobre CSV, Excel, JSON, YAML y SQL de solo lectura; no es un corpus completo. |
| EXP-05 | B04 secuencias y semillas | PASS (alcance limitado) | Orden sembrado (semilla 42) comprobado contra permutación fija; el shuffle lo aplica nuestro helper, no la aleatorización de Postman. |
| EXP-06 | Vault (hardening / integración) | Sin cambio en esta consolidación | Se mantiene la evidencia previa; no se reclama nada nuevo. |
| EXP-07 | B05 Vault por contexto | PASS (alcance limitado) | Aislamiento y escaneo de exposición en un único Vault dev sintético; no hay servidores DEV, QA y PRE separados; sin expiración ni TLS. |
| EXP-08 | B06 reportes y teardown | PASS (estructural) | Teardown confirmado por caso y correlación JUnit ↔ Allure; sin validación del esquema oficial de Allure. |
| EXP-09 | B08, comparación funcional de operador único | Equivalencia funcional observada, alcance sintético | [Ejecución local reportada en PR #13](exp09-single-operator-reconciliation.md); corroboración automatizada separada. Repeticiones locales C08 no distinguibles solo por el JSON; adopción no medida. |

## 5. Matriz de trazabilidad

| Bloque | Experimento | Workflow / job | Artefacto | Estado |
|---|---|---|---|---|
| B01 | EXP-02 | probes / probes (selection-b01) | g5-probes | PASS (lógica) |
| B02 | EXP-03 | integrated / integrated | g5-integrated | PASS (solo loopback) |
| B03 | EXP-04 | probes / probes (datapool) | g5-probes | PASS (alcance limitado) |
| B04 | EXP-05 | integrated / integrated | g5-integrated | PASS (alcance limitado) |
| B05 | EXP-07 | integrated / integrated | g5-integrated, b05-exposure-scan | PASS (alcance limitado) |
| B06 | EXP-08 | integrated / integrated + correlación | g5-integrated | PASS (estructural) |
| B07 | — | este documento | — | Digests 8/8 verificados por el workflow independiente del §3; alcance limitado a ese SHA |
| B08 | EXP-09 | Operador único reportado; corroboración automatizada separada | [Conciliación EXP-09](exp09-single-operator-reconciliation.md) | Equivalencia funcional observada; adopción no medida |

## 6. Brechas resueltas y pendientes

**Resueltas con evidencia de CI en el SHA certificado (con alcance declarado):** B01 (lógica), B03, B04 (alcance de helper), B05 (sintético), B06 (estructural).

**Pendientes:**
- B02: sustituir loopback por tráfico HTTP real frente a un servicio controlado.
- B04: ejecutar la aleatorización real de Postman Runtime, si se requiere como criterio.
- B05: servidores DEV, QA y PRE separados, expiración de secretos y TLS.
- B06: validación contra el esquema oficial de Allure.
- B07: integridad de los ZIP del SHA de §1 verificada en §3; no extrapolar el resultado a otro SHA.
- B08 / EXP-09: no se requiere repetir la comparación funcional completa; la trazabilidad independiente de ambas invocaciones originales de C08 no se demuestra con los JSON idénticos. Usabilidad por rol y costo de adopción quedan sin medir.

## 7. Riesgos residuales

- Los umbrales de rendimiento se miden sobre loopback sintético; no predicen rendimiento real.
- La verificación de hashes del workflow de certificación es circular (ver sección 3).
- Equivalencia histórica de Faker sin establecer; el proveedor de imágenes y los formatos de teléfono cambiaron (heredado de d08-recovery).
- Auditoría npm aislada de Newman, que se instala por separado (heredado de d08-recovery).
- Vault en modo dev: no es garantía de producción.
- Ningún integrado de Postman se ejecuta con datos reales de entornos de producción.

## 8. Decisión técnica propuesta

Mantener G5 en **CONDITIONAL**. La evidencia de CI sustenta el alcance declarado de B01, B03, B04, B05 y B06 en el SHA `3f8cb72`, pero no cierra los riesgos de B02 ni sustituye la revisión de criterios P0 de EXP-06 y el alcance de B08/EXP-09.

No se propone promover G5 ni iniciar G6. La aprobación corresponde a una persona. EXP-09 se ejecutó con el alcance del protocolo revisado; la equivalencia funcional observada no autoriza una conclusión sobre adopción ni cambia el estado de G5.

## 9. Conciliación contra los umbrales del plan (2026-12-25)

SHA de código: `494d269` (rama `fix/g5-matrix-cr3`). Certificación común: run `51733641761`; integrado: `51733641459`; probes: `51733641430`. Los tres en éxito.

### 9.1 Corrección de CR3-02

La prueba de aserciones era **tautológica**: el helper `run()` leía el callback de Postman Runtime como `(err, cursor, assertions)` en lugar de `(cursor, assertions)`, así que toda aserción, pasara o fallara, contaba como fallo. La evidencia anterior de "fallo de aserción observado" no es válida, incluida la del SHA `3f8cb72` y la de la revisión independiente sobre `99063a6` en ese punto.

- RED: commit `f4c526b`, run `51733354285` falla con `passing pm.test was reported as a failure`.
- GREEN: commit `494d269`, exige además que el fallo reportado sea el de estado 200 frente a 500.

### 9.2 Hallazgos de la revisión independiente

| Hallazgo | Estado |
|---|---|
| CR3-01 conteos Allure | Corregido (`bd266ba`); CI exige total/pasados/fallidos = 18/15/3. Sin reverificación independiente. |
| CR3-02 aserción y error de runtime | Corregido (`494d269`); el error de runtime exige `ECONNREFUSED` (`6d8cb35`). Sin reverificación independiente. |
| CR3-03 consumidor JUnit | Corregido: `junitparser==3.2.0` lee `junit.xml` en CI. Sin reverificación independiente. |

### 9.3 Resultado frente al plan

CUMPLE = el umbral del plan tiene evidencia; PARCIAL = falta al menos un criterio.

| Experimento | Resultado | Evidencia | Falta |
|---|---|---|---|
| EXP-01 P0 | CUMPLE (ver 9.5) | 20/20 casos con paridad Newman y Runtime, incluido reenvío de cookie en una segunda petición | Sin revisión independiente. |
| EXP-02 | PARCIAL | Más de 12 escenarios positivos y negativos | El oráculo lo escribió el mismo autor de las pruebas; no es independiente. |
| EXP-03 | CUMPLE (ver 9.5) | 30/10, 10 pares alternados, warmup, umbral ≥ 30 % exigido en CI; cobertura de rutas verificada en las 20 ejecuciones medidas | Sin revisión independiente. |
| EXP-04 | PARCIAL | 5 formatos, casos negativos y positivos | Nulos, límites y snapshots con hash. |
| EXP-05 | PARCIAL | 10 repeticiones por estrategia, secuencias iguales | Prueba de agotamiento. |
| EXP-06 P0 | PARCIAL (ver 9.5) | Denegación, token expirado y revocado, secreto ausente, codificaciones, canarios buscados en stdout, stderr, reportes y logs de Vault, egress con `--network none` | La restricción de egress y de scripts no es un control del producto: es del contenedor de prueba y del prototipo. Brecha crítica. |
| EXP-07 | PARCIAL | 3 ambientes, 3 denegaciones cruzadas, 3 contextos inválidos | No se compara el hash de la colección entre ambientes. |
| EXP-08 | PARCIAL | 18 resultados correlacionados, teardown, consumidores JUnit y Allure | Sin validación formal de esquemas; los eventos no llevan identificador de run. |
| EXP-09 | CUMPLE (alcance de operador único) | [Conciliación](exp09-single-operator-reconciliation.md) | Usabilidad, preferencia y adopción fuera de alcance y sin medir. |

### 9.4 Lectura

EXP-06 (P0) sigue PARCIAL. El plan condiciona "persevere" a que P0 cumpla, así que G5 sigue **CONDITIONAL** salvo que una persona acepte explícitamente los riesgos.

### 9.5 Actualización: rutas, cookies y fugas en logs

SHA de código: `33895ec` (rama `fix/g5-p0-gaps`). Certificación común: run `51735616794`; integrado: `51735618018`; críticos: `51735617987`; integración Vault: `51735617957`. Todos en éxito.

- Cobertura de rutas: el destino en proceso separado registra las rutas y la sonda las compara en cada ejecución medida.
- Cookies: el caso exige que la segunda petición envíe `probe=abc`; Newman y Runtime coinciden sin configuración adicional.
- Fugas: `experiments/exp-06/leak-scan.py` busca los canarios en claro, base64, URL y hexadecimal; falla si la sonda no registra canarios. Resultado en las sondas de Vault: 3 canarios, 4 fuentes, 0 fugas. Sus 7 pruebas detectan la desactivación de la búsqueda (4 fallan).
- El token raíz de desarrollo queda fuera de la búsqueda porque Vault lo imprime al arrancar; es sintético.
- No se verificaron de nuevo los digests SHA-256 de los artefactos de estos runs.
