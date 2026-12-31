const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks, createMockRes } = require('./helpers/mockModule');

test('allUser excludes sensitive token and password fields in projection', async () => {
  let capturedProjection = null;
  const ctrl = loadWithMocks('server/controllers/adminController.js', {
    '../models/User': {
      find: async (_filter, projection) => {
        capturedProjection = projection;
        return [{ _id: 'u1', username: 'alice' }];
      },
    },
    '../models/Video': {},
  });

  const res = createMockRes();
  await ctrl.allUser({}, res);

  assert.equal(res.statusCode, 200);
  assert.equal(capturedProjection.password, 0);
  assert.equal(capturedProjection.resetPasswordToken, 0);
  assert.equal(capturedProjection.verificationToken, 0);
});

test('deleteUser prevents admins from deleting their own account', async () => {
  const ctrl = loadWithMocks('server/controllers/adminController.js', {
    '../models/User': { findByIdAndDelete: async () => null },
    '../models/Video': {},
  });

  const res = createMockRes();
  await ctrl.deleteUser({ params: { id: 'admin-1' }, user: { id: 'admin-1' } }, res);

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { message: 'Admins cannot delete their own account' });
});

test('deleteUser returns 404 when target user is not found', async () => {
  const ctrl = loadWithMocks('server/controllers/adminController.js', {
    '../models/User': { findByIdAndDelete: async () => null },
    '../models/Video': {},
  });

  const res = createMockRes();
  await ctrl.deleteUser({ params: { id: 'user-2' }, user: { id: 'admin-1' } }, res);

  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, { message: 'User not found' });
});
