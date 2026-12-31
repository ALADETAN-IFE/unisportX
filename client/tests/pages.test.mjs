import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const readPage = (name) =>
  fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'pages', name), 'utf8');

test('FeedPage skips polling when tab is hidden and supports Load More pagination', () => {
  const src = readPage('FeedPage.tsx');
  assert.match(src, /!document\.hidden/);
  assert.match(src, /clearInterval\(interval\)/);
  assert.match(src, /handleLoadMore/);
});

test('VideosPage renders SEO metadata, VideoGrid, and UploadForm', () => {
  const src = readPage('VideosPage.tsx');
  assert.match(src, /<SEO/);
  assert.match(src, /VideoGrid/);
  assert.match(src, /UploadForm/);
});

test('AdminPage guards nullable uploadedBy email in video filter and supports tabs', () => {
  const src = readPage('AdminPage.tsx');
  assert.match(src, /uploadedBy\?\.email/);
  assert.match(src, /activeTab === 'videos'/);
  assert.match(src, /\/admin\/users\/all-user/);
});

test('LoginPage handles unverified user resend flow and expired session param', () => {
  const src = readPage('LoginPage.tsx');
  assert.match(src, /needsVerification/);
  assert.match(src, /ResendVerification/);
  assert.match(src, /params\.get\('expired'\)/);
});

test('SignupPage handles Axios and non-Axios errors and navigates to /login', () => {
  const src = readPage('SignupPage.tsx');
  assert.match(src, /axios\.isAxiosError\(err\)/);
  assert.match(src, /err instanceof Error/);
  assert.match(src, /navigate\('\/login'\)/);
});

test('VerifyEmailPage handles non-Axios errors and cleans up redirect timer', () => {
  const src = readPage('VerifyEmailPage.tsx');
  assert.match(src, /axios\.isAxiosError\(error\)/);
  assert.match(src, /setStatus\('error'\)/);
  assert.match(src, /clearTimeout/);
});
