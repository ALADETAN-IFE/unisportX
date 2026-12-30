const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks, createMockRes } = require('./helpers/mockModule');

test('auth middleware returns 401 when token cookie is missing', async () => {
  const auth = loadWithMocks('server/middleware/auth.js', {
    jsonwebtoken: { verify: () => ({ user: { id: 'u1' } }) },
    '../models/User': { findById: () => ({ select: async () => null }) },
  });

  const req = { cookies: {} };
  const res = createMockRes();
  let calledNext = false;

  await auth(req, res, () => {
    calledNext = true;
  });

  assert.equal(calledNext, false);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { msg: 'No token, authorization denied' });
});

test('auth middleware returns 401 when jwt.verify throws', async () => {
  const auth = loadWithMocks('server/middleware/auth.js', {
    jsonwebtoken: {
      verify: () => {
        throw new Error('invalid signature');
      },
    },
    '../models/User': { findById: () => ({ select: async () => null }) },
  });

  const req = { cookies: { token: 'bad.jwt.token' } };
  const res = createMockRes();
  await auth(req, res, () => {});

  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { msg: 'Token is not valid' });
});
