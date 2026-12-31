const test = require('node:test');
const assert = require('node:assert/strict');
const {
  generateWelcomeEmailHTML,
  generateWelcomeEmailText,
} = require('../utils/emailTemplates/welcomeEmail');

test('welcomeEmail HTML and text include username and videos URL', () => {
  const videosUrl = 'https://unisportx.app/app/videos';
  const html = generateWelcomeEmailHTML('captain', videosUrl);
  const text = generateWelcomeEmailText('captain', videosUrl);

  assert.ok(html.includes('captain'));
  assert.ok(html.includes(videosUrl));
  assert.ok(text.includes('captain'));
  assert.ok(text.includes(videosUrl));
});
