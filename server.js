import { createServer } from 'node:http';

const startedAt = new Date();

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
    res.end(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>DeployFlow Node Demo</title>
    <style>
      body { font-family: system-ui, sans-serif; background: #0f1117; color: #e6e6e6;
             display: grid; place-items: center; min-height: 100vh; margin: 0; }
      main { text-align: center; padding: 2rem; }
      h1 { font-size: 2rem; margin-bottom: .5rem; }
      code { background: #1d2030; padding: .15rem .4rem; border-radius: 4px; }
      p { color: #a0a4b8; }
    </style>
  </head>
  <body>
    <main>
      <h1>Deployed with DeployFlow</h1>
      <p>Node ${process.version} on Azure Container Apps</p>
      <p>Commit <code>${(process.env.GIT_SHA || 'local').slice(0, 7)}</code> · started ${startedAt.toISOString()}</p>
      <p>Try <code>/api/hello?name=you</code> or <code>/health</code></p>
    </main>
  </body>
</html>`);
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
