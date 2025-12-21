import { OdooModel, OdooField } from '../../types/odoo';
import { DebugIssue } from './types';

export function analyzeModels(models: OdooModel[], issues: DebugIssue[]): void {
  models.forEach(model => {
    if (model.fields.length === 0) {
      issues.push({
        severity: 'error',
        category: 'structure',
        title: `Modèle ${model.name} sans champs`,
        description: 'Un modèle doit avoir au moins un champ',
        location: model.name,
        autoFixable: false
      });
    }

    const hasNameField = model.fields.some(f => f.name === 'name');
    if (!hasNameField && !model.inherits) {
      issues.push({
        severity: 'warning',
        category: 'best_practice',
        title: `Modèle ${model.name} sans champ "name"`,
        description: 'Il est fortement recommandé d\'avoir un champ "name" pour identifier les enregistrements',
        location: model.name,
        suggestion: 'Ajoutez un champ "name" de type Char',
        autoFixable: true,
        fixDescription: 'Ajouter automatiquement un champ "name"'
      });
    }

    const complexity = model.fields.length;
    if (complexity > 50) {
      issues.push({
        severity: 'warning',
        category: 'performance',
        title: `Modèle ${model.name} très complexe`,
        description: `Le modèle a ${complexity} champs, ce qui peut affecter les performances`,
        location: model.name,
        suggestion: 'Considérez diviser ce modèle en plusieurs modèles plus petits',
        autoFixable: false
      });
    }

    analyzeFields(model, issues);
    checkCircularRelations(model, models, issues);
  });
}

function analyzeFields(model: OdooModel, issues: DebugIssue[]): void {
  model.fields.forEach(field => {
    if (field.type === 'selection' && (!field.selectionOptions || field.selectionOptions.length === 0)) {
      issues.push({
        severity: 'suggestion',
        category: 'best_practice',
        title: `Champ "${field.name}" sans options`,
        description: 'Le champ de sélection n\'a pas d\'options définies. Les options peuvent être définies dynamiquement via une méthode Python.',
        location: `${model.name}.${field.name}`,
        autoFixable: false
      });
    }

    if (['many2one', 'one2many', 'many2many'].includes(field.type)) {
      if (!field.relation) {
        issues.push({
          severity: 'error',
          category: 'structure',
          title: `Champ relationnel "${field.name}" sans relation`,
          description: 'Un champ relationnel doit spécifier le modèle cible',
          location: `${model.name}.${field.name}`,
          autoFixable: false
        });
      }
    }

    if (field.compute && !field.store) {
      issues.push({
        severity: 'info',
        category: 'performance',
        title: `Champ calculé "${field.name}" non stocké`,
        description: 'Les champs calculés non stockés sont recalculés à chaque lecture, ce qui peut affecter les performances',
        location: `${model.name}.${field.name}`,
        suggestion: 'Ajoutez store=True si les valeurs ne changent pas fréquemment',
        autoFixable: false
      });
    }

    if (field.name.length > 30) {
      issues.push({
        severity: 'suggestion',
        category: 'naming',
        title: `Nom de champ "${field.name}" trop long`,
        description: 'Les noms de champs courts sont plus faciles à maintenir',
        location: `${model.name}.${field.name}`,
        suggestion: 'Utilisez des noms plus concis',
        autoFixable: false
      });
    }
  });
}

function checkCircularRelations(model: OdooModel, allModels: OdooModel[], issues: DebugIssue[]): void {
  model.fields.forEach(field => {
    if (field.relation && field.relation === model.tableName) {
      issues.push({
        severity: 'info',
        category: 'structure',
        title: `Relation auto-référentielle sur "${field.name}"`,
        description: 'Le champ fait référence au même modèle (relation parent-enfant)',
        location: `${model.name}.${field.name}`,
        autoFixable: false
      });
    }
  });
}
