import { OdooModel } from '../../types/odoo';
import {
  ModelValidationResult,
  ValidationIssue,
  ValidationCodes,
  ValidationSeverity,
} from '../../types/validation';
import { validateFields } from './fieldValidator';

const VALID_MODEL_NAME_REGEX = /^[a-z][a-z0-9_]*\.[a-z][a-z0-9_.]*$/;
const PYTHON_RESERVED = [
  'class', 'def', 'return', 'if', 'else', 'elif', 'for', 'while',
  'import', 'from', 'as', 'try', 'except', 'finally', 'with', 'lambda',
];

export function validateModel(model: OdooModel, allModels?: OdooModel[]): ModelValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const info: ValidationIssue[] = [];

  if (!model.name || model.name.trim() === '') {
    errors.push({
      field: 'name',
      message: 'Model name is required',
      severity: ValidationSeverity.ERROR,
      code: ValidationCodes.REQUIRED_FIELD_MISSING,
      suggestion: 'Provide a valid model name',
    });
  } else {
    if (!VALID_MODEL_NAME_REGEX.test(model.name)) {
      errors.push({
        field: 'name',
        message: 'Model name must be in dot notation (e.g., "module.model_name")',
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.INVALID_MODEL_NAME,
        suggestion: 'Use format: "your_module.your_model"',
      });
    }

    const nameParts = model.name.split('.');
    if (nameParts.some(part => PYTHON_RESERVED.includes(part))) {
      errors.push({
        field: 'name',
        message: `Model name contains Python reserved keyword`,
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.RESERVED_KEYWORD,
        suggestion: 'Avoid using Python reserved keywords in model names',
      });
    }

    if (allModels) {
      const duplicates = allModels.filter(m => m.name === model.name);
      if (duplicates.length > 1) {
        errors.push({
          field: 'name',
          message: `Duplicate model name "${model.name}"`,
          severity: ValidationSeverity.ERROR,
          code: ValidationCodes.DUPLICATE_MODEL_NAME,
          suggestion: 'Each model must have a unique name',
        });
      }
    }
  }

  if (!model.description || model.description.trim() === '') {
    warnings.push({
      field: 'description',
      message: 'Model description is recommended',
      severity: ValidationSeverity.WARNING,
      code: ValidationCodes.REQUIRED_FIELD_MISSING,
      suggestion: 'Add a description to document the model purpose',
    });
  }

  if (!model.fields || model.fields.length === 0) {
    errors.push({
      field: 'fields',
      message: 'Model must have at least one field',
      severity: ValidationSeverity.ERROR,
      code: ValidationCodes.REQUIRED_FIELD_MISSING,
      suggestion: 'Add fields to define the model structure',
    });
  }

  const hasNameField = model.fields?.some(f => f.name === 'name');
  if (!hasNameField && !model._rec_name) {
    warnings.push({
      field: '_rec_name',
      message: 'Model should have a "name" field or specify _rec_name',
      severity: ValidationSeverity.WARNING,
      code: ValidationCodes.BEST_PRACTICE,
      suggestion: 'Add a "name" field or set _rec_name to specify the display name field',
    });
  }

  if (model._rec_name && !model.fields?.some(f => f.name === model._rec_name)) {
    errors.push({
      field: '_rec_name',
      message: `_rec_name references non-existent field "${model._rec_name}"`,
      severity: ValidationSeverity.ERROR,
      code: ValidationCodes.INVALID_VIEW_FIELD,
      suggestion: 'Ensure _rec_name references an existing field',
    });
  }

  if (model._order) {
    validateOrderClause(model._order, model.fields || [], errors, warnings);
  }

  if (model._sql_constraints && model._sql_constraints.length > 0) {
    validateSqlConstraints(model._sql_constraints, errors, warnings);
  }

  if (model.inherits) {
    validateInheritance(model, warnings, info);
  }

  const fieldResults = model.fields ? validateFields(model.fields) : [];

  fieldResults.forEach(result => {
    errors.push(...result.errors);
    warnings.push(...result.warnings);
    info.push(...result.info);
  });

  validateRelationalConsistency(model, errors, warnings);

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    info,
    modelName: model.name,
    fieldResults,
  };
}

