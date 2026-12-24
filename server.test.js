import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { calculateBmi } from './bmi.js';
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

test('GET / serves the BMI calculator', async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /<h1>BMI Calculator<\/h1>/);
  assert.doesNotMatch(html, /\{\{/);
});

test('GET /api/hello greets by name', async () => {
  const res = await fetch(`${baseUrl}/api/hello?name=Ahmad`);
  assert.deepEqual(await res.json(), { message: 'Hello, Ahmad!' });
});

test('unknown routes return 404', async () => {
  const res = await fetch(`${baseUrl}/nope`);
  assert.equal(res.status, 404);
});

test('GET /bmi.js serves the module as JavaScript', async () => {
  const res = await fetch(`${baseUrl}/bmi.js`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /^text\/javascript/);
});

test('calculateBmi computes value, category and healthy range', () => {
  const { bmi, category, healthyKg } = calculateBmi(175, 70);
  assert.equal(bmi, 22.9);
  assert.equal(category.id, 'healthy');
  assert.deepEqual(healthyKg.map(Math.round), [57, 76]);
});

test('calculateBmi puts boundary values in the higher category', () => {
  // At 200 cm, BMI is weight / 4.
  const categoryAt = (bmi) => calculateBmi(200, bmi * 4).category.id;
  assert.equal(categoryAt(18.4), 'under');
  assert.equal(categoryAt(18.5), 'healthy');
  assert.equal(categoryAt(24.9), 'healthy');
  assert.equal(categoryAt(25), 'over');
  assert.equal(categoryAt(30), 'obese');
});

test('calculateBmi rejects missing or implausible input', () => {
  assert.equal(calculateBmi(NaN, 70), null);
  assert.equal(calculateBmi(1.75, 70), null);
  assert.equal(calculateBmi(175, 0), null);
});
