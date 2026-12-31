import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const typesDir = path.resolve(import.meta.dirname, '..', 'src', 'types');

test('modular domain type files exist and are re-exported by types/index.ts', () => {
  const indexSrc = fs.readFileSync(path.join(typesDir, 'index.ts'), 'utf8');
  for (const mod of ['user', 'comment', 'post', 'video', 'api', 'university', 'socket']) {
    assert.ok(fs.existsSync(path.join(typesDir, `${mod}.ts`)), `Missing ${mod}.ts`);
    assert.ok(indexSrc.includes(`export * from './${mod}'`), `Missing re-export for ${mod}`);
  }
});
