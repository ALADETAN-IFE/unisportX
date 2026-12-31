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

test('universitiesProxy trims country and passes it as axios params', async () => {
  let captured = null;
  const { universitiesProxy } = loadWithMocks('server/controllers/hipolabsUniversitiesProxy.js', {
    axios: {
      get: async (url, opts) => {
        captured = { url, opts };
        return { data: [{ name: 'University of Lagos' }] };
      },
    },
  });

  const res = createMockRes();
  await universitiesProxy({ query: { country: '  Nigeria  ' } }, res);

  assert.equal(captured.url, 'http://universities.hipolabs.com/search');
  assert.deepEqual(captured.opts, { params: { country: 'Nigeria' } });
  assert.deepEqual(res.body, [{ name: 'University of Lagos' }]);
});

test('universitiesProxy returns 500 when upstream request fails', async () => {
  const { universitiesProxy } = loadWithMocks('server/controllers/hipolabsUniversitiesProxy.js', {
    axios: {
      get: async () => {
        throw new Error('upstream down');
      },
    },
  });

  const res = createMockRes();
  await universitiesProxy({ query: { country: 'Nigeria' } }, res);

  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, { error: 'Failed to fetch universities' });
});
