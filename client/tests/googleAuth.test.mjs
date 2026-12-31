import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'utils', 'GoogleAuth.ts'), 'utf8');

test('handleGoogleLogin generates cryptographic nonce via window.crypto.getRandomValues', () => {
  assert.match(src, /window\.crypto\.getRandomValues/);
  assert.doesNotMatch(src, /Math\.random\(\)/);
  assert.match(src, /encodeURIComponent\(redirectUri\)/);
  assert.match(src, /&nonce=\$\{nonce\}/);
});
