import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'interface.ts'), 'utf8');

test('interface.ts exports UserData, Post, Video, and Role domain types', () => {
  assert.match(src, /export interface UserData/);
  assert.match(src, /export type Role/);
  assert.match(src, /export interface Post/);
  assert.match(src, /export interface Video/);
});
