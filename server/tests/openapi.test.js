const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const docsRoot = path.resolve(__dirname, '..', 'docs');

test('OpenAPI root and modular path/schema YAML files exist', () => {
  const rootSpec = fs.readFileSync(path.join(docsRoot, 'openapi.yaml'), 'utf8');
  assert.match(rootSpec, /openapi:\s*3\.0\.3/);
  assert.match(rootSpec, /UniSportX API/);

  assert.ok(fs.existsSync(path.join(docsRoot, 'components', 'schemas.yaml')));
  for (const file of [
    'auth.yaml',
    'posts.yaml',
    'videos.yaml',
    'admin.yaml',
    'search.yaml',
    'bookmarks.yaml',
    'users.yaml',
    'notifications.yaml',
    'universities.yaml',
    'sitemap.yaml',
  ]) {
    assert.ok(fs.existsSync(path.join(docsRoot, 'paths', file)), `Missing ${file}`);
  }
});
