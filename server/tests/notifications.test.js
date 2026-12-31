const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks, createMockRes } = require('./helpers/mockModule');

test('notificationController lists notifications and validates ID on markNotificationRead', async () => {
  const ctrl = loadWithMocks('server/controllers/notificationController.js', {
    mongoose: { Types: { ObjectId: { isValid: (id) => id === '507f1f77bcf86cd799439011' } } },
    '../models/Notification': {
      find: () => ({
        populate: () => ({
          sort: () => ({
            limit: () => ({
              lean: async () => [{ _id: 'n1', message: 'New comment' }],
            }),
          }),
        }),
      }),
      countDocuments: async () => 1,
      findOneAndUpdate: () => ({ lean: async () => null }),
      updateMany: async () => ({ modifiedCount: 1 }),
    },
  });

  const listRes = createMockRes();
  await ctrl.getNotifications({ user: { id: 'u1' } }, listRes);
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.unreadCount, 1);

  const badIdRes = createMockRes();
  await ctrl.markNotificationRead({ params: { id: 'bad' }, user: { id: 'u1' } }, badIdRes);
  assert.equal(badIdRes.statusCode, 400);

  const readAllRes = createMockRes();
  await ctrl.markAllNotificationsRead({ user: { id: 'u1' } }, readAllRes);
  assert.equal(readAllRes.statusCode, 200);
});
