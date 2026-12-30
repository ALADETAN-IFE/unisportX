const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks } = require('./helpers/mockModule');

test('Video schema defines required fields, nested school fields, and defaults', () => {
  let capturedDef = null;
  class Schema {
    constructor(def) {
      capturedDef = def;
    }
    index() {}
  }
  Schema.Types = { ObjectId: 'ObjectId' };

  loadWithMocks('server/models/Video.js', {
    mongoose: { Schema, model: () => ({}) },
  });

  assert.equal(capturedDef.title.required, true);
  assert.equal(capturedDef.country.required, true);
  assert.equal(capturedDef.youtubeLink.required, true);
  assert.equal(capturedDef.description.required, true);
  assert.equal(capturedDef.school.name.required, true);
  assert.equal(capturedDef.eventType.default, 'General');
  assert.equal(capturedDef.uploadedBy.ref, 'User');
});
