import { OdooModuleSpec, OdooView, OdooField, OdooModel } from '../types/odoo';

export interface VersionChange {
  type: 'added' | 'removed' | 'modified';
  category: 'model' | 'field' | 'view' | 'menu' | 'action' | 'security' | 'workflow' | 'report' | 'metadata';
  path: string;
  description: string;
  oldValue?: any;
  newValue?: any;
}

export interface VersionDiff {
  changes: VersionChange[];
  changeType: 'major' | 'minor' | 'patch' | 'custom';
  impactScore: number;
  summary: {
    modelsAdded: number;
    modelsRemoved: number;
    modelsModified: number;
    fieldsAdded: number;
    fieldsRemoved: number;
    fieldsModified: number;
    viewsAdded: number;
    viewsRemoved: number;
    viewsModified: number;
    securityChanges: number;
    otherChanges: number;
  };
  description: string;
}

export function compareSpecs(oldSpec: OdooModuleSpec | null, newSpec: OdooModuleSpec): VersionDiff {
  const changes: VersionChange[] = [];

  if (!oldSpec) {
    return {
      changes: [],
      changeType: 'major',
      impactScore: 100,
      summary: {
        modelsAdded: newSpec.models?.length || 0,
        modelsRemoved: 0,
        modelsModified: 0,
        fieldsAdded: newSpec.models?.reduce((sum, m) => sum + (m.fields?.length || 0), 0) || 0,
        fieldsRemoved: 0,
        fieldsModified: 0,
        viewsAdded: newSpec.views?.length || 0,
        viewsRemoved: 0,
        viewsModified: 0,
        securityChanges: 0,
        otherChanges: 0,
      },
      description: 'Initial version created',
    };
  }

  const oldModelsMap = new Map((oldSpec.models || []).map(m => [m.name, m]));
  const newModelsMap = new Map((newSpec.models || []).map(m => [m.name, m]));

  let modelsAdded = 0;
  let modelsRemoved = 0;
  let modelsModified = 0;
  let fieldsAdded = 0;
  let fieldsRemoved = 0;
  let fieldsModified = 0;

  newModelsMap.forEach((newModel, modelName) => {
    const oldModel = oldModelsMap.get(modelName);

    if (!oldModel) {
      modelsAdded++;
      changes.push({
        type: 'added',
        category: 'model',
        path: `models.${modelName}`,
        description: `Added model "${newModel.label || modelName}"`,
        newValue: newModel,
      });
      fieldsAdded += newModel.fields?.length || 0;
    } else {
      const modelChanges = compareModels(oldModel, newModel, modelName);
      if (modelChanges.length > 0) {
        modelsModified++;
        changes.push(...modelChanges);

        modelChanges.forEach(change => {
          if (change.category === 'field') {
            if (change.type === 'added') fieldsAdded++;
            else if (change.type === 'removed') fieldsRemoved++;
            else if (change.type === 'modified') fieldsModified++;
          }
        });
      }
    }
  });

  oldModelsMap.forEach((oldModel, modelName) => {
    if (!newModelsMap.has(modelName)) {
      modelsRemoved++;
      changes.push({
        type: 'removed',
        category: 'model',
        path: `models.${modelName}`,
        description: `Removed model "${oldModel.label || modelName}"`,
        oldValue: oldModel,
      });
      fieldsRemoved += oldModel.fields?.length || 0;
    }
  });

  let viewsAdded = 0;
  let viewsRemoved = 0;
  let viewsModified = 0;

  const oldViewsMap = new Map<string, OdooView>((oldSpec.views || []).map(v => [v.type + '_' + v.model, v]));
  const newViewsMap = new Map<string, OdooView>((newSpec.views || []).map(v => [v.type + '_' + v.model, v]));

  newViewsMap.forEach((newView: OdooView, viewKey: string) => {
    const oldView = oldViewsMap.get(viewKey);
    if (!oldView) {
      viewsAdded++;
      changes.push({
        type: 'added',
        category: 'view',
        path: `views.${viewKey}`,
        description: `Added ${newView.type} view for ${newView.model}`,
        newValue: newView,
      });
    } else if (JSON.stringify(oldView) !== JSON.stringify(newView)) {
      viewsModified++;
      changes.push({
        type: 'modified',
        category: 'view',
        path: `views.${viewKey}`,
        description: `Modified ${newView.type} view for ${newView.model}`,
        oldValue: oldView,
        newValue: newView,
      });
    }
  });

  oldViewsMap.forEach((oldView: OdooView, viewKey: string) => {
    if (!newViewsMap.has(viewKey)) {
      viewsRemoved++;
      changes.push({
        type: 'removed',
        category: 'view',
        path: `views.${viewKey}`,
        description: `Removed ${oldView.type} view for ${oldView.model}`,
        oldValue: oldView,
      });
    }
  });

  let securityChanges = 0;

  if (JSON.stringify(oldSpec.security) !== JSON.stringify(newSpec.security)) {
    securityChanges++;
    changes.push({
      type: 'modified',
      category: 'security',
      path: 'security',
      description: 'Security rules modified',
      oldValue: oldSpec.security,
      newValue: newSpec.security,
    });
  }

  let otherChanges = 0;

  if (oldSpec.name !== newSpec.name) {
    otherChanges++;
    changes.push({
      type: 'modified',
      category: 'metadata',
      path: 'name',
      description: `Module name changed from "${oldSpec.name}" to "${newSpec.name}"`,
      oldValue: oldSpec.name,
      newValue: newSpec.name,
    });
  }

  if (oldSpec.technicalName !== newSpec.technicalName) {
    otherChanges++;
    changes.push({
      type: 'modified',
      category: 'metadata',
      path: 'technicalName',
      description: `Technical name changed from "${oldSpec.technicalName}" to "${newSpec.technicalName}"`,
      oldValue: oldSpec.technicalName,
      newValue: newSpec.technicalName,
    });
  }

  if (oldSpec.version !== newSpec.version) {
    otherChanges++;
    changes.push({
      type: 'modified',
      category: 'metadata',
      path: 'version',
      description: `Odoo version changed from "${oldSpec.version}" to "${newSpec.version}"`,
      oldValue: oldSpec.version,
      newValue: newSpec.version,
    });
  }

  const impactScore = calculateImpactScore({
    modelsAdded,
    modelsRemoved,
    modelsModified,
    fieldsAdded,
    fieldsRemoved,
    fieldsModified,
    viewsAdded,
    viewsRemoved,
    viewsModified,
    securityChanges,
    otherChanges,
  });

  const changeType = determineChangeType(impactScore, {
    modelsAdded,
    modelsRemoved,
    fieldsAdded,
    fieldsRemoved,
    securityChanges,
  });

  const description = generateDescription({
    modelsAdded,
    modelsRemoved,
    modelsModified,
    fieldsAdded,
    fieldsRemoved,
    fieldsModified,
    viewsAdded,
    viewsRemoved,
    viewsModified,
    securityChanges,
    otherChanges,
  });

  return {
    changes,
    changeType,
    impactScore,
    summary: {
      modelsAdded,
      modelsRemoved,
      modelsModified,
      fieldsAdded,
      fieldsRemoved,
      fieldsModified,
      viewsAdded,
      viewsRemoved,
      viewsModified,
      securityChanges,
      otherChanges,
    },
    description,
  };
}