function validateOrderClause(
  orderClause: string,
  fields: any[],
  errors: ValidationIssue[],
  warnings: ValidationIssue[]
): void {
  const orderFields = orderClause.split(',').map(f => f.trim().split(' ')[0]);

  orderFields.forEach(fieldName => {
    if (!fields.some(f => f.name === fieldName)) {
      errors.push({
        field: '_order',
        message: `_order references non-existent field "${fieldName}"`,
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.INVALID_VIEW_FIELD,
        suggestion: 'Ensure _order only references existing fields',
      });
    }
  });
}

function validateSqlConstraints(
  constraints: any[],
  errors: ValidationIssue[],
  warnings: ValidationIssue[]
): void {
  const constraintNames = new Set<string>();

  constraints.forEach((constraint, index) => {
    if (!constraint.name || constraint.name.trim() === '') {
      errors.push({
        field: `_sql_constraints[${index}].name`,
        message: 'SQL constraint name is required',
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.REQUIRED_FIELD_MISSING,
      });
    } else if (constraintNames.has(constraint.name)) {
      errors.push({
        field: `_sql_constraints[${index}].name`,
        message: `Duplicate SQL constraint name "${constraint.name}"`,
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.DUPLICATE_FIELD_NAME,
      });
    }
    constraintNames.add(constraint.name);

    if (!constraint.sql || constraint.sql.trim() === '') {
      errors.push({
        field: `_sql_constraints[${index}].sql`,
        message: 'SQL constraint definition is required',
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.REQUIRED_FIELD_MISSING,
      });
    }

    if (!constraint.message || constraint.message.trim() === '') {
      warnings.push({
        field: `_sql_constraints[${index}].message`,
        message: 'SQL constraint message is recommended',
        severity: ValidationSeverity.WARNING,
        suggestion: 'Add a user-friendly error message',
      });
    }
  });
}

function validateInheritance(
  model: OdooModel,
  warnings: ValidationIssue[],
  info: ValidationIssue[]
): void {
  if (!model.inherits) return;

  const inheritsList = Array.isArray(model.inherits) ? model.inherits : [model.inherits];

  inheritsList.forEach(inheritModel => {
    if (!VALID_MODEL_NAME_REGEX.test(inheritModel)) {
      warnings.push({
        field: 'inherits',
        message: `Inherited model "${inheritModel}" has invalid format`,
        severity: ValidationSeverity.WARNING,
        code: ValidationCodes.INVALID_MODEL_NAME,
        suggestion: 'Ensure inherited model names are in correct dot notation',
      });
    }
  });

  info.push({
    field: 'inherits',
    message: 'Model uses inheritance - ensure parent model exists',
    severity: ValidationSeverity.INFO,
    code: ValidationCodes.BEST_PRACTICE,
  });
}

function validateRelationalConsistency(
  model: OdooModel,
  errors: ValidationIssue[],
  warnings: ValidationIssue[]
): void {
  if (!model.fields) return;

  const one2manyFields = model.fields.filter(f => f.type === 'one2many');
  const many2manyFields = model.fields.filter(f => f.type === 'many2many');

  one2manyFields.forEach(field => {
    if (!field.relationField) {
      errors.push({
        field: field.name,
        message: 'one2many field must specify relationField',
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.MISSING_RELATION_FIELD,
        suggestion: 'Add the inverse many2one field name',
      });
    }
  });

  const monetaryFields = model.fields.filter(f => f.type === 'monetary');
  const hasCurrencyField = model.fields.some(f =>
    f.name === 'currency_id' && f.type === 'many2one' && f.relatedModel === 'res.currency'
  );

  if (monetaryFields.length > 0 && !hasCurrencyField) {
    warnings.push({
      message: 'Model has monetary fields but no currency_id field',
      severity: ValidationSeverity.WARNING,
      code: ValidationCodes.BEST_PRACTICE,
      suggestion: 'Add a many2one field to res.currency named "currency_id"',
    });
  }
}

export function validateModels(models: OdooModel[]): ModelValidationResult[] {
  return models.map(model => validateModel(model, models));
}
