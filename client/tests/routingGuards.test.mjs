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

test('AdminRoute checks role === "admin" without artificial render-body timers', () => {
  const src = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'layout', 'AdminRoute.tsx'), 'utf8');
  assert.match(src, /role !== "admin"/);
  assert.match(src, /<Navigate to="\/app" replace \/>/);
  assert.doesNotMatch(src, /setTimeout/);
});
