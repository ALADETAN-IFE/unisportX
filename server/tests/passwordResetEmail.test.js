const test = require('node:test');
const assert = require('node:assert/strict');
const {
  generatePasswordResetEmailHTML,
  generatePasswordResetEmailText,
} = require('../utils/emailTemplates/passwordResetEmail');

test('passwordResetEmail HTML and text include username and reset URL', () => {
  const url = 'https://unisportx.app/reset-password?token=tok123';
  const html = generatePasswordResetEmailHTML('sprinter', url);
  const text = generatePasswordResetEmailText('sprinter', url);

  assert.match(html, /sprinter/);
  assert.match(html, /tok123/);
  assert.match(text, /sprinter/);
  assert.match(text, /tok123/);
});
