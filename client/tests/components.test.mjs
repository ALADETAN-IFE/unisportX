import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const readSrc = (...parts) =>
  fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', ...parts), 'utf8');

test('Header uses forceLogout and does not contain commented token debug code', () => {
  const src = readSrc('components', 'Header.tsx');
  assert.match(src, /forceLogout/);
  assert.doesNotMatch(src, /getToken/);
  assert.match(src, /LogoutConfirm/);
});

test('Footer renders navigation links and dynamic copyright year', () => {
  const src = readSrc('components', 'Footer.tsx');
  assert.match(src, /to="\/"/);
  assert.match(src, /to="\/app\/videos"/);
  assert.match(src, /to="\/app"/);
  assert.match(src, /new Date\(\)\.getFullYear\(\)/);
});

test('PostCard supports reactions, comments navigation, edit, and delete', () => {
  const src = readSrc('components', 'PostCard.tsx');
  assert.match(src, /onPostUpdated/);
  assert.match(src, /EditPost/);
  assert.match(src, /DeletePostConfirm/);
});

test('VideoCard renders YouTube embed and displays video metadata', () => {
  const src = readSrc('components', 'VideoCard.tsx');
  assert.match(src, /youtube\.com\/embed\//);
  assert.match(src, /<iframe/);
  assert.match(src, /video\.title/);
});

test('CreatePost compresses uploaded images and submits multipart post data', () => {
  const src = readSrc('components', 'CreatePost.tsx');
  assert.match(src, /imageCompression/);
  assert.match(src, /FormData/);
  assert.match(src, /\/posts/);
});

test('EditPost submits PUT request via customAxios and notifies parent', () => {
  const src = readSrc('components', 'EditPost.tsx');
  assert.match(src, /customAxios\.put/);
  assert.match(src, /onPostUpdated/);
});

test('DeletePostConfirm exposes confirm and close handlers', () => {
  const src = readSrc('components', 'DeletePostConfirm.tsx');
  assert.match(src, /onConfirm/);
  assert.match(src, /onClose/);
});

test('LogoutConfirm exposes confirm, close, and isLoggingOut props', () => {
  const src = readSrc('components', 'LogoutConfirm.tsx');
  assert.match(src, /onConfirm/);
  assert.match(src, /onClose/);
  assert.match(src, /isLoggingOut/);
});

test('Comment component formats date and supports handleDeleteComment', () => {
  const src = readSrc('components', 'Comment.tsx');
  assert.match(src, /handleDeleteComment/);
  assert.match(src, /formatDate/);
  assert.match(src, /comment\.content/);
});

test('UploadForm uses direct resumable YouTube init and complete endpoints', () => {
  const src = readSrc('components', 'UploadForm.tsx');
  assert.match(src, /\/videos\/init-upload/);
  assert.match(src, /axios\.put\(uploadUrl/);
  assert.match(src, /\/videos\/complete-upload/);
});

test('VideoGrid fetches /videos/get-videos and renders filtered video embeds', () => {
  const src = readSrc('components', 'VideoGrid.tsx');
  assert.match(src, /\/videos\/get-videos/);
  assert.match(src, /getYouTubeEmbedUrl/);
  assert.match(src, /filteredVideos/);
});

test('UniSelect uses WikidataCountryBinding and avoids explicit any types', () => {
  const src = readSrc('components', 'UniSelect.tsx');
  assert.match(src, /interface WikidataCountryBinding/);
  assert.doesNotMatch(src, /:\s*any\b/);
});

test('AdminViewUsers renders active status badge and toggle/delete actions', () => {
  const src = readSrc('components', 'Admin', 'AdminViewUsers.tsx');
  assert.match(src, /toggleUserStatus/);
  assert.match(src, /deleteUser/);
  assert.match(src, /'Active'/);
  assert.match(src, /'Inactive'/);
});

test('AdminViewVideos builds YouTube embed URL and wires deleteVideo', () => {
  const src = readSrc('components', 'Admin', 'AdminViewVideos.tsx');
  assert.match(src, /getYouTubeEmbedUrl/);
  assert.match(src, /deleteVideo/);
});
