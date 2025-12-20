import { OdooField, FieldType } from '../../types/odoo';
import {
  FieldValidationResult,
  ValidationIssue,
  ValidationCodes,
  ValidationSeverity,
} from '../../types/validation';

const RESERVED_KEYWORDS = [
  'id', 'create_uid', 'create_date', 'write_uid', 'write_date',
  '__last_update', 'display_name', 'name_get', '__name',
];

const PYTHON_RESERVED = [
  'class', 'def', 'return', 'if', 'else', 'elif', 'for', 'while',
  'import', 'from', 'as', 'try', 'except', 'finally', 'with', 'lambda',
  'yield', 'global', 'nonlocal', 'assert', 'pass', 'break', 'continue',
];

const VALID_FIELD_NAME_REGEX = /^[a-z][a-z0-9_]*$/;

export function validateField(field: OdooField, allFields?: OdooField[]): FieldValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const info: ValidationIssue[] = [];

  if (!field.name || field.name.trim() === '') {
    errors.push({
      field: 'name',
      message: 'Field name is required',
      severity: ValidationSeverity.ERROR,
      code: ValidationCodes.REQUIRED_FIELD_MISSING,
      suggestion: 'Provide a valid field name',
    });
  } else {
    if (!VALID_FIELD_NAME_REGEX.test(field.name)) {
      errors.push({
        field: 'name',
        message: 'Field name must start with a lowercase letter and contain only lowercase letters, numbers, and underscores',
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.INVALID_FIELD_NAME,
        suggestion: `Change "${field.name}" to a valid format like "${field.name.toLowerCase().replace(/[^a-z0-9_]/g, '_')}"`,
      });
    }

    if (RESERVED_KEYWORDS.includes(field.name)) {
      errors.push({
        field: 'name',
        message: `"${field.name}" is a reserved field name in Odoo`,
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.RESERVED_KEYWORD,
        suggestion: `Use a different name like "${field.name}_custom" or "x_${field.name}"`,
      });
    }

    if (PYTHON_RESERVED.includes(field.name)) {
      errors.push({
        field: 'name',
        message: `"${field.name}" is a Python reserved keyword`,
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.RESERVED_KEYWORD,
        suggestion: `Use a different name like "${field.name}_field"`,
      });
    }

    if (allFields) {
      const duplicates = allFields.filter(f => f.name === field.name);
      if (duplicates.length > 1) {
        errors.push({
          field: 'name',
          message: `Duplicate field name "${field.name}"`,
          severity: ValidationSeverity.ERROR,
          code: ValidationCodes.DUPLICATE_FIELD_NAME,
          suggestion: 'Each field must have a unique name',
        });
      }
    }
  }

  if (!field.label || field.label.trim() === '') {
    warnings.push({
      field: 'label',
      message: 'Field label is recommended',
      severity: ValidationSeverity.WARNING,
      code: ValidationCodes.REQUIRED_FIELD_MISSING,
      suggestion: 'Add a user-friendly label for this field',
    });
  }

  if (!field.type) {
    errors.push({
      field: 'type',
      message: 'Field type is required',
      severity: ValidationSeverity.ERROR,
      code: ValidationCodes.INVALID_FIELD_TYPE,
      suggestion: 'Specify a valid field type',
    });
  } else {
    validateFieldType(field, errors, warnings, info);
  }

  if (!field.help || field.help.trim() === '') {
    warnings.push({
      field: 'help',
      message: 'Help text is recommended for better user experience',
      severity: ValidationSeverity.WARNING,
      code: ValidationCodes.MISSING_HELP_TEXT,
      suggestion: 'Add a brief description of what this field is for',
    });
  }

  if (field.compute && !field.store) {
    warnings.push({
      field: 'store',
      message: 'Computed fields should usually be stored for performance',
      severity: ValidationSeverity.WARNING,
      code: ValidationCodes.PERFORMANCE_WARNING,
      suggestion: 'Consider setting store=True for computed fields',
    });
  }

  if (['many2one', 'one2many', 'many2many'].includes(field.type)) {
    if (field.index !== true && field.type === 'many2one') {
      info.push({
        field: 'index',
        message: 'Many2one fields are typically indexed',
        severity: ValidationSeverity.INFO,
        code: ValidationCodes.BEST_PRACTICE,
        suggestion: 'Consider adding index=True for better performance',
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    info,
    fieldName: field.name,
    fieldType: field.type,
  };
}

function validateFieldType(
  field: OdooField,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
  info: ValidationIssue[]
): void {
  switch (field.type) {
    case 'many2one':
    case 'one2many':
    case 'many2many':
      validateRelationalField(field, errors, warnings);
      break;

    case 'selection':
      validateSelectionField(field, errors, warnings);
      break;

    case 'char':
      validateCharField(field, warnings, info);
      break;

    case 'text':
    case 'html':
      validateTextField(field, info);
      break;

    case 'integer':
    case 'float':
    case 'monetary':
      validateNumericField(field, info);
      break;
  }
}

function validateRelationalField(
  field: OdooField,
  errors: ValidationIssue[],
  warnings: ValidationIssue[]
): void {
  if (!field.relatedModel || field.relatedModel.trim() === '') {
    errors.push({
      field: 'relatedModel',
      message: `${field.type} field requires a related model`,
      severity: ValidationSeverity.ERROR,
      code: ValidationCodes.MISSING_RELATION_MODEL,
      suggestion: 'Specify the target model for this relation',
    });
  }

  if (field.type === 'one2many' && (!field.relationField || field.relationField.trim() === '')) {
    errors.push({
      field: 'relationField',
      message: 'one2many field requires a relation field (inverse many2one)',
      severity: ValidationSeverity.ERROR,
      code: ValidationCodes.MISSING_RELATION_FIELD,
      suggestion: 'Specify the inverse many2one field name in the related model',
    });
  }

  if (field.domain && typeof field.domain !== 'string') {
    warnings.push({
      field: 'domain',
      message: 'Domain should be a valid Odoo domain string',
      severity: ValidationSeverity.WARNING,
      suggestion: 'Use proper Odoo domain syntax: "[(\\'field\\', \\'operator\\', value)]"',
    });
  }
}

function validateSelectionField(
  field: OdooField,
  errors: ValidationIssue[],
  warnings: ValidationIssue[]
): void {
  if (!field.selectionOptions || field.selectionOptions.length === 0) {
    errors.push({
      field: 'selectionOptions',
      message: 'Selection field requires at least one option',
      severity: ValidationSeverity.ERROR,
      code: ValidationCodes.INVALID_FIELD_TYPE,
      suggestion: 'Add selection options with key-value pairs',
    });
  } else {
    const keys = new Set<string>();
    field.selectionOptions.forEach((option, index) => {
      if (!option.key || option.key.trim() === '') {
        errors.push({
          field: `selectionOptions[${index}].key`,
          message: 'Selection option key is required',
          severity: ValidationSeverity.ERROR,
          suggestion: 'Provide a unique key for each selection option',
        });
      } else if (keys.has(option.key)) {
        errors.push({
          field: `selectionOptions[${index}].key`,
          message: `Duplicate selection key "${option.key}"`,
          severity: ValidationSeverity.ERROR,
          suggestion: 'Each selection option must have a unique key',
        });
      }
      keys.add(option.key);

      if (!option.value || option.value.trim() === '') {
        warnings.push({
          field: `selectionOptions[${index}].value`,
          message: 'Selection option value is recommended',
          severity: ValidationSeverity.WARNING,
          suggestion: 'Add a user-friendly label for this option',
        });
      }
    });
  }
}

function validateCharField(
  field: OdooField,
  warnings: ValidationIssue[],
  info: ValidationIssue[]
): void {
  if (field.translate && !field.help) {
    info.push({
      field: 'help',
      message: 'Translatable fields should have help text explaining translation requirements',
      severity: ValidationSeverity.INFO,
      code: ValidationCodes.BEST_PRACTICE,
    });
  }
}

function validateTextField(field: OdooField, info: ValidationIssue[]): void {
  if (field.type === 'text' && field.translate) {
    info.push({
      field: 'translate',
      message: 'Consider if this text field needs translation',
      severity: ValidationSeverity.INFO,
      code: ValidationCodes.BEST_PRACTICE,
      suggestion: 'Only enable translation if the field content varies by language',
    });
  }
}

function validateNumericField(field: OdooField, info: ValidationIssue[]): void {
  if (field.type === 'monetary') {
    info.push({
      field: 'type',
      message: 'Monetary fields require a currency field in the model',
      severity: ValidationSeverity.INFO,
      code: ValidationCodes.BEST_PRACTICE,
      suggestion: 'Add a many2one field to res.currency named "currency_id"',
    });
  }
}

export function validateFields(fields: OdooField[]): FieldValidationResult[] {
  return fields.map(field => validateField(field, fields));
}
