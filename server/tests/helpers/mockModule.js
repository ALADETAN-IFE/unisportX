const Module = require('node:module');
const path = require('node:path');

const serverRoot = path.resolve(__dirname, '..', '..');

/**
 * Loads a CommonJS module with temporary Module._load overrides so tests
 * run deterministically with or without external node_modules installed.
 */
function loadWithMocks(targetPath, mocks = {}) {
  const relToServer = targetPath.replace(/^server[\\/]/, '');
  const absTarget = path.resolve(serverRoot, relToServer);
  const origLoad = Module._load;

  for (const key of Object.keys(require.cache)) {
    if (key === absTarget || key.startsWith(serverRoot + path.sep)) {
      delete require.cache[key];
    }
  }

  Module._load = function patchedLoad(request, parent, isMain) {
    if (Object.prototype.hasOwnProperty.call(mocks, request)) {
      return mocks[request];
    }
    return origLoad.call(this, request, parent, isMain);
  };

  try {
    return require(absTarget);
  } finally {
    Module._load = origLoad;
  }
}

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    cookies: [],
    headers: {},
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    send(payload) {
      this.body = payload;
      return this;
    },
    cookie(name, value, options) {
      this.cookies.push({ name, value, options });
      return this;
    },
    setHeader(k, v) {
      this.headers[k] = v;
    },
  };
  return res;
}

module.exports = { loadWithMocks, createMockRes };
