const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks, createMockRes } = require('./helpers/mockModule');

test('Bookmark schema configures compound unique index on user, itemType, itemId', () => {
  const indexes = [];
  class Schema {
    constructor(def) {
      this.definition = def;
    }
    index(fields, opts) {
      indexes.push({ fields, opts });
    }
  }
  Schema.Types = { ObjectId: 'ObjectId' };
  loadWithMocks('server/models/Bookmark.js', { mongoose: { Schema, model: () => ({}) } });
  assert.equal(indexes[0].opts.unique, true);
  assert.deepEqual(indexes[0].fields, { user: 1, itemType: 1, itemId: 1 });
});

test('bookmarkController validates itemType and ObjectId on add and remove', async () => {
  const ctrl = loadWithMocks('server/controllers/bookmarkController.js', {
    mongoose: { Types: { ObjectId: { isValid: (id) => id === '507f1f77bcf86cd799439011' } } },
    '../models/Bookmark': {
      findOne: () => ({ lean: async () => null }),
      create: async (doc) => ({ _id: 'b1', ...doc }),
      findOneAndDelete: async () => null,
    },
  });

  const badType = createMockRes();
  await ctrl.addBookmark({ body: { itemType: 'comment', itemId: '507f1f77bcf86cd799439011' }, user: { id: 'u1' } }, badType);
  assert.equal(badType.statusCode, 400);

  const okAdd = createMockRes();
  await ctrl.addBookmark({ body: { itemType: 'post', itemId: '507f1f77bcf86cd799439011' }, user: { id: 'u1' } }, okAdd);
  assert.equal(okAdd.statusCode, 201);

  const missingRemove = createMockRes();
  await ctrl.removeBookmark({ params: { itemId: '507f1f77bcf86cd799439011' }, user: { id: 'u1' } }, missingRemove);
  assert.equal(missingRemove.statusCode, 404);
});
