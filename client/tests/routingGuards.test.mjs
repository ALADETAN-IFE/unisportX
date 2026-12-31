import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('PrivateRouting uses React Router useLocation and redirects unauthenticated users', () => {
  const src = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'layout', 'PrivateRouting.tsx'), 'utf8');
  assert.match(src, /useLocation/);
  assert.match(src, /location\.pathname/);
  assert.match(src, /<Navigate to="\/login"/);
});
