const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks, createMockRes } = require('./helpers/mockModule');

function loadVideoCtrl(overrides = {}) {
  return loadWithMocks('server/controllers/videoController.js', {
    axios: { post: async () => ({ headers: {} }) },
    mongoose: { Types: { ObjectId: { isValid: () => true } } },
    '../config/youtubeAuth': { oauth2Client: { getAccessToken: async () => ({ token: 'yt' }) } },
    '../models/Video': {},
    '../models/User': { findById: async () => null },
    ...overrides,
  });
}

test('initResumableUpload validates required metadata, length, MIME type, and fileSize', async () => {
  const ctrl = loadVideoCtrl();

  const missingRes = createMockRes();
  await ctrl.initResumableUpload({ body: { title: 'Match' }, user: { id: 'u1' } }, missingRes);
  assert.equal(missingRes.statusCode, 400);

  const longTitleRes = createMockRes();
  await ctrl.initResumableUpload(
    {
      body: {
        title: 'x'.repeat(151),
        country: 'NG',
        schoolName: 'UNILAG',
        description: 'Highlights',
        mimeType: 'video/mp4',
        fileSize: 1000,
      },
      user: { id: 'u1' },
    },
    longTitleRes
  );
  assert.equal(longTitleRes.statusCode, 400);

  const badMimeRes = createMockRes();
  await ctrl.initResumableUpload(
    {
      body: {
        title: 'Finals',
        country: 'NG',
        schoolName: 'UNILAG',
        description: 'Highlights',
        mimeType: 'image/png',
        fileSize: 1000,
      },
      user: { id: 'u1' },
    },
    badMimeRes
  );
  assert.equal(badMimeRes.statusCode, 400);

  const badSizeRes = createMockRes();
  await ctrl.initResumableUpload(
    {
      body: {
        title: 'Finals',
        country: 'NG',
        schoolName: 'UNILAG',
        description: 'Highlights',
        mimeType: 'video/mp4',
        fileSize: 0,
      },
      user: { id: 'u1' },
    },
    badSizeRes
  );
  assert.equal(badSizeRes.statusCode, 400);
});

test('completeResumableUpload rejects missing videoId and missing metadata', async () => {
  const ctrl = loadVideoCtrl();

  const noIdRes = createMockRes();
  await ctrl.completeResumableUpload({ body: { videoId: '  ' }, user: { id: 'u1' } }, noIdRes);
  assert.equal(noIdRes.statusCode, 400);

  const noMetaRes = createMockRes();
  await ctrl.completeResumableUpload(
    { body: { videoId: 'yt-123', title: 'Goal' }, user: { id: 'u1' } },
    noMetaRes
  );
  assert.equal(noMetaRes.statusCode, 400);
});
