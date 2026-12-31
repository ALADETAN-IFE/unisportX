import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'api', 'axiosInstance.ts'), 'utf8');

test('axiosInstance uses withCredentials and VITE_SERVER_URL baseURL', () => {
  assert.match(src, /baseURL:\s*import\.meta\.env\.VITE_SERVER_URL/);
  assert.match(src, /withCredentials:\s*true/);
});

test('axiosInstance handles 401 via response interceptor instead of pre-request auth check', () => {
  assert.match(src, /interceptors\.response\.use/);
  assert.doesNotMatch(src, /interceptors\.request\.use/);
  assert.match(src, /status === 401/);
  assert.match(src, /forceLogout\(\)/);
  assert.match(src, /\/login\?expired=1/);
});
