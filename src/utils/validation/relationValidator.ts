import { OdooModel, OdooField } from '../../types/odoo';
import {
  RelationValidationResult,
  ValidationIssue,
  ValidationCodes,
  ValidationSeverity,
} from '../../types/validation';

export function validateRelations(models: OdooModel[]): RelationValidationResult[] {
  const results: RelationValidationResult[] = [];

  models.forEach(model => {
    if (!model.fields) return;

    model.fields.forEach(field => {
      if (['many2one', 'one2many', 'many2many'].includes(field.type)) {
        const result = validateRelation(field, model, models);
        if (result) {
          results.push(result);
        }
      }
    });
  });

  return results;
}

export function validateRelation(
  field: OdooField,
  sourceModel: OdooModel,
  allModels: OdooModel[]
): RelationValidationResult | null {
  if (!field.relatedModel) {
    return null;
  }

  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const info: ValidationIssue[] = [];

  const targetModel = allModels.find(m => m.name === field.relatedModel);

  if (!targetModel) {
    errors.push({
      field: field.name,
      message: `Related model "${field.relatedModel}" not found`,
      severity: ValidationSeverity.ERROR,
      code: ValidationCodes.MISSING_RELATION_MODEL,
      suggestion: `Ensure model "${field.relatedModel}" is defined or add it to dependencies`,
    });

    return {
      valid: false,
      errors,
      warnings,
      info,
      fromModel: sourceModel.name,
      fromField: field.name,
      toModel: field.relatedModel,
      relationType: field.type as any,
      bidirectional: false,
      inverseFieldExists: false,
    };
  }

  let inverseFieldExists = false;
  let bidirectional = false;

  if (field.type === 'many2one') {
    const inverseField = targetModel.fields?.find(
      f => f.type === 'one2many' &&
           f.relatedModel === sourceModel.name &&
           f.relationField === field.name
    );

    if (inverseField) {
      inverseFieldExists = true;
      bidirectional = true;
    } else {
      info.push({
        field: field.name,
        message: `many2one field "${field.name}" has no corresponding one2many in "${field.relatedModel}"`,
        severity: ValidationSeverity.INFO,
        code: ValidationCodes.BEST_PRACTICE,
        suggestion: `Consider adding a one2many field in "${field.relatedModel}" for bidirectional access`,
      });
    }
  }

  if (field.type === 'one2many') {
    if (!field.relationField) {
      errors.push({
        field: field.name,
        message: 'one2many field must specify relationField',
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.MISSING_RELATION_FIELD,
        suggestion: 'Add the inverse many2one field name',
      });
    } else {
      const inverseField = targetModel.fields?.find(
        f => f.name === field.relationField &&
             f.type === 'many2one' &&
             f.relatedModel === sourceModel.name
      );

      if (!inverseField) {
        errors.push({
          field: field.name,
          message: `Inverse many2one field "${field.relationField}" not found in "${field.relatedModel}"`,
          severity: ValidationSeverity.ERROR,
          code: ValidationCodes.MISSING_RELATION_FIELD,
          suggestion: `Add a many2one field named "${field.relationField}" in "${field.relatedModel}" pointing to "${sourceModel.name}"`,
        });
      } else {
        inverseFieldExists = true;
        bidirectional = true;

        if (inverseField.relatedModel !== sourceModel.name) {
          errors.push({
            field: field.name,
            message: `Inverse field "${field.relationField}" points to "${inverseField.relatedModel}" instead of "${sourceModel.name}"`,
            severity: ValidationSeverity.ERROR,
            code: ValidationCodes.INVALID_RELATION_TYPE,
            suggestion: 'Fix the relatedModel of the inverse field',
          });
        }
      }
    }
  }

  if (field.type === 'many2many') {
    const inverseFields = targetModel.fields?.filter(
      f => f.type === 'many2many' &&
           f.relatedModel === sourceModel.name
    );

    if (inverseFields && inverseFields.length > 0) {
      bidirectional = true;
      inverseFieldExists = true;
    } else {
      info.push({
        field: field.name,
        message: `many2many field "${field.name}" has no corresponding many2many in "${field.relatedModel}"`,
        severity: ValidationSeverity.INFO,
        code: ValidationCodes.BEST_PRACTICE,
        suggestion: `Consider adding a many2many field in "${field.relatedModel}" for bidirectional access`,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    info,
    fromModel: sourceModel.name,
    fromField: field.name,
    toModel: field.relatedModel,
    relationType: field.type as any,
    bidirectional,
    inverseFieldExists,
  };
}

export function detectCircularDependencies(models: OdooModel[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const visited = new Set<string>();
  const recursionStack = new Set<string>();

  function dfs(modelName: string, path: string[]): boolean {
    if (recursionStack.has(modelName)) {
      issues.push({
        message: `Circular dependency detected: ${path.join(' -> ')} -> ${modelName}`,
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.CIRCULAR_DEPENDENCY,
        suggestion: 'Remove or restructure the circular dependency',
      });
      return true;
    }

    if (visited.has(modelName)) {
      return false;
    }

    visited.add(modelName);
    recursionStack.add(modelName);

    const model = models.find(m => m.name === modelName);
    if (model && model.fields) {
      for (const field of model.fields) {
        if (field.relatedModel && ['many2one', 'one2many', 'many2many'].includes(field.type)) {
          dfs(field.relatedModel, [...path, modelName]);
        }
      }
    }

    recursionStack.delete(modelName);
    return false;
  }

  models.forEach(model => {
    if (!visited.has(model.name)) {
      dfs(model.name, []);
    }
  });

  return issues;
}
