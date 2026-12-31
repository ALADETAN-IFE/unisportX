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

test('toggleUserStatus blocks self-toggle and non-boolean isActive', async () => {
  const ctrl = loadWithMocks('server/controllers/adminController.js', {
    '../models/User': { findByIdAndUpdate: async () => null },
    '../models/Video': {},
  });

  const selfRes = createMockRes();
  await ctrl.toggleUserStatus(
    { params: { id: 'admin-1' }, body: { isActive: false }, user: { id: 'admin-1' } },
    selfRes
  );
  assert.equal(selfRes.statusCode, 400);

  const typeRes = createMockRes();
  await ctrl.toggleUserStatus(
    { params: { id: 'user-2' }, body: { isActive: 'false' }, user: { id: 'admin-1' } },
    typeRes
  );
  assert.equal(typeRes.statusCode, 400);
  assert.deepEqual(typeRes.body, { message: 'isActive boolean is required' });
});

test('deleteVideo returns 404 when missing and 200 when deleted', async () => {
  const missingCtrl = loadWithMocks('server/controllers/adminController.js', {
    '../models/User': {},
    '../models/Video': { findByIdAndDelete: async () => null },
  });
  const missingRes = createMockRes();
  await missingCtrl.deleteVideo({ params: { id: 'v1' } }, missingRes);
  assert.equal(missingRes.statusCode, 404);

  const okCtrl = loadWithMocks('server/controllers/adminController.js', {
    '../models/User': {},
    '../models/Video': { findByIdAndDelete: async () => ({ title: 'Finals' }) },
  });
  const okRes = createMockRes();
  await okCtrl.deleteVideo({ params: { id: 'v2' } }, okRes);
  assert.equal(okRes.statusCode, 200);
  assert.match(okRes.body.message, /Finals/);
});
