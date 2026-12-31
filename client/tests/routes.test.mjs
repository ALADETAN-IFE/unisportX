import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'routes', 'Route.tsx'), 'utf8');

test('Route.tsx registers public auth and legal routes', () => {
  for (const routePath of ['signup', 'login', 'auth/callback', 'forgot-password', 'verify-email/:token', 'reset-password', 'privacy', 'terms']) {
    assert.ok(src.includes(`path: "${routePath}"`), `Missing route ${routePath}`);
  }
});

test('Route.tsx protects /app and /app/manage with PRroute and AdminRoute', () => {
  assert.match(src, /path:\s*"app"/);
  assert.match(src, /element:\s*<PRroute \/>/);
  assert.match(src, /path:\s*"videos"/);
  assert.match(src, /path:\s*"manage"/);
  assert.match(src, /<AdminRoute>/);
});
