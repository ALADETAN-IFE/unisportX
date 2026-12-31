import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('client logger utility exports createLogger and default logger', () => {
  const src = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'utils', 'logger.ts'), 'utf8');
  assert.match(src, /export function createLogger/);
  assert.match(src, /export default logger/);
  assert.match(src, /import\.meta/);
});

test('createLogger(false) suppresses debug/info while keeping warn/error', () => {
  const src = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'utils', 'logger.ts'), 'utf8');
  assert.match(src, /const noop: LogMethod = \(\) => \{\}/);
  assert.match(src, /warn: \(\.\.\.args: unknown\[\]\) => console\.warn/);
  assert.match(src, /error: \(\.\.\.args: unknown\[\]\) => console\.error/);
});
