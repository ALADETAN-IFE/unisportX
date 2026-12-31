const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks } = require('./helpers/mockModule');

test('upload middleware configures 5MB fileSize limit and exports handlers', () => {
  let capturedConfig = null;
  const multerMock = (cfg) => {
    capturedConfig = cfg;
    return {
      single: (field) => ({ kind: 'single', field }),
      array: (field, max) => ({ kind: 'array', field, max }),
    };
  };
  multerMock.memoryStorage = () => ({ kind: 'memory' });

  const mod = loadWithMocks('server/middleware/upload.js', { multer: multerMock });

  assert.equal(capturedConfig.limits.fileSize, 5 * 1024 * 1024);
  assert.deepEqual(mod.uploadSingle, { kind: 'single', field: 'image' });
  assert.deepEqual(mod.uploadMultiple, { kind: 'array', field: 'images', max: 10 });
});

test('upload fileFilter accepts image/* and rejects non-image MIME types', () => {
  let capturedFilter = null;
  const multerMock = (cfg) => {
    capturedFilter = cfg.fileFilter;
    return { single: () => {}, array: () => {} };
  };
  multerMock.memoryStorage = () => ({});

  loadWithMocks('server/middleware/upload.js', { multer: multerMock });

  let accepted = null;
  capturedFilter({}, { mimetype: 'image/png' }, (err, ok) => {
    accepted = { err, ok };
  });
  assert.deepEqual(accepted, { err: null, ok: true });

  let rejected = null;
  capturedFilter({}, { mimetype: 'application/pdf' }, (err, ok) => {
    rejected = { err, ok };
  });
  assert.equal(rejected.ok, false);
  assert.match(rejected.err.message, /Only image files are allowed/);
});
