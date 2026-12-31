import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const readSrc = (...parts) =>
  fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', ...parts), 'utf8');

test('profileApi, ProfilePage, and Route wire /app/profile/:id', () => {
  const apiSrc = readSrc('api', 'profileApi.ts');
  assert.match(apiSrc, /\/users\/\$\{userId\}\/profile/);
  assert.match(apiSrc, /\/users\/profile/);
  assert.match(readSrc('pages', 'ProfilePage.tsx'), /Save Profile/);
  assert.match(readSrc('routes', 'Route.tsx'), /path:\s*"profile\/:id"/);
});
