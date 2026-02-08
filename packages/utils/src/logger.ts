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

export type LoggerType = ReturnType<typeof createLogger>;

// Class-based Logger for NestJS-style usage
export class Logger {
  private pinoLogger: pino.Logger;

  constructor(context?: string) {
    this.pinoLogger = pino({
      level: process.env.LOG_LEVEL || 'info',
      formatters: {
        level: (label) => ({ level: label }),
      },
      timestamp: pino.stdTimeFunctions.isoTime,
      base: {
        service: context || 'unknown',
      },
    });
  }

  log(message: string, ...args: any[]) {
    this.pinoLogger.info({ message, ...args });
  }

  error(message: string, error?: any, ...args: any[]) {
    if (error) {
      this.pinoLogger.error({ message, error: error.message || error, stack: error.stack, ...args });
    } else {
      this.pinoLogger.error({ message, ...args });
    }
  }

  warn(message: string, ...args: any[]) {
    this.pinoLogger.warn({ message, ...args });
  }

  debug(message: string, ...args: any[]) {
    this.pinoLogger.debug({ message, ...args });
  }

  verbose(message: string, ...args: any[]) {
    this.pinoLogger.trace({ message, ...args });
  }
}