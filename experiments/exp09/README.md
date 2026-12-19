# EXP-09: laboratorio local de películas

Este laboratorio es un prototipo para comparar tareas; C08 aquí es un adaptador mínimo de Postman Runtime, no el producto completo. Los dos recorridos usan la misma API, colección, datos, aserciones y ambientes. La muestra prevista es exploratoria.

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

## Tareas para cada participante

Entregue instrucciones equivalentes y una práctica breve para cada herramienta. Cronometre por separado la preparación y ejecución desde el mismo punto de partida. No proporcione los comandos ya rellenados durante una medición de preparación, salvo como ayuda registrada.

1. **Selección:** ejecutar únicamente `smoke` en `dev` con `normal`. Esperado: dos peticiones, cuatro aserciones exitosas; la petición de regresión no aparece.
2. **Fallo reproducible:** limpiar `dev` y ejecutar `smoke` con `falla` dos veces, limpiando antes de cada ejecución. El fixture fijo contiene el año 1800; debe rechazarse el registro y aparecer fallo de aserción en ambas ejecuciones. Es una entrada fija, no una prueba de generación aleatoria con semilla.
3. **Ambiente:** limpiar `qa` y ejecutar `smoke` con `normal` en `qa`. Confirmar en el reporte que se utilizó `qa` y que la ejecución tuvo éxito.
4. **Reporte:** localizar el reporte JSON de cada ejecución e identificar grupo, resultado y la aserción fallida. Newman identifica el ambiente mediante los valores de su reporte; C08 lo incluye en el campo `environment`.

Si una herramienta falla por instalación o por un defecto del laboratorio, registre el incidente; no lo atribuya automáticamente al participante. Los reportes de ambas herramientas tienen estructuras distintas.

## Registro y decisión

Obtenga consentimiento sin guardar nombres en el informe. Distribuya el orden: tres participantes empiezan por Newman y tres por C08; incluya dos personas de QA, dos de desarrollo y dos de DevOps. No use credenciales ni datos reales. Registre por participante y tarea: orden, tiempo de preparación, tiempo de ejecución, corrección, errores, ayuda y comentarios. Al finalizar ambos recorridos, pregunte cuál prefiere y por qué. Registre horas de construcción y estimación de mantenimiento.

Para cada participante calcule la suma de sus tiempos de preparación por herramienta y después compare las medianas. El criterio original exige al menos 4 de 6 preferencias por C08, mediana de preparación menor y ausencia de regresión crítica de corrección o seguridad. Documente resultados individuales, método, limitaciones y `PASS`, `FAIL` o `INCONCLUSIVE`; una muestra menor no permite evaluar el umbral de 4/6. No invente resultados. Detenga la sesión ante un incidente de seguridad.
