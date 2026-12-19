# EXP-09: laboratorio local de películas

Este laboratorio es un prototipo para comparar tareas; C08 aquí es un adaptador mínimo de Postman Runtime, no el producto completo. Los dos recorridos usan la misma API, colección, datos, aserciones y ambientes. La evaluación se realiza con un único operador; sus conclusiones aplican a reproducibilidad y ejecución de este operador, no a usabilidad general ni a preferencias de otros usuarios.

## Preparación del facilitador

Requisitos: Node.js 22, npm y acceso al registro npm para instalar dependencias. Desde la raíz del repositorio, en PowerShell:

```powershell
npm.cmd ci --ignore-scripts
npm.cmd install --prefix experiments/exp09 --no-save --no-package-lock newman@6.2.1
node experiments/exp09/prepare.cjs
node experiments/exp09/server.cjs
```

Deje la última terminal abierta. La API escucha solo en `127.0.0.1:3210`, guarda datos en memoria separados por ambiente y se reinicia al cerrar el proceso. Abra otra terminal en la raíz para cada recorrido. Los resultados se guardan en `experiments/exp09/results/`; son sintéticos, no contienen credenciales. En Windows Newman está en `experiments/exp09/node_modules/.bin/newman.cmd`.

Antes de cada intento, limpie el ambiente elegido con el siguiente comando (cambie `dev` por `qa` según la tarea):

```powershell
curl.exe -X POST -H "X-Environment: dev" http://127.0.0.1:3210/reset
```

## Casos para ejecutar en Windows PowerShell

Ejecute los siguientes comandos desde la raíz del repositorio, con la API activa en otra terminal. Cree primero la carpeta de reportes:

```powershell
New-Item -ItemType Directory -Force experiments/exp09/results | Out-Null
```

Los comandos de reinicio son parte de cada caso. C08 escribe siempre el mismo nombre para una combinación de parámetros; las instrucciones copian los reportes de fallos inmediatamente después de cada ejecución. Los casos de fallo devuelven código de salida 1: es el resultado esperado.

### Caso 1: smoke normal en dev

Esperado para cada herramienta: dos peticiones (201 y 200), cuatro aserciones exitosas y ningún fallo. La petición del grupo `regresion` no aparece.

Newman:

```powershell
curl.exe -X POST -H "X-Environment: dev" http://127.0.0.1:3210/reset
./experiments/exp09/node_modules/.bin/newman.cmd run experiments/exp09/collection.json --folder smoke -e experiments/exp09/generated/dev.json -d experiments/exp09/generated/normal.json -r cli,json --reporter-json-export experiments/exp09/results/newman-dev-smoke-normal.json
```

C08:

```powershell
curl.exe -X POST -H "X-Environment: dev" http://127.0.0.1:3210/reset
node experiments/exp09/c08.cjs --grupo smoke --env dev --datos normal
```

### Caso 2: fallo reproducible en dev

El grupo `smoke` se ejecuta con el fixture `falla`, que contiene el año 1800. La API rechaza el registro con 400. En cada ejecución de C08 se esperan **2 peticiones, 4 aserciones y 3 fallos**:

- `registro devuelve 201`: la respuesta fue 400.
- `ambiente correcto`: la respuesta de error no incluye el campo `environment`.
- `pelicula registrada`: la película rechazada no aparece en la lista.

La aserción `lista devuelve 200` pasa. Newman debe mostrar las mismas tres aserciones fallidas. Ejecute dos veces cada herramienta, reiniciando `dev` antes de cada intento. Los reportes tendrán sufijos `1` y `2`.

Newman:

```powershell
curl.exe -X POST -H "X-Environment: dev" http://127.0.0.1:3210/reset
./experiments/exp09/node_modules/.bin/newman.cmd run experiments/exp09/collection.json --folder smoke -e experiments/exp09/generated/dev.json -d experiments/exp09/generated/falla.json -r cli,json --reporter-json-export experiments/exp09/results/newman-dev-smoke-falla-1.json
curl.exe -X POST -H "X-Environment: dev" http://127.0.0.1:3210/reset
./experiments/exp09/node_modules/.bin/newman.cmd run experiments/exp09/collection.json --folder smoke -e experiments/exp09/generated/dev.json -d experiments/exp09/generated/falla.json -r cli,json --reporter-json-export experiments/exp09/results/newman-dev-smoke-falla-2.json
```

C08:

```powershell
curl.exe -X POST -H "X-Environment: dev" http://127.0.0.1:3210/reset
node experiments/exp09/c08.cjs --grupo smoke --env dev --datos falla
node -e "require('fs').copyFileSync('experiments/exp09/results/c08-dev-smoke-falla.json','experiments/exp09/results/c08-dev-smoke-falla-1.json')"
curl.exe -X POST -H "X-Environment: dev" http://127.0.0.1:3210/reset
node experiments/exp09/c08.cjs --grupo smoke --env dev --datos falla
node -e "require('fs').copyFileSync('experiments/exp09/results/c08-dev-smoke-falla.json','experiments/exp09/results/c08-dev-smoke-falla-2.json')"
```

Compare los nombres de las aserciones fallidas entre las dos ejecuciones de cada herramienta. Es una entrada fija, no una prueba de generación aleatoria con semilla.

### Caso 3: smoke normal en qa

Esperado: dos peticiones y cuatro aserciones exitosas en cada herramienta; el reporte debe identificar `qa`.

Newman:

```powershell
curl.exe -X POST -H "X-Environment: qa" http://127.0.0.1:3210/reset
./experiments/exp09/node_modules/.bin/newman.cmd run experiments/exp09/collection.json --folder smoke -e experiments/exp09/generated/qa.json -d experiments/exp09/generated/normal.json -r cli,json --reporter-json-export experiments/exp09/results/newman-qa-smoke-normal.json
```

