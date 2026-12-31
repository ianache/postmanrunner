const http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),Runtime=require('postman-runtime'),{Collection}=require('postman-collection');
(async()=>{
const root=process.env.VAULT_TOKEN, secret=crypto.randomBytes(24).toString('hex'), results=[];
// Register values that leak-scan.py must not find in output, reports or logs.
// The dev root token is excluded: Vault dev mode prints it at startup.
const canary=v=>{if(process.env.CANARY_FILE)fs.appendFileSync(process.env.CANARY_FILE,v+'\n');return v;};canary(secret);
async function api(path,token=root,data){const r=await fetch('http://127.0.0.1:8200/v1/'+path,{method:data?'POST':'GET',headers:{'X-Vault-Token':token,'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined});if(!r.ok)throw Error('Vault HTTP '+r.status);return r.status===204?{}:r.json();}
await api('secret/data/qa/runtime',root,{data:{client_secret:secret}});
await api('sys/policies/acl/runtime-qa',root,{policy:'path "secret/data/qa/runtime" { capabilities = ["read"] }\npath "secret/data/qa/absent" { capabilities = ["read"] }'});
const token=canary((await api('auth/token/create',root,{policies:['runtime-qa'],no_default_policy:true})).auth.client_token);
const resolved=(await api('secret/data/qa/runtime',token)).data.data.client_secret;
let received=0;const server=http.createServer((q,r)=>{received++;r.statusCode=q.headers.authorization==='Bearer '+secret?200:401;r.end('ok');});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const target='http://127.0.0.1:'+server.address().port+'/api';
try{
function validate(item){if(item.request.url!==target)throw Error('destination denied');if(item.event?.some(e=>e.listen==='prerequest'||e.listen==='test'))throw Error('untrusted script denied');}
const item={name:'authorized',request:{method:'GET',url:target,header:[{key:'Authorization',value:'Bearer '+resolved}]}};
validate(item);
for(const bad of [{request:{url:'http://example.invalid'}},{request:{url:target},event:[{listen:'prerequest',script:{exec:['pm.sendRequest("http://example.invalid")']}}]},{request:{url:target},event:[{listen:'test',script:{exec:['console.log(pm.variables)']}}]}]){assert.throws(()=>validate(bad));results.push({test:'policy rejection',pass:true});}
let status;await new Promise((ok,fail)=>new Runtime.Runner().run(new Collection({info:{name:'vault integration',schema:'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'},item:[item]}),{requester:{followRedirects:false}},(e,run)=>{if(e)return fail(e);run.start({request:(err,c,response)=>{if(err)return;status=response.code;},done:e=>e?fail(e):ok()});}));
assert.equal(status,200);assert.equal(received,1);results.push({test:'authorized runtime injection',pass:true});
await assert.rejects(async()=>{const value=(await api('secret/data/qa/absent',token)).data.data.client_secret;await fetch(target,{headers:{Authorization:'Bearer '+value}});},/Vault HTTP 404/);
assert.equal(received,1,'no request may be sent when the secret is missing');results.push({test:'missing secret fails closed',pass:true});
const expired=canary((await api('auth/token/create',root,{policies:['runtime-qa'],ttl:'1s',explicit_max_ttl:'1s'})).auth.client_token);
await new Promise(r=>setTimeout(r,3000));await assert.rejects(()=>api('secret/data/qa/runtime',expired));results.push({test:'expired token rejected',pass:true});
await api('auth/token/revoke',root,{token});await assert.rejects(()=>api('secret/data/qa/runtime',token));results.push({test:'revoked token rejected',pass:true});
const report=JSON.stringify({scope:'restricted script-free prototype',results},null,2);
for(const value of [secret,token,expired,root])for(const variant of [value,Buffer.from(value).toString('base64'),encodeURIComponent(value)])assert.ok(!report.includes(variant));
fs.writeFileSync('exp-06-runtime-result.json',report);console.log('Restricted integration checks passed:',results.length);
}finally{server.close();}
})().catch(()=>{console.error('Integration failed; diagnostic suppressed to avoid secret exposure');process.exitCode=1});
