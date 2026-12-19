// Separate-process HTTP target for the B02 benchmark. It runs in its own Node
// process so the server does not share an event loop with the Postman Runtime.
const http=require('node:http');
const port=Number(process.env.PORT||8081);
http.createServer((q,r)=>{r.statusCode=200;r.end('ok');}).listen(port,'127.0.0.1',()=>console.log('bench target listening on '+port));
