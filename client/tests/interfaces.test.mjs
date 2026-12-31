import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'interface.ts'), 'utf8');

test('interface.ts exports UserData, Post, Video, and Role domain types', () => {
  assert.match(src, /UserData/);
  assert.match(src, /Role/);
  assert.match(src, /Post/);
  assert.match(src, /Video/);
});
