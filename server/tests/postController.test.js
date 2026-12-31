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
