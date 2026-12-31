import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const readComp = (...parts) =>
  fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', ...parts), 'utf8');

test('modal components expose role="dialog" and aria-modal="true"', () => {
  for (const name of ['DeletePostConfirm.tsx', 'LogoutConfirm.tsx', 'EditPost.tsx', 'ResendVerification.tsx']) {
    const src = readComp('components', name);
    assert.match(src, /role="dialog"/, `Missing role=dialog in ${name}`);
    assert.match(src, /aria-modal="true"/, `Missing aria-modal=true in ${name}`);
  }
});
