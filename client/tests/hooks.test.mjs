import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const readSrc = (...parts) =>
  fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', ...parts), 'utf8');

test('useSocket throws descriptive error when used outside SocketProvider', () => {
  const src = readSrc('hooks', 'useSocket.ts');
  assert.match(src, /useContext\(SocketContext\)/);
  assert.match(src, /must be used within a SocketProvider/);
});
