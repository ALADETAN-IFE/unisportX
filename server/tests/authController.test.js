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

test('login rejects non-string credentials and deactivated accounts', async () => {
  const ctrl = loadAuthCtrl({
    bcryptjs: { compare: async () => true },
    '../models/User': {
      findOne: () => ({
        select: async () => ({
          _id: 'u1',
          email: 'a@uni.edu',
          password: 'hash',
          isVerified: true,
          isActive: false,
        }),
      }),
    },
  });

  const nosqlRes = createMockRes();
  await ctrl.login({ body: { email: { $ne: '' }, password: 'secret' } }, nosqlRes);
  assert.equal(nosqlRes.statusCode, 400);

  const inactiveRes = createMockRes();
  await ctrl.login({ body: { email: 'a@uni.edu', password: 'secret' } }, inactiveRes);
  assert.equal(inactiveRes.statusCode, 403);
  assert.match(inactiveRes.body.message, /deactivated/i);
});

test('logout clears token cookie with httpOnly and path=/', () => {
  const ctrl = loadAuthCtrl();
  const res = createMockRes();
  ctrl.logout({}, res);

  assert.equal(res.cookies.length, 1);
  assert.equal(res.cookies[0].name, 'token');
  assert.equal(res.cookies[0].value, '');
  assert.equal(res.cookies[0].options.httpOnly, true);
  assert.equal(res.cookies[0].options.path, '/');
  assert.deepEqual(res.body, { success: true, msg: 'Logged out successfully' });
});

test('forgotPassword returns generic 200 when email is unknown', async () => {
  const ctrl = loadAuthCtrl({
    '../models/User': { findOne: async () => null },
  });
  const res = createMockRes();
  await ctrl.forgotPassword({ body: { email: 'missing@uni.edu' } }, res);

  assert.equal(res.statusCode, 200);
  assert.match(res.body.message, /If your email is in our system/);
});

test('resendVerification returns generic 200 when user is missing or already verified', async () => {
  const ctrl = loadAuthCtrl({
    '../models/User': { findOne: async () => ({ isVerified: true }) },
  });
  const res = createMockRes();
  await ctrl.resendVerification({ body: { email: 'verified@uni.edu' } }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.match(res.body.message, /If your email is registered/);
});
