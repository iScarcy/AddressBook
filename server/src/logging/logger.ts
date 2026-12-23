import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
});

export function getErrorType(error: unknown): string {
  return error instanceof Error ? error.name : 'NonErrorThrown';
}