function compareModels(oldModel: OdooModel, newModel: OdooModel, modelName: string): VersionChange[] {
  const changes: VersionChange[] = [];

  if (oldModel.label !== newModel.label) {
    changes.push({
      type: 'modified',
      category: 'model',
      path: `models.${modelName}.label`,
      description: `Model label changed from "${oldModel.label}" to "${newModel.label}"`,
      oldValue: oldModel.label,
      newValue: newModel.label,
    });
  }

  const oldFieldsMap = new Map<string, OdooField>((oldModel.fields || []).map((f: OdooField) => [f.name, f]));
  const newFieldsMap = new Map<string, OdooField>((newModel.fields || []).map((f: OdooField) => [f.name, f]));

  newFieldsMap.forEach((newField: OdooField, fieldName: string) => {
    const oldField = oldFieldsMap.get(fieldName);

    if (!oldField) {
      changes.push({
        type: 'added',
        category: 'field',
        path: `models.${modelName}.fields.${fieldName}`,
        description: `Added field "${newField.label || fieldName}" (${newField.type}) to ${modelName}`,
        newValue: newField,
      });
    } else if (JSON.stringify(oldField) !== JSON.stringify(newField)) {
      changes.push({
        type: 'modified',
        category: 'field',
        path: `models.${modelName}.fields.${fieldName}`,
        description: `Modified field "${newField.label || fieldName}" in ${modelName}`,
        oldValue: oldField,
        newValue: newField,
      });
    }
  });

  oldFieldsMap.forEach((oldField: OdooField, fieldName: string) => {
    if (!newFieldsMap.has(fieldName)) {
      changes.push({
        type: 'removed',
        category: 'field',
        path: `models.${modelName}.fields.${fieldName}`,
        description: `Removed field "${oldField.label || fieldName}" from ${modelName}`,
        oldValue: oldField,
      });
    }
  });

  return changes;
}

