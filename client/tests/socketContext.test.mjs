import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'context', 'SocketContext.tsx'), 'utf8');

test('SocketContext falls back to VITE_SERVER_URL base origin when VITE_SERVER_URL2 is unset', () => {
  assert.match(src, /import\.meta\.env\.VITE_SERVER_URL2/);
  assert.match(src, /import\.meta\.env\.VITE_SERVER_URL\?\.replace\(/);
  assert.match(src, /withCredentials:\s*true/);
});

test('SocketContext exposes joinPost, leavePost, and closes socket on unmount', () => {
  assert.match(src, /socket\.emit\('join-post', postId\)/);
  assert.match(src, /socket\.emit\('leave-post', postId\)/);
  assert.match(src, /newSocket\.close\(\)/);
});
