/**
 * @module utils/logger
 * @description Environment-aware structured console logger gated by NODE_ENV and LOG_LEVEL.
 */
const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };

function getActiveLevel() {
  const configured = (process.env.LOG_LEVEL || '').toLowerCase();
  if (configured in LEVELS) {
    return LEVELS[configured];
  }
  return process.env.NODE_ENV === 'production' ? LEVELS.warn : LEVELS.debug;
}

function formatMessage(level, args) {
  return [`[${new Date().toISOString()}] [${level.toUpperCase()}]`, ...args];
}

const logger = {
  error(...args) {
    if (getActiveLevel() >= LEVELS.error) {
      console.error(...formatMessage('error', args));
    }
  },
  warn(...args) {
    if (getActiveLevel() >= LEVELS.warn) {
      console.warn(...formatMessage('warn', args));
    }
  },
  info(...args) {
    if (getActiveLevel() >= LEVELS.info) {
      console.info(...formatMessage('info', args));
    }
  },
  debug(...args) {
    if (getActiveLevel() >= LEVELS.debug) {
      console.debug(...formatMessage('debug', args));
    }
  },
};

module.exports = logger;
