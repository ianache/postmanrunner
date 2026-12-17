const http=require('node:http');
const assert=require('node:assert/strict');
const newman=require('newman');
const Runtime=require('postman-runtime');
const {Collection}=require('postman-collection');
const fs=require('node:fs');
(async()=>{
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify({method:req.method,path:req.url,header:req.headers['x-probe']||null}));});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
const base='http://127.0.0.1:'+server.address().port;
const collection={info:{name:'EXP-01 smoke',schema:'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'},item:[{name:'probe',request:{method:'GET',url:base+'/probe',header:[{key:'X-Probe',value:'{{probe}}'}]},event:[{listen:'prerequest',script:{exec:["pm.variables.set('probe','synthetic');"]}},{listen:'test',script:{exec:["pm.test('status',()=>pm.response.to.have.status(200));","pm.test('variable',()=>pm.expect(pm.response.json().header).to.eql('synthetic'));"]}}]}]};
const baseline=await new Promise((resolve,reject)=>newman.run({collection},(err,s)=>err?reject(err):resolve({failures:s.run.failures.length,assertions:s.run.stats.assertions.total})));
const candidate=await new Promise((resolve,reject)=>{let assertions=0,failures=0;new Runtime.Runner().run(new Collection(collection),{},(err,run)=>{if(err)return reject(err);run.start({assertion:(cursor,items)=>{for(const a of items){assertions++;if(a.error)failures++;}},exception:()=>{failures++;},request:(err)=>{if(err)failures++;},done:err=>err?reject(err):resolve({assertions,failures})});});});
const result={experiment:'EXP-01',scope:'single smoke case only',baseline,candidate,versions:{node:process.version,newman:require('newman/package.json').version,runtime:require('postman-runtime/package.json').version,sdk:require('postman-collection/package.json').version}};
fs.writeFileSync('smoke-result.json',JSON.stringify(result,null,2));console.log(result);assert.deepEqual(baseline,{failures:0,assertions:2});assert.deepEqual(candidate,{failures:0,assertions:2});
}finally{server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
