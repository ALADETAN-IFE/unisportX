const test = require('node:test');
const assert = require('node:assert/strict');
const { createRateLimiter } = require('../middleware/rateLimit');
const { createMockRes } = require('./helpers/mockModule');

test('createRateLimiter allows requests under max limit', () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 3 });
  let nextCount = 0;

  for (let i = 0; i < 3; i += 1) {
    const req = { ip: '10.0.0.1' };
    const res = createMockRes();
    limiter(req, res, () => {
      nextCount += 1;
    });
  }

  assert.equal(nextCount, 3);
});
