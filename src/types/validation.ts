import { ValidationIssue } from './errors';

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  info: ValidationIssue[];
}

export interface FieldValidationResult extends ValidationResult {
  fieldName: string;
  fieldType: string;
}

export interface ModelValidationResult extends ValidationResult {
  modelName: string;
  fieldResults: FieldValidationResult[];
}

export interface ModuleValidationResult extends ValidationResult {
  moduleName: string;
  modelResults: ModelValidationResult[];
  viewResults: ViewValidationResult[];
  securityResults: SecurityValidationResult[];
  manifestResult: ManifestValidationResult;
}

export interface ViewValidationResult extends ValidationResult {
  viewType: string;
  modelName: string;
}

export interface SecurityValidationResult extends ValidationResult {
  securityType: 'access' | 'rule' | 'group';
}

export interface ManifestValidationResult extends ValidationResult {
  dependencies: DependencyValidationResult[];
}

export interface DependencyValidationResult {
  dependency: string;
  available: boolean;
  version?: string;
  issues: ValidationIssue[];
}

export interface RelationValidationResult extends ValidationResult {
  fromModel: string;
  fromField: string;
  toModel: string;
  relationType: 'many2one' | 'one2many' | 'many2many';
  bidirectional: boolean;
  inverseFieldExists: boolean;
}

export interface ValidationRule {
  name: string;
  description: string;
  severity: 'error' | 'warning' | 'info';
  validate: (value: any, context?: any) => boolean;
  message: (value: any, context?: any) => string;
  suggestion?: (value: any, context?: any) => string;
}

export interface ValidatorConfig {
  strictMode: boolean;
  allowWarnings: boolean;
  customRules?: ValidationRule[];
  skipRules?: string[];
}

export const ValidationSeverity = {
  ERROR: 'error' as const,
  WARNING: 'warning' as const,
  INFO: 'info' as const,
};

export const ValidationCodes = {
  REQUIRED_FIELD_MISSING: 'E001',
  INVALID_FIELD_TYPE: 'E002',
  INVALID_FIELD_NAME: 'E003',
  INVALID_MODEL_NAME: 'E004',
  INVALID_TECHNICAL_NAME: 'E005',
  DUPLICATE_FIELD_NAME: 'E006',
  DUPLICATE_MODEL_NAME: 'E007',
  MISSING_RELATION_MODEL: 'E008',
  MISSING_RELATION_FIELD: 'E009',
  INVALID_RELATION_TYPE: 'E010',
  CIRCULAR_DEPENDENCY: 'E011',
  INVALID_VIEW_FIELD: 'E012',
  MISSING_SECURITY_MODEL: 'E013',
  INVALID_PERMISSION: 'E014',
  RESERVED_KEYWORD: 'W001',
  MISSING_HELP_TEXT: 'W002',
  MISSING_INDEX: 'W003',
  PERFORMANCE_WARNING: 'W004',
  NAMING_CONVENTION: 'I001',
  BEST_PRACTICE: 'I002',
} as const;

export type ValidationCode = typeof ValidationCodes[keyof typeof ValidationCodes];
