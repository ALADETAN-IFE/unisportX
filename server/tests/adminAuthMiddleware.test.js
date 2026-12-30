const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks, createMockRes } = require('./helpers/mockModule');

test('adminAuth returns 401 when token cookie is missing', async () => {
  const adminAuth = loadWithMocks('server/middleware/adminAuth.js', {
    jsonwebtoken: { verify: () => ({ user: { id: 'a1' } }) },
    '../models/User': { findById: async () => null },
  });

  const req = { cookies: {} };
  const res = createMockRes();
  let calledNext = false;
  await adminAuth(req, res, () => {
    calledNext = true;
  });

  assert.equal(calledNext, false);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { msg: 'No token, authorization denied' });
});
