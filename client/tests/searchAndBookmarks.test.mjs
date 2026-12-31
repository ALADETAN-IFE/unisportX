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

test('bookmarkApi, BookmarkButton, SavedPage, and Route wire /app/saved', () => {
  const apiSrc = readSrc('api', 'bookmarkApi.ts');
  assert.match(apiSrc, /\/bookmarks/);
  assert.match(readSrc('components', 'BookmarkButton.tsx'), /aria-pressed=\{bookmarked\}/);
  assert.match(readSrc('pages', 'SavedPage.tsx'), /Saved Items/);
  assert.match(readSrc('routes', 'Route.tsx'), /path:\s*"saved"/);
});
