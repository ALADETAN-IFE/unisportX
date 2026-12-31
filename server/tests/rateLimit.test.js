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

test('createRateLimiter returns 429 with custom message when max is exceeded', () => {
  const limiter = createRateLimiter({
    windowMs: 60_000,
    max: 2,
    message: 'Slow down!',
  });

  for (let i = 0; i < 2; i += 1) {
    limiter({ ip: '10.0.0.2' }, createMockRes(), () => {});
  }

  let blockedNext = false;
  const blockedRes = createMockRes();
  limiter({ ip: '10.0.0.2' }, blockedRes, () => {
    blockedNext = true;
  });

  assert.equal(blockedNext, false);
  assert.equal(blockedRes.statusCode, 429);
  assert.deepEqual(blockedRes.body, { message: 'Slow down!' });
});

test('createRateLimiter resets counter after windowMs elapses', () => {
  const origNow = Date.now;
  let fakeNow = 1_000_000;
  Date.now = () => fakeNow;

  try {
    const limiter = createRateLimiter({ windowMs: 1_000, max: 1 });
    let nextCalls = 0;

    limiter({ ip: '10.0.0.3' }, createMockRes(), () => { nextCalls += 1; });
    const blockedRes = createMockRes();
    limiter({ ip: '10.0.0.3' }, blockedRes, () => { nextCalls += 1; });
    assert.equal(blockedRes.statusCode, 429);

    fakeNow += 1_500;
    limiter({ ip: '10.0.0.3' }, createMockRes(), () => { nextCalls += 1; });
    assert.equal(nextCalls, 2);
  } finally {
    Date.now = origNow;
  }
});

test('createRateLimiter isolates counters across different client IPs', () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 1 });
  let secondIpAllowed = false;

  limiter({ ip: '10.0.0.4' }, createMockRes(), () => {});
  limiter({ ip: '10.0.0.5' }, createMockRes(), () => {
    secondIpAllowed = true;
  });

  assert.equal(secondIpAllowed, true);
});
