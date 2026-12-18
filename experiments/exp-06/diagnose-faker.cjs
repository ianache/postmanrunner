const fs=require('node:fs'),path=require('node:path'),{createRequire}=require('node:module');
const sdk=createRequire(require.resolve('postman-collection/package.json'));
const report=[];
(async()=>{for(const [origin,req] of [['root',require],['sdk',sdk]])for(const spec of ['@faker-js/faker','@faker-js/faker/locale/en']){
try{const resolved=req.resolve(spec),raw=req(spec),esm=await import(require('node:url').pathToFileURL(resolved).href);let dir=path.dirname(resolved),version;while(dir!==path.dirname(dir)){const p=path.join(dir,'package.json');if(fs.existsSync(p)){const pkg=JSON.parse(fs.readFileSync(p));if(pkg.name==='@faker-js/faker'){version=pkg.version;break;}}dir=path.dirname(dir);}
const shape=x=>({keys:Object.keys(x||{}),candidates:Object.fromEntries(['fakerEN','faker','default','self'].map(k=>{const v=k==='self'?x:x?.[k];return [k,{location:typeof v?.location?.city,address:typeof v?.address?.city}]}))});
report.push({origin,spec,resolved,version,cjs:shape(raw),esm:shape(esm)});
}catch(e){report.push({origin,spec,error:e.message});}}
fs.mkdirSync('evidence',{recursive:true});fs.writeFileSync('evidence/faker-resolution.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));})().catch(e=>{console.error(e);process.exitCode=1;});