function calculateImpactScore(summary: VersionDiff['summary']): number {
  let score = 0;

  score += summary.modelsAdded * 15;
  score += summary.modelsRemoved * 20;
  score += summary.modelsModified * 8;
  score += summary.fieldsAdded * 3;
  score += summary.fieldsRemoved * 5;
  score += summary.fieldsModified * 2;
  score += summary.viewsAdded * 2;
  score += summary.viewsRemoved * 3;
  score += summary.viewsModified * 1;
  score += summary.securityChanges * 10;
  score += summary.otherChanges * 5;

  return Math.min(100, score);
}

function determineChangeType(
  impactScore: number,
  summary: { modelsAdded: number; modelsRemoved: number; fieldsAdded: number; fieldsRemoved: number; securityChanges: number }
): 'major' | 'minor' | 'patch' | 'custom' {
  if (summary.modelsRemoved > 0 || summary.fieldsRemoved > 0 || impactScore >= 50) {
    return 'major';
  }

  if (summary.modelsAdded > 0 || summary.fieldsAdded > 0 || summary.securityChanges > 0 || impactScore >= 20) {
    return 'minor';
  }

  return 'patch';
}

function generateDescription(summary: VersionDiff['summary']): string {
  const parts: string[] = [];

  if (summary.modelsAdded > 0) {
    parts.push(`${summary.modelsAdded} model${summary.modelsAdded > 1 ? 's' : ''} added`);
  }
  if (summary.modelsRemoved > 0) {
    parts.push(`${summary.modelsRemoved} model${summary.modelsRemoved > 1 ? 's' : ''} removed`);
  }
  if (summary.modelsModified > 0) {
    parts.push(`${summary.modelsModified} model${summary.modelsModified > 1 ? 's' : ''} modified`);
  }
  if (summary.fieldsAdded > 0) {
    parts.push(`${summary.fieldsAdded} field${summary.fieldsAdded > 1 ? 's' : ''} added`);
  }
  if (summary.fieldsRemoved > 0) {
    parts.push(`${summary.fieldsRemoved} field${summary.fieldsRemoved > 1 ? 's' : ''} removed`);
  }
  if (summary.fieldsModified > 0) {
    parts.push(`${summary.fieldsModified} field${summary.fieldsModified > 1 ? 's' : ''} modified`);
  }
  if (summary.viewsAdded > 0) {
    parts.push(`${summary.viewsAdded} view${summary.viewsAdded > 1 ? 's' : ''} added`);
  }
  if (summary.viewsRemoved > 0) {
    parts.push(`${summary.viewsRemoved} view${summary.viewsRemoved > 1 ? 's' : ''} removed`);
  }
  if (summary.viewsModified > 0) {
    parts.push(`${summary.viewsModified} view${summary.viewsModified > 1 ? 's' : ''} modified`);
  }
  if (summary.securityChanges > 0) {
    parts.push('security rules modified');
  }
  if (summary.otherChanges > 0) {
    parts.push('metadata updated');
  }

  if (parts.length === 0) {
    return 'No significant changes';
  }

  return parts.join(', ').replace(/,([^,]*)$/, ' and$1');
}
