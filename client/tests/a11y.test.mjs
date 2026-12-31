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

test('icon-only action buttons provide aria-label attributes', () => {
  assert.match(readComp('components', 'ScrollToTopBtn.tsx'), /aria-label="Scroll to top"/);
  assert.match(readComp('components', 'Header.tsx'), /aria-expanded=\{mobileMenuOpen\}/);
  assert.match(readComp('components', 'PostCard.tsx'), /aria-label="Edit post"/);
  assert.match(readComp('components', 'PostCard.tsx'), /aria-label="Delete post"/);
  assert.match(readComp('components', 'InstallPrompt.tsx'), /aria-label="Dismiss iOS install instructions"/);
});

test('status banners and loading states expose polite live regions', () => {
  assert.match(readComp('components', 'NetworkActivity.tsx'), /aria-live="polite"/);
  assert.match(readComp('components', 'LoadingScreen.tsx'), /aria-live="polite"/);
  assert.match(readComp('components', 'Footer.tsx'), /alt="UniSportX logo"/);
});
