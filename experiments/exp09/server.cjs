const http = require('node:http');
const movies = new Map();
http.createServer((req, res) => {
  const env = req.headers['x-environment'];
  res.setHeader('Content-Type', 'application/json');
  if (!['dev', 'qa'].includes(env)) { res.writeHead(400); return res.end(JSON.stringify({ error: 'invalid environment' })); }
  const store = movies.get(env) || new Map(); movies.set(env, store);
  if (req.method === 'POST' && req.url === '/reset') { store.clear(); return res.end(JSON.stringify({ environment: env, reset: true })); }
  if (req.method === 'GET' && req.url === '/movies') return res.end(JSON.stringify({ environment: env, movies: [...store.values()] }));
  if (req.method === 'POST' && req.url === '/movies') {
    let body = ''; req.on('data', chunk => { body += chunk; if (body.length > 10000) req.destroy(); });
    return req.on('end', () => {
      try {
        const movie = JSON.parse(body);
        if (!movie.id || !movie.title || movie.year < 1888 || !Number.isInteger(movie.year)) { res.writeHead(400); return res.end(JSON.stringify({ error: 'invalid movie' })); }
        store.set(movie.id, movie); res.writeHead(201); res.end(JSON.stringify({ environment: env, movie }));
      } catch { res.writeHead(400); res.end(JSON.stringify({ error: 'invalid JSON' })); }
    });
  }
  res.writeHead(404); res.end(JSON.stringify({ error: 'not found' }));
}).listen(3210, '127.0.0.1', () => console.log('API: http://127.0.0.1:3210'));
