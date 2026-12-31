import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const readSrc = (...parts) =>
  fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', ...parts), 'utf8');

test('searchApi and SearchBar implement post and video search contract', () => {
  const apiSrc = readSrc('api', 'searchApi.ts');
  assert.match(apiSrc, /\/posts\/search/);
  assert.match(apiSrc, /\/videos\/search/);

  const barSrc = readSrc('components', 'SearchBar.tsx');
  assert.match(barSrc, /role="search"/);
  assert.match(barSrc, /type="search"/);
});