C08:

```powershell
curl.exe -X POST -H "X-Environment: qa" http://127.0.0.1:3210/reset
node experiments/exp09/c08.cjs --grupo smoke --env qa --datos normal
```

### Caso 4: selección del grupo de regresión

Este caso comprueba la selección del otro grupo disponible. Esperado para cada herramienta: una petición a una ruta inexistente, respuesta 404 y una aserción exitosa. No se ejecutan las peticiones de `smoke`.

Newman:

```powershell
curl.exe -X POST -H "X-Environment: dev" http://127.0.0.1:3210/reset
./experiments/exp09/node_modules/.bin/newman.cmd run experiments/exp09/collection.json --folder regresion -e experiments/exp09/generated/dev.json -d experiments/exp09/generated/normal.json -r cli,json --reporter-json-export experiments/exp09/results/newman-dev-regresion-normal.json
```

C08:

```powershell
curl.exe -X POST -H "X-Environment: dev" http://127.0.0.1:3210/reset
node experiments/exp09/c08.cjs --grupo regresion --env dev --datos normal
```

### Caso 5: inspección de reportes

```powershell
Get-ChildItem experiments/exp09/results/*.json | Select-Object Name,LastWriteTime,Length
node -e "const f=require('fs'); const n=JSON.parse(f.readFileSync('experiments/exp09/results/newman-dev-smoke-falla-1.json')); console.log('Newman:', JSON.stringify(n.run.failures,null,2))"
node -e "const f=require('fs'); const c=JSON.parse(f.readFileSync('experiments/exp09/results/c08-dev-smoke-falla-1.json')); console.log('C08:', JSON.stringify(c.assertions.filter(a=>!a.passed),null,2))"
node -e "const f=require('fs'); const n=JSON.parse(f.readFileSync('experiments/exp09/results/newman-qa-smoke-normal.json')); const c=JSON.parse(f.readFileSync('experiments/exp09/results/c08-qa-smoke-normal.json')); console.log('Newman:',n.environment.values.find(v=>v.key==='environment').value,'C08:',c.environment)"
```

Confirme que ambos identifican el fallo y que ambos reportes de ambiente indican `qa`. El reporte de C08 identifica el grupo en `group`; Newman enumera las peticiones ejecutadas. Si un comando falla antes de generar un reporte, no use una copia anterior como evidencia: revise el mensaje, elimine o renombre el archivo anterior y repita el caso.

## Protocolo de evaluación: operador único

El mismo operador ejecuta Newman y C08 con el mismo corpus, colección, fixtures, ambientes y condiciones de reinicio. El propósito es comprobar equivalencia funcional y reproducibilidad del resultado. La cantidad de operadores no debe cambiar las respuestas ni las aserciones cuando las entradas y el estado inicial son iguales.

Para evitar atribuir a la herramienta un efecto de orden, alterne cuál se ejecuta primero en repeticiones sucesivas. Antes de cada intento, reinicie el ambiente correspondiente. No cambie colección, datos ni API durante una pareja de ejecuciones. Si hay cambios, registre una nueva versión de la corrida y no mezcle sus resultados con los anteriores.

### Registro por intento

Anote en una tabla o CSV:

- identificador seudónimo del operador (por ejemplo, `OP-01`; no registrar nombre);
- fecha, versión de Node.js/npm, SHA del repositorio y herramienta/versión;
- caso, ambiente, fixture y orden de ejecución;
- resultado esperado y observado: peticiones, códigos HTTP, aserciones aprobadas/fallidas y nombres de fallos;
- duración de ejecución, solo si se mide con el mismo método y punto de inicio/fin;
- incidencias, ayuda recibida y desviaciones del protocolo.

Use como criterios principales:

1. **Equivalencia funcional:** ambas herramientas ejecutan los elementos seleccionados y producen los códigos HTTP y resultados de aserción esperados.
2. **Reproducibilidad:** repeticiones con la misma entrada y estado inicial conservan los mismos resultados y fallos.
3. **Integridad de evidencia:** cada reporte corresponde a su ejecución actual; conserve el JSON original y calcule su SHA-256 al consolidar el paquete.

Los tiempos de preparación/ejecución son descriptivos para este operador. No use una preferencia individual como umbral de aceptación ni presente los tiempos como prueba de que C08 será más fácil o rápido para otras personas. El protocolo no mide usabilidad poblacional, colaboración entre roles ni diferencias entre perfiles de QA, desarrollo y DevOps.

### Estado de la evidencia publicada

Los resultados JSON ya publicados en `experiments/exp09/results/` documentan los escenarios de smoke normal en dev y QA, el fixture fijo de fallo en dev y la selección de regresión. La repetición del fixture de fallo permite revisar consistencia de las aserciones fallidas. Estos reportes no incluyen por sí solos mediciones de usabilidad ni una comparación estadística de tiempos.

Al consolidar nuevas repeticiones, no sobrescriba evidencia previa: use nombres únicos que incluyan caso, herramienta e intento. Si un comando falla antes de generar un reporte, no presente una copia anterior como resultado de ese intento. Registre el fallo de preparación o del laboratorio por separado. Detenga la evaluación ante un incidente de seguridad.

**Conclusión permitida:** equivalencia o diferencia observada entre Newman y C08 en los casos y condiciones registrados, y reproducibilidad observada por un operador.

**Conclusión no sustentada:** preferencia general de usuarios, facilidad de aprendizaje para una población, o superioridad estadística de una herramienta.
