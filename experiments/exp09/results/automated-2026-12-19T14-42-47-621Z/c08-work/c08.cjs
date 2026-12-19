const fs = require('node:fs');
const path = require('node:path');
const Runtime = require('postman-runtime');
const { Collection, VariableScope } = require('postman-collection');
const args = process.argv.slice(2);

function option(name, allowed) {
  const i = args.indexOf(`--${name}`); 
  const value = args[i + 1]; 
  if (i < 0 || !allowed.includes(value)) throw new Error(`Use --${name} ${allowed.join('|')}`); 
  return value;
}

try {
  const env = option('env', ['dev', 'qa']);
  const data = option('datos', ['normal', 'falla']);
  const folder = option('grupo', ['smoke', 'regresion']);
  const source = JSON.parse(fs.readFileSync(path.join(__dirname, 'collection.json')));
  source.item = source.item.filter(item => item.name === folder);
  const environment = JSON.parse(fs.readFileSync(path.join(__dirname, 'generated', `${env}.json`)));
  const rows = JSON.parse(fs.readFileSync(path.join(__dirname, 'generated', `${data}.json`)));
  const failures = []; const checks = []; const requests = [];
  const target = path.join(__dirname, 'results'); fs.mkdirSync(target, { recursive: true });
  new Runtime.Runner().run(new Collection(source), { environment: new VariableScope(environment.values), data: rows }, (err, run) => {
    if (err) { console.error(err.message); process.exitCode = 2; return; }
    run.start({
      request: (error, cursor, response, request, item) => { requests.push({ name: item && item.name, status: response && response.code, error: error && error.message }); if (error) failures.push(error.message); },
      assertion: (cursor, assertions) => { for (const assertion of assertions || []) { const entry = { name: assertion.name, passed: !assertion.error, error: assertion.error && assertion.error.message }; checks.push(entry); if (assertion.error) failures.push(entry.error); } },
      exception: (cursor, error) => failures.push(error.message),
      done: error => {
        if (error) failures.push(error.message);
        const report = { environment: env, dataset: data, group: folder, requests, assertions: checks, failures };
        const file = path.join(target, `c08-${env}-${folder}-${data}.json`); fs.writeFileSync(file, JSON.stringify(report, null, 2));
        console.log(`Peticiones: ${requests.length}; aserciones: ${checks.length}; fallos: ${failures.length}\nReporte: ${file}`);
        if (failures.length || !checks.length) process.exitCode = 1;
      }
    });
  });
} catch (error) { console.error(error.message); process.exitCode = 2; }
