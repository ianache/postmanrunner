const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, 'generated'); fs.mkdirSync(dir, {recursive: true});
for (const env of ['dev', 'qa']) fs.writeFileSync(path.join(dir, `${env}.json`), JSON.stringify({name:env, values:[{key:'baseUrl',value:'http://127.0.0.1:3210',enabled:true},{key:'environment',value:env,enabled:true}]}, null, 2));
const datasets = {normal: [{id:'film-42',title:'Luna sintetica',year:2020}], falla: [{id:'film-42',title:'Luna sintetica',year:1800}]};
for (const [name, data] of Object.entries(datasets)) fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(data, null, 2));
console.log('Fixtures creados en experiments/exp09/generated');
