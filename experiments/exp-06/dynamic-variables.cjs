const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const {Property}=require('postman-collection');
const source=fs.readFileSync(path.join(path.dirname(require.resolve('postman-collection/package.json')),'lib/superstring/dynamic-variables.js'),'utf8');
const names=[...new Set(source.match(/\$random[A-Za-z0-9]+/g)||[])];assert.ok(names.length>50,'catalog discovery incomplete');
const results=names.map(name=>{try{const input='{{'+name+'}}';const value=Property.replaceSubstitutions(input,[]);return {name,pass:typeof value==='string'&&value!==input&&value.length>0};}catch(e){return {name,pass:false,error:e.name};}});
fs.writeFileSync('dynamic-variables-result.json',JSON.stringify(results,null,2));assert.ok(results.every(x=>x.pass),JSON.stringify(results.filter(x=>!x.pass)));
