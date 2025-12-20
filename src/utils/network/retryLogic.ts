import { NetworkError } from '../../types/errors';

export interface RetryOptions {
  maxAttempts?: number;
  initialDelay?: number;
  maxDelay?: number;
  backoffMultiplier?: number;
  shouldRetry?: (error: Error, attempt: number) => boolean;
  onRetry?: (error: Error, attempt: number, delay: number) => void;
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxAttempts: 3,
  initialDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
  shouldRetry: (error: Error) => {
    if (error instanceof NetworkError) {
      return error.retryable;
    }
    return true;
  },
  onRetry: () => {},
};

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const config = { ...DEFAULT_OPTIONS, ...options };
  let lastError: Error;
  let delay = config.initialDelay;

  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      const shouldRetry = config.shouldRetry(lastError, attempt);
      const isLastAttempt = attempt === config.maxAttempts;

      if (!shouldRetry || isLastAttempt) {
        throw lastError;
      }

      config.onRetry(lastError, attempt, delay);

      await sleep(delay);

      delay = Math.min(delay * config.backoffMultiplier, config.maxDelay);
    }
  }

  throw lastError!;
}

export async function withTimeout<T>(
  operation: () => Promise<T>,
  timeoutMs: number,
  timeoutError?: Error
): Promise<T> {
  return Promise.race([
    operation(),
    new Promise<T>((_, reject) => {
      setTimeout(() => {
        reject(
          timeoutError || new NetworkError(`Operation timed out after ${timeoutMs}ms`, undefined, true)
        );
      }, timeoutMs);
    }),
  ]);
}

export async function withRetryAndTimeout<T>(
  operation: () => Promise<T>,
  retryOptions: RetryOptions = {},
  timeoutMs: number = 30000
): Promise<T> {
  return withRetry(() => withTimeout(operation, timeoutMs), retryOptions);
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export class RetryableOperation<T> {
  private operation: () => Promise<T>;
  private options: Required<RetryOptions>;
  private aborted = false;
  private currentAttempt = 0;

  constructor(operation: () => Promise<T>, options: RetryOptions = {}) {
    this.operation = operation;
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  async execute(): Promise<T> {
    this.aborted = false;
    this.currentAttempt = 0;

    return withRetry(async () => {
      if (this.aborted) {
        throw new Error('Operation aborted');
      }
      this.currentAttempt++;
      return this.operation();
    }, this.options);
  }

  abort(): void {
    this.aborted = true;
  }

  isAborted(): boolean {
    return this.aborted;
  }

  getCurrentAttempt(): number {
    return this.currentAttempt;
  }
}

export function createRetryableOperation<T>(
  operation: () => Promise<T>,
  options?: RetryOptions
): RetryableOperation<T> {
  return new RetryableOperation(operation, options);
}
