const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks, createMockRes } = require('./helpers/mockModule');

function loadPostCtrl(overrides = {}) {
  return loadWithMocks('server/controllers/postController.js', {
    mongoose: { Types: { ObjectId: { isValid: () => true } } },
    '../models/Post': {},
    '../models/Video': {},
    '../config/cloudinary': { uploader: { destroy: async () => ({ result: 'ok' }) } },
    ...overrides,
  });
}

test('createPost rejects invalid category, oversized content, and empty payload', async () => {
  const ctrl = loadPostCtrl();

  const badCat = createMockRes();
  await ctrl.createPost({ body: { content: 'hi', category: 'invalid' }, user: { id: 'u1' } }, badCat);
  assert.equal(badCat.statusCode, 400);

  const longRes = createMockRes();
  await ctrl.createPost({ body: { content: 'a'.repeat(2001) }, user: { id: 'u1' } }, longRes);
  assert.equal(longRes.statusCode, 400);

  const emptyRes = createMockRes();
  await ctrl.createPost({ body: {}, user: { id: 'u1' } }, emptyRes);
  assert.equal(emptyRes.statusCode, 400);
});

test('getPosts rejects invalid author ObjectId and slices merged feed per page', async () => {
  const ctrl = loadPostCtrl({
    mongoose: { Types: { ObjectId: { isValid: (v) => v === '507f1f77bcf86cd799439011' } } },
    '../models/Post': {
      find: () => ({
        populate: () => ({
          populate: () => ({
            populate: () => ({
              sort: () => ({
                limit: () => ({
                  lean: async () => [
                    { _id: 'p1', createdAt: '2026-01-04T00:00:00Z' },
                    { _id: 'p2', createdAt: '2026-01-02T00:00:00Z' },
                  ],
                }),
              }),
            }),
          }),
        }),
      }),
      countDocuments: async () => 2,
    },
    '../models/Video': {
      find: () => ({
        populate: () => ({
          sort: () => ({
            limit: () => ({
              lean: async () => [{ _id: 'v1', uploadTime: '2026-01-03T00:00:00Z' }],
            }),
          }),
        }),
      }),
      countDocuments: async () => 1,
    },
  });

  const badAuthorRes = createMockRes();
  await ctrl.getPosts({ query: { author: 'bad-id' } }, badAuthorRes);
  assert.equal(badAuthorRes.statusCode, 400);

  const pageRes = createMockRes();
  await ctrl.getPosts({ query: { page: '2', limit: '1' } }, pageRes);
  assert.equal(pageRes.statusCode, 200);
  assert.equal(pageRes.body.posts.length, 1);
  assert.equal(pageRes.body.posts[0]._id, 'v1');
  assert.equal(pageRes.body.totalPages, 3);
});

test('updatePost returns 404 when missing and 403 for non-author', async () => {
  const missingCtrl = loadPostCtrl({
    '../models/Post': { findById: async () => null },
  });
  const missingRes = createMockRes();
  await missingCtrl.updatePost({ params: { id: 'p1' }, body: { content: 'ok' }, user: { id: 'u1' } }, missingRes);
  assert.equal(missingRes.statusCode, 404);

  const forbiddenCtrl = loadPostCtrl({
    '../models/Post': { findById: async () => ({ author: 'owner-1' }) },
  });
  const forbiddenRes = createMockRes();
  await forbiddenCtrl.updatePost({ params: { id: 'p1' }, body: { content: 'ok' }, user: { id: 'other-2' } }, forbiddenRes);
  assert.equal(forbiddenRes.statusCode, 403);
});

test('deletePost enforces ownership and settles Cloudinary cleanup before deleting DB doc', async () => {
  const destroyed = [];
  let deletedId = null;
  const ctrl = loadPostCtrl({
    '../models/Post': {
      findById: async () => ({
        author: 'owner-1',
        images: [{ public_id: 'img-1' }, { public_id: 'img-2' }],
      }),
      findByIdAndDelete: async (id) => {
        deletedId = id;
      },
    },
    '../config/cloudinary': {
      uploader: {
        destroy: async (pid) => {
          destroyed.push(pid);
          if (pid === 'img-1') throw new Error('already gone');
          return { result: 'ok' };
        },
      },
    },
  });

  const forbiddenRes = createMockRes();
  await ctrl.deletePost({ params: { id: 'p1' }, user: { id: 'intruder' } }, forbiddenRes);
  assert.equal(forbiddenRes.statusCode, 403);

  const okRes = createMockRes();
  await ctrl.deletePost({ params: { id: 'p1' }, user: { id: 'owner-1' } }, okRes);
  assert.deepEqual(destroyed, ['img-1', 'img-2']);
  assert.equal(deletedId, 'p1');
  assert.deepEqual(okRes.body, { message: 'Post deleted successfully' });
});
