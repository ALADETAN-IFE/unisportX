const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks } = require('./helpers/mockModule');

test('Post schema defines category enum, maxlength, and indexes', () => {
  const schemas = [];
  const indexes = [];
  class Schema {
    constructor(def) {
      this.definition = def;
      this.virtuals = {};
      this.methods = {};
      schemas.push(this);
    }
    index(fields) {
      indexes.push(fields);
    }
    virtual(name) {
      const v = { get: () => v };
      this.virtuals[name] = v;
      return v;
    }
    set() {}
  }
  Schema.Types = { ObjectId: 'ObjectId' };

  loadWithMocks('server/models/Post.js', {
    mongoose: { Schema, model: () => ({}) },
  });

  const postSchema = schemas[schemas.length - 1];
  assert.equal(postSchema.definition.content.maxlength, 2000);
  assert.deepEqual(postSchema.definition.category.enum, [
    'sports',
    'general',
    'achievement',
    'training',
    'competition',
  ]);
  assert.ok(indexes.length >= 1);
});
