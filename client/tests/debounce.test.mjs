import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const { default: debounce } = await import(
  pathToFileURL(path.resolve(import.meta.dirname, '..', 'src', 'utils', 'deBounce.ts')).href
);

test('debounce coalesces rapid calls and invokes once with latest args', async () => {
  const calls = [];
  const fn = debounce((val) => calls.push(val));

  fn('first');
  fn('second');
  fn('third');

  assert.equal(calls.length, 0);
  await new Promise((r) => setTimeout(r, 80));
  assert.deepEqual(calls, ['third']);
});

test('debounce preserves this context across invocation', async () => {
  let seen = null;
  const obj = {
    label: 'uniSportX',
    run: debounce(function () {
      seen = this.label;
    }),
  };

  obj.run();
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(seen, 'uniSportX');
});
