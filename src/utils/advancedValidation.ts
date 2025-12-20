import { OdooModuleSpec, OdooModel, OdooField, FieldType } from '../types/odoo';

export interface ValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
  code?: string;
}

export class AdvancedValidator {
  private errors: ValidationError[] = [];

  validateModuleSpec(spec: OdooModuleSpec): ValidationError[] {
    this.errors = [];

    this.validateTechnicalName(spec.technicalName);
    this.validateVersion(spec.version);
    this.validateDependencies(spec.depends);
    this.validateModels(spec.models);
    this.validateRelations(spec.models);
    this.validateSecurity(spec);

    return this.errors;
  }

  private validateTechnicalName(name: string): void {
    const pattern = /^[a-z][a-z0-9_]*$/;

    if (!name) {
      this.addError('technicalName', 'Le nom technique est obligatoire', 'error');
      return;
    }

    if (name.length < 3) {
      this.addError('technicalName', 'Le nom technique doit contenir au moins 3 caractères', 'error');
    }

    if (!pattern.test(name)) {
      this.addError(
        'technicalName',
        'Le nom technique doit être en snake_case (minuscules, chiffres et underscores uniquement, commençant par une lettre)',
        'error',
        'INVALID_SNAKE_CASE'
      );
    }

    if (name.startsWith('_') || name.endsWith('_')) {
      this.addError('technicalName', 'Le nom technique ne doit pas commencer ou finir par un underscore', 'warning');
    }

    if (name.includes('__')) {
      this.addError('technicalName', 'Le nom technique ne doit pas contenir de double underscore', 'warning');
    }
  }

  private validateVersion(version: string): void {
    const pattern = /^\d+\.\d+\.\d+\.\d+\.\d+$/;

    if (!version) {
      this.addError('version', 'La version est obligatoire', 'error');
      return;
    }

    if (!pattern.test(version)) {
      this.addError(
        'version',
        'La version doit suivre le format: MAJOR.MINOR.PATCH.BUILD.REVISION (ex: 19.0.1.0.0)',
        'error',
        'INVALID_VERSION_FORMAT'
      );
    }

    const [major] = version.split('.');
    const majorNum = parseInt(major, 10);
    if (majorNum < 8 || majorNum > 19) {
      this.addError('version', 'La version majeure doit être entre 8 et 19', 'warning');
    }
  }

  private validateDependencies(depends: string[]): void {
    const ALLOWED_DEPENDENCIES = [
      'base', 'mail', 'contacts', 'sale', 'purchase',
      'stock', 'account', 'hr', 'project', 'crm',
      'website', 'website_sale', 'point_of_sale',
      'mrp', 'calendar', 'survey', 'fleet',
      'maintenance', 'quality', 'planning', 'timesheet'
    ];

    if (!depends || depends.length === 0) {
      this.addError('depends', 'Au moins une dépendance est requise (minimum: base)', 'error');
      return;
    }

    if (!depends.includes('base')) {
      this.addError('depends', 'La dépendance "base" est obligatoire pour tout module Odoo', 'error');
    }

    depends.forEach((dep, index) => {
      if (!ALLOWED_DEPENDENCIES.includes(dep) && !dep.startsWith('l10n_')) {
        this.addError(
          `depends[${index}]`,
          `Dépendance "${dep}" non reconnue. Vérifiez qu'elle existe dans Odoo standard.`,
          'warning',
          'UNKNOWN_DEPENDENCY'
        );
      }
    });

    const uniqueDeps = new Set(depends);
    if (uniqueDeps.size !== depends.length) {
      this.addError('depends', 'Des dépendances sont dupliquées', 'warning');
    }
  }

  private validateModels(models: OdooModel[]): void {
    if (!models || models.length === 0) {
      this.addError('models', 'Au moins un modèle est requis', 'error');
      return;
    }

    const modelNames = new Set<string>();

    models.forEach((model, index) => {
      this.validateModelStructure(model, index);

      if (modelNames.has(model.name)) {
        this.addError(`models[${index}].name`, `Le modèle "${model.name}" est défini plusieurs fois`, 'error');
      }
      modelNames.add(model.name);
    });
  }

