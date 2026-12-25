const http=require('node:http'),assert=require('node:assert/strict'),fs=require('node:fs'),newman=require('newman'),Runtime=require('postman-runtime'),{Collection}=require('postman-collection');
(async()=>{
const server=http.createServer((q,r)=>{let body='';q.on('data',c=>body+=c);q.on('end',()=>{r.statusCode=q.url==='/missing'?404:q.url==='/error'?500:200;r.setHeader('Content-Type','application/json');if(q.url==='/cookie')r.setHeader('Set-Cookie','probe=abc; Path=/');r.end(JSON.stringify({method:q.method,path:q.url,body,headers:q.headers}));});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const cases=[
['get','GET','/probe','pm.response.to.have.status(200)'],
['post','POST','/probe','pm.expect(pm.response.json().body).to.eql("hello")',{body:{mode:'raw',raw:'hello'}}],
['put','PUT','/probe','pm.expect(pm.response.json().method).to.eql("PUT")'],
['patch','PATCH','/probe','pm.expect(pm.response.json().method).to.eql("PATCH")'],
['delete','DELETE','/probe','pm.expect(pm.response.json().method).to.eql("DELETE")'],
['query','GET','/probe?a=1','pm.expect(pm.response.json().path).to.eql("/probe?a=1")'],
['404','GET','/missing','pm.response.to.have.status(404)'],
['500','GET','/error','pm.response.to.have.status(500)'],
['header','GET','/probe','pm.expect(pm.response.json().headers["x-probe"]).to.eql("abc")',{header:[{key:'X-Probe',value:'abc'}]}],
['bearer','GET','/probe','pm.expect(pm.response.json().headers.authorization).to.eql("Bearer synthetic")',{auth:{type:'bearer',bearer:[{key:'token',value:'synthetic',type:'string'}]}}],
['basic','GET','/probe','pm.expect(pm.response.json().headers.authorization).to.eql("Basic dTpw")',{auth:{type:'basic',basic:[{key:'username',value:'u'},{key:'password',value:'p'}]}}],
['local-variable','GET','/probe','pm.expect(pm.response.json().headers["x-probe"]).to.eql("abc")',{header:[{key:'X-Probe',value:'{{probe}}'}]},"pm.variables.set('probe','abc')"],
['collection-variable','GET','/probe','pm.expect(pm.response.json().headers["x-probe"]).to.eql("abc")',{header:[{key:'X-Probe',value:'{{probe}}'}]},"pm.collectionVariables.set('probe','abc')"],
['environment-variable','GET','/probe','pm.expect(pm.environment.get("probe")).to.eql("abc")',{},"pm.environment.set('probe','abc')"],
['global-variable','GET','/probe','pm.expect(pm.globals.get("probe")).to.eql("abc")',{},"pm.globals.set('probe','abc')"],
['json','POST','/probe','pm.expect(JSON.parse(pm.response.json().body).a).to.eql(1)',{body:{mode:'raw',raw:'{"a":1}'}}],
['cookie','GET','/probe','pm.expect(pm.response.json().headers.cookie).to.include("probe=abc")'],
['response-header','GET','/probe','pm.expect(pm.response.headers.get("Content-Type")).to.include("application/json")'],
['failed-assertion','GET','/probe','pm.expect(1).to.eql(2)',{},null,1],
['stop-flow','GET','/probe','pm.response.to.have.status(200)',{},null,0,true]
];
const results=[];
try{for(const [name,method,path,test,extra={},pre,expected=0,stop] of cases){
const item={name,request:{method,url:base+path,...extra},event:[{listen:'test',script:{exec:["pm.test('"+name+"',()=>{"+test+"});",...(stop?['pm.execution.setNextRequest(null);']:[])]}}]};if(pre)item.event.unshift({listen:'prerequest',script:{exec:[pre]}});
// The cookie case first receives Set-Cookie, then asserts it is sent back.
const setup=name==='cookie'?[{name:'set-cookie',request:{method:'GET',url:base+'/cookie'}}]:[];
const collection={info:{name,schema:'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'},item:[...setup,item,...(stop?[{name:'must-not-run',request:{method:'GET',url:base+'/probe'},event:[{listen:'test',script:{exec:["pm.test('unexpected',()=>pm.expect(false).to.be.true);"]}}]}]:[])]};
const a=await new Promise((resolve,reject)=>newman.run({collection},(e,s)=>e?reject(e):resolve({assertions:s.run.stats.assertions.total,failures:s.run.failures.length})));
const b=await new Promise((resolve,reject)=>{let assertions=0,failures=0;new Runtime.Runner().run(new Collection(collection),{},(e,run)=>{if(e)return reject(e);run.start({assertion:(c,items)=>{for(const x of items){assertions++;if(x.error)failures++;}},exception:()=>failures++,request:e=>{if(e)failures++;},done:e=>e?reject(e):resolve({assertions,failures})});});});
results.push({name,baseline:a,candidate:b,pass:a.assertions===1&&b.assertions===1&&a.failures===expected&&b.failures===expected});
}}finally{server.close();fs.writeFileSync('exp-01-result.json',JSON.stringify({results,node:process.version},null,2));}
console.log(JSON.stringify(results));assert.equal(results.length,20);assert.ok(results.every(x=>x.pass));
})().catch(e=>{console.error(e);process.exitCode=1});
