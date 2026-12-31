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

test('getVideos clamps page/limit and returns pagination metadata', async () => {
  let capturedSkip = null;
  let capturedLimit = null;
  const ctrl = loadVideoCtrl({
    '../models/Video': {
      find: () => ({
        sort: () => ({
          skip: (s) => {
            capturedSkip = s;
            return {
              limit: (l) => {
                capturedLimit = l;
                return {
                  populate: () => ({
                    lean: async () => [{ _id: 'v1' }],
                  }),
                };
              },
            };
          },
        }),
      }),
      countDocuments: async () => 25,
    },
  });

  const res = createMockRes();
  await ctrl.getVideos({ query: { page: '2', limit: '500' } }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(capturedLimit, 100);
  assert.equal(capturedSkip, 100);
  assert.equal(res.body.currentPage, 2);
  assert.equal(res.body.totalPages, 1);
  assert.equal(res.body.totalVideos, 25);
});

test('getOneVideo returns 400 for invalid ObjectId and 404 when not found', async () => {
  const ctrl = loadVideoCtrl({
    mongoose: { Types: { ObjectId: { isValid: (id) => id === '507f1f77bcf86cd799439011' } } },
    '../models/Video': {
      findById: () => ({ lean: async () => null }),
    },
  });

  const badRes = createMockRes();
  await ctrl.getOneVideo({ params: { id: 'not-an-id' } }, badRes);
  assert.equal(badRes.statusCode, 400);

  const missingRes = createMockRes();
  await ctrl.getOneVideo({ params: { id: '507f1f77bcf86cd799439011' } }, missingRes);
  assert.equal(missingRes.statusCode, 404);
});