  private validateModelStructure(model: OdooModel, index: number): void {
    const modelPattern = /^[a-z_]+\.[a-z_]+$/;

    if (!model.name) {
      this.addError(`models[${index}].name`, 'Le nom du modèle est obligatoire', 'error');
      return;
    }

    if (!modelPattern.test(model.name)) {
      this.addError(
        `models[${index}].name`,
        'Le nom du modèle doit suivre le format: module.nom (ex: library.book)',
        'error',
        'INVALID_MODEL_NAME'
      );
    }

    if (!model.description || model.description.trim() === '') {
      this.addError(`models[${index}].description`, 'La description du modèle est obligatoire', 'warning');
    }

    if (!model.tableName) {
      this.addError(`models[${index}].tableName`, 'Le nom de table est obligatoire', 'error');
    } else if (!/^[a-z_]+$/.test(model.tableName)) {
      this.addError(
        `models[${index}].tableName`,
        'Le nom de table doit être en snake_case',
        'error'
      );
    }

    if (!model.fields || model.fields.length === 0) {
      this.addError(`models[${index}].fields`, 'Au moins un champ est requis par modèle', 'error');
    } else {
      this.validateFields(model.fields, `models[${index}]`);
    }

    if (model._rec_name && !model.fields.some(f => f.name === model._rec_name)) {
      this.addError(
        `models[${index}]._rec_name`,
        `Le champ _rec_name "${model._rec_name}" n'existe pas dans les champs du modèle`,
        'error'
      );
    }
  }

  private validateFields(fields: OdooField[], parentPath: string): void {
    const fieldNames = new Set<string>();
    const RESERVED_FIELDS = ['id', 'create_uid', 'create_date', 'write_uid', 'write_date', '__last_update'];

    fields.forEach((field, index) => {
      const fieldPath = `${parentPath}.fields[${index}]`;

      if (!field.name) {
        this.addError(`${fieldPath}.name`, 'Le nom du champ est obligatoire', 'error');
        return;
      }

      if (!/^[a-z_][a-z0-9_]*$/.test(field.name)) {
        this.addError(
          `${fieldPath}.name`,
          `Le nom du champ "${field.name}" doit être en snake_case`,
          'error'
        );
      }

      if (RESERVED_FIELDS.includes(field.name)) {
        this.addError(
          `${fieldPath}.name`,
          `Le champ "${field.name}" est réservé par Odoo et sera automatiquement créé`,
          'warning'
        );
      }

      if (fieldNames.has(field.name)) {
        this.addError(`${fieldPath}.name`, `Le champ "${field.name}" est défini plusieurs fois`, 'error');
      }
      fieldNames.add(field.name);

      if (!field.label || field.label.trim() === '') {
        this.addError(`${fieldPath}.label`, 'Le label du champ est obligatoire', 'warning');
      }

      this.validateFieldType(field, fieldPath);
    });
  }

  private validateFieldType(field: OdooField, fieldPath: string): void {
    const relationTypes: FieldType[] = ['many2one', 'one2many', 'many2many'];

    if (relationTypes.includes(field.type)) {
      if (!field.relatedModel) {
        this.addError(
          `${fieldPath}.relatedModel`,
          `Le champ relationnel "${field.name}" doit spécifier un relatedModel (comodel_name)`,
          'error'
        );
      }

      if (field.type === 'one2many' && !field.relationField) {
        this.addError(
          `${fieldPath}.relationField`,
          `Le champ One2many "${field.name}" doit spécifier un relationField (inverse_name)`,
          'error'
        );
      }
    }

    if (field.type === 'selection') {
      if (!field.selectionOptions || field.selectionOptions.length === 0) {
        this.addError(
          `${fieldPath}.selectionOptions`,
          `Le champ Selection "${field.name}" doit avoir au moins une option`,
          'error'
        );
      } else {
        const keys = field.selectionOptions.map(opt => opt.key);
        const uniqueKeys = new Set(keys);
        if (keys.length !== uniqueKeys.size) {
          this.addError(
            `${fieldPath}.selectionOptions`,
            'Les clés des options de sélection doivent être uniques',
            'error'
          );
        }
      }
    }

    if (field.compute && !field.compute.startsWith('_compute_')) {
      this.addError(
        `${fieldPath}.compute`,
        'Le nom de la méthode compute devrait commencer par "_compute_" par convention',
        'info'
      );
    }
  }

