import pino from 'pino';

export interface LoggerConfig {
  level?: string;
  service?: string;
  version?: string;
}

export function createLogger(config: LoggerConfig = {}) {
  const { level = 'info', service = 'unknown', version = '0.1.0' } = config;

  return pino({
    level,
    formatters: {
      level: (label) => ({ level: label }),
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    base: {
      service,
      version,
    },
  });
}

export type Logger = ReturnType<typeof createLogger>;
