const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks, createMockRes } = require('./helpers/mockModule');

test('getUserProfile validates ObjectId and returns profile with stats', async () => {
  const ctrl = loadWithMocks('server/controllers/userProfileController.js', {
    mongoose: { Types: { ObjectId: { isValid: (id) => id === '507f1f77bcf86cd799439011' } } },
    '../models/User': {
      findById: () => ({
        select: () => ({
          lean: async () => ({ _id: '507f1f77bcf86cd799439011', username: 'athlete', isActive: true }),
        }),
      }),
    },
    '../models/Post': { countDocuments: async () => 4 },
    '../models/Video': { countDocuments: async () => 2 },
  });

  const badRes = createMockRes();
  await ctrl.getUserProfile({ params: { id: 'bad' } }, badRes);
  assert.equal(badRes.statusCode, 400);

  const okRes = createMockRes();
  await ctrl.getUserProfile({ params: { id: '507f1f77bcf86cd799439011' } }, okRes);
  assert.equal(okRes.statusCode, 200);
  assert.deepEqual(okRes.body.stats, { postCount: 4, videoCount: 2 });
});

test('updateMyProfile rejects bio longer than 300 chars', async () => {
  const ctrl = loadWithMocks('server/controllers/userProfileController.js', {
    mongoose: { Types: { ObjectId: { isValid: () => true } } },
    '../models/User': {},
    '../models/Post': {},
    '../models/Video': {},
  });

  const res = createMockRes();
  await ctrl.updateMyProfile({ body: { bio: 'x'.repeat(301) }, user: { id: 'u1' } }, res);
  assert.equal(res.statusCode, 400);
});
