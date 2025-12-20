import { supabase } from '../../lib/supabase';
import { OdooGeneratorError, ErrorContext, ErrorLogEntry } from '../../types/errors';

export interface ErrorLogOptions {
  includeStackTrace?: boolean;
  includeUserAgent?: boolean;
  additionalData?: Record<string, any>;
}

class ErrorLogger {
  private static instance: ErrorLogger;
  private logQueue: ErrorLogEntry[] = [];
  private isProcessing = false;
  private maxQueueSize = 50;
  private batchSize = 10;

  private constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        this.flush();
      });
    }
  }

  static getInstance(): ErrorLogger {
    if (!ErrorLogger.instance) {
      ErrorLogger.instance = new ErrorLogger();
    }
    return ErrorLogger.instance;
  }

  async log(
    error: OdooGeneratorError,
    context: ErrorContext,
    options: ErrorLogOptions = {}
  ): Promise<void> {
    const entry: ErrorLogEntry = {
      id: this.generateId(),
      error,
      context,
      stackTrace: options.includeStackTrace ? error.stack : undefined,
      userAgent: options.includeUserAgent ? navigator.userAgent : undefined,
    };

    this.logQueue.push(entry);

    if (this.logQueue.length >= this.maxQueueSize) {
      await this.flush();
    } else if (!this.isProcessing) {
      setTimeout(() => this.processQueue(), 5000);
    }
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.logQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    try {
      while (this.logQueue.length > 0) {
        const batch = this.logQueue.splice(0, this.batchSize);
        await this.sendBatch(batch);
      }
    } catch (error) {
      console.error('Failed to process error log queue:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  private async sendBatch(entries: ErrorLogEntry[]): Promise<void> {
    const logData = entries.map(entry => ({
      id: entry.id,
      error_name: entry.error.name,
      error_message: entry.error.message,
      error_stack: entry.stackTrace,
      user_id: entry.context.userId,
      project_id: entry.context.projectId,
      operation: entry.context.operation,
      context_data: entry.context.additionalData,
      user_agent: entry.userAgent,
      timestamp: entry.context.timestamp.toISOString(),
      created_at: new Date().toISOString(),
    }));

    const { error } = await supabase.from('error_logs').insert(logData);

    if (error) {
      console.error('Failed to send error logs to database:', error);
      throw error;
    }
  }

  async flush(): Promise<void> {
    await this.processQueue();
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  getQueueSize(): number {
    return this.logQueue.length;
  }

  clearQueue(): void {
    this.logQueue = [];
  }
}

export const errorLogger = ErrorLogger.getInstance();

export async function logError(
  error: OdooGeneratorError,
  context: ErrorContext,
  options?: ErrorLogOptions
): Promise<void> {
  return errorLogger.log(error, context, {
    includeStackTrace: true,
    includeUserAgent: true,
    ...options,
  });
}

export async function flushErrorLogs(): Promise<void> {
  return errorLogger.flush();
}
