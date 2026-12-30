const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks } = require('./helpers/mockModule');

function loadUserSchema() {
  let capturedSchema = null;
  class Schema {
    constructor(def, opts) {
      this.definition = def;
      this.options = opts;
      this.hooks = [];
    }
    pre(event, fn) {
      this.hooks.push({ event, fn });
    }
  }
  const mongooseMock = {
    Schema,
    model: (name, schema) => {
      capturedSchema = { name, schema };
      return capturedSchema;
    },
  };
  loadWithMocks('server/models/User.js', {
    mongoose: mongooseMock,
    bcryptjs: { genSalt: async () => 'salt', hash: async (v) => `hashed:${v}` },
  });
  return capturedSchema;
}

test('User schema hides sensitive fields with select: false', () => {
  const { name, schema } = loadUserSchema();
  assert.equal(name, 'User');
  assert.equal(schema.definition.password.select, false);
  assert.equal(schema.definition.verificationToken.select, false);
  assert.equal(schema.definition.resetPasswordToken.select, false);
  assert.deepEqual(schema.definition.role.enum, ['user', 'admin']);
  assert.equal(schema.definition.isActive.default, true);
});

test('User schema requires password only when googleId is absent and hashes on save', async () => {
  const { schema } = loadUserSchema();
  const requiredFn = schema.definition.password.required;

  assert.equal(requiredFn.call({ googleId: undefined }), true);
  assert.equal(requiredFn.call({ googleId: 'google-123' }), false);

  const preSave = schema.hooks.find((h) => h.event === 'save').fn;
  const doc = {
    password: 'Password123!',
    isModified: (field) => field === 'password',
  };
  let nextCalled = false;
  await preSave.call(doc, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(doc.password, 'hashed:Password123!');
});
