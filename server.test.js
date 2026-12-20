import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { handleRequest } from './server.js';

let baseUrl;
let server;

before(async () => {
  server = createServer(handleRequest);
  await new Promise((resolve) => server.listen(0, resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test('GET /health returns 200 ok', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'ok');
});

test('GET / serves the landing page', async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Deployed with DeployFlow/);
});

test('GET /api/hello greets by name', async () => {
  const res = await fetch(`${baseUrl}/api/hello?name=Ahmad`);
  assert.deepEqual(await res.json(), { message: 'Hello, Ahmad!' });
});

test('unknown routes return 404', async () => {
  const res = await fetch(`${baseUrl}/nope`);
  assert.equal(res.status, 404);
});
