import {
  OdooGeneratorError,
  ValidationError,
  GenerationError,
  NetworkError,
  DatabaseError,
  FileProcessingError,
  AuthenticationError,
  AuthorizationError,
  ErrorContext,
} from '../../types/errors';
import { logError } from './errorLogger';

export interface ErrorHandlerOptions {
  silent?: boolean;
  showToUser?: boolean;
  logToServer?: boolean;
  context?: Partial<ErrorContext>;
}

export class ErrorHandler {
  private static instance: ErrorHandler;
  private errorListeners: Array<(error: OdooGeneratorError, context: ErrorContext) => void> = [];

  private constructor() {}

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler();
    }
    return ErrorHandler.instance;
  }

  addErrorListener(listener: (error: OdooGeneratorError, context: ErrorContext) => void): void {
    this.errorListeners.push(listener);
  }

  removeErrorListener(listener: (error: OdooGeneratorError, context: ErrorContext) => void): void {
    this.errorListeners = this.errorListeners.filter(l => l !== listener);
  }

  async handle(error: Error | OdooGeneratorError, options: ErrorHandlerOptions = {}): Promise<void> {
    const odooError = this.normalizeError(error);
    const context = this.buildContext(options.context);

    if (!options.silent) {
      console.error(`[${odooError.name}]`, odooError.message, odooError);
    }

    if (options.logToServer !== false) {
      try {
        await logError(odooError, context);
      } catch (logError) {
        console.error('Failed to log error to server:', logError);
      }
    }

    this.errorListeners.forEach(listener => {
      try {
        listener(odooError, context);
      } catch (listenerError) {
        console.error('Error in error listener:', listenerError);
      }
    });
  }

  normalizeError(error: Error | OdooGeneratorError): OdooGeneratorError {
    if (error instanceof OdooGeneratorError) {
      return error;
    }

    if (error.message.toLowerCase().includes('network')) {
      return new NetworkError(error.message, error);
    }

    if (error.message.toLowerCase().includes('auth')) {
      return new AuthenticationError(error.message);
    }

    return new OdooGeneratorError(error.message);
  }

  buildContext(partial?: Partial<ErrorContext>): ErrorContext {
    return {
      timestamp: new Date(),
      userId: partial?.userId,
      projectId: partial?.projectId,
      operation: partial?.operation,
      additionalData: partial?.additionalData,
    };
  }

  getUserFriendlyMessage(error: OdooGeneratorError): string {
    if (error instanceof ValidationError) {
      if (error.errors.length === 1) {
        return `Validation failed: ${error.errors[0].message}`;
      }
      return `Validation failed with ${error.errors.length} errors. Please check the form.`;
    }

    if (error instanceof GenerationError) {
      return 'Failed to generate module files. Please check your module configuration and try again.';
    }

    if (error instanceof NetworkError) {
      if (error.retryable) {
        return 'Network error occurred. Please check your connection and try again.';
      }
      return 'Network error occurred. Please try again later.';
    }

    if (error instanceof DatabaseError) {
      return 'Database operation failed. Please try again or contact support.';
    }

    if (error instanceof FileProcessingError) {
      return `Failed to process file${error.fileName ? ` "${error.fileName}"` : ''}. Please check the file format and try again.`;
    }

    if (error instanceof AuthenticationError) {
      return 'Authentication failed. Please log in and try again.';
    }

    if (error instanceof AuthorizationError) {
      return 'You do not have permission to perform this action.';
    }

    return 'An unexpected error occurred. Please try again.';
  }

  canRetry(error: OdooGeneratorError): boolean {
    if (error instanceof NetworkError) {
      return error.retryable;
    }

    if (error instanceof DatabaseError) {
      return true;
    }

    return false;
  }
}

export const errorHandler = ErrorHandler.getInstance();

export async function handleError(
  error: Error | OdooGeneratorError,
  options?: ErrorHandlerOptions
): Promise<void> {
  return errorHandler.handle(error, options);
}

export function getUserFriendlyMessage(error: Error | OdooGeneratorError): string {
  const normalizedError = errorHandler.normalizeError(error);
  return errorHandler.getUserFriendlyMessage(normalizedError);
}

export function canRetry(error: Error | OdooGeneratorError): boolean {
  const normalizedError = errorHandler.normalizeError(error);
  return errorHandler.canRetry(normalizedError);
}
