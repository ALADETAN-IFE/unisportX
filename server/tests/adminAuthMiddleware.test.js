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

test('adminAuth returns 403 when user role is not admin', async () => {
  const adminAuth = loadWithMocks('server/middleware/adminAuth.js', {
    jsonwebtoken: { verify: () => ({ user: { id: 'u1' } }) },
    '../models/User': { findById: async () => ({ _id: 'u1', isActive: true, role: 'user' }) },
  });

  const req = { cookies: { token: 'valid' } };
  const res = createMockRes();
  await adminAuth(req, res, () => {});

  assert.equal(res.statusCode, 403);
  assert.deepEqual(res.body, { msg: 'Admin privileges required' });
});

test('adminAuth returns 401 when admin account is deactivated', async () => {
  const adminAuth = loadWithMocks('server/middleware/adminAuth.js', {
    jsonwebtoken: { verify: () => ({ user: { id: 'a2' } }) },
    '../models/User': { findById: async () => ({ _id: 'a2', isActive: false, role: 'admin' }) },
  });

  const req = { cookies: { token: 'valid' } };
  const res = createMockRes();
  await adminAuth(req, res, () => {});

  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { msg: 'User not found or deactivated' });
});

test('adminAuth calls next() for active admin user', async () => {
  const adminAuth = loadWithMocks('server/middleware/adminAuth.js', {
    jsonwebtoken: { verify: () => ({ user: { id: 'a3' } }) },
    '../models/User': { findById: async () => ({ _id: 'a3', isActive: true, role: 'admin' }) },
  });

  const req = { cookies: { token: 'valid' } };
  const res = createMockRes();
  let calledNext = false;
  await adminAuth(req, res, () => {
    calledNext = true;
  });

  assert.equal(calledNext, true);
  assert.deepEqual(req.user, { id: 'a3' });
});
