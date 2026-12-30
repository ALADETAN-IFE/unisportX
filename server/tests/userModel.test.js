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
