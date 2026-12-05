const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  generateVerificationEmailHTML,
  generateVerificationEmailText,
} = require('../utils/emailTemplates/verificationEmail');

describe('Server email templates smoke tests', () => {
  it('generateVerificationEmailHTML includes username and verification URL', () => {
    const html = generateVerificationEmailHTML('athlete1', 'https://example.com/verify/abc');
    assert.match(html, /athlete1/);
    assert.match(html, /https:\/\/example\.com\/verify\/abc/);
  });

  it('generateVerificationEmailText includes username and verification URL', () => {
    const text = generateVerificationEmailText('athlete1', 'https://example.com/verify/abc');
    assert.match(text, /athlete1/);
    assert.match(text, /https:\/\/example\.com\/verify\/abc/);
  });
});
