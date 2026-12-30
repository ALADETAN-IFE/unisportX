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
