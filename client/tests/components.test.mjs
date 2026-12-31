import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const readSrc = (...parts) =>
  fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', ...parts), 'utf8');

test('Header uses forceLogout and does not contain commented token debug code', () => {
  const src = readSrc('components', 'Header.tsx');
  assert.match(src, /forceLogout/);
  assert.doesNotMatch(src, /getToken/);
  assert.match(src, /LogoutConfirm/);
});
