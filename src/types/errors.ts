export class OdooGeneratorError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OdooGeneratorError';
    Object.setPrototypeOf(this, OdooGeneratorError.prototype);
  }
}

export class ValidationError extends OdooGeneratorError {
  public readonly errors: ValidationIssue[];

  constructor(message: string, errors: ValidationIssue[] = []) {
    super(message);
    this.name = 'ValidationError';
    this.errors = errors;
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

export class GenerationError extends OdooGeneratorError {
  public readonly context?: Record<string, any>;

  constructor(message: string, context?: Record<string, any>) {
    super(message);
    this.name = 'GenerationError';
    this.context = context;
    Object.setPrototypeOf(this, GenerationError.prototype);
  }
}

export class NetworkError extends OdooGeneratorError {
  public readonly originalError?: Error;
  public readonly retryable: boolean;

  constructor(message: string, originalError?: Error, retryable: boolean = true) {
    super(message);
    this.name = 'NetworkError';
    this.originalError = originalError;
    this.retryable = retryable;
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

export class DatabaseError extends OdooGeneratorError {
  public readonly operation: 'read' | 'write' | 'delete' | 'update';
  public readonly originalError?: Error;

  constructor(message: string, operation: 'read' | 'write' | 'delete' | 'update', originalError?: Error) {
    super(message);
    this.name = 'DatabaseError';
    this.operation = operation;
    this.originalError = originalError;
    Object.setPrototypeOf(this, DatabaseError.prototype);
  }
}

export class FileProcessingError extends OdooGeneratorError {
  public readonly fileName?: string;
  public readonly fileType?: string;

  constructor(message: string, fileName?: string, fileType?: string) {
    super(message);
    this.name = 'FileProcessingError';
    this.fileName = fileName;
    this.fileType = fileType;
    Object.setPrototypeOf(this, FileProcessingError.prototype);
  }
}

export class AuthenticationError extends OdooGeneratorError {
  constructor(message: string) {
    super(message);
    this.name = 'AuthenticationError';
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

export class AuthorizationError extends OdooGeneratorError {
  public readonly requiredPermission?: string;

  constructor(message: string, requiredPermission?: string) {
    super(message);
    this.name = 'AuthorizationError';
    this.requiredPermission = requiredPermission;
    Object.setPrototypeOf(this, AuthorizationError.prototype);
  }
}

export interface ValidationIssue {
  field?: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
  code?: string;
  suggestion?: string;
}

export interface ErrorContext {
  timestamp: Date;
  userId?: string;
  projectId?: string;
  operation?: string;
  additionalData?: Record<string, any>;
}

export interface ErrorLogEntry {
  id: string;
  error: OdooGeneratorError;
  context: ErrorContext;
  stackTrace?: string;
  userAgent?: string;
}
