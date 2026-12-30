const test = require('node:test');
const assert = require('node:assert/strict');
const logger = require('../utils/logger');

test('logger suppresses debug and info in production unless LOG_LEVEL is set', () => {
  const prevEnv = process.env.NODE_ENV;
  const prevLevel = process.env.LOG_LEVEL;
  const calls = [];
  const origDebug = console.debug;
  const origWarn = console.warn;

  console.debug = (...args) => calls.push(['debug', args]);
  console.warn = (...args) => calls.push(['warn', args]);

  try {
    process.env.NODE_ENV = 'production';
    delete process.env.LOG_LEVEL;
    logger.debug('hidden debug');
    logger.warn('visible warn');
    assert.equal(calls.length, 1);
    assert.equal(calls[0][0], 'warn');
  } finally {
    console.debug = origDebug;
    console.warn = origWarn;
    process.env.NODE_ENV = prevEnv;
    if (prevLevel === undefined) delete process.env.LOG_LEVEL;
    else process.env.LOG_LEVEL = prevLevel;
  }
});

test('logger emits debug when LOG_LEVEL=debug', () => {
  const prevLevel = process.env.LOG_LEVEL;
  const calls = [];
  const origDebug = console.debug;
  console.debug = (...args) => calls.push(args);

  try {
    process.env.LOG_LEVEL = 'debug';
    logger.debug('hello', 123);
    assert.equal(calls.length, 1);
    assert.match(calls[0][0], /\[DEBUG\]/);
    assert.equal(calls[0][1], 'hello');
  } finally {
    console.debug = origDebug;
    if (prevLevel === undefined) delete process.env.LOG_LEVEL;
    else process.env.LOG_LEVEL = prevLevel;
  }
});
