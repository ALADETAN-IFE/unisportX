const test = require('node:test');
const assert = require('node:assert/strict');
const { escapeRegex, buildSearchRegex, parsePagination } = require('../utils/searchHelpers');

test('escapeRegex escapes special ReDoS characters', () => {
  assert.equal(escapeRegex('a+b*(c)?'), 'a\\+b\\*\\(c\\)\\?');
});

test('buildSearchRegex rejects blank or >100 char queries and matches case-insensitively', () => {
  assert.equal(buildSearchRegex('   '), null);
  assert.equal(buildSearchRegex('a'.repeat(101)), null);
  const rx = buildSearchRegex('Basketball');
  assert.ok(rx.test('Varsity basketball finals'));
});

test('parsePagination clamps page and limit cleanly', () => {
  assert.deepEqual(parsePagination({ page: '-2', limit: '999' }), { page: 1, limit: 50, skip: 0 });
  assert.deepEqual(parsePagination({ page: '3', limit: '15' }), { page: 3, limit: 15, skip: 30 });
});
