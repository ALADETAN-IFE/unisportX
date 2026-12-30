const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks, createMockRes } = require('./helpers/mockModule');

test('generateToken signs JWT with user id and 7d expiry', () => {
  let signArgs = null;
  const { generateToken } = loadWithMocks('server/utils/tokenGeneration.js', {
    dotenv: { config: () => {} },
    jsonwebtoken: {
      sign: (payload, secret, opts) => {
        signArgs = { payload, secret, opts };
        return 'signed.jwt.token';
      },
    },
  });

  const prevSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-secret';
  try {
    const res = createMockRes();
    const token = generateToken({ id: 'user-42' }, res);
    assert.equal(token, 'signed.jwt.token');
    assert.deepEqual(signArgs.payload, { user: { id: 'user-42' } });
    assert.equal(signArgs.secret, 'test-secret');
    assert.deepEqual(signArgs.opts, { expiresIn: '7d' });
  } finally {
    if (prevSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevSecret;
  }
});

test('generateToken sets httpOnly cookie with production/dev sameSite', () => {
  const { generateToken } = loadWithMocks('server/utils/tokenGeneration.js', {
    dotenv: { config: () => {} },
    jsonwebtoken: { sign: () => 'jwt-value' },
  });

  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const res = createMockRes();
    generateToken({ id: 'user-99' }, res);
    assert.equal(res.cookies.length, 1);
    assert.equal(res.cookies[0].name, 'token');
    assert.equal(res.cookies[0].value, 'jwt-value');
    assert.equal(res.cookies[0].options.httpOnly, true);
    assert.equal(res.cookies[0].options.secure, true);
    assert.equal(res.cookies[0].options.sameSite, 'None');
    assert.equal(res.cookies[0].options.path, '/');
  } finally {
    process.env.NODE_ENV = prevEnv;
  }
});
