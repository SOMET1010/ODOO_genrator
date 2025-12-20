import { OdooModuleSpec } from '../../types/odoo';
import {
  ModuleValidationResult,
  ValidationIssue,
  ValidationCodes,
  ValidationSeverity,
  ValidatorConfig,
} from '../../types/validation';
import { validateModels } from './modelValidator';
import { validateRelations, detectCircularDependencies } from './relationValidator';
import { ValidationError } from '../../types/errors';

const VALID_TECHNICAL_NAME_REGEX = /^[a-z][a-z0-9_]*$/;
const RESERVED_MODULE_NAMES = ['base', 'web', 'mail', 'portal', 'website', 'sale', 'purchase', 'account'];

export function validateModule(
  spec: OdooModuleSpec,
  config: ValidatorConfig = { strictMode: true, allowWarnings: true }
): ModuleValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const info: ValidationIssue[] = [];

  validateManifest(spec, errors, warnings, info);

  const modelResults = validateModels(spec.models || []);
  modelResults.forEach(result => {
    errors.push(...result.errors);
    warnings.push(...result.warnings);
    info.push(...result.info);
  });

  const relationResults = validateRelations(spec.models || []);
  relationResults.forEach(result => {
    errors.push(...result.errors);
    warnings.push(...result.warnings);
    info.push(...result.info);
  });

  const circularDeps = detectCircularDependencies(spec.models || []);
  errors.push(...circularDeps);

  validateViews(spec, errors, warnings, info);

  validateSecurity(spec, errors, warnings, info);

  validateMenus(spec, errors, warnings, info);

  if (config.strictMode && !config.allowWarnings && warnings.length > 0) {
    warnings.forEach(warning => {
      errors.push({
        ...warning,
        severity: ValidationSeverity.ERROR,
        message: `[Strict Mode] ${warning.message}`,
      });
    });
  }

  const valid = errors.length === 0;

  if (!valid && config.strictMode) {
    throw new ValidationError('Module validation failed', errors);
  }

  return {
    valid,
    errors,
    warnings,
    info,
    moduleName: spec.name,
    modelResults,
    viewResults: [],
    securityResults: [],
    manifestResult: {
      valid: errors.filter(e => e.field?.startsWith('manifest')).length === 0,
      errors: errors.filter(e => e.field?.startsWith('manifest')),
      warnings: warnings.filter(e => e.field?.startsWith('manifest')),
      info: info.filter(e => e.field?.startsWith('manifest')),
      dependencies: [],
    },
  };
}

function validateManifest(
  spec: OdooModuleSpec,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
  info: ValidationIssue[]
): void {
  if (!spec.name || spec.name.trim() === '') {
    errors.push({
      field: 'manifest.name',
      message: 'Module name is required',
      severity: ValidationSeverity.ERROR,
      code: ValidationCodes.REQUIRED_FIELD_MISSING,
      suggestion: 'Provide a descriptive name for your module',
    });
  }

  if (!spec.technicalName || spec.technicalName.trim() === '') {
    errors.push({
      field: 'manifest.technicalName',
      message: 'Technical name is required',
      severity: ValidationSeverity.ERROR,
      code: ValidationCodes.REQUIRED_FIELD_MISSING,
      suggestion: 'Provide a technical name (used for folder name)',
    });
  } else {
    if (!VALID_TECHNICAL_NAME_REGEX.test(spec.technicalName)) {
      errors.push({
        field: 'manifest.technicalName',
        message: 'Technical name must contain only lowercase letters, numbers, and underscores, starting with a letter',
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.INVALID_TECHNICAL_NAME,
        suggestion: `Change "${spec.technicalName}" to a valid format like "${spec.technicalName.toLowerCase().replace(/[^a-z0-9_]/g, '_')}"`,
      });
    }

    if (RESERVED_MODULE_NAMES.includes(spec.technicalName)) {
      errors.push({
        field: 'manifest.technicalName',
        message: `"${spec.technicalName}" is a reserved module name`,
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.RESERVED_KEYWORD,
        suggestion: 'Choose a different technical name',
      });
    }
  }

  if (!spec.version || !/^\d+\.\d+(\.\d+)?(\.\d+)?$/.test(spec.version)) {
    errors.push({
      field: 'manifest.version',
      message: 'Valid version number is required (e.g., "1.0" or "1.0.0.0")',
      severity: ValidationSeverity.ERROR,
      code: ValidationCodes.REQUIRED_FIELD_MISSING,
      suggestion: 'Use semantic versioning: MAJOR.MINOR.PATCH',
    });
  }

  if (!spec.author || spec.author.trim() === '') {
    warnings.push({
      field: 'manifest.author',
      message: 'Author name is recommended',
      severity: ValidationSeverity.WARNING,
      suggestion: 'Add author information',
    });
  }

  if (!spec.summary || spec.summary.trim() === '') {
    warnings.push({
      field: 'manifest.summary',
      message: 'Summary is recommended',
      severity: ValidationSeverity.WARNING,
      suggestion: 'Add a brief summary of the module purpose',
    });
  }

  if (!spec.description || spec.description.trim() === '') {
    warnings.push({
      field: 'manifest.description',
      message: 'Description is recommended',
      severity: ValidationSeverity.WARNING,
      suggestion: 'Add a detailed description of the module features',
    });
  }

  if (!spec.category || spec.category.trim() === '') {
    warnings.push({
      field: 'manifest.category',
      message: 'Category is recommended for better organization',
      severity: ValidationSeverity.WARNING,
      suggestion: 'Choose an appropriate category (e.g., "Sales", "Accounting", "Tools")',
    });
  }

  if (!spec.depends || spec.depends.length === 0) {
    warnings.push({
      field: 'manifest.depends',
      message: 'At least "base" dependency is typically required',
      severity: ValidationSeverity.WARNING,
      suggestion: 'Add ["base"] to dependencies',
    });
  }
}

