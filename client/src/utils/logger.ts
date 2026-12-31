/**
 * @module utils/logger
 * @description Development-gated client logger suppressing debug/info noise in production builds.
 */
type LogMethod = (...args: unknown[]) => void;

export function createLogger(isDev = Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV)) {
  const noop: LogMethod = () => {};

  return {
    debug: (isDev ? (...args: unknown[]) => console.debug('[DEBUG]', ...args) : noop) as LogMethod,
    info: (isDev ? (...args: unknown[]) => console.info('[INFO]', ...args) : noop) as LogMethod,
    warn: (...args: unknown[]) => console.warn('[WARN]', ...args),
    error: (...args: unknown[]) => console.error('[ERROR]', ...args),
  };
}

const logger = createLogger();
export default logger;
