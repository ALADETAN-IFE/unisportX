const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks, createMockRes } = require('./helpers/mockModule');

function loadAuthCtrl(overrides = {}) {
  return loadWithMocks('server/controllers/authController.js', {
    bcryptjs: { compare: async () => false },
    jsonwebtoken: { verify: () => ({ user: { id: 'u1' } }) },
    'google-auth-library': { OAuth2Client: class {} },
    '../models/User': { findOne: async () => null },
    '../utils/tokenGeneration': { generateToken: () => 'tok' },
    '../lib/mail': {
      sendVerificationEmail: async () => true,
      sendWelcomeEmail: async () => true,
      sendPasswordResetEmail: async () => true,
    },
    ...overrides,
  });
}

test('signup rejects missing fields, invalid email format, and short password', async () => {
  const ctrl = loadAuthCtrl();

  const emptyRes = createMockRes();
  await ctrl.signup({ body: { username: '', email: 'a@b.com', password: 'password123' } }, emptyRes);
  assert.equal(emptyRes.statusCode, 400);

  const badEmailRes = createMockRes();
  await ctrl.signup({ body: { username: 'alice', email: 'not-an-email', password: 'password123' } }, badEmailRes);
  assert.equal(badEmailRes.statusCode, 400);
  assert.match(badEmailRes.body.message, /valid email/i);

  const shortPwRes = createMockRes();
  await ctrl.signup({ body: { username: 'alice', email: 'alice@uni.edu', password: '123' } }, shortPwRes);
  assert.equal(shortPwRes.statusCode, 400);
  assert.match(shortPwRes.body.message, /at least 6/i);
});
