const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks, createMockRes } = require('./helpers/mockModule');

test('universitiesProxy returns 400 when country query param is missing or blank', async () => {
  const { universitiesProxy } = loadWithMocks('server/controllers/hipolabsUniversitiesProxy.js', {
    axios: { get: async () => ({ data: [] }) },
  });

  const res = createMockRes();
  await universitiesProxy({ query: { country: '   ' } }, res);

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { error: 'Valid country query parameter is required' });
});
