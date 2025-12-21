import { OdooModuleSpec } from '../../types/odoo';
import { DebugIssue } from './types';

export function analyzePerformance(spec: OdooModuleSpec, issues: DebugIssue[]): void {
  spec.models.forEach(model => {
    const hasIndexedFields = model.fields.some(f => f.index);
    if (!hasIndexedFields && model.fields.length > 10) {
      issues.push({
        severity: 'suggestion',
        category: 'performance',
        title: `Modèle ${model.name} sans index`,
        description: 'L\'ajout d\'index sur les champs fréquemment recherchés améliore les performances',
        location: model.name,
        suggestion: 'Ajoutez index=True sur les champs utilisés dans les recherches',
        autoFixable: false
      });
    }

    const textFields = model.fields.filter(f => f.type === 'text');
    if (textFields.length > 5) {
      issues.push({
        severity: 'warning',
        category: 'performance',
        title: `Modèle ${model.name} avec beaucoup de champs Text`,
        description: `${textFields.length} champs Text peuvent ralentir les requêtes`,
        location: model.name,
        suggestion: 'Considérez utiliser HTML pour les champs qui nécessitent du formatage',
        autoFixable: false
      });
    }
  });
}
