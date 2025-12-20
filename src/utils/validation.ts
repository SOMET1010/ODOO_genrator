import { OdooModuleSpec, OdooModel, OdooField } from '../types/odoo';

export interface ValidationError {
  field: string;
  message: string;
}

export function validateModuleSpec(spec: OdooModuleSpec): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!spec.name || spec.name.trim().length === 0) {
    errors.push({ field: 'name', message: 'Le nom du module est requis' });
  }

  if (!spec.technicalName || spec.technicalName.trim().length === 0) {
    errors.push({ field: 'technicalName', message: 'Le nom technique est requis' });
  } else if (!/^[a-z][a-z0-9_]*$/.test(spec.technicalName)) {
    errors.push({
      field: 'technicalName',
      message: 'Le nom technique doit commencer par une lettre minuscule et ne contenir que des lettres minuscules, chiffres et underscores'
    });
  }

  if (!spec.version) {
    errors.push({
      field: 'version',
      message: 'La version est requise'
    });
  } else if (!/^\d+(\.\d+){1,4}$/.test(spec.version)) {
    errors.push({
      field: 'version',
      message: 'La version doit être au format X.Y ou X.Y.Z ou X.Y.Z.A ou X.Y.Z.A.B (ex: 1.0, 19.0.1.0.0)'
    });
  }

  if (!spec.author || spec.author.trim().length === 0) {
    errors.push({ field: 'author', message: "L'auteur est requis" });
  }

  if (spec.depends.length === 0) {
    errors.push({ field: 'depends', message: 'Au moins une dépendance est requise (généralement "base")' });
  }

  if (spec.models.length === 0) {
    errors.push({ field: 'models', message: 'Au moins un modèle est requis' });
  } else {
    spec.models.forEach((model, index) => {
      const modelErrors = validateModel(model, index);
      errors.push(...modelErrors);
    });
  }

  return errors;
}

function validateModel(model: OdooModel, index: number): ValidationError[] {
  const errors: ValidationError[] = [];
  const prefix = `models[${index}]`;

  if (!model.name || model.name.trim().length === 0) {
    errors.push({ field: `${prefix}.name`, message: `Le modèle ${index + 1} doit avoir un nom` });
  }

  if (!model.tableName || model.tableName.trim().length === 0) {
    errors.push({ field: `${prefix}.tableName`, message: `Le modèle ${index + 1} doit avoir un nom de table` });
  } else if (!/^[a-z][a-z0-9_]*$/.test(model.tableName)) {
    errors.push({
      field: `${prefix}.tableName`,
      message: `Le nom de table du modèle ${index + 1} doit commencer par une lettre minuscule et ne contenir que des lettres minuscules, chiffres et underscores`
    });
  }

  if (model.fields.length === 0) {
    errors.push({ field: `${prefix}.fields`, message: `Le modèle "${model.name}" doit avoir au moins un champ` });
  } else {
    model.fields.forEach((field, fieldIndex) => {
      const fieldErrors = validateField(field, index, fieldIndex, model.name);
      errors.push(...fieldErrors);
    });
  }

  return errors;
}

function validateField(field: OdooField, modelIndex: number, fieldIndex: number, modelName: string): ValidationError[] {
  const errors: ValidationError[] = [];
  const prefix = `models[${modelIndex}].fields[${fieldIndex}]`;

  if (!field.name || field.name.trim().length === 0) {
    errors.push({ field: `${prefix}.name`, message: `Le champ ${fieldIndex + 1} du modèle "${modelName}" doit avoir un nom` });
  } else if (!/^[a-z][a-z0-9_]*$/.test(field.name)) {
    errors.push({
      field: `${prefix}.name`,
      message: `Le nom du champ "${field.name}" doit commencer par une lettre minuscule et ne contenir que des lettres minuscules, chiffres et underscores`
    });
  }

  if (!field.label || field.label.trim().length === 0) {
    errors.push({ field: `${prefix}.label`, message: `Le champ "${field.name}" doit avoir un label` });
  }

  if (['many2one', 'one2many', 'many2many'].includes(field.type)) {
    if (!field.relatedModel || field.relatedModel.trim().length === 0) {
      errors.push({
        field: `${prefix}.relatedModel`,
        message: `Le champ relationnel "${field.name}" doit spécifier un modèle lié (relatedModel)`
      });
    }
  }


  return errors;
}

export function getErrorsForField(errors: ValidationError[], fieldPath: string): string[] {
  return errors
    .filter(error => error.field === fieldPath || error.field.startsWith(fieldPath + '.'))
    .map(error => error.message);
}
