import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'utils', 'universitySelector.ts'), 'utf8');

test('universitySelector queries Wikidata SPARQL and server universities proxy', () => {
  assert.match(src, /https:\/\/query\.wikidata\.org\/sparql/);
  assert.match(src, /encodeURIComponent\(query\)/);
  assert.match(src, /if \(!countryName\) \{\s*return \[\];/);
  assert.match(src, /\/universities\?country=/);
});
