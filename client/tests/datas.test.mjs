import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const datas = await import(pathToFileURL(path.resolve(import.meta.dirname, '..', 'src', 'utils', 'datas.ts')).href);

test('features list contains 5 non-empty feature cards', () => {
  assert.equal(datas.features.length, 5);
  for (const item of datas.features) {
    assert.ok(item.icon.length > 0);
    assert.ok(item.title.length > 0);
    assert.ok(item.description.length > 0);
  }
});

test('testimonials list contains valid author names, roles, and quotes', () => {
  assert.equal(datas.testimonials.length, 3);
  for (const item of datas.testimonials) {
    assert.ok(item.name.length > 0);
    assert.ok(item.role.length > 0);
    assert.ok(item.content.length > 10);
  }
});
