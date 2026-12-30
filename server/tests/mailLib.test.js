const test = require('node:test');
const assert = require('node:assert/strict');
const { loadWithMocks } = require('./helpers/mockModule');

test('mail lib wrappers pass expected subject and URLs to sendEmail', async () => {
  const sent = [];
  const mail = loadWithMocks('server/lib/mail.js', {
    dotenv: { config: () => {} },
    '../config/brevo': {
      sendEmail: async (to, subject, html, text) => {
        sent.push({ to, subject, html, text });
        return true;
      },
    },
  });

  const prevClient = process.env.CLIENT_URL;
  process.env.CLIENT_URL = 'https://unisportx.example';
  try {
    await mail.sendWelcomeEmail('a@b.com', 'alex');
    await mail.sendPasswordResetEmail('a@b.com', 'alex', 'https://unisportx.example/reset?token=1');
    await mail.sendVerificationEmail('a@b.com', 'verify-tok', 'alex');

    assert.equal(sent.length, 3);
    assert.match(sent[0].subject, /Welcome/);
    assert.ok(sent[0].html.includes('https://unisportx.example/app/videos'));
    assert.match(sent[1].subject, /Reset Your Password/);
    assert.match(sent[2].subject, /Verify Your Email/);
    assert.ok(sent[2].html.includes('verify-tok'));
  } finally {
    if (prevClient === undefined) delete process.env.CLIENT_URL;
    else process.env.CLIENT_URL = prevClient;
  }
});
