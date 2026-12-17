import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { handleRequest } from './server.mjs';

let server;
let port;
let mockFetch;
const realFetch = fetch;

before(async () => {
  global.fetch = async (url, options) => {
    try {
      const parsed = new URL(typeof url === 'string' ? url : url.url);
      if (parsed.hostname === 'api.resend.com') return mockFetch(url, options);
    } catch {
      // Fall through to real fetch for non-URL inputs or unparsable values.
    }
    return realFetch(url, options);
  };
  server = createServer(handleRequest);
  await new Promise(resolve => server.listen(0, resolve));
  port = server.address().port;
});

after(async () => {
  global.fetch = realFetch;
  await new Promise(resolve => server.close(resolve));
});

const post = (body) =>
  fetch(`http://localhost:${port}/api/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

test('returns 400 when email is missing', async () => {
  const res = await post({ firstName: 'Jane' });
  assert.equal(res.status, 400);
  const json = await res.json();
  assert.equal(json.error, 'Valid email required');
});

test('returns 400 when email is invalid format', async () => {
  const res = await post({ email: 'notanemail' });
  assert.equal(res.status, 400);
  const json = await res.json();
  assert.equal(json.error, 'Valid email required');
});

test('returns 400 when email is longer than 254 characters', async () => {
  mockFetch = async () => ({ ok: true, json: async () => ({}) });
  const res = await post({ email: 'jane@' + 'a'.repeat(250) + '.com' });
  assert.equal(res.status, 400);
});

test('returns 400 when email is not a string', async () => {
  const res = await post({ email: ['jane@example.com'] });
  assert.equal(res.status, 400);
});

test('returns 413 when the body is too large', async () => {
  const res = await post({ email: 'jane@example.com', firstName: 'x'.repeat(20_000) });
  assert.equal(res.status, 413);
  const json = await res.json();
  assert.equal(json.error, 'Request too large');
});

test('returns 200 on successful subscription', async () => {
  mockFetch = async () => ({ ok: true, json: async () => ({ id: 'contact_123' }) });
  const res = await post({ email: 'jane@example.com', firstName: 'Jane', lastName: 'Smith' });
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.deepEqual(json, { success: true });
});

test('sends correct payload to Resend', async () => {
  let capturedBody;
  mockFetch = async (url, options) => {
    capturedBody = JSON.parse(options.body);
    return { ok: true, json: async () => ({}) };
  };

  await post({
    email: 'jane@example.com',
    firstName: 'Jane',
    lastName: 'Smith',
    organization: 'UofT',
    academicUnit: 'Engineering',
    affiliationTypes: ['Graduate Student', 'Faculty'],
  });

  assert.equal(capturedBody.email, 'jane@example.com');
  assert.equal(capturedBody.first_name, 'Jane');
  assert.equal(capturedBody.last_name, 'Smith');
  assert.equal(capturedBody.unsubscribed, false);
  assert.equal(capturedBody.properties.organization, 'UofT');
  assert.equal(capturedBody.properties.academic_unit, 'Engineering');
  assert.equal(capturedBody.properties.affiliation_type, 'Graduate Student, Faculty');
});

test('returns 500 when Resend API fails', async () => {
  mockFetch = async () => ({ ok: false, status: 422, json: async () => ({ message: 'Invalid' }) });
  const res = await post({ email: 'bad@example.com' });
  assert.equal(res.status, 500);
  const json = await res.json();
  assert.equal(json.error, 'Failed to subscribe');
});

test('returns 404 for unknown routes', async () => {
  const res = await fetch(`http://localhost:${port}/other`, { method: 'POST', body: '{}' });
  assert.equal(res.status, 404);
});

test('GET and HEAD /healthz return 200', async () => {
  const res = await fetch(`http://localhost:${port}/healthz`);
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.deepEqual(json, { ok: true });
  const head = await fetch(`http://localhost:${port}/healthz`, { method: 'HEAD' });
  assert.equal(head.status, 200);
});

test('passes an AbortSignal timeout to the Resend fetch', async () => {
  let capturedSignal;
  mockFetch = async (url, options) => {
    capturedSignal = options?.signal;
    return { ok: true, json: async () => ({}) };
  };

  const res = await post({ email: 'jane@example.com' });
  assert.equal(res.status, 200);
  assert.ok(capturedSignal instanceof AbortSignal, 'Resend fetch must receive an AbortSignal timeout');
});