  private validateRelations(models: OdooModel[]): void {
    const modelMap = new Map(models.map(m => [m.name, m]));
    const STANDARD_MODELS = [
      'res.partner', 'res.users', 'res.company', 'res.currency',
      'product.product', 'product.template', 'product.category',
      'sale.order', 'sale.order.line', 'purchase.order',
      'stock.picking', 'stock.move', 'account.move'
    ];

    models.forEach((model, modelIndex) => {
      model.fields.forEach((field, fieldIndex) => {
        if (['many2one', 'one2many', 'many2many'].includes(field.type)) {
          if (!field.relatedModel) return;

          const relatedExists = modelMap.has(field.relatedModel) ||
                               STANDARD_MODELS.includes(field.relatedModel);

          if (!relatedExists) {
            this.addError(
              `models[${modelIndex}].fields[${fieldIndex}].relatedModel`,
              `Le modèle cible "${field.relatedModel}" n'existe pas`,
              'error',
              'BROKEN_RELATION'
            );
          }

          if (field.type === 'one2many' && field.relationField) {
            const targetModel = modelMap.get(field.relatedModel);
            if (targetModel) {
              const inverseField = targetModel.fields.find(f => f.name === field.relationField);

              if (!inverseField) {
                this.addError(
                  `models[${modelIndex}].fields[${fieldIndex}].relationField`,
                  `Le champ inverse "${field.relationField}" n'existe pas dans "${field.relatedModel}"`,
                  'error',
                  'MISSING_INVERSE_FIELD'
                );
              } else if (inverseField.type !== 'many2one') {
                this.addError(
                  `models[${modelIndex}].fields[${fieldIndex}].relationField`,
                  `Le champ inverse "${field.relationField}" doit être de type Many2one`,
                  'error',
                  'INVALID_INVERSE_TYPE'
                );
              } else if (inverseField.relatedModel !== model.name) {
                this.addError(
                  `models[${modelIndex}].fields[${fieldIndex}].relationField`,
                  `Le champ inverse "${field.relationField}" doit pointer vers "${model.name}"`,
                  'error',
                  'INVALID_INVERSE_TARGET'
                );
              }
            }
          }
        }
      });
    });
  }

  private validateSecurity(spec: OdooModuleSpec): void {
    if (!spec.security || (!spec.security.groups && !spec.security.rules)) {
      this.addError('security', 'La configuration de sécurité est recommandée', 'warning');
      return;
    }

    const modelNames = new Set(spec.models.map(m => m.name));

    if (spec.security.rules && spec.security.rules.length > 0) {
      spec.security.rules.forEach((rule, index) => {
        if (!rule.model) {
          this.addError(`security.rules[${index}].model`, 'Le modèle est obligatoire pour une règle de sécurité', 'error');
        } else if (!modelNames.has(rule.model)) {
          this.addError(
            `security.rules[${index}].model`,
            `Le modèle "${rule.model}" n'existe pas dans ce module`,
            'error'
          );
        }

        if (!rule.groups || rule.groups.length === 0) {
          this.addError(`security.rules[${index}].groups`, 'Au moins un groupe est requis', 'error');
        }

        if (!rule.permissions || rule.permissions.length === 0) {
          this.addError(`security.rules[${index}].permissions`, 'Au moins une permission est requise', 'error');
        }
      });
    }

    modelNames.forEach(modelName => {
      const hasRule = spec.security.rules?.some(rule => rule.model === modelName);
      if (!hasRule) {
        this.addError(
          'security.rules',
          `Le modèle "${modelName}" n'a pas de règles d'accès définies`,
          'warning',
          'MISSING_ACCESS_RIGHTS'
        );
      }
    });
  }

  private addError(field: string, message: string, severity: 'error' | 'warning' | 'info', code?: string): void {
    this.errors.push({ field, message, severity, code });
  }
}

export function validateModuleSpec(spec: OdooModuleSpec): ValidationError[] {
  const validator = new AdvancedValidator();
  return validator.validateModuleSpec(spec);
}

export function hasErrors(errors: ValidationError[]): boolean {
  return errors.some(e => e.severity === 'error');
}

export function hasWarnings(errors: ValidationError[]): boolean {
  return errors.some(e => e.severity === 'warning');
}

export function groupErrorsBySeverity(errors: ValidationError[]) {
  return {
    errors: errors.filter(e => e.severity === 'error'),
    warnings: errors.filter(e => e.severity === 'warning'),
    infos: errors.filter(e => e.severity === 'info')
  };
}