function validateViews(
  spec: OdooModuleSpec,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
  info: ValidationIssue[]
): void {
  if (!spec.views || Object.keys(spec.views).length === 0) {
    warnings.push({
      field: 'views',
      message: 'Module has no views defined',
      severity: ValidationSeverity.WARNING,
      suggestion: 'Add at least one view (tree, form, or kanban) for user interface',
    });
    return;
  }

  Object.entries(spec.views).forEach(([modelName, views]) => {
    const model = spec.models?.find(m => m.name === modelName);

    if (!model) {
      errors.push({
        field: `views.${modelName}`,
        message: `Views defined for non-existent model "${modelName}"`,
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.MISSING_SECURITY_MODEL,
        suggestion: `Add model "${modelName}" or remove its views`,
      });
      return;
    }

    views.forEach((view, index) => {
      if (!view.type) {
        errors.push({
          field: `views.${modelName}[${index}].type`,
          message: 'View type is required',
          severity: ValidationSeverity.ERROR,
          code: ValidationCodes.REQUIRED_FIELD_MISSING,
        });
      }

      if (view.fields && view.fields.length > 0) {
        view.fields.forEach(fieldName => {
          if (!model.fields?.some(f => f.name === fieldName)) {
            errors.push({
              field: `views.${modelName}[${index}].fields`,
              message: `View references non-existent field "${fieldName}"`,
              severity: ValidationSeverity.ERROR,
              code: ValidationCodes.INVALID_VIEW_FIELD,
              suggestion: `Remove "${fieldName}" or add it to the model`,
            });
          }
        });
      }
    });

    const hasTreeView = views.some(v => v.type === 'tree');
    const hasFormView = views.some(v => v.type === 'form');

    if (!hasTreeView || !hasFormView) {
      info.push({
        field: `views.${modelName}`,
        message: 'Model should typically have both tree and form views',
        severity: ValidationSeverity.INFO,
        code: ValidationCodes.BEST_PRACTICE,
        suggestion: 'Add both tree (list) and form views for complete UI',
      });
    }
  });
}

function validateSecurity(
  spec: OdooModuleSpec,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
  info: ValidationIssue[]
): void {
  if (!spec.security || (!spec.security.groups && !spec.security.rules)) {
    warnings.push({
      field: 'security',
      message: 'No security configuration defined',
      severity: ValidationSeverity.WARNING,
      suggestion: 'Add security groups and access rights for proper access control',
    });
    return;
  }

  if (spec.models && spec.models.length > 0) {
    spec.models.forEach(model => {
      const hasAccess = spec.security.rules?.some(rule => rule.model === model.name);

      if (!hasAccess) {
        warnings.push({
          field: `security.${model.name}`,
          message: `Model "${model.name}" has no access rights defined`,
          severity: ValidationSeverity.WARNING,
          suggestion: 'Add access rights for this model',
        });
      }
    });
  }

  spec.security.rules?.forEach((rule, index) => {
    const model = spec.models?.find(m => m.name === rule.model);
    if (!model) {
      errors.push({
        field: `security.rules[${index}].model`,
        message: `Security rule references non-existent model "${rule.model}"`,
        severity: ValidationSeverity.ERROR,
        code: ValidationCodes.MISSING_SECURITY_MODEL,
        suggestion: 'Ensure the model exists',
      });
    }
  });
}

function validateMenus(
  spec: OdooModuleSpec,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
  info: ValidationIssue[]
): void {
  if (!spec.menus || spec.menus.length === 0) {
    info.push({
      field: 'menus',
      message: 'No menu items defined',
      severity: ValidationSeverity.INFO,
      code: ValidationCodes.BEST_PRACTICE,
      suggestion: 'Add menu items for easy access to module features',
    });
  }
}

export function quickValidate(spec: OdooModuleSpec): boolean {
  try {
    const result = validateModule(spec, { strictMode: false, allowWarnings: true });
    return result.valid;
  } catch {
    return false;
  }
}
