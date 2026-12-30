import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('client logger utility exports createLogger and default logger', () => {
  const src = fs.readFileSync(path.resolve('client/src/utils/logger.ts'), 'utf8');
  assert.match(src, /export function createLogger/);
  assert.match(src, /export default logger/);
  assert.match(src, /import\.meta/);
});
