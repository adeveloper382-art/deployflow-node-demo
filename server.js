import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const readAsset = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const bmiModule = readAsset('./bmi.js');
const page = readAsset('./index.html')
  .replace('{{NODE}}', process.version)
  .replace('{{COMMIT}}', (process.env.GIT_SHA || 'local').slice(0, 7));

export function handleRequest(req, res) {
  const url = new URL(req.url ?? '/', 'http://localhost');

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', uptimeSeconds: Math.round(process.uptime()) }));
    return;
  }

  if (url.pathname === '/api/hello') {
    const name = url.searchParams.get('name') || 'world';
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: `Hello, ${name}!` }));
    return;
  }

  if (url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(page);
    return;
  }

  if (url.pathname === '/bmi.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
    res.end(bmiModule);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
}

// Start listening only when run directly (tests import handleRequest).
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('server.js')) {
  const port = Number(process.env.PORT) || 3000;
  createServer(handleRequest).listen(port, () => {
    console.log(`Listening on port ${port}`);
  });
}
