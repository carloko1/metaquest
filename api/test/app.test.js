import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/server.js';

test('GET /health responde ok', async () => {
  const app = buildApp({ logger: false });
  const res = await app.inject({ method: 'GET', url: '/health' });
  assert.equal(res.statusCode, 200);
  assert.equal(res.json().ok, true);
  await app.close();
});

test('POST /v1/sessions sin token = 401', async () => {
  const app = buildApp({ logger: false });
  const res = await app.inject({ method: 'POST', url: '/v1/sessions', payload: {} });
  assert.equal(res.statusCode, 401);
  await app.close();
});
