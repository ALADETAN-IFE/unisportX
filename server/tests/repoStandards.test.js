const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..', '..');

test('repository governance, formatting, and template files exist', () => {
  for (const rel of [
    '.editorconfig',
    '.prettierrc',
    'CONTRIBUTING.md',
    'SECURITY.md',
    'CODE_OF_CONDUCT.md',
    'ARCHITECTURE.md',
    'DEPLOYMENT.md',
    '.github/PULL_REQUEST_TEMPLATE.md',
    '.github/ISSUE_TEMPLATE/bug_report.md',
    '.github/ISSUE_TEMPLATE/feature_request.md',
    '.github/dependabot.yml',
  ]) {
    assert.ok(fs.existsSync(path.join(repoRoot, rel)), `Missing ${rel}`);
  }
});
