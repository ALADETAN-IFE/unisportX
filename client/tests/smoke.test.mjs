import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

describe('Client project smoke tests', () => {
  it('index.html has root mount element', () => {
    const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
    assert.match(html, /id=["']root["']/);
  });

  it('public manifest.json is valid JSON', () => {
    const raw = fs.readFileSync(path.resolve('public/manifest.json'), 'utf8');
    const manifest = JSON.parse(raw);
    assert.ok(manifest.name);
  });
});
