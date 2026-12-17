// Regression checks for the carte-web container healthcheck and PID 1 reaping.
// See Phase 1-3 diagnosis: Alpine BusyBox wget delegates https:// to /usr/bin/ssl_client
// without waitpid(), leaking 1 zombie per healthcheck even on HTTP 200 when Caddy is PID 1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;

function getDockerfileHealthcheck() {
  const dockerfile = readFileSync(join(ROOT, 'Dockerfile'), 'utf8');
  // Join backslash-continued lines before matching HEALTHCHECK.
  const unfolded = dockerfile.replace(/\\\r?\n\s*/g, ' ');
  const match = unfolded.match(/^HEALTHCHECK\s+(.+)$/m);
  return match ? match[1] : null;
}

test('Dockerfile healthcheck probes plain HTTP instead of BusyBox wget over HTTPS', () => {
  const healthcheck = getDockerfileHealthcheck();
  assert.ok(healthcheck, 'Dockerfile must define a HEALTHCHECK');
  assert.doesNotMatch(
    healthcheck,
    /\bwget\b.*\bhttps:\/\//,
    'BusyBox wget over https:// spawns unreaped /usr/bin/ssl_client zombies on Alpine',
  );
  assert.match(
    healthcheck,
    /http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//,
    'HEALTHCHECK should probe a local plain-HTTP endpoint',
  );
});

function getComposeServiceBlock(compose, serviceName) {
  const lines = compose.split(/\r?\n/);
  const start = lines.findIndex((line) => line === `  ${serviceName}:`);
  if (start === -1) return null;
  const body = [];
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    if (/^\S/.test(line) || /^  \S/.test(line)) break;
    body.push(line);
  }
  return body.join('\n');
}

test('docker-compose web service enables init: true to reap orphaned child processes', () => {
  const compose = readFileSync(join(ROOT, 'infra/docker-compose.yml'), 'utf8');
  const webBlock = getComposeServiceBlock(compose, 'web');
  assert.ok(webBlock, 'infra/docker-compose.yml must define a web service');
  assert.match(
    webBlock,
    /^    init:\s*true\b/m,
    'web service must set init: true so Docker runs tini as PID 1 to reap orphans',
  );
});
