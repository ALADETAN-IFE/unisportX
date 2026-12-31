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
