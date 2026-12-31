import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const actionsSrc = fs.readFileSync(
  path.resolve(import.meta.dirname, '..', 'src', 'global', 'Redux-actions', 'actions.ts'),
  'utf8'
);

test('uniSportXSlice defines setUserData, logIn, and logOut reducers', () => {
  assert.match(actionsSrc, /name:\s*"uniSportX"/);
  assert.match(actionsSrc, /setUserData:/);
  assert.match(actionsSrc, /logIn:/);
  assert.match(actionsSrc, /logOut:/);
  assert.match(actionsSrc, /state\.isLoggedIn = false/);
});
