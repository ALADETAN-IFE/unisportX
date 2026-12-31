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

test('notificationApi, NotificationBell, Header, and SocketContext wire notifications', () => {
  const apiSrc = readSrc('api', 'notificationApi.ts');
  assert.match(apiSrc, /\/notifications/);
  assert.match(apiSrc, /\/notifications\/read-all/);
  assert.match(readSrc('components', 'NotificationBell.tsx'), /Mark all read/);
  assert.match(readSrc('components', 'Header.tsx'), /<NotificationBell \/>/);
  assert.match(readSrc('context', 'SocketContext.tsx'), /joinUserRoom/);
});
