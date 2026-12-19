// Captura del procedimiento de esta corrida: SHA y versión de npm están fijados
// a la ejecución registrada. Actualice esos datos antes de volver a ejecutarlo.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const http = require('node:http');

const root = __dirname;
const run = path.join(root, 'results', `automated-${new Date().toISOString().replace(/[:.]/g, '-')}`);
fs.mkdirSync(run, { recursive: false });
const isolated = path.join(run, 'c08-work');
fs.mkdirSync(path.join(isolated, 'generated'), { recursive: true });
for (const f of ['c08.cjs', 'collection.json']) fs.copyFileSync(path.join(root, f), path.join(isolated, f));
for (const f of ['dev.json', 'qa.json', 'normal.json', 'falla.json']) fs.copyFileSync(path.join(root, 'generated', f), path.join(isolated, 'generated', f));
const hash = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const evidence = { operator: 'AI-01 (automatizado)', start: new Date().toISOString(), gitSha: '7edd4a267b689947b3697037999eb6c3668fcbc3', node: process.version, npm: '11.9.0', newman: require('./node_modules/newman/package.json').version, runtimeC08: require('postman-runtime/package.json').version, deviations: ['Operador automatizado; no es una sesión humana.', 'Node 24 en vez de Node 22.', 'C08 y sus entradas se ejecutaron desde una copia aislada para conservar los reportes previos.', 'Se reutilizó el proceso existente de server.cjs; su hora de inicio no fue verificada.', 'Hay cambios locales de formato en c08.cjs y collection.json; los SHA-256 identifican los archivos usados.'], inputSha256: {}, attempts: [] };
for (const f of ['c08.cjs', 'collection.json', 'server.cjs', 'generated/dev.json', 'generated/qa.json', 'generated/normal.json', 'generated/falla.json']) evidence.inputSha256[f] = hash(path.join(root, f));
const cases = [{ id:'smoke-dev', env:'dev', group:'smoke', data:'normal' }, { id:'falla-dev', env:'dev', group:'smoke', data:'falla' }, { id:'smoke-qa', env:'qa', group:'smoke', data:'normal' }, { id:'regresion-dev', env:'dev', group:'regresion', data:'normal' }];
function reset(env) { return new Promise((resolve, reject) => { const req = http.request({host:'127.0.0.1', port:3210, path:'/reset', method:'POST', headers:{'X-Environment':env}}, res => { let body=''; res.on('data', c => body += c); res.on('end', () => { try { const x=JSON.parse(body); if(res.statusCode !== 200 || x.environment !== env || !x.reset) throw Error('Respuesta de reinicio inesperada'); resolve(); } catch(e) { reject(e); } }); }); req.on('error', reject); req.end(); }); }
async function main() {
 for (let round=1; round<=2; round++) for (const c of cases) for (const tool of (round===1 ? ['newman','c08'] : ['c08','newman'])) {
   const id = `${c.id}-${tool}-intento-${round}`;
   const output = path.join(run, `${id}.json`);
   const entry = {id, round, order: evidence.attempts.length+1, tool, case:c.id, environment:c.env, fixture:c.data, group:c.group, startedAt:new Date().toISOString()};
   evidence.attempts.push(entry);
   try {
     await reset(c.env);
     const args = tool === 'newman' ? [path.join(root,'node_modules','newman','bin','newman.js'),'run',path.join(root,'collection.json'),'--folder',c.group,'-e',path.join(root,'generated',`${c.env}.json`),'-d',path.join(root,'generated',`${c.data}.json`),'-r','json','--reporter-json-export',output] : [path.join(isolated,'c08.cjs'),'--grupo',c.group,'--env',c.env,'--datos',c.data];
     const start = process.hrtime.bigint();
     const p = spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',timeout:60000});
     entry.durationMs = Number(process.hrtime.bigint()-start)/1e6; entry.exitCode=p.status;
     fs.writeFileSync(path.join(run,`${id}.log`), (p.stdout||'')+(p.stderr||'')+(p.error ? `\n${p.error.message}` : ''));
     const source = tool==='c08' ? path.join(isolated,'results',`c08-${c.env}-${c.group}-${c.data}.json`) : output;
     if(tool==='c08' && fs.existsSync(source)) fs.renameSync(source,output);
     if(!fs.existsSync(output)) throw Error('No se generó reporte para este intento');
     const report=JSON.parse(fs.readFileSync(output,'utf8'));
     entry.report=path.basename(output); entry.sha256=hash(output);
     if(tool==='c08') { entry.statuses=report.requests.map(x=>x.status); entry.assertions=report.assertions.length; entry.failed=report.assertions.filter(x=>!x.passed).map(x=>x.name); entry.failures=report.failures.length; }
     else { entry.statuses=report.run.executions.map(x=>x.response && x.response.code); entry.assertions=report.run.stats.assertions.total; entry.failed=report.run.failures.map(x=>x.error && x.error.test); entry.failures=report.run.failures.length; }
     console.log(id, JSON.stringify({status:entry.statuses,assertions:entry.assertions,failed:entry.failed,exit:entry.exitCode}));
   } catch(e) { entry.incident=e.message; console.error(id,e.message); }
   fs.writeFileSync(path.join(run,'registro.json'),JSON.stringify(evidence,null,2));
 }
 evidence.end=new Date().toISOString(); fs.writeFileSync(path.join(run,'registro.json'),JSON.stringify(evidence,null,2)); console.log('EVIDENCIA',run);
}
main().catch(e=>{console.error(e);process.exitCode=1;});
