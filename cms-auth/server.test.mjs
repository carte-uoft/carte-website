// Tests for the cms-auth adapter: the vendored Sveltia authenticator served
// over Node's http module, with GitHub's token endpoint mocked.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createHandler } from './server.mjs';

const ENV = {
  GITHUB_CLIENT_ID: 'Iv1.testclientid',
  GITHUB_CLIENT_SECRET: 'test-secret',
  ALLOWED_DOMAINS: 'carte.utoronto.ca',
};

let server;
let base;
let tokenRequests = [];
const realFetch = fetch;

before(async () => {
  global.fetch = async (url, options) => {
    const target = new URL(typeof url === 'string' ? url : url.url);
    if (target.hostname === 'github.com' && target.pathname === '/login/oauth/access_token') {
      const body = Object.fromEntries(new URLSearchParams(options?.body ?? ''));
      const json = typeof options?.body === 'string' && options.body.startsWith('{') ? JSON.parse(options.body) : body;
      tokenRequests.push(json);
      return Response.json(
        json.grant_type === 'refresh_token'
          ? { access_token: 'refreshed-token', refresh_token: 'new-refresh' }
          : { access_token: 'user-token', refresh_token: 'refresh-token' },
      );
    }
    return realFetch(url, options);
  };
  server = createServer(createHandler(ENV));
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});

after(async () => {
  global.fetch = realFetch;
  await new Promise((resolve) => server.close(resolve));
});

const get = (path, headers = {}) => realFetch(base + path, { headers, redirect: 'manual' });

test('/auth redirects to GitHub with our client ID and sets a secure CSRF cookie', async () => {
  const res = await get('/auth?provider=github&site_id=carte.utoronto.ca');
  assert.equal(res.status, 302);
  const location = new URL(res.headers.get('location'));
  assert.equal(location.origin + location.pathname, 'https://github.com/login/oauth/authorize');
  assert.equal(location.searchParams.get('client_id'), ENV.GITHUB_CLIENT_ID);
  const cookie = res.headers.get('set-cookie');
  assert.match(cookie, /^csrf-token=github_[0-9a-f]{32};/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.equal(location.searchParams.get('state'), cookie.match(/github_([0-9a-f]{32})/)[1]);
});

test('/auth refuses a site that is not carte.utoronto.ca', async () => {
  const res = await get('/auth?provider=github&site_id=evil.example.com');
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /UNSUPPORTED_DOMAIN/);
  assert.doesNotMatch(html, /user-token/);
});

test('/callback refuses a state that does not match the cookie', async () => {
  const res = await get('/callback?code=abc&state=' + 'a'.repeat(32), {
    Cookie: 'csrf-token=github_' + 'b'.repeat(32),
  });
  const html = await res.text();
  assert.match(html, /CSRF_DETECTED/);
  assert.doesNotMatch(html, /user-token/);
});

test('/callback with a matching state exchanges the code and hands the token to the CMS', async () => {
  tokenRequests = [];
  const state = 'c'.repeat(32);
  const res = await get(`/callback?code=the-code&state=${state}`, { Cookie: `csrf-token=github_${state}` });
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /user-token/);
  assert.match(html, /refresh-token/);
  // The page only posts the token to the allowed domain (embedded as an escaped pattern)
  assert.match(html, /carte\\*\.utoronto\\*\.ca/);
  assert.equal(tokenRequests.length, 1);
  assert.equal(tokenRequests[0].code, 'the-code');
  assert.equal(tokenRequests[0].client_secret, ENV.GITHUB_CLIENT_SECRET);
  // The CSRF cookie is deleted
  assert.match(res.headers.get('set-cookie'), /csrf-token=deleted/);
});

test('token refresh: allowed origin gets CORS headers and a new token', async () => {
  const res = await realFetch(base + '/auth', {
    method: 'POST',
    headers: { Origin: 'https://carte.utoronto.ca', 'Content-Type': 'application/json' },
    body: JSON.stringify({ grant_type: 'refresh_token', refresh_token: 'refresh-token' }),
  });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('access-control-allow-origin'), 'https://carte.utoronto.ca');
  assert.equal((await res.json()).access_token, 'refreshed-token');
});

test('token refresh: other origins are refused', async () => {
  const res = await realFetch(base + '/auth', {
    method: 'POST',
    headers: { Origin: 'https://evil.example.com', 'Content-Type': 'application/json' },
    body: JSON.stringify({ grant_type: 'refresh_token', refresh_token: 'refresh-token' }),
  });
  assert.equal(res.status, 403);
  assert.equal(res.headers.get('access-control-allow-origin'), null);
});

test('unknown paths return 404', async () => {
  const res = await get('/anything-else');
  assert.equal(res.status, 404);
});

test('oversized request bodies are rejected before reaching the authenticator', async () => {
  const res = await realFetch(base + '/auth', {
    method: 'POST',
    headers: { Origin: 'https://carte.utoronto.ca', 'Content-Type': 'application/json' },
    body: 'x'.repeat(20_000),
  });
  assert.equal(res.status, 413);
});

test('GET and HEAD /healthz return 200', async () => {
  const res = await get('/healthz');
  assert.equal(res.status, 200);
  assert.equal(await res.text(), 'ok');
  const head = await realFetch(base + '/healthz', { method: 'HEAD' });
  assert.equal(head.status, 200);
});
